import type { GrayImage } from '@trazor/core'
import { estimateNoise } from '@trazor/core'
import type { FlatPoints } from './paths'
import { positionSigma } from './planar/subpixel'

/**
 * A signed scalar field over the pixel grid, in [-0.5, 0.5]: positive on one
 * side of a boundary, negative on the other, zero at the true edge; magnitude
 * 0.5 is a fully saturated (non-anti-aliased) pixel. A `GrayImage` produced by
 * `signedThresholdField` is one such field; a color-boundary field
 * (`pairwiseField`) is another. `at(x, y)` reads the value at integer pixel
 * (x, y); callers clamp the coordinates.
 */
export interface SignedField {
  width: number
  height: number
  at(x: number, y: number): number
  /**
   * Coverage uncertainty of the value at integer pixel (x, y): the image noise
   * over the contrast of the two colors the pixel was unmixed between, in
   * coverage units; `NaN` where the value is not read from the image but filled
   * in (a pixel the field takes as fully inside or outside, or two coincident
   * colors). Absent, every value is taken as measured, and a refined point's
   * uncertainty is left to the caller.
   */
  uncertainty?(x: number, y: number): number
  /**
   * The value at integer pixel (x, y) unmixed between the two colors the field
   * reads pixel (rx, ry) between — a pixel beyond the rim read as that rim
   * pixel's edge would continue there; `NaN` where (rx, ry) is not read from
   * the image or the colors coincide.
   */
  along?(x: number, y: number, rx: number, ry: number): number
  /**
   * Whether the pixel at (x, y) is a blend of those two colors; one of another
   * shape is none, though `along` reads it between them all the same.
   */
  blends?(x: number, y: number, rx: number, ry: number): boolean
  /**
   * Whether pixel (x, y), outside the boundary, holds a label painted more
   * than one stacked layer below the one inside: a layer painted between the
   * two may then run its own edge beneath this one, set back from the lattice.
   * Absent, no edge is.
   */
  underlaid?(x: number, y: number): boolean
}

/**
 * Signed color-boundary field between two region colors, in [-0.5, 0.5]:
 * negative deep in `left`, positive deep in `right`, zero where the pixel is the
 * 50% mix of the two — the true anti-aliased edge between two flat regions. The
 * mix is inverted in encoded sRGB with {@link coverageOf}, the space a
 * rasterizer blends an anti-aliased edge in (SVG's `color-interpolation: sRGB`,
 * canvas, Skia, Cairo), so the recovered edge is exact; a perceptual space would
 * bend the mixing line and shift it. An anti-aliased rim pixel reads an
 * intermediate value, a fully saturated interior pixel reads ±0.5, so a hard
 * color edge (no intermediate sample) is left on the lattice exactly like a hard
 * threshold edge is; two coincident colors carry no edge and read as all-zero
 * (no refinement). `pixels` is the working image's RGBA bytes; `palette` is the
 * per-label RGB (interleaved), indexed by the `left`/`right` labels.
 */
export function pairwiseField(
  pixels: Uint8ClampedArray,
  palette: Uint8Array,
  width: number,
  height: number,
  left: number,
  right: number,
): SignedField {
  const li = left * 3
  const ri = right * 3
  return {
    width,
    height,
    at(x: number, y: number): number {
      // Coverage of the right side against the left, centered: −0.5 deep in
      // `left`, +0.5 deep in `right`, 0 at the 50% mix. −1 (coincident colors)
      // reads 0, so the field is flat and refineRingToField leaves the edge.
      const c = coverageOf(pixels, (y * width + x) * 4, palette, ri, li)
      return c < 0 ? 0 : c - 0.5
    },
  }
}

/**
 * A field sample this close to ±0.5 is a fully inside/outside pixel: `layerField`
 * treats the exterior rim as covered only where the alpha coverage is not yet
 * saturated.
 */
const SATURATED = 0.4999
/** Clamp for a single point's sub-pixel displacement along the normal (px). */
const MAX_SHIFT = 1.0
/** Largest positional uncertainty (px) a refined point is given (inkvec `vertex_sigma`'s clamp). */
const MAX_POINT_SIGMA = 2
/**
 * Positional σ (px) under which a point the search moved has located its edge:
 * tighter than the ½ px a lattice point carries.
 */
const LOCATED_SIGMA = 0.5
/**
 * Most points in a row the search could not place, between two that located
 * the edge, held at its reach: the corners of one staircase step (a step of
 * up to three pixels, a slope down to a third).
 */
const STEP_RUN = 3
/**
 * Most points in a row the search could not place held at its reach where the
 * edge its neighbours located runs straight across them: the corners of a
 * longer step, a slope down to a seventh.
 */
const LONG_RUN = 7
/** Points searched to either side for the located points a point's crossing is checked against. */
const LINE_REACH = 4
/** Largest distance (px) from the line through two located points at which a point lies on their edge. */
const ON_LINE = 0.5
/**
 * A coverage this close to 0 or 1 is a fully outside/inside pixel that carries no
 * sub-pixel information: a hard edge shows only these, and moving a point off the
 * lattice with no anti-aliased evidence would only bend the straight runs that
 * meet it. A point moves only when it has at least one partial (anti-aliased)
 * pixel to read the crossing from.
 */
const PARTIAL_LO = 0.03
const PARTIAL_HI = 0.97

/**
 * Cosine of the turn (45°) past which an optimal-polygon vertex is a corner for
 * the tangent estimate: each of its edges keeps its own direction up to it.
 */
const SMOOTH_TURN_COS = Math.cos(Math.PI / 4)

/** Nudge (px) that breaks a probe's tie on a pixel boundary away from the probed point. */
const TIE_NUDGE = 1e-6

/**
 * Move each lattice boundary point onto the coverage = ½ level set of a signed
 * field, by searching along the local boundary normal for the position where the
 * coverage the image reads crosses one half — the true anti-aliased edge (inkvec
 * stage 07 `refine_subpixel`, `crates/inkvec-trace/src/planar.rs`; see
 * docs/REFERENCES.md). The field is centered coverage in [-0.5, 0.5]: positive
 * inside a region, negative outside, ±0.5 a fully saturated pixel, intermediate
 * an anti-aliased one; `a = value + ½` is the observed coverage.
 *
 * With the optimal polygon's `vertices` (ascending indices into `ring`), a
 * point's tangent is the direction of the polygon edge it lies on, turning
 * towards each end's vertex direction (the bisector of a vertex's two edges, or
 * the edge's own direction next to a corner); without them it is estimated from
 * the point's two neighbours (cyclic on a closed ring, clamped on an open chain).
 * The normal is perpendicular to the tangent.
 * Coverage is probed at the pixel centres nearest ±1, ±½, 0 pixels along the
 * normal; the two probes that bracket the ½ crossing locate the edge. Where the
 * profile is a clean step (saturates on both sides, monotone) a single partial
 * pixel inverts through the exact half-plane coverage of a unit square
 * ({@link edgeOffset}), which — unlike a bilinear root-find between pixel centres
 * — carries no bias towards the ½ grid; otherwise a root-find along the normal
 * takes the crossing nearest the point among those running the way coverage
 * steps across it (across a thin line both of its edges fall inside the span).
 * A point is left in place on the image border, where no probe is partial (a
 * hard edge), or where the profile never crosses ½.
 *
 * This de-staircases an anti-aliased edge before the polygon, vertex-adjustment
 * and run-fitting stages read it: on a straight run every point shifts by the
 * same sub-pixel offset (the edge slides to its true position). Omitting the
 * field leaves the exact lattice geometry (the caller passes none).
 *
 * `setback`, per ring point, is a signed distance added along the same normal
 * after the search — positive towards the pixel on the right of the walk (y
 * down) — so an edge that runs hidden under a sheet painted above it follows the
 * sheet's true edge at a fixed depth beneath it. A point on the image border
 * stays put.
 *
 * A field that tells its measured values from the ones it fills in
 * ({@link SignedField.uncertainty}) moves a point only where the image shows a
 * ½ crossing at it: the two pixels nearest the point across the boundary, both
 * measured and both partial, must not read coverage on the same side of ½. Two
 * such pixels on one side are a ramp the label boundary cut through away from
 * its ½ level — a soft color band split into flat ones — whose saturated ends
 * are only the values filled in beyond the rim, and a move there would trace
 * the label's staircase as an edge. Such a field also gives each point whose
 * two nearest pixels it measured a positional uncertainty in `sigma` (per ring
 * point, `NaN` otherwise): the coverage uncertainty over the coverage change
 * per pixel between those two pixels, in quadrature with the level set's model
 * error (inkvec `CoverageField::position_sigma`), so a point on a soft edge is
 * held loosely and one on a crisp edge tightly; a refused point's adds the
 * distance to the ½ level the ramp extrapolates to, up to the search's one
 * pixel of reach. A point inside an edge of the optimal polygon whose probes
 * read partial coverage but none across ½, between two neighbours the search
 * moved onto the edge at a σ under {@link LOCATED_SIGMA}, is a staircase corner
 * the label pass put past the reach of the edge its neighbours located: it
 * stays in place at σ the full reach, so a fit follows its neighbours rather
 * than turning out to it. So do up to {@link LONG_RUN} such corners in a row
 * where the next located point beyond each neighbour lies on the line through
 * the two, and a run closed by a neighbour moved through a value the field
 * filled in (no σ of its own) that lies on the line through the nearest
 * points measured on either side — that neighbour then held as tightly as
 * they are, or as its distance from their line — except where the field
 * reports the pixel outside the corner {@link SignedField.underlaid}.
 */
export function refineRingToField(
  ring: FlatPoints,
  field: GrayImage | SignedField,
  vertices?: readonly number[],
  setback?: ArrayLike<number>,
  sigma?: number[],
): FlatPoints {
  const w = field.width
  const h = field.height
  const data = 'data' in field ? field.data : null
  const signed = data === null ? (field as SignedField) : undefined
  const uncertainty = signed?.uncertainty?.bind(signed)
  const along = signed?.along?.bind(signed)
  const underlaid = signed?.underlaid?.bind(signed)
  const measure: PointMeasure | undefined = uncertainty
    ? { uncertainty, along, sigma: Number.NaN, refused: false, beyond: false }
    : undefined
  /** Centered field value at integer pixel (x, y), coordinates clamped to grid. */
  const at = (x: number, y: number): number => {
    const cx = x < 0 ? 0 : x >= w ? w - 1 : x
    const cy = y < 0 ? 0 : y >= h ? h - 1 : y
    return data !== null ? data[cy * w + cx] : (field as SignedField).at(cx, cy)
  }
  /** Observed coverage in [0, 1] bilinearly sampled at corner-space position (X, Y). */
  const coverageAt = (px: number, py: number): number => {
    // Field samples sit at pixel centres, one corner-space unit apart, offset ½.
    const fx = px - 0.5
    const fy = py - 0.5
    const x0 = Math.floor(fx)
    const y0 = Math.floor(fy)
    const tx = fx - x0
    const ty = fy - y0
    const v =
      at(x0, y0) * (1 - tx) * (1 - ty) +
      at(x0 + 1, y0) * tx * (1 - ty) +
      at(x0, y0 + 1) * (1 - tx) * ty +
      at(x0 + 1, y0 + 1) * tx * ty
    const a = v + 0.5
    return a < 0 ? 0 : a > 1 ? 1 : a
  }

  const n = ring.length >> 1
  // A closed ring repeats its first point as its last; its neighbours wrap.
  const closed = n > 2 && ring[0] === ring[(n - 1) * 2] && ring[1] === ring[(n - 1) * 2 + 1]
  const period = closed ? n - 1 : n
  const neighbor = (i: number): number =>
    closed ? ((i % period) + period) % period : i < 0 ? 0 : i >= n ? n - 1 : i

  // On a pixel staircase the two lattice neighbours only ever point along an
  // axis or a diagonal, so a normal read from them searches across a slanted
  // edge at the wrong angle and inverts its coverage through the wrong
  // unit-square profile (0.2 px off on a 68° edge). The optimal polygon's edge
  // through the point has the edge's own direction.
  const edgeOf: Int32Array | null = vertices && vertices.length >= 2 ? new Int32Array(n) : null
  const edgeDir: number[] = []
  if (edgeOf !== null && vertices) {
    const last = vertices.length - 1
    for (let k = 0; k < last; k++) {
      const a = vertices[k]
      const b = vertices[k + 1]
      const dx = ring[b * 2] - ring[a * 2]
      const dy = ring[b * 2 + 1] - ring[a * 2 + 1]
      const l = Math.hypot(dx, dy) || 1
      edgeDir.push(dx / l, dy / l)
      for (let i = a; i < b && i < n; i++) edgeOf[i] = k
    }
    for (let i = vertices[last]; i < n; i++) edgeOf[i] = last - 1
  }
  const edges = edgeDir.length >> 1
  /** Direction at polygon vertex `k`: its two edges' bisector when it turns gently, else null. */
  const vertexDir = (k: number): [number, number] | null => {
    const kin = k === 0 ? (closed ? edges - 1 : -1) : k - 1
    const kout = k === edges ? (closed ? 0 : -1) : k
    if (kin < 0 || kout < 0) return null
    const ax = edgeDir[kin * 2]
    const ay = edgeDir[kin * 2 + 1]
    const bx = edgeDir[kout * 2]
    const by = edgeDir[kout * 2 + 1]
    if (ax * bx + ay * by < SMOOTH_TURN_COS) return null
    const x = ax + bx
    const y = ay + by
    const l = Math.hypot(x, y)
    return l < 1e-12 ? null : [x / l, y / l]
  }
  /**
   * Tangent at sample `i` of polygon edge k. Along the edge the true tangent
   * turns from one vertex's direction to the next — on an arc the chord is the
   * tangent only at its middle, up to half the turn off at its ends — so the
   * angle is interpolated between the two vertex directions.
   */
  const edgeTangent = (
    i: number,
    polygon: readonly number[],
    edgeIndex: Int32Array,
  ): [number, number] => {
    const k = edgeIndex[i]
    const ex = edgeDir[k * 2]
    const ey = edgeDir[k * 2 + 1]
    if (edges < 2) return [ex, ey]
    const a = polygon[k]
    const b = polygon[k + 1]
    const t = b > a ? (i - a) / (b - a) : 0
    const d0 = vertexDir(k) ?? [ex, ey]
    const d1 = vertexDir(k + 1) ?? [ex, ey]
    const a0 = Math.atan2(d0[1], d0[0])
    let da = Math.atan2(d1[1], d1[0]) - a0
    while (da > Math.PI) da -= 2 * Math.PI
    while (da < -Math.PI) da += 2 * Math.PI
    const ang = a0 + da * t
    return [Math.cos(ang), Math.sin(ang)]
  }

  const out: FlatPoints = new Array(ring.length)
  if (sigma) sigma.length = n
  // Points left in place whose ½ level lies past the search's reach, and the
  // points the field refused.
  const beyond = new Uint8Array(n)
  const refused = new Uint8Array(n)
  const under = new Uint8Array(n)
  let anyBeyond = false
  for (let i = 0; i < n; i++) {
    const px = ring[i * 2]
    const py = ring[i * 2 + 1]
    out[i * 2] = px
    out[i * 2 + 1] = py
    if (sigma) sigma[i] = Number.NaN
    // Pin the image border so a clipped straight edge is not pulled inward.
    if (px <= 0 || py <= 0 || px >= w || py >= h) continue

    let tanx: number
    let tany: number
    if (edgeOf !== null && vertices) {
      ;[tanx, tany] = edgeTangent(i, vertices, edgeOf)
    } else {
      const ia = neighbor(i - 1)
      const ib = neighbor(i + 1)
      tanx = ring[ib * 2] - ring[ia * 2]
      tany = ring[ib * 2 + 1] - ring[ia * 2 + 1]
    }
    const tl = Math.hypot(tanx, tany)
    if (tl < 1e-9) continue
    const nx = -tany / tl
    const ny = tanx / tl
    if (measure) {
      measure.sigma = Number.NaN
      measure.refused = false
      measure.beyond = false
    }
    const shift = solveNormal(coverageAt, px, py, nx, ny, w, h, measure)
    // A point the search moved keeps the σ it was measured at, a point the
    // field refused keeps the σ of its distance to the ½ level; one left in
    // place otherwise (a hard edge on the lattice) has none of its own.
    if (sigma && measure && ((shift !== null && shift !== 0) || measure.refused)) {
      sigma[i] = measure.sigma
    }
    if (measure?.beyond) {
      beyond[i] = 1
      anyBeyond = true
    }
    if (measure?.refused) refused[i] = 1
    if (underlaid) {
      const ox = Math.round(px - nx * 0.5 - 0.5)
      const oy = Math.round(py - ny * 0.5 - 0.5)
      if (ox >= 0 && oy >= 0 && ox < w && oy < h && underlaid(ox, oy)) under[i] = 1
    }
    const back = setback ? setback[i % period] : 0
    if (shift === null && back === 0) continue
    const move = (shift ?? 0) + back
    out[i * 2] = px + nx * move
    out[i * 2 + 1] = py + ny * move
  }
  if (sigma && vertices && anyBeyond) {
    // The corners of a staircase step along a polygon edge — up to STEP_RUN
    // points in a row the search could not place, between two neighbours that
    // located the edge, or up to LONG_RUN where that edge runs straight across
    // them — are held at the search's reach. A point whose probes read partial
    // coverage is no hard edge on the grid: one not held so is held at least
    // as loosely as a lattice point.
    const isVertex = new Uint8Array(n)
    for (const v of vertices) if (v < n) isVertex[v] = 1
    const moved = (j: number): boolean =>
      out[j * 2] !== ring[j * 2] || out[j * 2 + 1] !== ring[j * 2 + 1]
    const measuredOn = (j: number): boolean => moved(j) && sigma[j] < LOCATED_SIGMA
    // A point moved through a value the field filled in carries no σ of its
    // own; it located the edge as well where it lies on the line through the
    // nearest points measured on it to either side, and closing a run it is
    // held as tightly as the looser of them, or its distance from that line.
    const agreed = new Float64Array(n).fill(Number.NaN)
    for (let j = 0; j < n; j++) {
      if (!moved(j) || !Number.isNaN(sigma[j])) continue
      let a = -1
      for (let k = 1; k <= LINE_REACH && a < 0; k++) {
        if (measuredOn(neighbor(j - k))) a = neighbor(j - k)
      }
      let b = -1
      for (let k = 1; k <= LINE_REACH && b < 0; k++) {
        if (measuredOn(neighbor(j + k))) b = neighbor(j + k)
      }
      if (a < 0 || b < 0 || a === b) continue
      const dx = out[b * 2] - out[a * 2]
      const dy = out[b * 2 + 1] - out[a * 2 + 1]
      const l = Math.hypot(dx, dy)
      if (l < 1e-9) continue
      const off = ((out[j * 2] - out[a * 2]) * dy - (out[j * 2 + 1] - out[a * 2 + 1]) * dx) / l
      if (Math.abs(off) <= ON_LINE) {
        agreed[j] = Math.max(sigma[a], sigma[b], Math.abs(off))
      }
    }
    const located = (j: number): boolean => measuredOn(j) || !Number.isNaN(agreed[j])
    const unplaced = (j: number): boolean =>
      isVertex[j] === 0 && !moved(j) && (beyond[j] === 1 || refused[j] === 1)
    /** The nearest located point beyond `j`, `dir` (±1) the way away from the run it closes. */
    const outer = (j: number, dir: number): number => {
      for (let k = 1; k <= LINE_REACH; k++) {
        const q = neighbor(j + dir * k)
        if (located(q)) return q
      }
      return -1
    }
    /**
     * Whether the edge runs straight across the run between located `a` and
     * `b`: the next located point beyond each lies on the line through the two.
     */
    const straightAcross = (a: number, b: number): boolean => {
      const a2 = outer(a, -1)
      const b2 = outer(b, 1)
      if (a2 < 0 || b2 < 0) return false
      const dx = out[b * 2] - out[a * 2]
      const dy = out[b * 2 + 1] - out[a * 2 + 1]
      const l = Math.hypot(dx, dy)
      if (l < 1e-9) return false
      const off = (j: number): number =>
        Math.abs((out[j * 2] - out[a * 2]) * dy - (out[j * 2 + 1] - out[a * 2 + 1]) * dx) / l
      return off(a2) <= ON_LINE && off(b2) <= ON_LINE
    }
    const held: number[] = []
    const ends = new Set<number>()
    for (let i = 0; i < n; i++) {
      if (beyond[i] === 0 || isVertex[i] === 1) continue
      let back = 0
      while (back < LONG_RUN && unplaced(neighbor(i - back - 1))) back++
      let ahead = 0
      while (ahead < LONG_RUN && unplaced(neighbor(i + ahead + 1))) ahead++
      const a = neighbor(i - back - 1)
      const b = neighbor(i + ahead + 1)
      if (back + ahead >= LONG_RUN) continue
      if (back + ahead >= STEP_RUN || !measuredOn(a) || !measuredOn(b)) {
        // A longer run, or one closed by a point moved through a filled
        // value, only where no layer painted below can run its own edge, set
        // back from the lattice, beneath this one: a fit along the located
        // edge would leave that edge showing.
        if (under[i] === 1 || !located(a) || !located(b)) continue
        if (back + ahead >= STEP_RUN && !straightAcross(a, b)) continue
      }
      held.push(i)
      ends.add(a)
      ends.add(b)
    }
    for (const j of ends) if (!Number.isNaN(agreed[j])) sigma[j] = agreed[j]
    for (const i of held) sigma[i] = MAX_SHIFT
    for (let i = 0; i < n; i++) {
      if (beyond[i] === 1 && !(sigma[i] >= LOCATED_SIGMA)) sigma[i] = LOCATED_SIGMA
    }
  }
  return out
}

/**
 * Whether the two probed pixels nearest a point, one on either side of it,
 * leave a ½ crossing possible there, and the point's positional σ in
 * `measure.sigma` (`NaN` unless the field measured both). Two measured partial
 * pixels reading coverage on the same side of ½ are a ramp the label boundary
 * cut through away from its ½ level — a soft color band split into flat ones,
 * whose saturated ends are only the values filled in beyond the rim — so the
 * point is refused, at σ the distance to that level as the ramp extrapolates
 * it, `|½ − ā| / g`, in quadrature with the coverage's own and at most the
 * search's reach ({@link MAX_SHIFT}: the probes say nothing of a level further
 * off, and a looser point lets the fit pull a layer clear of the one beside it,
 * opening a sliver between them) — unless a measured
 * probe past them, or the pixel past the nearer one read between the same two
 * colors ({@link SignedField.along}), crosses ½: then the image does show the
 * edge within the search, a step the working image's enlargement or the
 * anti-aliasing spread over several pixels.
 * Otherwise σ is the position uncertainty of the coverage step `g` between the
 * two.
 */
function measuredCrossing(
  measure: PointMeasure,
  at: { px: number; py: number; nx: number; ny: number; w: number; h: number },
  a: readonly number[],
  u: readonly number[],
  pix: readonly number[],
  order: readonly number[],
): boolean {
  measure.sigma = Number.NaN
  let lo = -1
  let hi = -1
  for (let k = 0; k < u.length; k++) {
    if (u[k] < 0) lo = k
    else if (u[k] > 0 && hi < 0) hi = k
  }
  if (lo < 0 || hi < 0) return true
  const uLo = measure.uncertainty(pix[order[lo] * 2], pix[order[lo] * 2 + 1])
  const uHi = measure.uncertainty(pix[order[hi] * 2], pix[order[hi] * 2 + 1])
  if (Number.isNaN(uLo) || Number.isNaN(uHi)) return true
  const gradient = Math.abs(a[hi] - a[lo]) / (u[hi] - u[lo])
  measure.sigma = Math.min(positionSigma(Math.max(uLo, uHi), gradient), MAX_POINT_SIGMA)
  const partialLo = a[lo] > PARTIAL_LO && a[lo] < PARTIAL_HI
  const partialHi = a[hi] > PARTIAL_LO && a[hi] < PARTIAL_HI
  if (!partialLo || !partialHi || (a[lo] - 0.5) * (a[hi] - 0.5) <= 0) return true
  // The ½ level lies beyond the one of the two nearer to it; the pixel past
  // that one, read as its edge would continue, shows whether the ramp reaches
  // it within the search.
  const towardHi = a[lo] < 0.5 ? a[hi] >= a[lo] : a[hi] <= a[lo]
  const near = towardHi ? hi : lo
  for (let k = towardHi ? hi + 1 : lo - 1; k >= 0 && k < u.length; k += towardHi ? 1 : -1) {
    const measured = !Number.isNaN(measure.uncertainty(pix[order[k] * 2], pix[order[k] * 2 + 1]))
    if (measured && (a[k] - 0.5) * (a[near] - 0.5) <= 0) return true
  }
  if (measure.along) {
    // The pixel centre a pixel further along the normal than the nearer one's.
    const nearX = pix[order[near] * 2]
    const nearY = pix[order[near] * 2 + 1]
    const ahead = u[near] + (towardHi ? 1 : -1)
    const ix = Math.round(at.px + at.nx * ahead - 0.5)
    const iy = Math.round(at.py + at.ny * ahead - 0.5)
    if ((ix !== nearX || iy !== nearY) && ix >= 0 && iy >= 0 && ix < at.w && iy < at.h) {
      const v = measure.along(ix, iy, nearX, nearY) + 0.5
      if ((v - 0.5) * (a[near] - 0.5) <= 0) return true
    }
  }
  const away = Math.abs(0.5 - 0.5 * (a[lo] + a[hi])) / Math.max(gradient, 1e-6)
  measure.sigma = Math.min(Math.hypot(away, measure.sigma), MAX_SHIFT)
  measure.refused = true
  return false
}

/** Whether some probed coverage lies on each side of ½. */
function crossesHalf(a: readonly number[]): boolean {
  let below = false
  let above = false
  for (const v of a) {
    if (v < 0.5) below = true
    else if (v > 0.5) above = true
  }
  return below && above
}

/**
 * The probed coverage `a` (sorted along the normal by `order`) with each value
 * the field filled in, next to a measured probe, read between that probe's two
 * colors as its edge would continue there ({@link SignedField.along}); null
 * when none could be read.
 */
function continuedCoverage(
  measure: PointMeasure,
  a: readonly number[],
  pix: readonly number[],
  order: readonly number[],
): number[] | null {
  const along = measure.along
  if (!along) return null
  const at = (k: number): [number, number] => [pix[order[k] * 2], pix[order[k] * 2 + 1]]
  const measured = (k: number): boolean => !Number.isNaN(measure.uncertainty(...at(k)))
  const out = a.slice()
  let read = false
  for (let k = 0; k < a.length; k++) {
    if (measured(k)) continue
    const r = k > 0 && measured(k - 1) ? k - 1 : k + 1 < a.length && measured(k + 1) ? k + 1 : -1
    if (r < 0) continue
    const v = along(...at(k), ...at(r))
    if (Number.isNaN(v)) continue
    const c = v + 0.5
    out[k] = c < 0 ? 0 : c > 1 ? 1 : c
    read = true
  }
  return read ? out : null
}

/**
 * Distance from the centre of a pixel with coverage `a` to a straight edge cut
 * through it, signed towards the side where coverage falls — the exact inverse of
 * a unit square's half-plane coverage, with `(na, nb)` the sorted magnitudes of
 * the (unit) edge normal (inkvec `edge_offset`, `planar.rs`). Exact for an
 * axis-aligned edge and, through the quadratic branch, for a slanted one, where a
 * linear chord rule reads a 90%-covered pixel's edge ~0.18 px too far out.
 */
function edgeOffset(a: number, na: number, nb: number): number {
  const hi = a >= 0.5 ? a : 1 - a
  const s = a >= 0.5 ? 1 : -1
  const d1 = 0.5 * (na - nb)
  const d2 = 0.5 * (na + nb)
  const d =
    hi - 0.5 <= d1 / na ? (hi - 0.5) * na : d2 - Math.sqrt(Math.max(0, 2 * na * nb * (1 - hi)))
  return s * d
}

/**
 * What a field with measured values ({@link SignedField.uncertainty}) adds to
 * one point's search: the per-pixel coverage uncertainty it reads, and the
 * positional σ the search leaves for a point it moves (`NaN` when the two
 * pixels nearest the point are not both measured).
 */
interface PointMeasure {
  uncertainty: (x: number, y: number) => number
  along?: (x: number, y: number, rx: number, ry: number) => number
  sigma: number
  /** Whether the search refused the point: no ½ crossing the image shows at it. */
  refused: boolean
  /** Whether the probes read partial coverage but none across ½: the ½ level lies past the search's reach. */
  beyond: boolean
}

/**
 * Search along the normal (nx, ny) from point (px, py) for the coverage = ½
 * crossing, returning the signed offset along the normal in [-1, 1] px, or `null`
 * to leave the point where it is. inkvec `refine_subpixel`'s per-point search
 * (`planar.rs`): probe coverage at the pixel centres nearest ±1, ±½, 0 px along
 * the normal, bracket the ½ crossing, and invert a clean step exactly. With
 * `measure`, the two probed pixels nearest the point on either side decide
 * whether the image shows a crossing here at all, and set its σ; a point left
 * in place whose probes all read on one side of ½ is marked `beyond`
 * ({@link refineRingToField}).
 */
function solveNormal(
  coverageAt: (px: number, py: number) => number,
  px: number,
  py: number,
  nx: number,
  ny: number,
  w: number,
  h: number,
  measure?: PointMeasure,
): number | null {
  const ax = Math.abs(nx)
  const ay = Math.abs(ny)
  const na = ax >= ay ? ax : ay
  const nb = ax >= ay ? ay : ax
  // Probe coverage at the pixel centre containing each offset along the normal.
  const us: number[] = []
  const as: number[] = []
  const pix: number[] = []
  for (const u of [-1, -0.5, 0, 0.5, 1]) {
    // A lattice point ±1 px along an axis-aligned normal lands on a pixel
    // boundary; the tie breaks away from the point, onto the pixel beyond the
    // offset, so an edge facing −x or −y is probed like one facing +x or +y and
    // both reach the saturated pixel outside them that the clean-step inversion
    // needs.
    const ix = Math.round(px + nx * u + TIE_NUDGE * nx * Math.sign(u) - 0.5)
    const iy = Math.round(py + ny * u + TIE_NUDGE * ny * Math.sign(u) - 0.5)
    if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue
    const cx = ix + 0.5
    const cy = iy + 0.5
    const uc = (cx - px) * nx + (cy - py) * ny
    let dup = false
    for (let k = 0; k < us.length; k++) if (Math.abs(us[k] - uc) < 1e-9) dup = true
    if (dup) continue
    us.push(uc)
    as.push(coverageAt(cx, cy))
    pix.push(ix, iy)
  }
  // Sort by signed offset along the normal.
  const order = us.map((_, k) => k).toSorted((p, q) => us[p] - us[q])
  const u = order.map((k) => us[k])
  const a = order.map((k) => as[k])
  const m = u.length
  if (m < 2) return null
  // A point moves only with anti-aliased evidence: at least one partial pixel.
  let anyPartial = false
  for (const av of a) if (av > PARTIAL_LO && av < PARTIAL_HI) anyPartial = true
  if (!anyPartial) return null
  // Direction coverage grows along the normal.
  let dir = 0
  if (u[m - 1] > u[0] && Math.abs(a[m - 1] - a[0]) > 0.05) dir = Math.sign(a[m - 1] - a[0])

  if (measure && !measuredCrossing(measure, { px, py, nx, ny, w, h }, a, u, pix, order)) return null
  // A crossing only the values filled in beyond the rim make is none: read as
  // the measured pixel beside them would continue (`along`), they may stay on
  // its side of ½ — the inside of a soft line the label pass widened past its
  // ½ level, which the field takes as fully covered.
  if (measure?.along && crossesHalf(a)) {
    const continued = continuedCoverage(measure, a, pix, order)
    if (continued && !crossesHalf(continued)) {
      measure.beyond = true
      return null
    }
  }

  const partial = (v: number): boolean => v > PARTIAL_LO && v < PARTIAL_HI
  let hit: number | null = null
  if (dir !== 0) {
    for (let k = 0; k < m - 1; k++) {
      const a0 = a[k]
      const a1 = a[k + 1]
      if ((a0 - 0.5) * (a1 - 0.5) <= 0 && Math.abs(a1 - a0) > 1e-9) {
        if (partial(a0) && partial(a1)) hit = u[k] + ((u[k + 1] - u[k]) * (0.5 - a0)) / (a1 - a0)
        else if (partial(a0)) hit = u[k] - dir * edgeOffset(a0, na, nb)
        else if (partial(a1)) hit = u[k + 1] - dir * edgeOffset(a1, na, nb)
        else hit = 0.5 * (u[k] + u[k + 1])
        break
      }
    }
  }

  // The exact step inversion is trusted only for a clean step: saturating on both
  // sides within the probe span and monotone (a thin ridge saturates at both ends
  // like a step but reading it as one throws the point out). Otherwise root-find
  // the ½ crossing along the normal.
  let inc = true
  let dec = true
  for (let k = 1; k < m; k++) {
    if (a[k] < a[k - 1] - 0.05) inc = false
    if (a[k] > a[k - 1] + 0.05) dec = false
  }
  let min = 1
  let max = 0
  for (const av of a) {
    if (av < min) min = av
    if (av > max) max = av
  }
  const stepLike = m >= 3 && (inc || dec) && min < 0.12 && max > 0.88
  if (!stepLike) {
    // A thin feature — a line a pixel or two wide, a narrow gap — puts both of
    // its edges inside the search span, so the scan meets two crossings, and the
    // edge this point lies on is the one nearer it that coverage crosses the way
    // it steps across the point (the probes nearest it on either side). The
    // first one met from −1 is as often the far edge: a point that takes it
    // jumps across the feature, the two sides of a thin line leapfrog each
    // other, and the fit through them loops into beads.
    hit = null
    let lo = -1
    let hi = -1
    for (let k = 0; k < m; k++) {
      if (u[k] < 0) lo = k
      else if (hi < 0) hi = k
    }
    const across =
      lo >= 0 && hi >= 0 && Math.abs(a[hi] - a[lo]) > 0.05 ? Math.sign(a[hi] - a[lo]) : 0
    const STEPS = 9
    let prevU = 0
    let prevA = 0
    let havePrev = false
    for (let s = 0; s <= STEPS; s++) {
      const uu = -1 + (2 * s) / STEPS
      const cov = coverageAt(px + nx * uu, py + ny * uu)
      if (
        havePrev &&
        (prevA - 0.5) * (cov - 0.5) <= 0 &&
        Math.abs(cov - prevA) > 1e-9 &&
        (across === 0 || Math.sign(cov - prevA) === across)
      ) {
        const crossing = prevU + ((uu - prevU) * (0.5 - prevA)) / (cov - prevA)
        if (hit === null || Math.abs(crossing) < Math.abs(hit)) hit = crossing
      }
      prevU = uu
      prevA = cov
      havePrev = true
    }
  }
  if (hit === null) {
    if (measure) measure.beyond = a.every((v) => v < 0.5) || a.every((v) => v > 0.5)
    return null
  }
  return hit > MAX_SHIFT ? MAX_SHIFT : hit < -MAX_SHIFT ? -MAX_SHIFT : hit
}

/** {@link estimateNoise} of each working image a layer field reads, by its pixel buffer. */
const noiseByPixels = new WeakMap<Uint8ClampedArray, number>()

/**
 * Per-channel noise of an RGBA image in encoded sRGB units (0–1):
 * {@link estimateNoise} of its Rec. 709 luma composited over white, computed
 * once per pixel buffer.
 */
function imageNoiseOf(pixels: Uint8ClampedArray, w: number, h: number): number {
  let noise = noiseByPixels.get(pixels)
  if (noise === undefined) {
    const gray = new Float32Array(w * h)
    for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
      const a = pixels[p + 3] / 255
      const luma = (0.2126 * pixels[p] + 0.7152 * pixels[p + 1] + 0.0722 * pixels[p + 2]) / 255
      gray[i] = luma * a + 1 - a
    }
    noise = estimateNoise(gray, w, h)
    noiseByPixels.set(pixels, noise)
  }
  return noise
}

/** What a stacked layer's boundary field is read from (`layerField`). */
export interface LayerFieldSource {
  width: number
  height: number
  /** 1 where the layer's mask covers the pixel. */
  mask: Uint8Array
  /** Label per pixel, −1 where the pixel is unlabeled (cut away as transparent). */
  labels: Int32Array
  /** The working image's RGBA bytes. */
  pixels: Uint8ClampedArray
  /** Per-label palette RGB (interleaved, indexed by label). */
  paletteRgb: Uint8Array
  /**
   * The color painted inside the mask: a lifted island's own label, or −1 for
   * a base layer, whose mask runs on under the sheets above it and whose edge
   * therefore meets each inside pixel's own label color.
   */
  label: number
  /**
   * Signed transparency coverage (`alphaCoverageField`), positive on the
   * labeled side: the exterior edge. Absent, the exterior is a hard edge.
   */
  alpha?: GrayImage
  /**
   * Each label's paint position among the stacked base layers (−1 for none)
   * and the base layer's own, which tell where its mask meets a label painted
   * more than one layer below it ({@link SignedField.underlaid}). Absent (an
   * island), no edge is underlaid.
   */
  position?: Int32Array
  layer?: number
}

/**
 * How far (sRGB levels, and as a share of the way between the two) a pixel may lie
 * from the blends of two colors and be one of them: compression moves an edge's
 * pixels by a share of its contrast.
 */
const BLEND_REACH = 12
const BLEND_SHARE = 0.2

/**
 * Sub-pixel boundary field of one stacked layer, in [-0.5, 0.5]: positive
 * inside the layer's mask, negative outside, zero at the true edge. An edge of
 * the mask is a color edge with the label across it — the pixel's coverage
 * recovered by projecting its color onto the segment between the two palette
 * colors (`coverageOf`), the pair read per pixel from its first 4-neighbor on
 * the other side of the mask (left, right, up, down: a fixed order, so the
 * field is deterministic) — or, against a pixel cut away as transparent, the
 * exterior edge, whose position the alpha coverage carries where the source is
 * not solid. A translucent paint (steam, glass, a shadow kept under the lowered
 * cut) still meets its neighbor at a color edge: its alpha is the paint's own
 * opacity, not the edge, and the working image composites both paints over the
 * same ground linearly in coverage, so the projection reads that edge exactly —
 * where the alpha coverage, taken at the opaque cut level, would pin it to the
 * translucent pixels' centers and trace a staircase. A pixel with no neighbor
 * across the mask is deep inside or outside (±0.5, or the alpha coverage on a
 * soft exterior rim); two identical palette colors carry no edge information
 * and read as a hard edge.
 *
 * Its {@link SignedField.uncertainty} is the image noise over the contrast of
 * the pair a pixel was projected between (the noise alone for an alpha
 * reading), and `NaN` where the value is filled in: a pixel with no neighbor
 * across the mask, or two coincident colors. {@link SignedField.along} reads
 * any pixel between the pair a rim pixel was projected between, and
 * {@link SignedField.blends} tells whether it is one of their blends. Given the base
 * layers' paint positions, {@link SignedField.underlaid} reports a pixel
 * outside the mask whose label paints more than one layer below this one.
 */
export function layerField(src: LayerFieldSource): SignedField {
  const {
    width: w,
    height: h,
    mask,
    labels,
    pixels,
    paletteRgb,
    label,
    alpha,
    position,
    layer,
  } = src
  const alphaData = alpha?.data
  /** Pixel `p`'s coverage by `own` against `other`, centered: −0.5 at `other`, +0.5 at `own`. */
  const project = (p: number, own: number, other: number, hard: number): number => {
    const c = coverageOf(pixels, p * 4, paletteRgb, own * 3, other * 3)
    return c < 0 ? hard : c - 0.5
  }
  /** The transparency coverage at `p` where the source is not solid there, else `hard`. */
  const exterior = (p: number, hard: number): number => {
    if (alphaData === undefined) return hard
    const a = alphaData[p]
    return a < SATURATED ? a : hard
  }
  /** First 4-neighbor of `p` whose mask bit is `side`, else −1. */
  const across = (p: number, x: number, y: number, side: number): number => {
    if (x > 0 && mask[p - 1] === side) return p - 1
    if (x < w - 1 && mask[p + 1] === side) return p + 1
    if (y > 0 && mask[p - w] === side) return p - w
    if (y < h - 1 && mask[p + w] === side) return p + w
    return -1
  }
  let noise = -1
  /** The image noise, measured on first use. */
  const noiseLevel = (): number => {
    if (noise < 0) noise = imageNoiseOf(pixels, w, h)
    return noise
  }
  /** The two labels {@link pairAt} found last, the layer's own first. */
  const pair = [0, 0]
  /** Finds the labels pixel (`rx`, `ry`) is read between; false where it is not read from the image. */
  const pairAt = (rx: number, ry: number): boolean => {
    const r = ry * w + rx
    const inside = mask[r] !== 0
    const q = across(r, rx, ry, inside ? 0 : 1)
    if (q < 0) return false
    const [owner, facing] = inside ? [r, q] : [q, r]
    pair[0] = label >= 0 ? label : labels[owner]
    pair[1] = labels[facing]
    return pair[0] >= 0 && pair[1] >= 0
  }
  /** Coverage uncertainty of a projection between labels `a` and `b`; NaN for coincident colors. */
  const pairUncertainty = (a: number, b: number): number => {
    const dr = paletteRgb[a * 3] - paletteRgb[b * 3]
    const dg = paletteRgb[a * 3 + 1] - paletteRgb[b * 3 + 1]
    const db = paletteRgb[a * 3 + 2] - paletteRgb[b * 3 + 2]
    const d2 = dr * dr + dg * dg + db * db
    if (d2 < 1) return Number.NaN
    return (noiseLevel() * 255) / Math.sqrt(d2)
  }
  /** Uncertainty of {@link exterior}'s reading at `p`: the noise where the alpha coverage carries it. */
  const exteriorUncertainty = (p: number): number =>
    alphaData !== undefined && alphaData[p] < SATURATED ? noiseLevel() : Number.NaN
  return {
    width: w,
    height: h,
    at(x: number, y: number): number {
      const p = y * w + x
      const l = labels[p]
      if (mask[p] !== 0) {
        const q = across(p, x, y, 0)
        if (q >= 0 && labels[q] >= 0) {
          const own = label >= 0 ? label : l
          return own < 0 ? 0.5 : project(p, own, labels[q], 0.5)
        }
        return exterior(p, 0.5)
      }
      if (l < 0) return exterior(p, -0.5)
      const q = across(p, x, y, 1)
      if (q < 0) return -0.5
      const own = label >= 0 ? label : labels[q]
      if (own < 0) return -0.5
      return project(p, own, l, -0.5)
    },
    along(x: number, y: number, rx: number, ry: number): number {
      if (!pairAt(rx, ry)) return Number.NaN
      const c = coverageOf(pixels, (y * w + x) * 4, paletteRgb, pair[0] * 3, pair[1] * 3)
      return c < 0 ? Number.NaN : c - 0.5
    },
    blends(x: number, y: number, rx: number, ry: number): boolean {
      if (!pairAt(rx, ry)) return false
      const [own, other] = pair
      const p = (y * w + x) * 4
      const c = coverageOf(pixels, p, paletteRgb, own * 3, other * 3)
      if (c < 0) return false
      let off2 = 0
      let apart2 = 0
      for (let m = 0; m < 3; m++) {
        const b = paletteRgb[other * 3 + m]
        const d = paletteRgb[own * 3 + m] - b
        off2 += (pixels[p + m] - b - c * d) ** 2
        apart2 += d * d
      }
      return off2 <= Math.max(BLEND_REACH ** 2, BLEND_SHARE ** 2 * apart2)
    },
    underlaid(x: number, y: number): boolean {
      if (position === undefined || layer === undefined) return false
      const p = y * w + x
      const l = labels[p]
      return mask[p] === 0 && l >= 0 && position[l] >= 0 && position[l] < layer - 1
    },
    uncertainty(x: number, y: number): number {
      const p = y * w + x
      const l = labels[p]
      if (mask[p] !== 0) {
        const q = across(p, x, y, 0)
        if (q >= 0 && labels[q] >= 0) {
          const own = label >= 0 ? label : l
          return own < 0 ? Number.NaN : pairUncertainty(own, labels[q])
        }
        return exteriorUncertainty(p)
      }
      if (l < 0) return exteriorUncertainty(p)
      const q = across(p, x, y, 1)
      if (q < 0) return Number.NaN
      const own = label >= 0 ? label : labels[q]
      if (own < 0) return Number.NaN
      return pairUncertainty(own, l)
    },
  }
}

/**
 * Coverage of a pixel by color `a` against color `b`, in [0, 1]: the
 * least-squares mixing weight of `a` in the pixel's RGB, `(P − b)·(a − b) /
 * |a − b|²`, clamped. A rasterizer blends an anti-aliased edge in the encoded
 * sRGB values it writes (SVG's `color-interpolation: sRGB`, canvas, Skia,
 * Cairo), so the inversion is exact in those same values; a perceptual space
 * would bend the mixing line and shift every recovered edge. −1 when the two
 * colors coincide (no edge to read). `pi` and `ai`/`bi` are byte offsets into
 * the RGBA pixels and the RGB palette.
 */
export function coverageOf(
  pixels: Uint8ClampedArray,
  pi: number,
  palette: Uint8Array,
  ai: number,
  bi: number,
): number {
  const dr = palette[ai] - palette[bi]
  const dg = palette[ai + 1] - palette[bi + 1]
  const db = palette[ai + 2] - palette[bi + 2]
  const d2 = dr * dr + dg * dg + db * db
  if (d2 < 1) return -1
  const c =
    ((pixels[pi] - palette[bi]) * dr +
      (pixels[pi + 1] - palette[bi + 1]) * dg +
      (pixels[pi + 2] - palette[bi + 2]) * db) /
    d2
  return c < 0 ? 0 : c > 1 ? 1 : c
}

/** A gray field as a `SignedField`; a `SignedField` as itself. */
export function signedFieldOf(field: GrayImage | SignedField): SignedField {
  if (!('data' in field)) return field
  const { width, height, data } = field
  return { width, height, at: (x, y) => data[y * width + x] }
}

/** The field with its sign flipped: the same edge seen from the other side. */
export function negatedField(field: GrayImage | SignedField): SignedField {
  const inner = signedFieldOf(field)
  return { width: inner.width, height: inner.height, at: (x, y) => -inner.at(x, y) }
}
