import type { BinaryMask, CurveMode, GrayImage, PathCommand, TurnPolicy } from '@trazor/core'
import { scalePathCommands, signedAreaFlat } from '@trazor/core'
import { decomposeMask } from './crack'
import type { CrackPath } from './crack'
import { BORDER_SLIDE, adjustVertices } from './potrace/adjust'
import { optimalPolyline } from './potrace/polyfit'
import {
  candidateStride,
  descriptionLambda,
  fitClosedRuns,
  mergeReach,
  ringSigmas,
  runBand,
  runTau,
  tipWindows,
} from './potrace/runfit'
import type { TipCoverage } from './potrace/runfit'
import { computeSums, pointSlope } from './potrace/sums'
import type { PathSums } from './potrace/sums'
import type { FlatPoints } from './paths'
import { coveragePatch, coverageWindows } from './coverage'
import type { CoveragePatch } from './coverage'
import { refineRingToField, signedFieldOf } from './refine'
import type { SignedField } from './refine'

export interface TraceCurveOptions {
  curveMode: CurveMode
  /** 0..1, mapped to alphamax = smoothing × 4/3. */
  smoothing: number
  curveOptimize: boolean
  optTolerance: number
  /**
   * Interior angle (deg) below which a vertex is pinned as a corner, and above
   * which pixel-scale jags stay smooth. Omit for the pure Selinger α behavior
   * (byte-identical to no threshold); supply it for angle/scale-aware corners.
   */
  cornerThreshold?: number
  /**
   * Signed boundary field (positive inside a region, zero at the true edge) at
   * mask resolution. When present, boundary vertices are refined onto its zero
   * level for sub-pixel, de-staircased edges. Omit for exact lattice geometry
   * (byte-identical). Ignored in `pixel` curveMode.
   */
  coverage?: GrayImage
  /**
   * Working pixels per source pixel (supersampling), 1 when absent. The curve
   * fit reads its tolerances, uncertainties and anti-aliasing allowances in
   * source pixels, so a ring traced on an enlarged image is fitted there —
   * scaled down by this, and its curves scaled back up.
   */
  scale?: number
}

export interface TraceMaskOptions extends TraceCurveOptions {
  turnPolicy: TurnPolicy
  /** Boundaries enclosing fewer pixels than this are dropped (specks & pinholes). */
  minArea: number
}

export interface TracedShape {
  /** Outer ring followed by its hole rings, evenodd semantics. */
  commands: PathCommand[]
  /** Enclosed pixel area of the outer ring. */
  area: number
  holeCount: number
}

/**
 * The polygon half of the chain for one ring, held so the curve half can be
 * re-fit without re-running the straightness DP. `polygon` is the adjusted
 * optimal polygon (Selinger §2.3.1, first vertex repeated as last) that the
 * `polygon` curveMode emits and that decides the corners; `geom` is the refined
 * ring geometry (sub-pixel, or the lattice ring) the multi-model run fitter
 * samples for `spline` mode; `vertices` are the optimal polygon's ascending
 * sample indices into `geom` (first repeated as last).
 */
export interface RingFit {
  polygon: FlatPoints
  geom: FlatPoints
  vertices: number[]
  /** Per-point positional uncertainty σ (px), parallel to `geom` (run-fit weight). */
  sigma: number[]
  /** Whether `geom` was snapped to a sub-pixel field (else the lattice ring). */
  refined: boolean
  /** Image extent (longer side, px) for the run fitter's λ; 0 when unknown. */
  extent: number
  /**
   * The observed coverage around a small refined ring, which a whole-ring
   * circle or ellipse must render no worse than the outline it replaces.
   */
  coverage?: CoveragePatch
  /**
   * The observed coverage around each stub a sharp tip may have left between
   * two neighbouring polygon vertices of a refined ring, by the stub's first
   * vertex, which a ring with only two corners must show the tip in before the
   * stub collapses into it.
   */
  tips?: TipCoverage[]
  /**
   * 1 for each ring point set back beneath a sheet painted above it: an edge of
   * them is where the sheet's cut runs, not one the drawing shows.
   */
  hidden?: Uint8Array
}

/**
 * Trace a binary mask into filled shapes: Potrace-chain quality curves per
 * boundary, holes grouped under their smallest enclosing shape.
 */
export function traceMask(mask: BinaryMask, opts: TraceMaskOptions): TracedShape[] {
  return shapesFromPaths(decomposeMask(mask, opts.turnPolicy, Math.max(1, opts.minArea)), opts)
}

/**
 * Decomposed crack paths → filled shapes: the curve chain per ring, holes
 * grouped under their smallest enclosing outer ring (evenodd), shapes ordered
 * by descending area. Decomposition depends only on the mask, the turn policy
 * and the area floor, so a caller that keeps the paths can re-run this alone
 * when only the curve options change.
 *
 * `polygons` are the adjusted polygons of `paths` (same length, same order) from
 * {@link ringPolygon}: supplying them skips the polygon stages, so a caller that
 * keeps them re-runs only smoothing and curve optimization. They must have been
 * built against the same sub-pixel field as `opts.coverage`.
 */
export function shapesFromPaths(
  paths: CrackPath[],
  opts: TraceCurveOptions,
  polygons?: readonly (RingFit | null)[],
): TracedShape[] {
  const commandsOf = (path: CrackPath, i: number): PathCommand[] =>
    polygons
      ? polygonToCommands(path.points, polygons[i], opts)
      : closedPathToCommands(path.points, opts)

  const outers: { area: number; commands: PathCommand[]; holes: PathCommand[][] }[] = []
  // Decomposition index → index in `outers`. Each hole carries the smallest
  // outer ring enclosing it, and an enclosing ring is always decomposed before
  // the paths it contains, so its entry is already in place here.
  const outerOf = new Int32Array(paths.length)
  for (let i = 0; i < paths.length; i++) {
    const path = paths[i]
    if (path.area > 0) {
      outerOf[i] = outers.length
      outers.push({
        area: path.area,
        commands: commandsOf(path, i),
        holes: [],
      })
    } else if (path.parent >= 0) {
      outers[outerOf[path.parent]].holes.push(commandsOf(path, i))
    }
  }

  const shapes: TracedShape[] = outers.map((o) => ({
    commands: o.commands.concat(...o.holes),
    area: o.area,
    holeCount: o.holes.length,
  }))
  shapes.sort((a, b) => b.area - a.area)
  return shapes
}

/**
 * Full curve chain for one closed crack ring: the polygon stages followed by the
 * curve stages. `field` (a color-boundary field for cutout loops) takes
 * precedence over the mode-level `coverage` (the bw threshold field).
 */
export function closedPathToCommands(
  ring: FlatPoints,
  opts: TraceCurveOptions,
  field?: SignedField,
): PathCommand[] {
  if (opts.curveMode === 'pixel') return pixelCommands(ring)
  return polygonToCommands(
    ring,
    ringPolygon(ring, field ?? opts.coverage, undefined, opts.scale),
    opts,
  )
}

/**
 * Share of its ring's area a ring's adjusted polygon has to keep to carry a
 * fit, the area read on the lattice or on the refined ring, whichever is less.
 */
const POLYGON_AREA_FLOOR = 0.75

/** Least level of the field, as a share of the full one, at which a pixel on the image's border is covered whole. */
const BORDER_WHOLE = 0.9

/**
 * The furthest point each point of the closed `ring` may draw an edge to, for one
 * that runs along a side of the image beside pixels covered whole to lie on that
 * side. Where the outline still crosses the outermost pixels, the point it leaves
 * the border at is the polygon's to find.
 */
function borderReach(ring: FlatPoints, field: SignedField): Int32Array {
  const n = ring.length >> 1
  const furthest = new Int32Array(n + 1).fill(n)
  const at = (i: number, axis: number): number => ring[(i % n) * 2 + axis]
  /** The pixel beside the step from point `i` along the side at `size` on `axis`, `depth` pixels inside it. */
  const beside = (i: number, axis: number, size: number, depth = 0): [number, number] => {
    const pixel: [number, number] = [
      Math.min(at(i, 0), at(i + 1, 0)),
      Math.min(at(i, 1), at(i + 1, 1)),
    ]
    pixel[axis] = size === 0 ? depth : size - 1 - depth
    return pixel
  }
  /**
   * Whether that step is beside a pixel covered whole: as much as the one inside
   * it where that shows less than the full level, as a dark gray does against a
   * threshold. A field that has no color across the edge to read such a pixel by
   * reads it by the one at the end of the stretch, `rim`.
   */
  const whole = (i: number, axis: number, size: number, rim: number): boolean => {
    const [x, y] = beside(i, axis, size)
    let level = field.at(x, y)
    if (field.along && Number.isNaN(field.uncertainty?.(x, y) ?? 0)) {
      const read = field.along(x, y, ...beside(rim, axis, size))
      if (!Number.isNaN(read)) level = read
    }
    const inside = field.at(...beside(i, axis, size, 1)) * Math.sign(level)
    return Math.abs(level) >= BORDER_WHOLE * (inside > 0 ? Math.min(0.5, inside) : 0.5)
  }
  for (const [axis, size] of [
    [0, 0],
    [0, field.width],
    [1, 0],
    [1, field.height],
  ]) {
    for (let from = 0; from < n; from++) {
      if (at(from, axis) !== size) continue
      let to = from
      while (to < n && at(to + 1, axis) === size) to++
      let first = from
      while (first < to && !whole(first, axis, size, from)) first++
      let last = to
      while (last > first && !whole(last - 1, axis, size, to - 1)) last--
      if (last > first) {
        for (let i = from - 1; i >= 0 && furthest[i] > first; i--) furthest[i] = first
        for (let i = from; i < last; i++) furthest[i] = Math.min(furthest[i], to)
      }
      from = to
    }
  }
  return furthest
}

/**
 * The polygon half of the chain for one closed ring (Selinger 2003, §2.2 +
 * §2.3.1): optimal polygon, then least-squares vertex adjustment, plus the
 * refined ring geometry the multi-model run fitter samples. The ring starts at a
 * guaranteed convex corner (decomposition invariant), so the cycle is linearized
 * there for the straightness/DP stages. Returns a {@link RingFit}, or `null` for
 * a ring too short to carry a polygon or one whose polygon draws its two sides
 * together (the caller falls back to the exact lattice path).
 *
 * With a `field`, the size of the image, an edge that runs along the image's border
 * lies on it (`borderReach`): one that ran aslant of it would show the color painted
 * beneath as a sliver between the two. A side that meets it there runs straight
 * to it ({@link sidesToBorder}).
 *
 * It depends on the ring, the optional sub-pixel `field` and `setback` only —
 * never on smoothing, curve optimization or the corner threshold — so a caller
 * may compute it once and re-fit it many times through {@link polygonToCommands}.
 *
 * `setback` (per ring point, with a `field`; {@link refineRingToField}) sets an
 * edge that runs hidden under a sheet painted above it back beneath that sheet.
 * Such a point is fitted no tighter than a lattice point — where it lies under
 * the sheet does not show — and stays out of the coverage patches, whose
 * observed edge is the sheet's own. `scale` is the working pixels per source
 * pixel the ring will be fitted at (1 when absent), which sizes the windows
 * around a possible tip's stub.
 */
export function ringPolygon(
  ring: FlatPoints,
  field?: GrayImage | SignedField,
  setback?: ArrayLike<number>,
  scale = 1,
): RingFit | null {
  // Extended array: append the start point so the DP sees an open anchored path.
  const ext = ring.slice()
  ext.push(ring[0], ring[1])

  const furthest = field && borderReach(ring, signedFieldOf(field))
  const lattice = optimalPolyline(ext, furthest)
  if (lattice.length < 4) return null

  // The optimal polygon picks vertices on the integer lattice (its straightness
  // analysis needs unit steps); sub-pixel refinement, searching along normals to
  // the polygon's edges, then feeds the moment sums, the vertex adjustment and
  // the run fitter's samples, so each fit tracks the true edge rather than the
  // staircase.
  const measured: number[] = []
  const geom = field ? refineRingToField(ext, field, lattice, setback, measured) : ext
  const sums = computeSums(geom)
  const vertexIdx = field ? sidesToBorder(ext, geom, sums, lattice, field) : lattice
  const polygon = adjustVertices(geom, sums, vertexIdx, true, field)
  if (field) {
    // The outline meets the border where its polygon does.
    vertexIdx.forEach((v, k) => {
      const [x, y] = [ext[v * 2], ext[v * 2 + 1]]
      if (x > 0 && y > 0 && x < field.width && y < field.height) return
      geom[v * 2] = polygon[k * 2]
      geom[v * 2 + 1] = polygon[k * 2 + 1]
    })
  }
  // A ring a pixel wide — a hairline, a stroke's counter — has its two sides
  // inside the straightness tube of the same lines, and the least-squares
  // vertices draw them together until the polygon encloses a fraction of the
  // ring; it keeps its exact lattice outline instead. A wider ring's polygon
  // runs through its samples and keeps their area within a few percent. The
  // ring's area is read both on the lattice and on the refined ring where a
  // field measured it, and the smaller one is the floor: a band the field
  // finds thinner than its pixels (an anti-aliased rim the label pass widened
  // into a ring of its own) keeps the polygon that follows the measurement
  // rather than drawing its pixels.
  const area = Math.min(Math.abs(signedAreaFlat(ring)), Math.abs(signedAreaFlat(geom)))
  if (Math.abs(signedAreaFlat(polygon)) < POLYGON_AREA_FLOOR * area) return null
  const sigma = ringSigmas(ext, geom, field !== undefined, vertexIdx, setback, measured)
  const extent = field ? Math.max(field.width, field.height) : 0
  const fit: RingFit = {
    polygon,
    geom,
    vertices: vertexIdx,
    sigma,
    refined: field !== undefined,
    extent,
  }
  if (!field) return fit
  if (setback) fit.hidden = Uint8Array.from(setback, (b) => (b === 0 ? 0 : 1))
  const measuredGeom = measuredOnly(ext, geom, setback)
  const coverage = coveragePatch(ext, measuredGeom, field)
  if (coverage) fit.coverage = coverage
  const windows = tipWindows(geom, vertexIdx, scale)
  const patches = coverageWindows(
    ext,
    measuredGeom,
    field,
    windows.map((t) => t.box),
  )
  const tips: TipCoverage[] = []
  windows.forEach(({ vertex, notch }, k) => {
    const patch = patches[k]
    if (patch) tips.push({ vertex, notch, patch })
  })
  if (tips.length > 0) fit.tips = tips
  return fit
}

/** Most distance (px) from the line through a side at which a refined point lies on it. */
const ON_SIDE = 0.25

/**
 * The polygon's `vertices` without the last bend of a side that runs straight into
 * the image's border. The lattice point where the ring reaches the border lies up to
 * a pixel off the side's line, so a short edge often leads from the line to it. The
 * bend goes where the ring's points along that edge lie on the side's line (`ON_SIDE`,
 * or half a pixel's width across the line for one still on the lattice) and the line
 * meets the border within `BORDER_SLIDE` of the lattice point.
 *
 * Only a side that meets an edge along the border runs on: two that meet at one
 * point of it would close the ring to a line. The ring's first vertex stays.
 */
function sidesToBorder(
  lattice: FlatPoints,
  geom: FlatPoints,
  sums: PathSums,
  vertices: number[],
  image: { width: number; height: number },
): number[] {
  const m = vertices.length - 1
  /** The sides of the image that lattice point `i` lies on, one bit each. */
  const borderOf = (i: number): number =>
    (lattice[i * 2] <= 0 ? 1 : lattice[i * 2] >= image.width ? 2 : 0) |
    (lattice[i * 2 + 1] <= 0 ? 4 : lattice[i * 2 + 1] >= image.height ? 8 : 0)
  /** Whether the side from point `a` to `b` runs on to point `end`, over those from `first` to `last`. */
  const runsOn = (a: number, b: number, end: number, first: number, last: number): boolean => {
    const { cx, cy, dx, dy } = pointSlope(geom, sums, a, b)
    const [ex, ey] = [lattice[end * 2], lattice[end * 2 + 1]]
    const slide =
      borderOf(end) < 4 ? cy + ((ex - cx) / dx) * dy - ey : cx + ((ey - cy) / dy) * dx - ex
    if (!(Math.abs(slide) <= BORDER_SLIDE)) return false
    const halfPixel = (Math.abs(dx) + Math.abs(dy)) / 2
    for (let i = first; i <= last; i++) {
      const moved = geom[i * 2] !== lattice[i * 2] || geom[i * 2 + 1] !== lattice[i * 2 + 1]
      const off = Math.abs((geom[i * 2 + 1] - cy) * dx - (geom[i * 2] - cx) * dy)
      if (off > (moved ? ON_SIDE : halfPixel)) return false
    }
    return true
  }
  const kept = vertices.map(() => true)
  let left = m
  for (let k = 0; k < m; k++) {
    const border = borderOf(vertices[k])
    if (border === 0) continue
    for (const dir of [-1, 1]) {
      const bend = (k + dir + m) % m
      if (left === 3 || bend === 0 || !kept[bend] || borderOf(vertices[bend]) !== 0) continue
      if ((borderOf(vertices[(k - dir + m) % m]) & border) === 0) continue
      // Vertex 0 comes again as the last one, so points ascend along both edges.
      const far = bend + dir
      const end = dir < 0 && k === 0 ? m : k
      const [from, to] = dir < 0 ? [far, bend] : [bend, far]
      const first = dir < 0 ? vertices[bend] : vertices[end] + 1
      const last = dir < 0 ? vertices[end] - 1 : vertices[bend]
      if (!runsOn(vertices[from], vertices[to], vertices[end], first, last)) continue
      kept[bend] = false
      left--
    }
  }
  return left === m ? vertices : vertices.filter((_, k) => kept[k])
}

/** `geom` with every set-back point returned to the lattice, so it reads as unmeasured. */
function measuredOnly(
  lattice: FlatPoints,
  geom: FlatPoints,
  setback: ArrayLike<number> | undefined,
): FlatPoints {
  if (!setback) return geom
  const m = setback.length
  const out = geom.slice()
  for (let i = 0; i < out.length >> 1; i++) {
    if (setback[i % m] === 0) continue
    out[i * 2] = lattice[i * 2]
    out[i * 2 + 1] = lattice[i * 2 + 1]
  }
  return out
}

/**
 * The curve half of the chain: a {@link RingFit} from {@link ringPolygon} →
 * commands under the curve settings. In `spline` mode each smooth run (the
 * refined ring points between two corners) is fitted directly to those points
 * by the multi-model run fitter (line / circular arc / G1 cubic, priced by
 * description length — Selinger 2003 §2.2 for the segmentation, inkvec for the
 * per-run fit), which carries none of Selinger's chord-adjustment bias. `polygon`
 * curveMode emits the adjusted polygon; `pixel` curveMode and a null fit emit the
 * exact rectilinear ring.
 */
export function polygonToCommands(
  ring: FlatPoints,
  fit: RingFit | null,
  opts: TraceCurveOptions,
): PathCommand[] {
  if (opts.curveMode === 'pixel' || fit === null) return pixelCommands(ring)

  const polygon = fit.polygon
  if (opts.curveMode === 'polygon') {
    const out: PathCommand[] = [{ type: 'M', x: polygon[0], y: polygon[1] }]
    // Last adjusted vertex duplicates the first — skip it.
    for (let i = 1; i < (polygon.length >> 1) - 1; i++) {
      out.push({ type: 'L', x: polygon[i * 2], y: polygon[i * 2 + 1] })
    }
    out.push({ type: 'Z' })
    return out
  }

  const scale = opts.scale ?? 1
  const toSource = (v: number): number => v / scale
  const commands = fitClosedRuns(
    scale === 1 ? fit.geom : fit.geom.map(toSource),
    fit.sigma,
    fit.vertices,
    scale === 1 ? polygon : polygon.map(toSource),
    {
      alphamax: (opts.smoothing * 4) / 3,
      cornerThreshold: opts.cornerThreshold,
      lambda: descriptionLambda(fit.extent / scale),
      tau: runTau(),
      band: runBand(opts.optTolerance),
      reach: mergeReach(opts.curveOptimize),
      stride: Math.round(candidateStride(opts.curveOptimize) * scale),
      extent: fit.extent / scale,
      coverage: fit.coverage && scale !== 1 ? { ...fit.coverage, unit: scale } : fit.coverage,
      tips:
        fit.tips && scale !== 1
          ? fit.tips.map((t) => ({ ...t, patch: { ...t.patch, unit: scale } }))
          : fit.tips,
      hidden: fit.hidden,
    },
  )
  // A ring too short for a meaningful run fit falls back to the exact lattice.
  if (!commands) return pixelCommands(ring)
  return scale === 1 ? commands : scalePathCommands(commands, scale)
}

/** Exact rectilinear ring (pixel mode): collinear lattice points collapsed. */
export function pixelCommands(ring: FlatPoints): PathCommand[] {
  const n = ring.length >> 1
  const out: PathCommand[] = []
  for (let i = 0; i < n; i++) {
    const prev = (i + n - 1) % n
    const next = (i + 1) % n
    const dx1 = ring[i * 2] - ring[prev * 2]
    const dy1 = ring[i * 2 + 1] - ring[prev * 2 + 1]
    const dx2 = ring[next * 2] - ring[i * 2]
    const dy2 = ring[next * 2 + 1] - ring[i * 2 + 1]
    if (dx1 * dy2 - dy1 * dx2 !== 0) {
      // Direction changes here — keep the point.
      if (out.length === 0) out.push({ type: 'M', x: ring[i * 2], y: ring[i * 2 + 1] })
      else out.push({ type: 'L', x: ring[i * 2], y: ring[i * 2 + 1] })
    }
  }
  if (out.length === 0) {
    // Degenerate ring (shouldn't happen for crack paths).
    out.push({ type: 'M', x: ring[0], y: ring[1] })
  }
  out.push({ type: 'Z' })
  return out
}
