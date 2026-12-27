import { describe, expect, it } from 'vitest'
import { mixtureResidual, overshootResidual, representedRegions } from '../src/represent'

const cols = (...c: number[][]): Float64Array => Float64Array.from(c.flat())

describe('mixtureResidual', () => {
  it('reads a blend of two colors as explained, and an outsider as not', () => {
    const inks = cols([0, 0, 0], [1, 0.5, 0.25])
    expect(mixtureResidual([0.5, 0.25, 0.125], inks, 2)).toBeCloseTo(0, 9)
    expect(mixtureResidual([0, 1, 0], inks, 2)).toBeGreaterThan(0.5)
  })

  it('explains a three-color mixture inside the triangle', () => {
    const inks = cols([1, 0, 0], [0, 1, 0], [0, 0, 1])
    expect(mixtureResidual([0.2, 0.3, 0.5], inks, 3)).toBeCloseTo(0, 9)
    // Off the triangle's plane: the distance to it.
    expect(mixtureResidual([0.5, 0.5, 0.5], inks, 3)).toBeCloseTo(Math.sqrt(3) / 6, 6)
  })

  it('needs two colors to mix', () => {
    expect(mixtureResidual([0.1, 0.1, 0.1], cols([0.1, 0.1, 0.1]), 1)).toBe(Infinity)
  })
})

describe('overshootResidual', () => {
  it('explains ringing past either end of a chord, up to the overshoot', () => {
    const inks = cols([0.2, 0.2, 0.2], [0.8, 0.8, 0.8])
    // 10 % past the light end: ringing.
    expect(overshootResidual([0.86, 0.86, 0.86], inks, 2)).toBeCloseTo(0, 9)
    // 30 % past it: not.
    expect(overshootResidual([0.98, 0.98, 0.98], inks, 2)).toBeGreaterThan(0.05)
  })

  it('explains an ink scaled up by a premultiplied resize', () => {
    expect(overshootResidual([0.66, 0.55, 0.11], cols([0.6, 0.5, 0.1]), 1)).toBeCloseTo(0, 9)
  })
})

describe('representedRegions', () => {
  /**
   * A blue field (region 0) of `side`² pixels holding a pad 8 pixels high from
   * (100, 100) on, one region a color of `columns`, `width` pixels wide each.
   */
  function pads(
    side: number,
    width: number,
    columns: readonly (readonly number[])[],
  ): ReturnType<typeof representedRegions> {
    const colors = [[71, 121, 170], ...columns]
    const rgba = new Uint8ClampedArray(side * side * 4)
    const region = new Int32Array(side * side)
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const p = y * side + x
        const column = Math.floor((x - 100) / width)
        const r = y >= 100 && y < 108 && column >= 0 && column < columns.length ? column + 1 : 0
        region[p] = r
        rgba.set([...colors[r], 255], p * 4)
      }
    }
    const regionRgb = Float64Array.from(colors.flat(), (v) => v / 255)
    const candidate = Uint8Array.from(colors, (_, r) => (r === 0 ? 0 : 1))
    return representedRegions(rgba, region, side, side, regionRgb, candidate, 1)
  }
  /** A purple pad, 6 × 8, no mixture of blue makes. */
  const pad = (side: number): ReturnType<typeof representedRegions> =>
    pads(side, 6, [[61, 58, 106]])

  it('counts a small region represented at its own scale when the image share is out of reach', () => {
    // 48 voting pixels: at 200² they reach the image's share (20); at 400² the
    // share asks for 78, and half the pad's own pixels (24) are evidence at its
    // own scale.
    expect(pad(200).represented[1]).toBe(1)
    expect(pad(400).represented[1]).toBe(2)
  })

  it('reads a color against other inks, not another piece of its own', () => {
    // The pad in two halves two shades apart: each explains the other's color.
    const halves = [
      [61, 58, 106],
      [63, 60, 108],
    ]
    expect([...pads(120, 2, halves).represented]).toEqual([0, 1, 1])
    // A third of the way to the blue, the second half is the soft edge of the first.
    const edge = [
      [61, 58, 106],
      [64, 78, 126],
    ]
    expect(pads(120, 2, edge).represented[2]).toBe(0)
  })
})
