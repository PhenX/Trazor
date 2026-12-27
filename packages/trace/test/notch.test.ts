import { describe, expect, it } from 'vitest'
import type { BinaryMask, GrayImage, PathCommand } from '@trazor/core'
import { decomposeMask, polygonToCommands, ringPolygon } from '@trazor/trace'
import { ringCrossing } from '../src/potrace/runfit'

const SIZE = 64

/** A notch cut into a block from the right, short of its left side. */
interface Notch {
  /** The block's left side, and the notch's blunt end. */
  left: number
  end: number
  /** Where the notch's axis starts at that end, and how far it falls per pixel. */
  axis: number
  fall: number
  /** Half the notch's width at that end, and how fast each side opens. */
  half: number
  slope: number
}

/** The block as a mask and its coverage field. */
function notched(notch: Notch): { mask: BinaryMask; field: GrayImage } {
  const { left, end, axis, fall, half, slope } = notch
  const mask = new Uint8Array(SIZE * SIZE)
  const data = new Float32Array(SIZE * SIZE)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let hits = 0
      for (let j = 0; j < 8; j++) {
        for (let i = 0; i < 8; i++) {
          const px = x + (i + 0.5) / 8
          const py = y + (j + 0.5) / 8
          const block = px > left && px < 40.4 && py > 14.2 && py < 49.6
          const off = Math.abs(py - axis - (px - end) * fall)
          if (block && !(px > end && off < half + (px - end) * slope)) hits++
        }
      }
      if (hits >= 32) mask[y * SIZE + x] = 1
      data[y * SIZE + x] = hits / 64 - 0.5
    }
  }
  return {
    mask: { width: SIZE, height: SIZE, data: mask },
    field: { width: SIZE, height: SIZE, data },
  }
}

/** The outline as a closed polyline, its curves cut into twelve. */
function polyline(commands: PathCommand[]): [number, number][] {
  const points: [number, number][] = []
  for (const c of commands) {
    if (c.type === 'C') {
      const [x0, y0] = points[points.length - 1]
      for (let k = 1; k <= 12; k++) {
        const t = k / 12
        const u = 1 - t
        points.push([
          u * u * u * x0 + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
          u * u * u * y0 + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y,
        ])
      }
    } else if (c.type === 'M' || c.type === 'L') points.push([c.x, c.y])
    else if (c.type !== 'Z') throw new Error(`unexpected ${c.type}`)
  }
  return points
}

/** Where a closed polyline crosses itself. */
function crossings(points: [number, number][]): [number, number][] {
  const n = points.length
  const side = (a: [number, number], b: [number, number], c: [number, number]): number =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  const found: [number, number][] = []
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      const [a, b, c, d] = [points[i], points[(i + 1) % n], points[j], points[(j + 1) % n]]
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) found.push(a)
    }
  }
  return found
}

/** The sides of each would meet in the stem it leaves, or past it. */
const NOTCHES: [string, Notch][] = [
  ['straight', { left: 10.3, end: 12.9, axis: 31.7, fall: 0, half: 0.55, slope: 0.19 }],
  ['falling', { left: 10.68, end: 12.09, axis: 31.3, fall: -0.1, half: 0.7, slope: 0.2 }],
  ['wide', { left: 10.88, end: 11.89, axis: 31.75, fall: -0.21, half: 0.75, slope: 0.32 }],
]

describe.each([
  ['geometric', 0.25],
  ['illustration', 0.6],
])('a narrow notch that ends near the far side of its shape, at %s smoothing', (_, smoothing) => {
  /** The outline of the one ring the notched block has. */
  const traced = (notch: Notch): [number, number][] => {
    const { mask, field } = notched(notch)
    const rings = decomposeMask(mask, 'minority', 1)
    if (rings.length !== 1) throw new Error(`${rings.length} rings`)
    return polyline(
      polygonToCommands(rings[0].points, ringPolygon(rings[0].points, field), {
        curveMode: 'spline',
        smoothing,
        curveOptimize: true,
        optTolerance: 0.2,
      }),
    )
  }

  it.each(NOTCHES)('stops short of the stem it leaves (%s)', (_name, notch) => {
    expect(crossings(traced(notch))).toEqual([])
  })

  it.each(NOTCHES)('still cuts as deep as it was drawn (%s)', (_name, notch) => {
    const { left, end, axis } = notch
    const ends = traced(notch).filter(([x, y]) => Math.abs(y - axis) < 1.5 && x > left + 0.5)
    const deepest = Math.min(...ends.map(([x]) => x))
    expect(Math.abs(deepest - end)).toBeLessThan(1)
  })
})

describe('ringCrossing — whether a straight way crosses a ring', () => {
  /** A square's outline, a sample a pixel: along the top, down the right side and back round. */
  const SIDE = 40
  const steps = Array.from({ length: SIDE }, (_, i) => i)
  const ring = [
    ...steps.flatMap((i) => [i, 0]),
    ...steps.flatMap((i) => [SIDE, i]),
    ...steps.flatMap((i) => [SIDE - i, SIDE]),
    ...steps.flatMap((i) => [0, SIDE - i]),
    0,
    0,
  ]
  const n = 4 * SIDE
  const crosses = ringCrossing(ring, n)

  it('sees an edge between its two ends', () => {
    expect(crosses(0, n - 1, [20.5, 10], [20.5, -10])).toBe(true)
    expect(crosses(0, n - 1, [20.5, -10], [20.5, 10])).toBe(true)
  })

  it('leaves out an edge past either end', () => {
    expect(crosses(0, n - 1, [20.5, 10], [20.5, 0.5])).toBe(false)
    expect(crosses(0, n - 1, [20.5, -1], [20.5, -10])).toBe(false)
  })

  it('reads the stretch it is given, its last step included', () => {
    expect(crosses(0, 21, [20.5, 1], [20.5, -1])).toBe(true)
    expect(crosses(0, 20, [20.5, 1], [20.5, -1])).toBe(false)
    expect(crosses(21, 20, [20.5, 1], [20.5, -1])).toBe(false)
    expect(crosses(150, 21, [20.5, 1], [20.5, -1])).toBe(true)
  })

  it.each([5.5, 20.5, 38.5])('sees an edge far from where the stretch starts (%f px)', (x) => {
    expect(crosses(0, n - 1, [x, 0.3], [x, -0.3])).toBe(true)
  })
})
