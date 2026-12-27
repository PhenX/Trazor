import { rgbToOklab } from '@trazor/core'
import { describe, expect, it } from 'vitest'
import { unmixThinInks } from '../src/unmix'
import type { UnmixResult } from '../src/unmix'

const W = 32
const H = 16
const WHITE = [246, 246, 246]
const BLACK = [3, 2, 1]

/**
 * A black outline (region 1, x ≤ 6) on a white field (region 0), and region 2:
 * a strip two pixels high running along the field from the outline, its pixels
 * painted by `paint`. What {@link unmixThinInks} finds, at the source size.
 */
function strip(paint: (x: number, y: number) => readonly number[]): UnmixResult {
  const rgba = new Uint8ClampedArray(W * H * 4)
  const region = new Int32Array(W * H)
  const size = new Float64Array(3)
  const sum = new Float64Array(9)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x
      const r = x <= 6 ? 1 : (y === 7 || y === 8) && x <= 22 ? 2 : 0
      const c = r === 1 ? BLACK : r === 2 ? paint(x, y) : WHITE
      region[p] = r
      rgba.set([c[0], c[1], c[2], 255], p * 4)
      size[r]++
      for (let k = 0; k < 3; k++) sum[r * 3 + k] += c[k] / 255
    }
  }
  const mL = new Float64Array(3)
  const mA = new Float64Array(3)
  const mB = new Float64Array(3)
  for (let r = 0; r < 3; r++) {
    const s = size[r]
    ;[mL[r], mA[r], mB[r]] = rgbToOklab(sum[r * 3] / s, sum[r * 3 + 1] / s, sum[r * 3 + 2] / s)
  }
  return unmixThinInks(rgba, region, W, H, 3, new Uint8Array([0, 0, 1]), size, mL, mA, mB, 1)
}

/**
 * The field's rim along the outline: its four pixels nearest the outline blend
 * toward the black, a grey tinted green by `tint(x, y)` levels (the chroma a
 * compressed red edge rings past its outline); the rest is the field, faintly
 * tinted.
 */
function rim(tint: (x: number, y: number) => number): (x: number, y: number) => number[] {
  return (x, y) => {
    const v = x <= 10 ? [70, 110, 150, 190][x - 7] : x <= 12 ? 225 : 240
    const d = x <= 10 ? tint(x, y) : x <= 12 ? 2 : 1
    return [v, v + d, v]
  }
}

describe('unmixThinInks — the rim of a field along an outline', () => {
  it('keeps the mean of a rim whose tint is uneven, as compression rings it', () => {
    // The blends at the dark end are tinted 1 or 19 levels green by turns: their
    // mean sits just past the mixture tolerance off the black–white chord, by
    // less than its standard error, and most of the strip is the field.
    const res = strip(rim((x, y) => ((x + y) % 2 === 0 ? 1 : 19)))
    expect(res.unmixed[2]).toBe(0)
  })

  it('unmixes the same rim when its pixels carry one tint alike, as an ink drawn there', () => {
    const res = strip(rim(() => 10))
    expect(res.unmixed[2]).toBe(1)
  })
})

describe('unmixThinInks — a line between two fields, near the color of one', () => {
  const BRICK = [150, 70, 60]
  const CREAM = [240, 220, 200]
  const NAVY = [40, 60, 90]
  /**
   * A brick field (region 0) beside a cream one (region 1), and between them a
   * line two pixels wide (region 2) in a navy that lies 0.21 from the brick in
   * Oklab and covers three quarters of each of its pixels. In the brick lies an
   * area eight pixels wide and `rows` high painted `solid` (region 3), with a flat
   * core or without. Whether the line takes its ink, each pixel drawn `scale`
   * times as wide and high.
   */
  function takesInk(rows: number, solid = NAVY, { core = true, scale = 1 } = {}): boolean {
    const [w, h] = [48 * scale, 24 * scale]
    const rgba = new Uint8ClampedArray(w * h * 4)
    const region = new Int32Array(w * h)
    const colors: number[][][] = [[], [], [], []]
    for (let Y = 0; Y < h; Y++) {
      for (let X = 0; X < w; X++) {
        const [x, y] = [Math.floor(X / scale), Math.floor(Y / scale)]
        const inSolid = x >= 4 && x < 12 && y >= 4 && y < 4 + rows
        const r = inSolid ? 3 : x < 23 ? 0 : x > 24 ? 1 : 2
        const side = x < 24 ? BRICK : CREAM
        const line = side.map((v, k) => Math.round(v * 0.25 + NAVY[k] * 0.75))
        const c = [side, side, line, solid][r]
        region[Y * w + X] = r
        rgba.set([...c, 255], (Y * w + X) * 4)
        colors[r].push([...c])
      }
    }
    const mean = (r: number, k: number): number =>
      colors[r].reduce((t, c) => t + c[k], 0) / (colors[r].length * 255)
    const lab = colors.map((_, r) => rgbToOklab(mean(r, 0), mean(r, 1), mean(r, 2)))
    const [mL, mA, mB] = [0, 1, 2].map((k) => Float64Array.from(lab, (c) => c[k]))
    const size = Float64Array.from(colors, (c) => c.length)
    const coreless = new Uint8Array([0, 0, 1, core ? 0 : 1])
    const { unmixed } = unmixThinInks(rgba, region, w, h, 4, coreless, size, mL, mA, mB, scale)
    return unmixed[2] === 1
  }

  it.each([1, 2])('takes its ink where the image fills an area with it (%i×)', (scale) => {
    expect(takesInk(8, NAVY, { scale })).toBe(true)
    // An area of 56 pixels is no such fill, nor is one in a lighter blue, or one without a core.
    expect(takesInk(7, NAVY, { scale })).toBe(false)
    expect(takesInk(8, [60, 90, 130], { scale })).toBe(false)
    expect(takesInk(8, NAVY, { core: false, scale })).toBe(false)
  })
})
