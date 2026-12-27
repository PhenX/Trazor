import { describe, expect, it } from 'vitest'
import type { PathCommand } from '@trazor/core'
import { decomposeMask, polygonToCommands, ringPolygon } from '@trazor/trace'
import type { Corners } from './shape-helpers'
import { colorField, coverageOf, doubled, missedArea, outlineOf } from './shape-helpers'

const SIZE = 64

/** The outline of a drawing traced at twice its size, back in source pixels. */
function tracedDoubled(corners: Corners): PathCommand[] {
  const size = 2 * SIZE
  const { mask, field } = colorField(doubled(coverageOf(outlineOf(corners), SIZE), SIZE), size)
  const rings = decomposeMask({ width: size, height: size, data: mask }, 'minority', 1)
  if (rings.length !== 1) throw new Error(`${rings.length} rings`)
  const fit = ringPolygon(rings[0].points, field, undefined, 2)
  return polygonToCommands(rings[0].points, fit, {
    curveMode: 'spline',
    smoothing: 0.25,
    curveOptimize: true,
    optTolerance: 0.2,
    scale: 2,
  }).map(
    (c) =>
      Object.fromEntries(
        Object.entries(c).map(([k, v]) => [k, k === 'type' ? v : v / 2]),
      ) as unknown as PathCommand,
  )
}

/** Drawings, and the area (px²) an outline of each may miss. */
const DRAWINGS: [string, Corners, number][] = [
  [
    'a block with a pointed notch keeps its corners and the point',
    [
      [24.8, 2.1],
      [62.9, 24.1],
      [53.2, 41],
      [38.4, 35.4],
      [50.7, 45.3],
      [41, 62.2],
      [2.8, 40.3],
    ],
    2.8,
  ],
  [
    'a triangle keeps its three points',
    [
      [46.5, 47.3],
      [21.9, 29.8],
      [30.9, 21.4],
    ],
    1.2,
  ],
  [
    'a stroke keeps its blunt point',
    [
      [44.9, 46.4],
      [18.3, 20.5],
      [18.3, 18.1],
      [20.6, 18],
      [47.2, 44],
      [47.2, 46.3],
    ],
    3.5,
  ],
  [
    'a stroke keeps its square ends',
    [
      [39.6, 23],
      [26.8, 43.1],
      [24.6, 41.7],
      [37.4, 21.6],
    ],
    2.4,
  ],
]

describe('the tips of a drawing traced at twice its size', () => {
  it.each(DRAWINGS)('%s', (_, corners, most) => {
    expect(missedArea(tracedDoubled(corners), corners, SIZE)).toBeLessThan(most)
  })
})
