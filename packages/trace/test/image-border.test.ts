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

/** Strokes the border cuts off at both ends, on images of 64 px, and the area (px²) an outline of each may miss. */
const STROKES: [string, Corners, number][] = [
  [
    'two pixels wide',
    [
      [25.35, 0],
      [17.24, 64],
      [15.17, 64],
      [23.28, 0],
    ],
    4,
  ],
  [
    'across a corner of the image',
    [
      [62.52, 0],
      [0, 49.21],
      [0, 39.96],
      [50.77, 0],
    ],
    4,
  ],
  [
    'nearly level',
    [
      [64, 60.24],
      [0, 47.79],
      [0, 42.19],
      [64, 54.64],
    ],
    4,
  ],
  [
    'nearly upright',
    [
      [27.2, 64],
      [29.6, 0],
      [24.4, 0],
      [22.1, 64],
    ],
    4,
  ],
]

describe('an outline that meets the image border', () => {
  it.each(STROKES)('runs straight to it: a stroke %s', (_, corners, most) => {
    const { mask, field } = colorField(coverageOf(outlineOf(corners), 64), 64)
    for (const smoothing of [0.25, 0.6, 1]) {
      const outline = traced(mask, field, 64, 'spline', smoothing)
      expect(missedArea(outline, corners, 64), `smoothing ${smoothing}`).toBeLessThan(most)
    }
  })

  it('runs straight to it from a side with hard edges, read off the lattice', () => {
    const stroke: Corners = [
      [47.2, 0],
      [49.9, 0],
      [43.3, 64],
      [40.6, 64],
    ]
    const hard = coverageOf(outlineOf(stroke), 64).map((c) => (c >= 0.5 ? 1 : 0))
    const { mask, field } = colorField(hard, 64)
    expect(missedArea(traced(mask, field, 64, 'spline', 0.6), stroke, 64)).toBeLessThan(5)
  })

  it('keeps the bend where the side would meet it far off, or is a curve', () => {
    const stroke: Corners = [
      [64, 20.4],
      [0, 1.54],
      [0, 0.65],
      [0.19, 0],
      [8.98, 0],
      [64, 16.22],
    ]
    const disc = Array.from({ length: 180 }, (_, i): [number, number] => {
      const a = (i * Math.PI) / 90
      return [6.2 + 60 * Math.cos(a), 32 + 60 * Math.sin(a)]
    })
    for (const [corners, most] of [
      [stroke, 5],
      [disc, 3.5],
    ] as const) {
      const { mask, field } = colorField(coverageOf(outlineOf(corners), 64), 64)
      expect(missedArea(traced(mask, field, 64, 'polygon', 0.25), corners, 64)).toBeLessThan(most)
    }
  })

  it('keeps a bend just before it, and both sides of a stroke that end at one point of it', () => {
    const bent: Corners = [
      [0, 20],
      [58, 20],
      [64, 26],
      [64, 50],
      [0, 50],
    ]
    const stroke: Corners = [
      [49.22, 64],
      [38.03, 10.29],
      [39.21, 10.04],
      [50.45, 64],
    ]
    for (const [corners, most] of [
      [bent, 4],
      [stroke, 7],
    ] as const) {
      const { mask, field } = grayField(coverageOf(outlineOf(corners), 64), 64)
      expect(missedArea(traced(mask, field, 64, 'spline', 0.25), corners, 64)).toBeLessThan(most)
    }
    // Its first point lies on the border, beside the bend.
    const corner: Corners = [
      [23.1, 64],
      [64, 0.9],
      [64, 0],
      [63.2, 0],
      [21.7, 64],
    ]
    const { mask, field } = colorField(coverageOf(outlineOf(corner), 64), 64)
    expect(missedArea(traced(mask, field, 64, 'spline', 0.6), corner, 64)).toBeLessThan(13)
  })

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
