import type { LabelMap } from '@trazor/core'
import { describe, expect, it } from 'vitest'
import { absorbMixtureLabels, dissolveBlendBands, returnSeamPixels } from '../src/index'
import { isSteep, slopeAcross } from '../src/mixture'
import { rasterOf } from './helpers'
import type { Rgba } from './helpers'

type Rgb = [number, number, number]

/** Count pixels per label. */
function census(labels: LabelMap): number[] {
  const out = new Array(labels.count).fill(0)
  for (const l of labels.data) if (l >= 0) out[l]++
  return out
}

describe('absorbMixtureLabels', () => {
  // 40×20: black left (label 0), white right (label 1), and a two-column band
  // in the middle (label 2) whose pixels are grays on the black↔white segment —
  // exactly the anti-aliased rim k-means hands its own centroid.
  const W = 40
  const H = 20
  const band = (x: number): Rgba => {
    if (x < 19) return [0, 0, 0, 255]
    if (x === 19) return [96, 96, 96, 255]
    if (x === 20) return [160, 160, 160, 255]
    return [255, 255, 255, 255]
  }
  const labelOf = (x: number): number => (x < 19 ? 0 : x <= 20 ? 2 : 1)
  const makeLabels = (): LabelMap => {
    const data = new Int32Array(W * H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data[y * W + x] = labelOf(x)
    return { width: W, height: H, data, count: 3 }
  }
  const palette = Uint8Array.from([0, 0, 0, 255, 255, 255, 128, 128, 128])

  it('dissolves a rim label into the two neighbors it blends', () => {
    const image = rasterOf(W, H, band)
    const labels = makeLabels()
    absorbMixtureLabels(image, labels, palette)
    const counts = census(labels)
    expect(counts[2]).toBe(0) // the mixture band is gone
    // Its columns split to the nearer ink: x=19 (t≈0.62 toward black) → black,
    // x=20 (t≈0.37) → white.
    for (let y = 0; y < H; y++) {
      expect(labels.data[y * W + 19]).toBe(0)
      expect(labels.data[y * W + 20]).toBe(1)
    }
  })

  it('keeps a filled tint region that merely lies on the chord', () => {
    // A solid 8-wide gray block between black and white: its color is a blend of
    // the two, but it fills interior area, so it is a chosen ink, not a rim.
    const blockX = (x: number): number => (x < 16 ? 0 : x < 24 ? 2 : 1)
    const image = rasterOf(W, H, (x) =>
      x < 16 ? [0, 0, 0, 255] : x < 24 ? [128, 128, 128, 255] : [255, 255, 255, 255],
    )
    const data = new Int32Array(W * H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data[y * W + x] = blockX(x)
    const labels: LabelMap = { width: W, height: H, data, count: 3 }
    absorbMixtureLabels(image, labels, palette)
    expect(census(labels)[2]).toBe(8 * H) // untouched
  })

  it('keeps a thin band whose color is off the neighbors’ segment', () => {
    // The middle columns are saturated red — not a blend of black and white.
    const red = Uint8Array.from([0, 0, 0, 255, 255, 255, 220, 30, 30])
    const image = rasterOf(W, H, (x) =>
      x < 19 ? [0, 0, 0, 255] : x <= 20 ? [220, 30, 30, 255] : [255, 255, 255, 255],
    )
    const labels = makeLabels()
    absorbMixtureLabels(image, labels, red)
    expect(census(labels)[2]).toBe(2 * H) // a real ink, kept
  })

  it('is a no-op with fewer than three labels', () => {
    const image = rasterOf(W, H, (x) => (x < 20 ? [0, 0, 0, 255] : [255, 255, 255, 255]))
    const data = new Int32Array(W * H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data[y * W + x] = x < 20 ? 0 : 1
    const labels: LabelMap = { width: W, height: H, data, count: 2 }
    const before = labels.data.slice()
    absorbMixtureLabels(image, labels, Uint8Array.from([0, 0, 0, 255, 255, 255]))
    expect(labels.data).toEqual(before)
  })
})

describe('returnSeamPixels', () => {
  // 24×24: a black band on top (label 0) over a cream band below (label 1),
  // meeting across rows 11–12, with an orange field (label 2) filling the
  // left third and touching the seam's end — the region a flood can let run
  // along the seam between the other two.
  const W = 24
  const H = 24
  const BLACK: Rgba = [2, 10, 9, 255]
  const CREAM: Rgba = [235, 224, 152, 255]
  const ORANGE: Rgba = [224, 87, 41, 255]
  const palette = Uint8Array.from([2, 10, 9, 235, 224, 152, 224, 87, 41])
  const mix = (t: number): Rgba => [
    Math.round(BLACK[0] * t + CREAM[0] * (1 - t)),
    Math.round(BLACK[1] * t + CREAM[1] * (1 - t)),
    Math.round(BLACK[2] * t + CREAM[2] * (1 - t)),
    255,
  ]
  /** The scene with `seam` (a color per seam row 11 and 12) labeled `seamLabel` right of the field. */
  function scene(
    seam: (y: number) => Rgba | null,
    seamLabel: number,
  ): { image: ReturnType<typeof rasterOf>; labels: LabelMap } {
    const data = new Int32Array(W * H)
    const image = rasterOf(W, H, (x, y) => {
      if (x < 8) return ORANGE
      return seam(y) ?? (y < 12 ? BLACK : CREAM)
    })
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        data[y * W + x] = x < 8 ? 2 : seam(y) ? seamLabel : y < 12 ? 0 : 1
      }
    }
    return { image, labels: { width: W, height: H, data, count: 3 } }
  }

  it('hands a seam a third region ran along back to the two sides, by coverage', () => {
    // Rows 11 and 12 carry the anti-aliased blend (70 % black, then 30 %),
    // but the orange field claimed them.
    const { image, labels } = scene((y) => (y === 11 ? mix(0.7) : y === 12 ? mix(0.3) : null), 2)
    const moved = returnSeamPixels(image, labels, palette)
    expect(moved).toBe(2 * (W - 8))
    for (let x = 8; x < W; x++) {
      expect(labels.data[11 * W + x]).toBe(0)
      expect(labels.data[12 * W + x]).toBe(1)
    }
    // The field itself is a real region and stays.
    expect(labels.data[5 * W + 3]).toBe(2)
  })

  it('keeps a line drawn in the region’s own color', () => {
    const { image, labels } = scene((y) => (y === 11 ? ORANGE : null), 2)
    const before = labels.data.slice()
    expect(returnSeamPixels(image, labels, palette)).toBe(0)
    expect(labels.data).toEqual(before)
  })

  it('keeps a region whose own color is a blend of the two sides', () => {
    // A dark tone that lies on the black–cream segment is an intermediate
    // ink, not a third color, so its thin run is left to the mixture pass.
    const tone = Uint8Array.from([2, 10, 9, 235, 224, 152, 61, 64, 45])
    const { image, labels } = scene((y) => (y === 11 ? mix(0.5) : null), 2)
    const before = labels.data.slice()
    expect(returnSeamPixels(image, labels, tone)).toBe(0)
    expect(labels.data).toEqual(before)
  })
})

describe('slopeAcross', () => {
  /** The slope at (`x`, `y`) of white over black, whose share is `share` of each pixel. */
  const slopeAt = (
    share: (x: number, y: number) => number,
    x: number,
    y: number,
    [w, h] = [5, 5],
  ): number | null => {
    const image = rasterOf(w, h, (i, j) => {
      const v = Math.round(share(i, j) * 250)
      return [v, v, v, 255]
    })
    const labels: LabelMap = { width: w, height: h, data: new Int32Array(w * h), count: 2 }
    return slopeAcross(
      image.data,
      labels,
      Uint8Array.from([250, 250, 250, 0, 0, 0]),
      y * w + x,
      0,
      1,
    )
  }

  it('is the change of the blend per pixel, whatever way the edge runs', () => {
    expect(slopeAt((x) => x / 4, 2, 2)).toBeCloseTo(0.25, 2)
    expect(slopeAt((_, y) => y / 4, 2, 2)).toBeCloseTo(0.25, 2)
    expect(slopeAt((x, y) => 0.06 * x + 0.08 * y, 2, 2)).toBeCloseTo(0.1, 2)
  })

  it('is the same on the border of the image, and none across one pixel', () => {
    const ramp = (x: number, y: number): number => 0.3 + 0.06 * x + 0.04 * y
    for (const [x, y] of [
      [0, 0],
      [2, 0],
      [4, 2],
      [0, 2],
      [2, 4],
    ]) {
      expect(slopeAt(ramp, x, y)).toBeCloseTo(Math.hypot(0.06, 0.04), 2)
    }
    expect(slopeAt((x) => 0.3 + 0.1 * x, 2, 0, [5, 1])).toBeCloseTo(0.1, 2)
    expect(slopeAt((_, y) => 0.3 + 0.1 * y, 0, 2, [1, 5])).toBeCloseTo(0.1, 2)
  })

  it('tells nothing where either color holds over three quarters of the pixel', () => {
    expect(slopeAt((x) => 0.74 - 0.1 * x, 0, 2)).not.toBeNull()
    expect(slopeAt((x) => 0.76 - 0.1 * x, 0, 2)).toBeNull()
    expect(slopeAt((x) => 0.24 + 0.1 * x, 0, 2)).toBeNull()
  })
})

describe('isSteep', () => {
  /**
   * Whether the columns `band` of a soft edge are steep: an image 9 pixels high
   * whose column `x` is white over black by the share `share(x)`.
   */
  const steep = (share: (x: number) => number, band: readonly number[], usual: number): boolean => {
    const [w, h] = [24, 9]
    const image = rasterOf(w, h, (x) => {
      const v = Math.round(share(x) * 250)
      return [v, v, v, 255]
    })
    const labels: LabelMap = { width: w, height: h, data: new Int32Array(w * h), count: 2 }
    const pixels = Array.from({ length: h }, (_, y) => band.map((x) => y * w + x)).flat()
    const colors = Uint8Array.from([250, 250, 250, 0, 0, 0])
    return isSteep(image.data, labels, colors, pixels, () => [0, 1], usual)
  }
  /** A soft edge around column 12, its share changing by `slope` a pixel there. */
  const edge =
    (slope: number) =>
    (x: number): number =>
      1 / (1 + Math.exp(4 * slope * (x - 12)))

  it('tells an edge by its middle, 0.4 times as steep as the usual one or more', () => {
    expect(steep(edge(0.1), [10, 11, 12, 13, 14], 0.1 / 0.45)).toBe(true)
    expect(steep(edge(0.1), [10, 11, 12, 13, 14], 0.1 / 0.35)).toBe(false)
  })

  it('tells one by its ends where they are most of it, 0.6 times as steep or more', () => {
    // Shares of 0.80 to 0.94, where the slope is a fifth to two thirds of the middle one's.
    const ends = [5, 6, 7, 8]
    expect(steep(edge(0.1), ends, 0.1 / 0.7)).toBe(true)
    expect(steep(edge(0.1), ends, 0.1 / 0.5)).toBe(false)
  })

  it('is false for a band that is level on a third of its width, however steep its rims', () => {
    const line = (x: number): number => (x < 9 ? 1 : x < 12 ? 0.87 : x === 12 ? 0.5 : 0)
    expect(steep(line, [9, 10, 11, 12], 0.25)).toBe(false)
  })

  it.each([false, true])(
    'is false for a line past the color of a fill, not for its smeared rim (sides swapped: %s)',
    (swapped) => {
      // A ground, a rim, two columns of `ink` and a fill.
      const past = (ground: Rgb, fill: Rgb, ink: Rgb): boolean => {
        const [w, h] = [12, 9]
        const rim = ground.map((v, k) => (v + fill[k]) / 2)
        const image = rasterOf(w, h, (x) => {
          const [r, g, b] = x < 4 ? ground : x === 4 ? rim : x < 7 ? ink : fill
          return [r, g, b, 255]
        })
        const labels: LabelMap = { width: w, height: h, data: new Int32Array(w * h), count: 2 }
        const pixels = Array.from({ length: h }, (_, y) => [4, 5, 6].map((x) => y * w + x)).flat()
        const colors = Uint8Array.from(swapped ? [...fill, ...ground] : [...ground, ...fill])
        return isSteep(image.data, labels, colors, pixels, () => [0, 1], 0.5)
      }
      const WHITE: Rgb = [250, 250, 250]
      const GRAY: Rgb = [40, 40, 40]
      expect(past(WHITE, GRAY, [24, 24, 24])).toBe(false)
      expect(past(WHITE, GRAY, [28, 28, 28])).toBe(true)
      // White beside a light gray.
      expect(past(GRAY, [215, 215, 215], WHITE)).toBe(false)
      // Black beside a dark red, off the way from a blue ground: a line. As far off, brighter in one channel: a rim.
      const SKY: Rgb = [60, 170, 240]
      const RED: Rgb = [45, 0, 0]
      expect(past(SKY, RED, [0, 0, 0])).toBe(false)
      expect(past(SKY, RED, [0, 8, 8])).toBe(false)
      expect(past(SKY, RED, [22, 0, 0])).toBe(true)
      expect(past(SKY, RED, [10, 16, 0])).toBe(true)
    },
  )

  it('is true where nothing tells, all of the band in one of the two colors', () => {
    const faint = (x: number): number => (x < 9 ? 1 : x < 13 ? 0.97 : 0)
    expect(steep(faint, [9, 10, 11], 0.25)).toBe(true)
    expect(steep(edge(0.1), [10, 11, 12], Infinity)).toBe(true)
  })
})

describe('dissolveBlendBands', () => {
  // 40×20: an orange field (label 0) left of a blue one (label 1), and between
  // them the columns a test labels 2 — a band of blend colors grown along the
  // soft edge between the two, or a stroke drawn in a color of its own.
  const W = 40
  const H = 20
  const ORANGE: Rgba = [224, 87, 41, 255]
  const BLUE: Rgba = [91, 126, 172, 255]
  const palette = Uint8Array.from([224, 87, 41, 91, 126, 172, 157, 106, 106])
  const FLAT = 0.02
  /** The blend `t` of orange over blue, its green channel moved by `shift`. */
  const mix = (t: number, shift = 0, left = ORANGE, right = BLUE): Rgba => [
    Math.round(left[0] * t + right[0] * (1 - t)),
    Math.round(left[1] * t + right[1] * (1 - t)) + shift,
    Math.round(left[2] * t + right[2] * (1 - t)),
    255,
  ]
  /**
   * The scene with each column of `band` in its color and labeled 2 (orange
   * left of the band, blue right of it), and a gradient that is flat only on
   * the `flat` columns.
   */
  function scene(
    band: Map<number, Rgba>,
    flat: readonly number[] = [],
    left = ORANGE,
    right = BLUE,
  ): { image: ReturnType<typeof rasterOf>; labels: LabelMap; gradient: Float32Array } {
    const first = Math.min(...band.keys())
    const image = rasterOf(W, H, (x) => band.get(x) ?? (x < first ? left : right))
    const data = new Int32Array(W * H)
    const gradient = new Float32Array(W * H).fill(1)
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        data[y * W + x] = band.has(x) ? 2 : x < first ? 0 : 1
        if (flat.includes(x)) gradient[y * W + x] = 0
      }
    }
    return { image, labels: { width: W, height: H, data, count: 3 }, gradient }
  }
  const columnLabels = (labels: LabelMap, x: number): Set<number> =>
    new Set(Array.from({ length: H }, (_, y) => labels.data[y * W + x]))

  it('hands a band of blend colors back to the two fills, split at half coverage', () => {
    // Three columns of a ramp from orange to blue: a band thicker than a hair,
    // holding a stretch of the ramp across it.
    const { image, labels, gradient } = scene(
      new Map([
        [18, mix(0.8)],
        [19, mix(0.55)],
        [20, mix(0.3)],
      ]),
    )
    expect(dissolveBlendBands(image, labels, palette, gradient, FLAT)).toBe(3 * H)
    expect(census(labels)[2]).toBe(0)
    expect(columnLabels(labels, 19)).toEqual(new Set([0]))
    expect(columnLabels(labels, 20)).toEqual(new Set([1]))
  })

  it('hands back a hair of one blend', () => {
    const { image, labels, gradient } = scene(new Map([[20, mix(0.6)]]))
    expect(dissolveBlendBands(image, labels, palette, gradient, FLAT)).toBe(H)
    expect(columnLabels(labels, 20)).toEqual(new Set([0]))
  })

  it('reads the smeared chroma of a compressed edge as a blend', () => {
    // Chroma subsampling pushes each pixel of the edge off the blend segment —
    // here by ~20 sRGB levels, more than a clean anti-aliased pixel ever strays
    // — in opposite directions on either side, so the band's mean stays on it.
    const { image, labels, gradient } = scene(
      new Map([
        [19, mix(0.7, 20)],
        [20, mix(0.3, -20)],
      ]),
    )
    expect(dissolveBlendBands(image, labels, palette, gradient, FLAT)).toBe(2 * H)
    expect(columnLabels(labels, 19)).toEqual(new Set([0]))
    expect(columnLabels(labels, 20)).toEqual(new Set([1]))
  })

  it('reads the ends of the ramp as part of the band', () => {
    // Two of the four columns are next to all orange and next to all blue.
    const { image, labels, gradient } = scene(
      new Map([
        [18, mix(0.95)],
        [19, mix(0.6)],
        [20, mix(0.35)],
        [21, mix(0.04)],
      ]),
    )
    expect(dissolveBlendBands(image, labels, palette, gradient, FLAT)).toBe(4 * H)
    expect(columnLabels(labels, 19)).toEqual(new Set([0]))
    expect(columnLabels(labels, 20)).toEqual(new Set([1]))
  })

  it('allows the mean of a band as far off the blends as the contrast across it does', () => {
    // The two fills lie 191 levels apart: a ramp tinted 24 levels all along is
    // their edge, one tinted 30 a color of its own.
    const tinted = (shift: number): ReturnType<typeof scene> =>
      scene(
        new Map([
          [18, mix(0.8, shift)],
          [19, mix(0.55, shift)],
          [20, mix(0.3, shift)],
        ]),
      )
    const edge = tinted(24)
    expect(dissolveBlendBands(edge.image, edge.labels, palette, edge.gradient, FLAT)).toBe(3 * H)
    const line = tinted(30)
    expect(dissolveBlendBands(line.image, line.labels, palette, line.gradient, FLAT)).toBe(0)
  })

  it('allows a few levels off the blends however near the two fills are', () => {
    // Two browns 52 levels apart, and between them a ramp 11 levels off their blends.
    const [left, right]: Rgba[] = [
      [120, 80, 60, 255],
      [150, 110, 90, 255],
    ]
    const colors = Uint8Array.from([left, right, [137, 107, 77]].flatMap((c) => c.slice(0, 3)))
    const { image, labels, gradient } = scene(
      new Map([
        [18, mix(0.8, 14, left, right)],
        [19, mix(0.55, 14, left, right)],
        [20, mix(0.3, 14, left, right)],
      ]),
      [],
      left,
      right,
    )
    expect(dissolveBlendBands(image, labels, colors, gradient, FLAT)).toBe(3 * H)
  })

  it('keeps a band whose pixels are no blends, though their mean is one', () => {
    const { image, labels, gradient } = scene(
      new Map([
        [19, mix(0.7, 60)],
        [20, mix(0.3, -60)],
      ]),
    )
    expect(dissolveBlendBands(image, labels, palette, gradient, FLAT)).toBe(0)
  })

  it('keeps a band flatter than the edges of the image, a hair or wider', () => {
    // The blend changes by 0.275 a pixel across the middle of the hair, by 0.15
    // across the five columns.
    const hair = [0.55, 0.45]
    const wide = [0.8, 0.65, 0.5, 0.35, 0.2]
    const moved = (band: readonly number[], slope: number): number => {
      const { image, labels, gradient } = scene(new Map(band.map((t, i) => [18 + i, mix(t)])))
      return dissolveBlendBands(image, labels, palette, gradient, FLAT, 1, slope)
    }
    expect(moved(hair, 0.66)).toBe(2 * H)
    expect(moved(hair, 0.71)).toBe(0)
    expect(moved(wide, 0.36)).toBe(5 * H)
    expect(moved(wide, 0.39)).toBe(0)
    // Nothing in a hair that one of the two covers this much tells its slope.
    expect(moved([0.8], 0.71)).toBe(H)
  })

  it('keeps a stroke drawn in an intermediate color', () => {
    // Five columns: an anti-aliased column on each side of a plateau of one
    // blend. Its coverage spreads like a ramp's, but its core is flat — a
    // stroke painted in that color.
    const { image, labels, gradient } = scene(
      new Map([
        [16, mix(0.8)],
        [17, mix(0.5)],
        [18, mix(0.5)],
        [19, mix(0.5)],
        [20, mix(0.2)],
      ]),
      [18],
    )
    const before = labels.data.slice()
    expect(dissolveBlendBands(image, labels, palette, gradient, FLAT)).toBe(0)
    expect(labels.data).toEqual(before)
  })

  it('keeps a line in a color of its own between the two fills', () => {
    const dark = Uint8Array.from([224, 87, 41, 91, 126, 172, 40, 30, 30])
    const { image, labels, gradient } = scene(
      new Map([
        [19, [40, 30, 30, 255]],
        [20, [40, 30, 30, 255]],
      ]),
    )
    expect(dissolveBlendBands(image, labels, dark, gradient, FLAT)).toBe(0)
    expect(census(labels)[2]).toBe(2 * H)
  })

  it('keeps a line within one field, and a spur that meets the second only at its tip', () => {
    // Column 10 runs inside the orange field; row 10 runs from x 12 to the blue
    // field's edge, which it meets end-on.
    const image = rasterOf(W, H, (x, y) =>
      x === 10 || (y === 10 && x >= 12 && x < 20) ? mix(0.5) : x < 20 ? ORANGE : BLUE,
    )
    const data = new Int32Array(W * H)
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        data[y * W + x] = x === 10 || (y === 10 && x >= 12 && x < 20) ? 2 : x < 20 ? 0 : 1
      }
    }
    const labels: LabelMap = { width: W, height: H, data, count: 3 }
    const gradient = new Float32Array(W * H).fill(1)
    expect(dissolveBlendBands(image, labels, palette, gradient, FLAT)).toBe(0)
  })

  describe('strokes of an outline across one field', () => {
    // 24×22: a cream field (label 0) under a brown outline (label 1, rows 0–2)
    // and over a navy one (label 3, rows 19–21). The test draws hairs of label 2
    // in blends of an outline over the cream.
    const SW = 24
    const SH = 22
    const CREAM: Rgba = [244, 240, 200, 255]
    const BROWN: Rgba = [56, 24, 19, 255]
    const NAVY: Rgba = [7, 9, 19, 255]
    /** `ink` over the cream at coverage `a`. */
    const over = (ink: Rgba, a: number): Rgba => [
      Math.round(ink[0] * a + CREAM[0] * (1 - a)),
      Math.round(ink[1] * a + CREAM[1] * (1 - a)),
      Math.round(ink[2] * a + CREAM[2] * (1 - a)),
      255,
    ]
    /**
     * The scene with label 2 on the pixels `hair` colors, and the palette with
     * label 2 at the mean of those pixels (`inks`).
     */
    function strokeScene(hair: (x: number, y: number) => Rgba | undefined): {
      image: ReturnType<typeof rasterOf>
      labels: LabelMap
      inks: Uint8Array
      gradient: Float32Array
    } {
      const ground = (y: number): Rgba => (y < 3 ? BROWN : y >= 19 ? NAVY : CREAM)
      const image = rasterOf(SW, SH, (x, y) => hair(x, y) ?? ground(y))
      const data = new Int32Array(SW * SH)
      const sum = [0, 0, 0]
      let count = 0
      for (let y = 0; y < SH; y++) {
        for (let x = 0; x < SW; x++) {
          const c = hair(x, y)
          data[y * SW + x] = c ? 2 : y < 3 ? 1 : y >= 19 ? 3 : 0
          if (!c) continue
          for (let i = 0; i < 3; i++) sum[i] += c[i]
          count++
        }
      }
      const mean = sum.map((v) => Math.round(v / count))
      const inks = Uint8Array.from([
        ...CREAM.slice(0, 3),
        ...BROWN.slice(0, 3),
        ...mean,
        ...NAVY.slice(0, 3),
      ])
      const labels: LabelMap = { width: SW, height: SH, data, count: 4 }
      return { image, labels, inks, gradient: new Float32Array(SW * SH).fill(1) }
    }
    /**
     * A two-pixel hair down columns 11–12 from row 3 to row `end`: the brown
     * outline's ink at coverage `a` (`b` on its right column), reaching 0.95
     * where it leaves the brown; on row 18 it meets the navy and blends with it.
     */
    const separator =
      (end: number, a: number, b: number) =>
      (x: number, y: number): Rgba | undefined => {
        if ((x !== 11 && x !== 12) || y < 3 || y > end) return undefined
        if (y === 18) return over(NAVY, x === 11 ? 0.7 : 0.3)
        if (y === 3) return over(BROWN, x === 11 ? 0.95 : 0.8)
        return over(BROWN, x === 11 ? a : b)
      }
    const at = (labels: LabelMap, x: number, y: number): number => labels.data[y * SW + x]

    it('paints a hair that runs from outline to outline in the ink it reaches', () => {
      // The outlines hold 4 of its 36 border pixels, too few for a band; its
      // darkest pixel reaches the brown's lightness, never the navy's.
      const { image, labels, inks, gradient } = strokeScene(separator(18, 0.6, 0.4))
      expect(dissolveBlendBands(image, labels, inks, gradient, FLAT)).toBe(32)
      expect(census(labels)[2]).toBe(0)
      for (let y = 3; y < 18; y++) {
        expect(at(labels, 11, y)).toBe(1)
        expect(at(labels, 12, y)).toBe(1)
      }
      // The row along the navy is that outline's rim, split by its coverage.
      expect(at(labels, 11, 18)).toBe(3)
      expect(at(labels, 12, 18)).toBe(0)
    })

    it('keeps a hair that meets an outline only at its tip', () => {
      const { image, labels, inks, gradient } = strokeScene(separator(12, 0.6, 0.4))
      expect(dissolveBlendBands(image, labels, inks, gradient, FLAT)).toBe(0)
    })

    it('keeps a hair whose darkest pixel never reaches an outline', () => {
      const { image, labels, inks, gradient } = strokeScene((x, y) =>
        (x === 11 || x === 12) && y >= 3 && y <= 18 ? over(BROWN, 0.5) : undefined,
      )
      expect(dissolveBlendBands(image, labels, inks, gradient, FLAT)).toBe(0)
    })

    it('keeps a hair whose color also paints a glyph of its own', () => {
      // A second piece of label 2, a short stroke inside the cream: the color is
      // an ink of the drawing, and the hair a stroke drawn in it.
      const stroke = separator(18, 0.6, 0.4)
      const { image, labels, inks, gradient } = strokeScene((x, y) =>
        (x === 4 || x === 5) && y >= 8 && y <= 13 ? over(BROWN, 0.6) : stroke(x, y),
      )
      expect(dissolveBlendBands(image, labels, inks, gradient, FLAT)).toBe(0)
    })
  })
})
