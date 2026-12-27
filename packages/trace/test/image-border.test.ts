import { describe, expect, it } from 'vitest'
import type { PathCommand } from '@trazor/core'
import {
  decomposeMask,
  negatedField,
  polygonToCommands,
  ringPolygon,
  signedFieldOf,
} from '@trazor/trace'
import type { SignedField } from '@trazor/trace'
import type { Corners } from './shape-helpers'
import {
  colorField,
  coverageOf,
  crossings,
  grayField,
  missedArea,
  outlineOf,
  polyline,
} from './shape-helpers'

/** The outline of the one shape a `size`-px mask holds. */
function traced(
  mask: Uint8Array,
  field: SignedField | ReturnType<typeof grayField>['field'],
  size: number,
  curveMode: 'polygon' | 'spline',
  smoothing: number,
): PathCommand[] {
  const rings = decomposeMask({ width: size, height: size, data: mask }, 'minority', 1)
  if (rings.length !== 1) throw new Error(`${rings.length} rings`)
  return polygonToCommands(rings[0].points, ringPolygon(rings[0].points, field), {
    curveMode,
    smoothing,
    curveOptimize: true,
    optTolerance: 0.2,
  })
}

/** Shapes the image border cuts off, the size of the image, and the area (px²) an outline of each may miss. */
const CUT_OFF: [string, Corners, number, number][] = [
  [
    'a side that leaves the border at a slant',
    [
      [0.1, 57],
      [0.8, 7],
      [30.8, 7.4],
      [30.1, 57.4],
    ],
    64,
    11,
  ],
  [
    'a side on the border that ends at a slant',
    [
      [90, 1.8],
      [63.1, 0],
      [4.3, 0],
      [4.3, 65],
      [90, 65],
    ],
    90,
    5,
  ],
  [
    'two sides on the border, one at a slant',
    [
      [1.9, 90],
      [0, 59.8],
      [0, 4.3],
      [58.4, 4.3],
      [58.4, 90],
    ],
    90,
    6,
  ],
  [
    'a corner cut across on the border',
    [
      [64, 0],
      [64, 21.1],
      [16.6, 64],
      [0, 64],
      [0, 0],
    ],
    64,
    2,
  ],
  [
    'a stroke that ends on two sides of the border',
    [
      [64, 21],
      [45.3, 0],
      [47.5, 0],
      [64, 18.6],
    ],
    64,
    6,
  ],
  [
    'a steep side that meets a corner of the image',
    [
      [6.2, 0],
      [0, 58.6],
      [0, 85.7],
      [46, 85.7],
      [46, 0],
    ],
    90,
    3,
  ],
]

describe('an outline that meets the image border', () => {
  it.each(CUT_OFF)('is drawn where it is on a color edge: %s', (_, corners, size, most) => {
    const { mask, field } = colorField(coverageOf(outlineOf(corners), size), size)
    expect(missedArea(traced(mask, field, size, 'polygon', 0.75), corners, size)).toBeLessThan(most)
  })

  it('lies on the border where the shape never reaches the full level', () => {
    // As dark gray ink does against a threshold: 0.35 inside, the full 0.5 being black.
    const [, corners, size] = CUT_OFF[1]
    const { mask, field } = grayField(coverageOf(outlineOf(corners), size), size)
    const faint = { ...field, data: field.data.map((v) => (v > 0 ? 0.7 * v : v)) }
    // The pixels beside the side that lies on the border, clear of its two ends.
    const beside = coverageOf(traced(mask, faint, size, 'polygon', 0.75), size).subarray(6, 60)
    expect(Math.min(...beside)).toBeGreaterThan(0.99)
  })

  it('reads the field of what lies outside the shape as well', () => {
    const [, corners, size] = CUT_OFF[1]
    const { mask, field } = grayField(coverageOf(outlineOf(corners), size), size)
    const outside = negatedField(field)
    expect(traced(mask, outside, size, 'polygon', 0.75)).toEqual(
      traced(mask, signedFieldOf(field), size, 'polygon', 0.75),
    )
  })

  it.each([
    [33.8, 33.4, 35],
    [29.2, 32.4, 33.5],
    [36, 32.2, 33.5],
    [27.5, 28.7, 30.5],
  ])('turns onto the border without doubling back (disc at %f, %f of radius %f)', (cx, cy, r) => {
    const size = 64
    const corners = Array.from({ length: 96 }, (_, k): [number, number] => [
      cx + r * Math.cos((k * Math.PI) / 48),
      cy + r * Math.sin((k * Math.PI) / 48),
    ])
    const { mask, field } = grayField(coverageOf(outlineOf(corners), size), size)
    expect(crossings(polyline(traced(mask, field, size, 'spline', 0.25)))).toEqual([])
  })
})
