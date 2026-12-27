import { describe, expect, it } from 'vitest'
import type { BinaryMask, GrayImage, PathCommand } from '@trazor/core'
import { mulberry32 } from '@trazor/core'
import { decomposeMask, polygonToCommands, ringPolygon } from '@trazor/trace'
import {
  candidateStride,
  descriptionLambda,
  fitOpenRuns,
  mergeReach,
  runBand,
  runTau,
} from '../src/potrace/runfit'

const OPTS = {
  curveMode: 'spline' as const,
  smoothing: 0.75,
  curveOptimize: true,
  optTolerance: 0.2,
}

/** Signed coverage field of a disk (positive inside, 0 at radius R, ±0.5 saturated). */
function diskMaskField(
  size: number,
  cx: number,
  cy: number,
  R: number,
): { mask: BinaryMask; field: GrayImage } {
  const mask = new Uint8Array(size * size)
  const data = new Float32Array(size * size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
      if (d <= R) mask[y * size + x] = 1
      data[y * size + x] = Math.max(-0.5, Math.min(0.5, R - d))
    }
  }
  return {
    mask: { width: size, height: size, data: mask },
    field: { width: size, height: size, data },
  }
}

/**
 * Signed coverage field of an axis-aligned rounded rectangle (positive inside),
 * corner radius R, via the exact signed distance to a rounded box.
 */
function roundRectMaskField(
  size: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  R: number,
): { mask: BinaryMask; field: GrayImage } {
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const bx = (x1 - x0) / 2
  const by = (y1 - y0) / 2
  const mask = new Uint8Array(size * size)
  const data = new Float32Array(size * size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = Math.abs(x + 0.5 - cx) - bx + R
      const py = Math.abs(y + 0.5 - cy) - by + R
      const outside = Math.hypot(Math.max(px, 0), Math.max(py, 0))
      const inside = Math.min(Math.max(px, py), 0)
      const sd = outside + inside - R // negative inside
      if (sd <= 0) mask[y * size + x] = 1
      data[y * size + x] = Math.max(-0.5, Math.min(0.5, -sd))
    }
  }
  return {
    mask: { width: size, height: size, data: mask },
    field: { width: size, height: size, data },
  }
}

function cubicPoint(
  p0x: number,
  p0y: number,
  c1x: number,
  c1y: number,
  c2x: number,
  c2y: number,
  p3x: number,
  p3y: number,
  t: number,
): [number, number] {
  const mt = 1 - t
  const a = mt * mt * mt
  const b = 3 * mt * mt * t
  const c = 3 * mt * t * t
  const d = t * t * t
  return [a * p0x + b * c1x + c * c2x + d * p3x, a * p0y + b * c1y + c * c2y + d * p3y]
}

/** Densely sample a command list into points (start + interior of each L/C). */
function samplePath(cmds: PathCommand[]): [number, number][] {
  const pts: [number, number][] = []
  let cx = 0
  let cy = 0
  for (const c of cmds) {
    if (c.type === 'M') {
      cx = c.x
      cy = c.y
      pts.push([cx, cy])
    } else if (c.type === 'L') {
      for (let t = 1; t <= 10; t++)
        pts.push([cx + ((c.x - cx) * t) / 10, cy + ((c.y - cy) * t) / 10])
      cx = c.x
      cy = c.y
    } else if (c.type === 'C') {
      for (let t = 1; t <= 10; t++)
        pts.push(cubicPoint(cx, cy, c.x1, c.y1, c.x2, c.y2, c.x, c.y, t / 10))
      cx = c.x
      cy = c.y
    }
  }
  return pts
}

/** Kåsa circle fit over points, for recovering an emitted arc's radius. */
function fitCircle(pts: [number, number][]): { cx: number; cy: number; r: number } {
  let sx = 0
  let sy = 0
  for (const [x, y] of pts) {
    sx += x
    sy += y
  }
  const mx = sx / pts.length
  const my = sy / pts.length
  let suu = 0
  let suv = 0
  let svv = 0
  let suuu = 0
  let svvv = 0
  let suvv = 0
  let svuu = 0
  for (const [x, y] of pts) {
    const u = x - mx
    const v = y - my
    suu += u * u
    suv += u * v
    svv += v * v
    suuu += u * u * u
    svvv += v * v * v
    suvv += u * v * v
    svuu += v * u * u
  }
  const det = suu * svv - suv * suv
  const bu = (suuu + suvv) / 2
  const bv = (svvv + svuu) / 2
  const uc = (bu * svv - bv * suv) / det
  const vc = (bv * suu - bu * suv) / det
  return { cx: uc + mx, cy: vc + my, r: Math.sqrt(uc * uc + vc * vc + (suu + svv) / pts.length) }
}

function trace(mask: BinaryMask, field: GrayImage): PathCommand[] {
  const paths = decomposeMask(mask, 'minority', 1)
  const outer = paths.find((p) => p.area > 0)
  if (!outer) throw new Error('no outer ring')
  const fit = ringPolygon(outer.points, field)
  return polygonToCommands(outer.points, fit, { ...OPTS, coverage: field })
}

describe('run-fit dynamic program', () => {
  it('recovers a 42 px rounded corner as an arc within 1 % of its radius and 0.1 px of the outline', () => {
    const size = 256
    const R = 42
    // Rect [40,40]–[216,216], centre (128,128); the top-right corner arc is a
    // quarter circle of radius R centred at (216−R, 40+R) = (174, 82).
    const { mask, field } = roundRectMaskField(size, 40, 40, 216, 216, R)
    const cmds = trace(mask, field)
    const ccx = 216 - R
    const ccy = 40 + R
    // Emitted points in the top-right corner quadrant.
    const corner = samplePath(cmds).filter(
      ([x, y]) => x > ccx - 1 && x <= 216.5 && y >= 39.5 && y < ccy + 1,
    )
    expect(corner.length).toBeGreaterThan(6)
    const fitc = fitCircle(corner)
    // Radius within 1 %.
    expect(Math.abs(fitc.r - R) / R).toBeLessThan(0.01)
    // Outline within 0.1 px: every corner sample sits on the true corner circle.
    for (const [x, y] of corner) {
      expect(Math.abs(Math.hypot(x - ccx, y - ccy) - R)).toBeLessThan(0.1)
    }
  })

  it('recovers a large (≈149 px) arc as a single arc per quadrant, not a run of stubs', () => {
    const size = 256
    const R = 95 // a 90° arc spans R·π/2 ≈ 149 px
    const cx = 128
    const cy = 128
    const { mask, field } = diskMaskField(size, cx, cy, R)
    const cmds = trace(mask, field)
    // A clean disk collapses to the four circle-exact quadrant cubics.
    const curves = cmds.filter((c) => c.type === 'C').length
    const lines = cmds.filter((c) => c.type === 'L').length
    expect(curves).toBeLessThanOrEqual(5)
    expect(lines).toBe(0)
    // Radius within 1 %, outline within 0.15 px of the true circle.
    const pts = samplePath(cmds)
    const fitc = fitCircle(pts)
    expect(Math.abs(fitc.r - R) / R).toBeLessThan(0.01)
    for (const [x, y] of pts) {
      expect(Math.abs(Math.hypot(x - cx, y - cy) - R)).toBeLessThan(0.15)
    }
  })

  it('fits a straight run carrying 0.15 px jitter as one line', () => {
    const N = 40
    const geom: number[] = []
    const sigma: number[] = []
    const rng = mulberry32(20260922)
    for (let i = 0; i < N; i++) {
      const x = 20 + i * 4
      const y = 100 + (rng() - 0.5) * 0.3 // ±0.15 px normal jitter
      geom.push(x, y)
      sigma.push(0.2)
    }
    const opts = {
      alphamax: (0.75 * 4) / 3,
      lambda: descriptionLambda(256),
      tau: runTau(),
      band: runBand(0.2),
      reach: mergeReach(true),
      stride: candidateStride(true),
    }
    const cmds = fitOpenRuns(geom, sigma, [0, N - 1], opts)
    // One straight run ⇒ a single line to the final sample, no cubics/arcs.
    expect(cmds).toHaveLength(1)
    const last = cmds[0] as { type: string; x: number; y: number }
    expect(last.type).toBe('L')
    expect(last.x).toBeCloseTo(geom[(N - 1) * 2], 6)
    expect(last.y).toBeCloseTo(geom[(N - 1) * 2 + 1], 6)
  })

  it('bounds the DP span window on a large canvas without leaving the band', () => {
    // A gentle 70° arc of radius 400, densely sampled: one long smooth run the DP
    // would span with its full reach on a small canvas.
    const R = 400
    const N = 240
    const geom: number[] = []
    const sigma: number[] = []
    for (let i = 0; i < N; i++) {
      const a = -0.6 + (1.2 * i) / (N - 1)
      geom.push(400 + R * Math.cos(a), 400 + R * Math.sin(a))
      sigma.push(0.2)
    }
    const base = {
      alphamax: (0.75 * 4) / 3,
      lambda: descriptionLambda(4000),
      tau: runTau(),
      band: runBand(0.2),
      reach: mergeReach(true),
      stride: candidateStride(true),
    }
    const full = fitOpenRuns(geom, sigma, [0, N - 1], { ...base, extent: 512 })
    const scaled = fitOpenRuns(geom, sigma, [0, N - 1], { ...base, extent: 4000 })
    // The scaled window is deterministic.
    const scaledAgain = fitOpenRuns(geom, sigma, [0, N - 1], { ...base, extent: 4000 })
    expect(JSON.stringify(scaledAgain)).toBe(JSON.stringify(scaled))
    // A large canvas shrinks the reach, so it never fits fewer segments than the
    // full window — it breaks the run into more pieces, it does not fit it looser.
    expect(scaled.length).toBeGreaterThanOrEqual(full.length)
    // Bounding the window moves where the breaks fall, never the fidelity: every
    // emitted point stays on the true arc within the admissibility band.
    for (const cmds of [full, scaled]) {
      const pts = samplePath([{ type: 'M', x: geom[0], y: geom[1] } as PathCommand, ...cmds])
      for (const [x, y] of pts) {
        expect(Math.abs(Math.hypot(x - 400, y - 400) - R)).toBeLessThan(0.6)
      }
    }
    // An extent at or below the threshold leaves the reach at full — identical to
    // supplying none, so a small image is byte-for-byte unaffected.
    const none = fitOpenRuns(geom, sigma, [0, N - 1], base)
    expect(JSON.stringify(full)).toBe(JSON.stringify(none))
  })

  /**
   * 400 strokes of a zigzag, each 10 px long and square to the next, then `side` px
   * straight on along the axis they turn about, sampled every pixel; and how far a
   * point is from that line.
   */
  function zigzag(side: number): {
    geom: number[]
    vertices: number[]
    off: (p: [number, number]) => number
  } {
    const [strokes, long] = [400, 10]
    const geom: number[] = [0, 0]
    const vertices = [0]
    for (let k = 0; k < strokes; k++) {
      for (let i = 1; i <= long; i++) {
        geom.push((k * long + i) * Math.SQRT1_2, (k % 2 === 0 ? i : long - i) * Math.SQRT1_2)
      }
      vertices.push((k + 1) * long)
    }
    const end = strokes * long * Math.SQRT1_2
    for (let i = 1; i <= side; i++) geom.push(end + i, 0)
    if (side > 0) vertices.push(strokes * long + side)
    const off = ([x, y]: [number, number]): number => {
      if (x > end) return Math.abs(y)
      const along = (x / Math.SQRT1_2 / long) % 2
      return Math.abs(y * Math.SQRT1_2 - ((along < 1 ? along : 2 - along) * long) / 2)
    }
    return { geom, vertices, off }
  }

  /** The path of a run whose samples hold to 0.1 px, no vertex of which counts as a corner. */
  function onePiece(geom: number[], vertices: number[]): [number, number][] {
    const commands = fitOpenRuns(geom, Array<number>(geom.length / 2).fill(0.1), vertices, {
      alphamax: 4 / 3,
      lambda: descriptionLambda(4000),
      tau: runTau(),
      band: runBand(0.2),
      reach: mergeReach(true),
      stride: candidateStride(true),
    })
    return samplePath([{ type: 'M', x: 0, y: 0 }, ...commands])
  }

  it('turns at every vertex of a run however many it has', () => {
    const { geom, vertices, off } = zigzag(0)
    expect(Math.max(...onePiece(geom, vertices).map(off))).toBeLessThan(0.3)
  })

  it('keeps a long side straight however many vertices the run has', () => {
    const { geom, vertices, off } = zigzag(104)
    // The side ends on a sample a corner's anti-aliasing cut across, off its line.
    geom[geom.length - 1] = 0.7
    const path = onePiece(geom, vertices)
    const side = path.filter(([x]) => x > geom[geom.length - 2] - 100)
    expect(side.filter(([x]) => x < geom[geom.length - 2] - 12).length).toBeGreaterThan(3)
    expect(Math.max(...side.filter(([x]) => x < geom[geom.length - 2] - 12).map(off))).toBeLessThan(
      0.1,
    )
  })

  it.each([110, 150])('keeps flat sides of %i px straight beside long noisy edges', (side) => {
    // Ten sides, each followed by 240 px of ripples: a noisy edge offers far more
    // places to end a segment than a side sampled exactly on its line.
    const [ripples, period] = [240, 24]
    const geom = [0, 0]
    const vertices = [0]
    for (let k = 0; k < 10; k++) {
      const x0 = k * (side + ripples)
      for (let i = 1; i <= side; i++) geom.push(x0 + i, i === side ? 0.7 : 0)
      vertices.push(x0 + side)
      for (let i = 1; i <= ripples; i++) {
        const noise = 0.08 * Math.sin(i * i * 1.7 + k)
        geom.push(x0 + side + i, 2 * Math.sin((2 * Math.PI * i) / period) + noise)
        if (i % (period / 2) === period / 4) vertices.push(x0 + side + i)
      }
      vertices.push(x0 + side + ripples)
    }
    const path = onePiece(geom, vertices)
    const off = path.filter(([x]) => {
      const at = x % (side + ripples)
      return at > 12 && at < side - 12
    })
    expect(off.length).toBeGreaterThan(50)
    expect(Math.max(...off.map(([, y]) => Math.abs(y)))).toBeLessThan(0.2)
  })

  it('pins no knot on a staircase corner held at the search’s reach', () => {
    // A soft wavy edge whose samples lie on it at 0.1 px, but for two staircase
    // corners left 1.1 and 1.3 px outside it and held at σ 1 px, as the
    // refinement leaves the corners of a soft line the label pass widened.
    const edge = (x: number): number =>
      100 + 4.74 * Math.sin(0.0467 * x + 0.557) + 1.2 * Math.sin(0.2497 * x)
    const geom: number[] = []
    const sigma: number[] = []
    for (let i = 0; i < 67; i++) {
      geom.push(100 + i, edge(i))
      sigma.push(0.1)
    }
    for (const [i, d] of [
      [24, 1.284],
      [39, 1.111],
    ]) {
      const slope = (edge(i + 0.01) - edge(i - 0.01)) / 0.02
      const l = Math.hypot(1, slope)
      geom[i * 2] -= (slope / l) * d
      geom[i * 2 + 1] += d / l
      sigma[i] = 1
    }
    const cmds = fitOpenRuns(geom, sigma, [0, 66], {
      alphamax: (0.8 * 4) / 3,
      lambda: descriptionLambda(1600),
      tau: runTau(),
      band: runBand(0.2),
      reach: mergeReach(true),
      stride: candidateStride(true),
      extent: 1600,
    })
    const pts = samplePath([{ type: 'M', x: geom[0], y: geom[1] } as PathCommand, ...cmds])
    const worst = Math.max(...pts.map(([x, y]) => Math.abs(y - edge(x - 100))))
    expect(worst).toBeLessThan(0.5)
  })

  it('draws no circle smaller than a lattice corner’s band through it', () => {
    // A thin strand's end: two straight sides 0.6 px apart, the hairpin
    // between them through one lattice corner left 1.6 px out and held at σ ½.
    // The circle through the hairpin's three samples is under a pixel across,
    // and the arc drawn the long way round through the corner beads the end.
    const samples: [number, number, number][] = []
    for (let x = 8; x >= 0; x--) samples.push([x, 0, 0.1])
    samples.push([-1.6, -0.3, 0.5])
    for (let x = 0; x <= 8; x++) samples.push([x + 0.1, -0.6, 0.1])
    const geom = samples.flatMap(([x, y]) => [x, y])
    const sigma = samples.map(([, , s]) => s)
    const n = samples.length
    const cmds = fitOpenRuns(geom, sigma, [0, 8, 10, n - 1], {
      alphamax: (0.25 * 4) / 3,
      lambda: descriptionLambda(1600),
      tau: runTau(),
      band: runBand(0.2),
      reach: mergeReach(true),
      stride: candidateStride(true),
      extent: 1600,
    })
    // Distance of the drawn outline from the polyline through the samples.
    const off = (x: number, y: number): number => {
      let best = Infinity
      for (let i = 0; i + 1 < n; i++) {
        const [ax, ay] = samples[i]
        const dx = samples[i + 1][0] - ax
        const dy = samples[i + 1][1] - ay
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        best = Math.min(best, Math.hypot(ax + dx * t - x, ay + dy * t - y))
      }
      return best
    }
    const pts = samplePath([{ type: 'M', x: geom[0], y: geom[1] } as PathCommand, ...cmds])
    expect(Math.max(...pts.map(([x, y]) => off(x, y)))).toBeLessThan(0.3)
  })

  it('is deterministic', () => {
    const { mask, field } = diskMaskField(128, 64, 64, 40)
    const a = JSON.stringify(trace(mask, field))
    const b = JSON.stringify(trace(mask, field))
    expect(a).toBe(b)
  })
})
