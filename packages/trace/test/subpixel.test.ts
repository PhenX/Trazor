import { describe, expect, it } from 'vitest'
import type { BinaryMask, GrayImage, PathCommand } from '@trazor/core'
import type { SignedField } from '@trazor/trace'
import {
  decomposeMask,
  polygonToCommands,
  refineRingToField,
  ringPolygon,
  traceMask,
} from '@trazor/trace'

const OPTS = {
  curveMode: 'spline' as const,
  smoothing: 0.75,
  curveOptimize: true,
  optTolerance: 0.2,
  turnPolicy: 'minority' as const,
  minArea: 1,
}

function anchors(commands: PathCommand[]): [number, number][] {
  const out: [number, number][] = []
  for (const c of commands) if (c.type !== 'Z') out.push([c.x, c.y])
  return out
}

/** Points along the drawn outline: every command sampled at `k` steps (lines and cubics). */
function outlinePoints(commands: PathCommand[], k = 64): [number, number][] {
  const out: [number, number][] = []
  let px = 0
  let py = 0
  for (const c of commands) {
    if (c.type === 'Z') continue
    if (c.type === 'M') {
      px = c.x
      py = c.y
      out.push([px, py])
      continue
    }
    for (let j = 1; j <= k; j++) {
      const u = j / k
      const v = 1 - u
      if (c.type === 'C') {
        out.push([
          v * v * v * px + 3 * v * v * u * c.x1 + 3 * v * u * u * c.x2 + u * u * u * c.x,
          v * v * v * py + 3 * v * v * u * c.y1 + 3 * v * u * u * c.y2 + u * u * u * c.y,
        ])
      } else {
        out.push([px + (c.x - px) * u, py + (c.y - py) * u])
      }
    }
    px = c.x
    py = c.y
  }
  return out
}

/**
 * Axis-aligned rectangle whose true edges sit at sub-pixel positions, with a
 * signed field = interior distance to the nearest edge (zero on the true edge).
 */
function subPixelRect(
  w: number,
  h: number,
  left: number,
  right: number,
  top: number,
  bottom: number,
): { mask: BinaryMask; field: GrayImage } {
  const m = new Uint8Array(w * h)
  const data = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = x + 0.5
      const cy = y + 0.5
      const f = Math.min(cx - left, right - cx, cy - top, bottom - cy)
      data[y * w + x] = f
      if (f > 0) m[y * w + x] = 1
    }
  }
  return { mask: { width: w, height: h, data: m }, field: { width: w, height: h, data } }
}

describe('sub-pixel boundary refinement', () => {
  it('snaps edges onto an anti-aliased shape’s true sub-pixel position', () => {
    const { mask, field } = subPixelRect(24, 20, 5.3, 15.7, 4.4, 12.6)
    const binary = anchors(traceMask(mask, OPTS)[0].commands)
    const refined = anchors(traceMask(mask, { ...OPTS, coverage: field })[0].commands)

    const leftBin = Math.min(...binary.map(([x]) => x))
    const leftRef = Math.min(...refined.map(([x]) => x))
    const topBin = Math.min(...binary.map(([, y]) => y))
    const topRef = Math.min(...refined.map(([, y]) => y))

    // The binary trace lands on the integer lattice; refinement lands on the
    // true edge (5.3, 4.4).
    expect(leftBin).toBeCloseTo(5, 1)
    expect(topBin).toBeCloseTo(4, 1)
    expect(Math.abs(leftRef - 5.3)).toBeLessThan(0.2)
    expect(Math.abs(topRef - 4.4)).toBeLessThan(0.2)
  })

  it('places every face of a bar on its true edge, whichever way it faces', () => {
    // Exact box coverage of [10.3, 20.7] × [8.2, 40.8]: each face's rim pixel
    // reads its true offset, and the probe past it reaches the saturated pixel
    // on either side — for a face towards −x or −y as for one towards +x or +y.
    const [x0, x1, y0, y1] = [10.3, 20.7, 8.2, 40.8]
    const w = 32
    const h = 48
    const m = new Uint8Array(w * h)
    const data = new Float32Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const cx = Math.max(0, Math.min(x + 1, x1) - Math.max(x, x0))
        const cy = Math.max(0, Math.min(y + 1, y1) - Math.max(y, y0))
        data[y * w + x] = cx * cy - 0.5
        if (cx * cy >= 0.5) m[y * w + x] = 1
      }
    }
    const ring = decomposeMask({ width: w, height: h, data: m }, 'minority', 1)[0].points
    const fit = ringPolygon(ring, { width: w, height: h, data })
    if (!fit) throw new Error('no polygon')
    // Worst miss per face, over the points along its middle.
    const miss = [0, 0, 0, 0]
    for (let i = 0; i < fit.geom.length; i += 2) {
      const x = fit.geom[i]
      const y = fit.geom[i + 1]
      if (y > 12 && y < 36) {
        const f = x < 15 ? 0 : 1
        miss[f] = Math.max(miss[f], Math.abs(x - (f === 0 ? x0 : x1)))
      }
      if (x > 13 && x < 18) {
        const f = y < 20 ? 2 : 3
        miss[f] = Math.max(miss[f], Math.abs(y - (f === 2 ? y0 : y1)))
      }
    }
    expect(Math.max(...miss)).toBeLessThan(0.01)
  })

  it('keeps each side of a thin line on its own edge', () => {
    // A dark line one pixel tall (row 10, 30 % coverage of the fill) runs
    // between two parts of one fill, so the search along a normal from either
    // side spans the whole line and meets both of its edges. The region above
    // ends on the line's top edge (y ≈ 10.21) and the region below starts on its
    // bottom edge (y ≈ 10.79): neither side may take the other's crossing.
    const w = 24
    const h = 16
    const data = new Float32Array(w * h).fill(0.5)
    for (let x = 0; x < w; x++) data[10 * w + x] = -0.2
    const field = { width: w, height: h, data }
    const sideOf = (top: number, bottom: number, edgeY: number): number => {
      const m = new Uint8Array(w * h)
      for (let y = top; y < bottom; y++) for (let x = 3; x < 21; x++) m[y * w + x] = 1
      const ring = decomposeMask({ width: w, height: h, data: m }, 'minority', 1)[0].points
      const refined = refineRingToField(ring, field)
      let worst = 0
      for (let i = 0; i < ring.length; i += 2) {
        if (ring[i + 1] !== edgeY || ring[i] < 6 || ring[i] > 18) continue
        worst = Math.max(worst, Math.abs(refined[i + 1] - edgeY))
      }
      return worst
    }
    // The ½ crossing sits 0.5 / 0.7 of a pixel past the fill's last centre.
    const inset = 0.5 / 0.7 - 0.5
    expect(sideOf(2, 10, 10)).toBeCloseTo(inset, 2)
    expect(sideOf(11, 14, 11)).toBeCloseTo(inset, 2)
  })

  it('leaves an axis-aligned integer rectangle at its exact corners', () => {
    const w = 20
    const h = 16
    const m = new Uint8Array(w * h)
    const data = new Float32Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const inside = x >= 4 && x < 16 && y >= 3 && y < 13
        // Sharp ±1 field whose zero contour is the integer rectangle boundary.
        data[y * w + x] = inside ? 1 : -1
        if (inside) m[y * w + x] = 1
      }
    }
    const shapes = traceMask(
      { width: w, height: h, data: m },
      { ...OPTS, coverage: { width: w, height: h, data } },
    )
    const pts = anchors(shapes[0].commands)
    for (const [cx, cy] of [
      [4, 3],
      [16, 3],
      [16, 13],
      [4, 13],
    ]) {
      expect(pts.some(([x, y]) => Math.abs(x - cx) < 0.6 && Math.abs(y - cy) < 0.6)).toBe(true)
    }
  })

  it('is ignored by pixel mode (exact rectilinear geometry)', () => {
    const { mask, field } = subPixelRect(20, 20, 5.3, 15.7, 4.4, 12.6)
    const shapes = traceMask(mask, { ...OPTS, curveMode: 'pixel', coverage: field })
    for (const [x, y] of anchors(shapes[0].commands)) {
      expect(Number.isInteger(x)).toBe(true)
      expect(Number.isInteger(y)).toBe(true)
    }
  })

  it('is deterministic with a coverage field', () => {
    const { mask, field } = subPixelRect(24, 20, 5.3, 15.7, 4.4, 12.6)
    const a = JSON.stringify(traceMask(mask, { ...OPTS, coverage: field }))
    const b = JSON.stringify(traceMask(mask, { ...OPTS, coverage: field }))
    expect(a).toBe(b)
  })
})

describe('sub-pixel refinement on a soft edge the labels overreach', () => {
  const S = 48

  /**
   * A soft straight edge whose normal points `deg` degrees below the x axis:
   * coverage ½ + d / 2.5 px at signed distance d from it, read at a pixel's
   * centre and measured everywhere. The mask holds every pixel covered at
   * least 0.12, so its staircase runs a pixel or so outside the ½ level: the
   * inner corners lie within the search's reach of it, the outer corners past
   * it — one per step at 48°, two or three in a row on a shallower step.
   */
  function overreach(deg: number): {
    ring: number[]
    field: SignedField
    dist: (x: number, y: number) => number
  } {
    const nx = Math.cos((deg * Math.PI) / 180)
    const ny = Math.sin((deg * Math.PI) / 180)
    const dist = (x: number, y: number): number => x * nx + y * ny - (0.5 * S * (nx + ny) + 0.3)
    const coverage = (x: number, y: number): number =>
      Math.min(1, Math.max(0, 0.5 + dist(x + 0.5, y + 0.5) / 2.5))
    const data = new Uint8Array(S * S)
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) data[y * S + x] = coverage(x, y) >= 0.12 ? 1 : 0
    }
    const field: SignedField = {
      width: S,
      height: S,
      at: (x, y) => coverage(x, y) - 0.5,
      uncertainty: () => 0.01,
    }
    const outer = decomposeMask({ width: S, height: S, data }, 'minority', 1).find(
      (p) => p.area > 0,
    )
    if (!outer) throw new Error('no outer ring')
    return { ring: outer.points, field, dist }
  }

  /** Whether (x, y) is on the slanted side, clear of the image border. */
  const onSide = (x: number, y: number, dist: (x: number, y: number) => number): boolean =>
    x > 6 && y > 6 && x < S - 6 && y < S - 6 && Math.abs(dist(x, y)) < 2

  it.each([48, 60, 63, 70])(
    'holds the staircase corners past the search’s reach at it (%i°)',
    (deg) => {
      const { ring, field, dist } = overreach(deg)
      const fit = ringPolygon(ring, field)
      expect(fit).not.toBeNull()
      const geom = fit?.geom ?? []
      const sigma = fit?.sigma ?? []
      // Points left in place: their distance outside the edge and their σ.
      const kept: { d: number; sigma: number }[] = []
      // Points moved: their distance from the edge.
      const moved: number[] = []
      for (let i = 0; i < ring.length >> 1; i++) {
        const [x, y] = [ring[i * 2], ring[i * 2 + 1]]
        if (!onSide(x, y, dist)) continue
        if (geom[i * 2] === x && geom[i * 2 + 1] === y)
          kept.push({ d: dist(x, y), sigma: sigma[i] })
        else moved.push(Math.abs(dist(geom[i * 2], geom[i * 2 + 1])))
      }
      expect(kept.length).toBeGreaterThan(20)
      for (const k of kept) {
        expect(k.d).toBeLessThan(-0.9)
        expect(k.sigma).toBe(1)
      }
      expect(moved.length).toBeGreaterThan(20)
      expect(Math.max(...moved)).toBeLessThan(0.05)
    },
  )

  it.each([48, 60, 63, 70])('fits the side along the edge, not out to each corner (%i°)', (deg) => {
    const { ring, field, dist } = overreach(deg)
    const commands = polygonToCommands(ring, ringPolygon(ring, field), {
      curveMode: 'spline',
      smoothing: 0.8,
      curveOptimize: true,
      optTolerance: 0.2,
      cornerThreshold: 100,
    })
    const off = anchors(commands)
      .filter(([x, y]) => onSide(x, y, dist))
      .map(([x, y]) => Math.abs(dist(x, y)))
    expect(Math.max(0, ...off)).toBeLessThan(0.25)
  })

  it('holds a longer run of corners where the edge its neighbours located runs straight across them', () => {
    // At 82° a step of the staircase is seven pixels long: four to six of its
    // outer corners in a row lie past the search's reach.
    const { ring, field, dist } = overreach(82)
    const commands = polygonToCommands(ring, ringPolygon(ring, field), {
      curveMode: 'spline',
      smoothing: 0.8,
      curveOptimize: true,
      optTolerance: 0.2,
      cornerThreshold: 100,
    })
    const off = outlinePoints(commands)
      .filter(([x, y]) => onSide(x, y, dist))
      .map(([x, y]) => Math.abs(dist(x, y)))
    expect(off.length).toBeGreaterThan(20)
    expect(Math.max(...off)).toBeLessThan(0.25)
  })
})

describe('sub-pixel refinement on a soft line read through filled-in values', () => {
  const S = 64

  /**
   * A soft straight edge whose normal points `deg` degrees below the x axis,
   * coverage ½ + d / 2.5 px at signed distance d, under a mask holding every
   * pixel covered at least 0.2. Read as a stacked layer's field reads it: only
   * the pixels beside the mask's boundary are measured, every other value is
   * filled in (±½, no uncertainty), and `along` reads the edge continued. A
   * point moved through a filled-in value has no σ of its own; the outer
   * corners between such points lie past the search's reach. With
   * `underlaid`, every pixel outside the mask is reported as one a layer
   * painted below runs its own edge beneath.
   */
  function filledEdge(
    deg: number,
    underlaid = false,
  ): { ring: number[]; field: SignedField; dist: (x: number, y: number) => number } {
    const nx = Math.cos((deg * Math.PI) / 180)
    const ny = Math.sin((deg * Math.PI) / 180)
    const dist = (x: number, y: number): number => x * nx + y * ny - (0.5 * S * (nx + ny) + 0.3)
    const coverage = (x: number, y: number): number =>
      Math.min(1, Math.max(0, 0.5 + dist(x + 0.5, y + 0.5) / 2.5))
    const mask = new Uint8Array(S * S)
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) mask[y * S + x] = coverage(x, y) >= 0.2 ? 1 : 0
    }
    const inside = (x: number, y: number): number =>
      x < 0 || y < 0 || x >= S || y >= S ? 0 : mask[y * S + x]
    const rim = (x: number, y: number): boolean => {
      const v = inside(x, y)
      return (
        inside(x - 1, y) !== v ||
        inside(x + 1, y) !== v ||
        inside(x, y - 1) !== v ||
        inside(x, y + 1) !== v
      )
    }
    const field: SignedField = {
      width: S,
      height: S,
      at: (x, y) => (rim(x, y) ? coverage(x, y) - 0.5 : inside(x, y) ? 0.5 : -0.5),
      uncertainty: (x, y) => (rim(x, y) ? 0.02 : Number.NaN),
      along: (x, y) => coverage(x, y) - 0.5,
    }
    if (underlaid) field.underlaid = (x, y) => inside(x, y) === 0
    const outer = decomposeMask({ width: S, height: S, data: mask }, 'minority', 1).find(
      (p) => p.area > 0,
    )
    if (!outer) throw new Error('no outer ring')
    return { ring: outer.points, field, dist }
  }

  const onSide = (x: number, y: number, dist: (x: number, y: number) => number): boolean =>
    x > 6 && y > 6 && x < S - 6 && y < S - 6 && Math.abs(dist(x, y)) < 2.5

  const fitOf = (ring: number[], field: SignedField): PathCommand[] =>
    polygonToCommands(ring, ringPolygon(ring, field), {
      curveMode: 'spline',
      smoothing: 0.8,
      curveOptimize: true,
      optTolerance: 0.2,
      cornerThreshold: 100,
    })

  it.each([65, 75])(
    'fits the side along the edge where its corners close on points moved through filled-in values (%i°)',
    (deg) => {
      const { ring, field, dist } = filledEdge(deg)
      const off = outlinePoints(fitOf(ring, field))
        .filter(([x, y]) => onSide(x, y, dist))
        .map(([x, y]) => Math.abs(dist(x, y)))
      expect(off.length).toBeGreaterThan(20)
      expect(Math.max(...off)).toBeLessThan(0.3)
    },
  )

  it('leaves the corners as lattice points where a layer below runs its edge beneath', () => {
    // A layer painted below sets its own edge back a pixel from these corners:
    // the outline keeps as close to them as a lattice point's band allows,
    // where held at the reach it would run further in and leave that edge showing.
    const reach = (underlaid: boolean): { held: number; far: number } => {
      const { ring, field, dist } = filledEdge(75, underlaid)
      const fit = ringPolygon(ring, field)
      if (!fit) throw new Error('no fit')
      const outline = outlinePoints(fitOf(ring, field))
      let held = 0
      let far = 0
      for (let i = 0; i < ring.length >> 1; i++) {
        const x = ring[i * 2]
        const y = ring[i * 2 + 1]
        if (!onSide(x, y, dist) || dist(x, y) > -1) continue
        if (fit.sigma[i] >= 1) held++
        let near = Infinity
        for (const [ox, oy] of outline) near = Math.min(near, Math.hypot(ox - x, oy - y))
        far = Math.max(far, near)
      }
      return { held, far }
    }
    const open = reach(false)
    const under = reach(true)
    expect(under.held).toBeLessThan(open.held)
    expect(open.far).toBeGreaterThan(1.2)
    expect(under.far).toBeLessThan(1.15)
  })
})

describe('sub-pixel refinement where an outline meets the image border', () => {
  const SIZE = 120

  /** Where a point lies once the image is turned with one side to the right. */
  const upright = {
    right: (x: number, y: number): [number, number] => [x, y],
    left: (x: number, y: number): [number, number] => [SIZE - x, SIZE - y],
    bottom: (x: number, y: number): [number, number] => [y, SIZE - x],
    top: (x: number, y: number): [number, number] => [SIZE - y, x],
  }

  /**
   * A shape that reaches one `side` of the image from `meets` on: before it, seen
   * upright, its outline runs `gap` px inside that side at each distance from there;
   * `flipped`, it is the shape upside down. Its ring, the field of its exact coverage,
   * and where a point lies from the outline, along the side and in from it.
   */
  function cutOff(
    side: keyof typeof upright,
    flipped: boolean,
    meets: number,
    gap: (before: number) => number,
  ): {
    ring: number[]
    field: GrayImage
    place: (x: number, y: number) => { along: number; inside: number; outline: number }
  } {
    const place = (px: number, py: number): { along: number; inside: number; outline: number } => {
      const [x, y] = upright[side](px, py)
      const along = flipped ? SIZE - y : y
      return { along, inside: SIZE - x, outline: gap(Math.max(0, meets - along)) }
    }
    const data = new Float32Array(SIZE * SIZE)
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        let hits = 0
        for (let j = 0; j < 8; j++) {
          for (let i = 0; i < 8; i++) {
            const { along, inside, outline } = place(x + (i + 0.5) / 8, y + (j + 0.5) / 8)
            if (along > 4 && along < 115 && inside > outline && inside < 80) hits++
          }
        }
        data[y * SIZE + x] = hits / 64 - 0.5
      }
    }
    const mask = Uint8Array.from(data, (v) => (v >= 0 ? 1 : 0))
    const outer = decomposeMask({ width: SIZE, height: SIZE, data: mask }, 'minority', 1).find(
      (p) => p.area > 0,
    )
    if (!outer) throw new Error('no outer ring')
    return { ring: outer.points, field: { width: SIZE, height: SIZE, data }, place }
  }

  /** Points along the whole outline drawn, its closing side too. */
  function drawn(
    ring: number[],
    field: GrayImage,
    curveMode: 'polygon' | 'spline',
    smoothing: number,
  ): [number, number][] {
    const commands = polygonToCommands(ring, ringPolygon(ring, field), {
      curveMode,
      smoothing,
      curveOptimize: true,
      optTolerance: 0.2,
    })
    const [x, y] = anchors(commands)[0]
    return outlinePoints([...commands, { type: 'L', x, y }])
  }

  it.each([
    ['right', false, 42, 0.25, 78],
    ['right', true, 57, 0.15, 94],
    ['left', true, 45, 0.25, 74],
    ['bottom', true, 54, 0.15, 77],
    ['top', true, 39, 0.1, 136],
    ['right', false, 30, 0.1, Infinity],
    ['left', false, 30, 0.1, Infinity],
    ['bottom', false, 30, 0.1, Infinity],
    ['top', false, 30, 0.1, Infinity],
  ] as const)(
    'draws a shape the border cuts off to the border (%s, upside down: %s)',
    (side, flipped, meets, slope, radius) => {
      // The outline comes in on a curve, at the slope and radius it has where it arrives.
      const { ring, field, place } = cutOff(
        side,
        flipped,
        meets,
        (before) => before * slope + (before * before) / (2 * radius),
      )
      for (const curveMode of ['polygon', 'spline'] as const) {
        for (const smoothing of [0.25, 0.75]) {
          const along = drawn(ring, field, curveMode, smoothing)
            .map(([x, y]) => place(x, y))
            .filter((p) => p.along > meets + 2 && p.along < 113 && p.inside < 20)
          expect(along.length).toBeGreaterThan(20)
          expect(Math.max(...along.map((p) => Math.abs(p.inside)))).toBeLessThan(0.01)
        }
      }
    },
  )

  it('follows an outline that meets the border at a slant to where it does', () => {
    // One pixel in sixty: half of the outermost pixels are covered by half or more.
    const { ring, field, place } = cutOff('right', false, 80, (before) => before / 60)
    const off = drawn(ring, field, 'polygon', 0.75)
      .map(([x, y]) => place(x, y))
      .filter((p) => p.along > 8 && p.along < 112 && p.inside < 20)
      .map((p) => Math.abs(p.inside - p.outline))
    expect(off.length).toBeGreaterThan(20)
    expect(Math.max(...off)).toBeLessThan(0.3)
  })
})
