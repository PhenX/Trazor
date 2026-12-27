import type { BinaryMask } from '@trazor/core'
import { ciede2000, oklabToRgb, rgbToLab } from '@trazor/core'
import { describe, expect, it } from 'vitest'
import { segmentRegions, upscaleImage } from '../src/index'
import { toneModes } from '../src/segment'
import { rasterOf } from './helpers'
import type { Rgba } from './helpers'

const BLACK: Rgba = [0, 0, 0, 255]
const SKIN: Rgba = [230, 180, 140, 255]

/** An Oklab color as an 8-bit clamped RGBA pixel. */
function okPixel(L: number, a: number, b: number): Rgba {
  const [r, g, bl] = oklabToRgb(L, a, b)
  const c = (v: number): number => Math.max(0, Math.min(255, Math.round(v * 255)))
  return [c(r), c(g), c(bl), 255]
}

// A close-but-distinct Oklab pair (ΔE ≈ 0.07): merged by the flat `mergeThreshold`
// (0.1) yet above the near-duplicate floor (`SRM_FLOOR` ≈ 0.03) — a coral sun
// against a pink sky, the colors size-aware merging must keep apart at scale.
const CORAL = okPixel(0.6, 0.05, 0.02)
const PINK = okPixel(0.6, 0.12, 0.02)

/** Two flat colors joined by a 4px anti-aliased ramp (a black outline meeting skin). */
function rampImage(w = 40, h = 20): ReturnType<typeof rasterOf> {
  const edge = w / 2
  return rasterOf(w, h, (x) => {
    const t = Math.min(1, Math.max(0, (x - (edge - 2)) / 4))
    const mix = (a: number, b: number): number => Math.round(a * (1 - t) + b * t)
    return [mix(BLACK[0], SKIN[0]), mix(BLACK[1], SKIN[1]), mix(BLACK[2], SKIN[2]), 255] as Rgba
  })
}

/**
 * A `w`×`h` image of two dark blues 0.04 apart in Oklab: each pixel the mean,
 * over an 8×8 grid of points in it, of the first blended toward the second by
 * `share` (0 to 1) at that point.
 */
function twoBlues(
  w: number,
  h: number,
  share: (x: number, y: number) => number,
): ReturnType<typeof rasterOf> {
  const night = [22, 31, 63]
  const dusk = [21, 26, 82]
  return rasterOf(w, h, (x, y) => {
    let t = 0
    for (let sy = 0; sy < 8; sy++) {
      for (let sx = 0; sx < 8; sx++) t += share(x + (sx + 0.5) / 8, y + (sy + 0.5) / 8)
    }
    t /= 64
    return [...night.map((c, k) => Math.round(c * (1 - t) + dusk[k] * t)), 255] as Rgba
  })
}

/** The share of {@link twoBlues} that parts the two blues along an arc: the first inside it. */
const arc = (x: number, y: number): number => (Math.hypot(x - 2.875, y - 2) > 20 ? 1 : 0)

const MAROON = [46, 6, 8]
const BRICK = [70, 6, 8]

/** Paints the rectangle from (`x0`, `y0`) to (`x1`, `y1`), end excluded, one color. */
function paint(
  image: ReturnType<typeof rasterOf>,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  [r, g, b]: number[],
): void {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const p = (y * image.width + x) * 4
      image.data[p] = r
      image.data[p + 1] = g
      image.data[p + 2] = b
    }
  }
}

// Two blues 0.045 apart in Oklab, and what the scenes that pin the split of a
// marker into its fills are painted with.
const PALE = [60, 90, 150]
const DEEP = [60, 104, 163]
const SPLIT = { mergeSizeBias: 0.8, minRegionArea: 4, maxRegions: 24, keepVisibleColors: true }
const clamp = (v: number, low: number, high: number): number => Math.min(high, Math.max(low, v))
const clamp01 = (t: number): number => clamp(t, 0, 1)
const blend = (a: readonly number[], b: readonly number[], t: number): number[] =>
  a.map((v, k) => v + (b[k] - v) * t)

/** A `w`×`h` image of `color(x, y)`, rounded to bytes. */
function painted(
  w: number,
  h: number,
  color: (x: number, y: number) => readonly number[],
): ReturnType<typeof rasterOf> {
  return rasterOf(w, h, (x, y) => {
    const c = color(x, y)
    return [Math.round(c[0]), Math.round(c[1]), Math.round(c[2]), 255]
  })
}

/** {@link painted}, each pixel the mean of `color` over a `grid` × `grid` of points in it. */
function rendered(
  w: number,
  h: number,
  color: (x: number, y: number) => readonly number[],
  grid = 4,
): ReturnType<typeof rasterOf> {
  return painted(w, h, (x, y) => {
    const sum = [0, 0, 0]
    for (let sy = 0; sy < grid; sy++) {
      for (let sx = 0; sx < grid; sx++) {
        const c = color(x + (sx + 0.5) / grid, y + (sy + 0.5) / grid)
        for (let k = 0; k < 3; k++) sum[k] += c[k]
      }
    }
    return sum.map((v) => v / (grid * grid))
  })
}

/**
 * A `w`×`h` image of the two blues of {@link twoBlues} side by side, the
 * first on the left, blended across `ramp(y)` pixels around column `w / 2` in
 * row `y` (an even count; none is a hard edge).
 */
function blueSeam(w: number, h: number, ramp: (y: number) => number): ReturnType<typeof rasterOf> {
  const night = [22, 31, 63]
  const dusk = [21, 26, 82]
  return rasterOf(w, h, (x, y) => {
    const r = ramp(y)
    const t =
      r === 0 ? (x < w / 2 ? 0 : 1) : Math.min(1, Math.max(0, (x + 0.5 - (w / 2 - r / 2)) / r))
    return [...night.map((c, k) => Math.round(c * (1 - t) + dusk[k] * t)), 255] as Rgba
  })
}

describe('segmentRegions — region growing', () => {
  it('never invents a third color on an anti-aliased edge', () => {
    // Global quantization would map the mid-ramp mixture to a nearest third
    // color; region growing splits it between the two real neighbors.
    const seg = segmentRegions(rampImage())
    expect(seg.labels.count).toBe(2)
    expect(seg.paletteHex).toHaveLength(2)
    for (const v of seg.labels.data) expect(v === 0 || v === 1).toBe(true)
  })

  it('is deterministic', () => {
    const img = rampImage()
    const a = segmentRegions(img)
    const b = segmentRegions(img)
    expect(b.labels.count).toBe(a.labels.count)
    expect(Array.from(b.labels.data)).toEqual(Array.from(a.labels.data))
  })

  it('leaves no band of blend colors along a soft edge', () => {
    // An orange field meets a blue one across a ten-pixel ramp, as a blurred or
    // downscaled outline leaves it. One pixel in the ramp is flat (its row
    // repeats its column's color on either side), so it seeds a marker the flood
    // grows the length of the ramp — a rosy band between the two fills. The
    // band is no area of the drawing: it goes back to the two fills, split
    // where the ramp crosses half coverage.
    const w = 60
    const h = 100
    const orange = [224, 87, 41]
    const blue = [91, 126, 172]
    const coverage = (x: number, y: number): number => {
      const c = y === 50 && (x === 29 || x === 31) ? 30 : x
      return Math.min(1, Math.max(0, 1 - (c - 24.5) / 10))
    }
    const image = rasterOf(w, h, (x, y) => {
      const t = coverage(x, y)
      return [...orange.map((o, k) => Math.round(o * t + blue[k] * (1 - t))), 255] as Rgba
    })
    const seg = segmentRegions(image)
    expect(seg.labels.count).toBe(2)
    expect(seg.paletteHex).toHaveLength(2)
    const fromOrange = seg.labels.data[0]
    const fromBlue = seg.labels.data[w - 1]
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        expect(seg.labels.data[y * w + x]).toBe(coverage(x, y) >= 0.5 ? fromOrange : fromBlue)
      }
    }
  })

  it('segments an enlarged soft edge as at the source size (supersampling)', () => {
    // An orange field meets a blue one across a fourteen-pixel ramp. At the
    // source size every ramp pixel steps ≈0.03 from its neighbor, no interior;
    // enlarged 2× each step halves, and read a working pixel apart the whole
    // ramp would pass as flat — one marker spanning both fields, painting them
    // their mean. Read a source pixel apart (`scale`), it splits where the
    // source splits, into the same two colors.
    const w = 60
    const h = 40
    const orange = [235, 140, 40]
    const blue = [40, 90, 200]
    const image = rasterOf(w, h, (x) => {
      const t = Math.min(1, Math.max(0, (x + 0.5 - 25) / 14))
      return [...orange.map((o, k) => Math.round(o * (1 - t) + blue[k] * t)), 255] as Rgba
    })
    const opts = { mergeSizeBias: 0.8, minRegionArea: 4, maxRegions: 24 }
    const source = segmentRegions(image, opts)
    expect(source.labels.count).toBe(2)
    const enlarged = segmentRegions(upscaleImage(image, 2), {
      ...opts,
      minRegionArea: 16,
      scale: 2,
    })
    expect(enlarged.paletteHex).toEqual(source.paletteHex)
    for (let y = 0; y < 2 * h; y++) {
      for (let x = 0; x < 2 * w; x++) {
        const at = source.labels.data[(y >> 1) * w + (x >> 1)]
        expect(enlarged.labels.data[y * 2 * w + x]).toBe(at)
      }
    }
  })

  it('keeps two fills of close colors apart across their anti-aliased seam', () => {
    // Two dark blues 0.04 apart meet along an arc, anti-aliased by coverage.
    // Enlarged 2×, the seam's ramp steps under the flat threshold from one
    // source pixel to the next where the arc runs diagonally, so the flat
    // pixels of one fill reach the other's and both seed one marker, painted
    // their mean. The marker holds two exact fills that meet across a seam a
    // pixel wide: it is split into them.
    const image = twoBlues(32, 32, arc)
    const opts = { mergeSizeBias: 0.8, minRegionArea: 4, maxRegions: 24 }
    const source = segmentRegions(image, opts)
    expect(source.paletteHex.toSorted()).toEqual(['#151a52', '#161f3f'])
    const enlarged = segmentRegions(upscaleImage(image, 2), {
      ...opts,
      minRegionArea: 16,
      scale: 2,
    })
    expect(enlarged.paletteHex.toSorted()).toEqual(['#151a52', '#161f3f'])
    // The seam's pixels go to the fill each is nearer to.
    const dusk = enlarged.paletteHex.indexOf('#151a52')
    expect(enlarged.labels.data[0]).not.toBe(dusk)
    expect(enlarged.labels.data[63 * 64 + 63]).toBe(dusk)
  })

  it('spends no budget of its own on the fills a split marker held', () => {
    // The two blues again, enlarged 2× so that they seed one marker, with a
    // black bar that carries a maroon patch: four colors under a budget of
    // three the engine spends for itself. The split's second blue is the
    // drawing's own and takes no place in that budget, so nothing folds.
    const image = twoBlues(96, 96, arc)
    paint(image, 30, 60, 70, 70, [0, 0, 0])
    paint(image, 40, 62, 52, 68, MAROON)
    const opts = { mergeSizeBias: 0.8, minRegionArea: 16, maxRegions: 3, scale: 2 }
    const seg = segmentRegions(upscaleImage(image, 2), { ...opts, keepVisibleColors: true })
    expect(seg.paletteHex.toSorted()).toEqual(['#000000', '#151a52', '#161f3f', '#2e0608'])
    // A budget the caller holds to stays the count.
    const hard = segmentRegions(upscaleImage(image, 2), opts)
    expect(hard.paletteHex).toHaveLength(3)
  })

  it('counts the fills two split markers share once', () => {
    // Two skies of the two blues, parted by a black bar that carries two reds
    // a shade apart. Each sky seeds one marker and is split, and their four
    // fills are two colors: one more than the two markers held unsplit. The
    // budget of three becomes four, and the cap folds the two reds.
    const image = twoBlues(96, 200, (x, y) => arc(x, y >= 104 ? y - 104 : y))
    paint(image, 0, 92, 96, 104, [0, 0, 0])
    paint(image, 20, 95, 36, 101, MAROON)
    paint(image, 56, 95, 72, 101, BRICK)
    const seg = segmentRegions(upscaleImage(image, 2), {
      mergeSizeBias: 0.8,
      minRegionArea: 16,
      maxRegions: 3,
      scale: 2,
      keepVisibleColors: true,
    })
    expect(seg.paletteHex.toSorted()).toEqual(['#000000', '#151a52', '#161f3f', '#3a0608'])
  })

  it('raises the budget by nothing for fills the merge joined again', () => {
    // A flat merge threshold past the 0.04 between the two blues joins them
    // again once they are split apart, and leaves the two reds, 0.06 apart. The
    // budget stays three: the two reds fold.
    const image = twoBlues(48, 48, arc)
    paint(image, 4, 36, 44, 46, [0, 0, 0])
    paint(image, 8, 38, 20, 44, MAROON)
    paint(image, 28, 38, 40, 44, BRICK)
    const seg = segmentRegions(upscaleImage(image, 2), {
      mergeThreshold: 0.05,
      minRegionArea: 16,
      maxRegions: 3,
      scale: 2,
      keepVisibleColors: true,
    })
    expect(seg.paletteHex.toSorted()).toEqual(['#000000', '#151a52', '#3a0608'])
  })

  it('leaves a soft shape of a close color in the field around it', () => {
    // The same two blues, the second a disc that fades into the first over
    // twelve pixels: its flat center and the field are two exact fills of one
    // marker, large enough to stay apart once split, but they meet across a
    // ramp, not a seam, and stay one marker.
    const image = twoBlues(160, 160, (x, y) =>
      Math.min(1, Math.max(0, (36 - Math.hypot(x - 80, y - 80)) / 12)),
    )
    const seg = segmentRegions(upscaleImage(image, 2), {
      mergeSizeBias: 0.8,
      minRegionArea: 16,
      maxRegions: 24,
      scale: 2,
    })
    expect(seg.labels.count).toBe(1)
  })

  it('reads a seam off the width its two fills meet across in most places', () => {
    // Working pixels at 2×: the blues blend over 12 pixels, 6 of them between a
    // quarter and three quarters of the way, a seam; over 16, 8 of them, a ramp.
    // The limit is 6.
    const opts = { mergeSizeBias: 0.8, minRegionArea: 16, maxRegions: 24, scale: 2 }
    const colors = (ramp: (y: number) => number): string[] =>
      segmentRegions(blueSeam(480, 240, ramp), opts).paletteHex.toSorted()
    expect(colors(() => 12)).toEqual(['#151a52', '#161f3f'])
    expect(colors(() => 16)).toHaveLength(1)
    // A seam along 25 rows in 30, a ramp of 40 pixels along the other five: a seam.
    expect(colors((y) => (y % 30 < 5 ? 40 : 12))).toEqual(['#151a52', '#161f3f'])
    // The reverse: one marker.
    expect(colors((y) => (y % 30 < 5 ? 12 : 40))).toHaveLength(1)
  })

  it('counts no crossing through a third tone', () => {
    // Two blues 0.033 apart with a band of their middle shade between them,
    // five pixels wide and a pixel of blend on either side: 11 pixels from one
    // blue's exact pixels to the other's, but the band's own lie between.
    const night = [22, 31, 63]
    const dusk = [21, 27, 79]
    const levels = [0.25, 0.5, 0.5, 0.5, 0.5, 0.5, 0.75]
    const image = rasterOf(240, 240, (x) => {
      const k = x - 116
      const t = k < 0 ? 0 : k >= levels.length ? 1 : levels[k]
      return [...night.map((c, i) => Math.round(c * (1 - t) + dusk[i] * t)), 255] as Rgba
    })
    const seg = segmentRegions(image, {
      mergeSizeBias: 0.8,
      minRegionArea: 16,
      maxRegions: 24,
      scale: 2,
    })
    expect(seg.labels.count).toBe(1)
  })

  it('leaves two fills closer than the flat threshold in one marker', () => {
    // Two blues 0.014 apart on a hard edge: every pixel is flat, and the two
    // tones of the marker are too close to be read as fills.
    const image = rasterOf(240, 120, (x) => (x < 120 ? [22, 31, 63, 255] : [22, 30, 70, 255]))
    const seg = segmentRegions(image, { mergeSizeBias: 0.8, minRegionArea: 4, maxRegions: 24 })
    expect(seg.labels.count).toBe(1)
  })

  it('keeps the bands of a gradient in one marker', () => {
    // A slow ramp between the two blues, a level every eight pixels or so:
    // the bands that stand apart as fills lie several bands from each other,
    // with the exact pixels of those between, and meet nowhere.
    const image = twoBlues(200, 96, (x) => Math.min(1, Math.max(0, (x - 5) / 190)))
    const seg = segmentRegions(image, { mergeSizeBias: 0.8, minRegionArea: 4, maxRegions: 24 })
    expect(seg.labels.count).toBe(1)
  })

  it('reads a tone as a fill from 64 source pixels of it', () => {
    // A block of the deep blue in a field of the pale one, its border fading
    // into the field over two pixels. A block of 10 × 10 holds 64 pixels equal
    // to their four neighbors and is a fill; one of 9 × 11 holds 63 and stays
    // the field's. Enlarged 2×, the count is in source pixels still.
    const block = (bw: number, bh: number): ReturnType<typeof rasterOf> =>
      painted(90, 70, (x, y) => {
        const dx = x < 30 ? 30 - x : x >= 30 + bw ? x - (30 + bw - 1) : 0
        const dy = y < 20 ? 20 - y : y >= 20 + bh ? y - (20 + bh - 1) : 0
        const d = Math.max(dx, dy)
        return d > 2 ? PALE : blend(DEEP, PALE, d / 3)
      })
    expect(segmentRegions(block(10, 10), SPLIT).paletteHex).toEqual(['#3c5a96', '#3c68a3'])
    expect(segmentRegions(block(9, 11), SPLIT).paletteHex).toEqual(['#3c5a96'])
    const twice = { ...SPLIT, minRegionArea: 16, scale: 2 }
    expect(segmentRegions(upscaleImage(block(12, 12), 2), twice).labels.count).toBe(2)
    expect(segmentRegions(upscaleImage(block(10, 10), 2), twice).labels.count).toBe(1)
  })

  it('reads a seam up to three pixels across the middle half of its blend', () => {
    // The two blues across a linear ramp: of five pixels of it three lie between
    // a quarter and three quarters of the way, of six four.
    const ramp = (r: number): ReturnType<typeof rasterOf> =>
      painted(120, 80, (x) => blend(PALE, DEEP, clamp01((x - 59 + r) / (r + 1))))
    expect(segmentRegions(ramp(5), SPLIT).paletteHex).toEqual(['#3c5a96', '#3c68a3'])
    expect(segmentRegions(ramp(6), SPLIT).labels.count).toBe(1)
  })

  it('takes the wider width where two fills meet in as many wide places as narrow', () => {
    // The blues on either side of a black bar, joined through it by two
    // bridges: a seam over five rows, the outer two hard against the bar, and a
    // ramp of nine pixels over as many between its own outer two.
    const image = painted(140, 100, (x, y) => {
      const r = y >= 20 && y < 25 ? 3 : y >= 70 && y < 77 ? 9 : -1
      if (x < 52 || x >= 82) return x >= 70 ? DEEP : PALE
      return r < 0 ? [0, 0, 0] : blend(PALE, DEEP, clamp01((x - 66 + r / 2) / (r + 1)))
    })
    expect(segmentRegions(image, SPLIT).paletteHex).toEqual(['#3c619d', '#000000'])
  })

  it('reads the hard edge of two fills joined through a slow ramp', () => {
    // A square on its ground, joined to it by a ramp eight pixels wide over ten
    // rows of its left side, and hard against it everywhere else.
    const scene = (outline: number): ReturnType<typeof rasterOf> =>
      painted(140, 120, (x, y) => {
        const off = Math.max(40 - x, x - 99, 30 - y, y - 89)
        if (off <= 0) return DEEP
        if (x < 40 && y >= 50 && y < 60 && off <= 8) return blend(PALE, DEEP, (x - 31) / 9)
        return off <= outline ? [0, 0, 0] : PALE
      })
    expect(segmentRegions(scene(0), SPLIT).paletteHex).toEqual(['#3c5a96', '#3c68a3'])
    // Inside a black outline a pixel wide, open at the ramp, the two meet there alone.
    expect(segmentRegions(scene(1), SPLIT).labels.count).toBe(2)
  })

  it('reads nothing off the pixels the mask leaves out', () => {
    // A slow ramp over ten rows joins the blues; elsewhere the mask hides the
    // forty pixels between them, and the hard edge drawn there.
    const joined = (y: number): boolean => y >= 55 && y < 65
    const image = painted(160, 120, (x, y) =>
      joined(y) ? blend(PALE, DEEP, clamp01((x - 55) / 50)) : x < 80 ? PALE : DEEP,
    )
    const shown = Uint8Array.from({ length: 160 * 120 }, (_, p) =>
      joined(Math.floor(p / 160)) || p % 160 < 60 || p % 160 >= 100 ? 1 : 0,
    )
    const mask = { width: 160, height: 120, data: shown }
    expect(segmentRegions(image, { ...SPLIT, mask }).labels.count).toBe(1)
    expect(segmentRegions(image, SPLIT).paletteHex).toEqual(['#3c5a96', '#3c68a3'])
  })

  it('counts the hard edge between two markers for neither', () => {
    // Twice the blues either side of a black bar with a ramp of nine pixels
    // through it, the deep one of the first pair hard against the pale of the second.
    const image = painted(160, 100, (x, y) => {
      const at = x % 80
      if (at < 34 || at >= 50) return at < 40 ? PALE : DEEP
      return y >= 40 && y < 60 ? blend(PALE, DEEP, clamp01((at - 35) / 10)) : [0, 0, 0]
    })
    expect(segmentRegions(image, SPLIT).labels.count).toBe(2)
  })

  it('tells a third color between two fills by how far off their way it lies', () => {
    // The blues joined by a slow ramp over ten rows, a line of their middle shade
    // `off` levels redder between them elsewhere.
    const colors = (off: number): string[] => {
      const [r, g, b] = blend(PALE, DEEP, 0.5)
      const image = painted(160, 120, (x, y) => {
        if (y >= 55 && y < 65) return blend(PALE, DEEP, clamp01((x - 55) / 50))
        return x === 80 ? [r + off, g, b] : x < 80 ? PALE : DEEP
      })
      return segmentRegions(image, SPLIT).paletteHex
    }
    expect(colors(22)).toContain('#3c68a3')
    expect(colors(44)).not.toContain('#3c68a3')
  })

  it('takes a wide stretch that no fill holds for no ramp', () => {
    // The two blues meet across a seam over ten rows; elsewhere cells of two
    // pixels, a little red and a little green, fill the ten pixels between them.
    const image = painted(140, 100, (x, y) => {
      if (y >= 45 && y < 55) return blend(PALE, DEEP, clamp01((x - 68) / 4))
      if (x < 65 || x >= 75) return x < 70 ? PALE : DEEP
      const [r, g, b] = blend(PALE, DEEP, 0.5)
      return ((x >> 1) + (y >> 1)) % 2 === 0 ? [r + 14, g, b] : [r - 14, g, b]
    })
    const { paletteHex } = segmentRegions(image, SPLIT)
    expect(paletteHex).toContain('#3c5a96')
    expect(paletteHex).toContain('#3c68a3')
  })

  it('reads no fill in a tone that stands under the flat threshold from another', () => {
    // Three light blues, each 0.017 from the next (ΔE00 2): the first and the
    // third are fills, and the middle one, apart from neither, is not.
    const tones = [
      [150, 170, 200],
      [150, 176, 206],
      [150, 182, 212],
    ]
    const image = painted(160, 110, (x, y) => {
      const dx = x < 70 ? 70 - x : x >= 114 ? x - 113 : 0
      const dy = y < 35 ? 35 - y : y >= 75 ? y - 74 : 0
      const d = Math.max(dx, dy)
      if (d === 0) return tones[2]
      if (d === 1) return blend(tones[2], tones[0], 0.5)
      return x >= 90 ? tones[1] : tones[0]
    })
    expect(segmentRegions(image, SPLIT).paletteHex).toEqual(['#96aac8', '#96b0ce'])
  })

  it('splits two fills that differ in chroma alone, or in one channel', () => {
    const across = (a: number[], b: number[]): string[] =>
      segmentRegions(
        painted(160, 100, (x) => blend(a, b, clamp01((x - 78) / 3))),
        SPLIT,
      ).paletteHex
    expect(across([140, 120, 160], [124, 127, 160])).toEqual(['#8c78a0', '#7c7fa0'])
    expect(across([60, 90, 150], [60, 90, 168])).toEqual(['#3c5a96', '#3c5aa8'])
  })

  it('counts the exact pixels of the last rows', () => {
    // The deep blue fills the image's last three rows only.
    const image = painted(100, 60, (_x, y) => blend(PALE, DEEP, clamp01((y - 54) / 3)))
    expect(segmentRegions(image, SPLIT).labels.count).toBe(2)
  })

  it('reads a marker of up to 512 exact colors', () => {
    // The blues across their seam, and in the pale one a mosaic of 3 × 3
    // blocks, each a level from the next: 484 colors more are read, 529 are
    // continuous tone and the marker stays one.
    const mosaic = (side: number): ReturnType<typeof rasterOf> =>
      painted(200, 110, (x, y) => {
        const i = Math.floor((x - 6) / 3)
        const j = Math.floor((y - 6) / 3)
        if (x >= 6 && y >= 6 && i < side && j < side) return [PALE[0], PALE[1] - i, PALE[2] - j - 1]
        return blend(PALE, DEEP, clamp01((x - 148) / 3))
      })
    expect(segmentRegions(mosaic(22), SPLIT).labels.count).toBe(2)
    expect(segmentRegions(mosaic(23), SPLIT).labels.count).toBe(1)
  })

  it('reads a fill in patches of colors a level or two apart', () => {
    // Each blue in 6 × 6 patches, no two alike within two levels a channel:
    // no color has 64 exact pixels, and together they are the fill.
    const side = 72
    const image = rasterOf(2 * side + 3, side, (x, y) => {
      const t = x < side ? 0 : x >= side + 3 ? 1 : (x - side + 1) / 4
      const k =
        x >= side && x < side + 3
          ? 62
          : Math.floor(y / 6) * (side / 6) + Math.floor((x < side ? x : x - side - 3) / 6)
      const base = blend(PALE, DEEP, t).map(Math.round)
      return [
        base[0] + (k % 5) - 2,
        base[1] + (Math.floor(k / 5) % 5) - 2,
        base[2] + (Math.floor(k / 25) % 5) - 2,
        255,
      ]
    })
    expect(segmentRegions(image, SPLIT).paletteHex).toEqual(['#3c5a96', '#3c68a3'])
  })

  it('leaves a marker mostly of other tones as it is', () => {
    // The blues across their seam, and a slow ramp on from the deep one, a
    // level every three columns. Over 120 columns of 200 it is most of the
    // marker, which stays one; over 60 the blues are split.
    const faded = (fade: number): ReturnType<typeof rasterOf> =>
      painted(200, 100, (x) => {
        const k = x - (200 - fade)
        if (k < 0) return blend(PALE, DEEP, clamp01((x - (200 - fade) / 2 + 1) / 3))
        return [DEEP[0], DEEP[1] + 4 + Math.floor(k / 3), DEEP[2] + 2 + Math.floor(k / 3)]
      })
    expect(segmentRegions(faded(120), SPLIT).labels.count).toBe(1)
    expect(segmentRegions(faded(60), SPLIT).paletteHex.slice(0, 2)).toEqual(['#3c5a96', '#3c68a3'])
  })

  it('holds the count to twice the budget, the fills of split markers included', () => {
    // Four squares on black, each of two shades across a seam: four markers,
    // split into eight fills. A budget of four is raised by the three colors
    // that stay apart beyond one a marker, a budget of two only to its double.
    const pairs = [
      [PALE, DEEP],
      [
        [150, 90, 60],
        [163, 104, 60],
      ],
      [
        [60, 150, 90],
        [60, 163, 104],
      ],
      [
        [150, 60, 150],
        [163, 60, 163],
      ],
    ]
    const image = painted(200, 200, (x, y) => {
      const k = (x >= 100 ? 1 : 0) + (y >= 100 ? 2 : 0)
      const x0 = (k % 2) * 100 + 4
      const y0 = (k >> 1) * 100 + 4
      if (x < x0 || x >= x0 + 92 || y < y0 || y >= y0 + 92) return [0, 0, 0]
      return blend(pairs[k][0], pairs[k][1], clamp01((x - x0 - 44) / 3))
    })
    const colors = (maxRegions: number): string[] =>
      segmentRegions(image, { ...SPLIT, maxRegions }).paletteHex
    expect(colors(4)).toEqual([
      '#000000',
      '#3c5a96',
      '#3c68a3',
      '#965a3c',
      '#a3683c',
      '#3c965a',
      '#3ca368',
      '#9c3c9c',
    ])
    // A budget of three is raised to its double: the first pair folds.
    expect(colors(3)).toEqual(['#000000', '#3c619c', '#965a3c', '#a3683c', '#3c9c61', '#9c3c9c'])
    expect(colors(2)).toHaveLength(4)
    // Seven bands of one marker, six of them fills that stay apart.
    const shades = Array.from({ length: 7 }, (_, k) => [30 + k * 3.2, 40 + k * 5.6, 90 + k * 8])
    const bands = upscaleImage(
      rendered(
        300,
        280,
        (x, y) => shades[clamp(Math.floor((y + 6 * Math.sin(x / 25)) / 40), 0, 6)],
      ),
      2,
    )
    const twice = { ...SPLIT, minRegionArea: 16, scale: 2 }
    expect(segmentRegions(bands, twice).paletteHex).toEqual([
      '#1e285a',
      '#212e62',
      '#24336a',
      '#2a3c76',
      '#2e4482',
      '#314a8a',
    ])
    expect(segmentRegions(bands, { ...twice, maxRegions: 2 }).labels.count).toBe(4)
  })

  it('numbers up to 255 fills in a marker', () => {
    // 272 bands, each 0.03 in Oklab from the last along a lattice: one marker.
    // The 255 largest tones are its fills; the bands of the others go to those
    // beside them.
    const lattice: number[][] = []
    for (let k = 0; k < 17; k++) {
      for (let jj = 0; jj < 4; jj++) {
        for (let ii = 0; ii < 4; ii++) {
          const j = k % 2 === 0 ? jj : 3 - jj
          const i = (k * 4 + jj) % 2 === 0 ? ii : 3 - ii
          lattice.push(
            oklabToRgb(0.3 + k * 0.03, -0.05 + i * 0.03, -0.05 + j * 0.03).map((v) =>
              clamp(Math.round(v * 255), 0, 255),
            ),
          )
        }
      }
    }
    const image = rendered(
      lattice.length * 24,
      48,
      (x) => {
        return lattice[clamp(Math.floor((x - 0.5) / 24), 0, lattice.length - 1)]
      },
      2,
    )
    const seg = segmentRegions(image, { mergeSizeBias: 0.8, minRegionArea: 4 })
    expect(seg.labels.count).toBe(255)
  })

  it('makes room for the markers a split adds', () => {
    // 63 squares of their own colors over the two blues: 64 markers, and the
    // split's second blue a 65th.
    const image = painted(320, 200, (x, y) => {
      const i = Math.floor((x - 8) / 16)
      const j = Math.floor((y - 8) / 16)
      if (x >= 8 && y >= 8 && (x - 8) % 16 < 8 && (y - 8) % 16 < 8 && i < 9 && j < 7) {
        const k = j * 9 + i
        return [(k * 37 + 200) % 256, (k * 91 + 40) % 256, (k * 53 + 20) % 200]
      }
      return blend(PALE, DEEP, clamp01((x - 158) / 3))
    })
    const seg = segmentRegions(image, { mergeSizeBias: 0.8, minRegionArea: 4 })
    expect(seg.paletteHex[seg.labels.data[190 * 320 + 4]]).toBe('#3c5a96')
    expect(seg.paletteHex[seg.labels.data[190 * 320 + 316]]).toBe('#3c68a3')
  })

  it('rescues a downscaled glyph stem that has no flat core', () => {
    // A grey stem three pixels wide on paper, as a downscale leaves it: its
    // columns carry 85 %, 100 % and 85 % of the ink and a 40 % rim column sits
    // on each side, so no pixel is flat and step 2 seeds no marker in it. The
    // rescue pass has to carve the stem's own pixels out of the rim web: a blob
    // that also takes the rim columns in reads as too close to the paper on
    // its across-axis, fails the enclosure test, and the flood then hands the
    // whole stem to the paper.
    const paper: Rgba = [247, 245, 242, 255]
    const ink = [134, 142, 150]
    const mix = (t: number): Rgba => [
      Math.round(ink[0] * t + paper[0] * (1 - t)),
      Math.round(ink[1] * t + paper[1] * (1 - t)),
      Math.round(ink[2] * t + paper[2] * (1 - t)),
      255,
    ]
    const cover = [0.4, 0.85, 1, 0.85, 0.4]
    const w = 48
    const img = rasterOf(w, 60, (x, y) => {
      if (y < 10 || y >= 50) return paper
      const k = x - 18
      return k >= 0 && k < cover.length ? mix(cover[k]) : paper
    })
    const seg = segmentRegions(img, { minRegionArea: 4 })
    const paperLabel = seg.labels.data[30 * w + 4]
    const stem = seg.labels.data[30 * w + 20]
    expect(stem).not.toBe(paperLabel)
    for (let y = 10; y < 50; y++) {
      for (const x of [19, 20, 21]) expect(seg.labels.data[y * w + x]).toBe(stem)
    }
    // The region's color is the stroke's, not a mixture drawn toward the paper.
    const red = parseInt(seg.paletteHex[stem].slice(1, 3), 16)
    expect(red).toBeLessThan(160)
  })

  it('rescues hairlines a pixel wide as well as stems', () => {
    // Black ink on paper, anti-aliased by exact pixel coverage, as a clock face's
    // numerals are drawn: a "0" a pixel wide and a slanted stroke a little
    // wider. Their ink spreads over 20–95 % coverage, so almost no pixel is the
    // stroke's own color and the tight rescue pass breaks them into specks under
    // the minimum area; at a shallow slope the stroke's darkest runs meet only
    // at their corners. The second pass has to carve each whole, or the flood
    // hands it to the paper.
    const paper = 250
    const ink = 15
    const hairline = (w: number, h: number, inside: (x: number, y: number) => boolean) => {
      const cover = new Float64Array(w * h)
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let c = 0
          for (let sy = 0; sy < 8; sy++) {
            for (let sx = 0; sx < 8; sx++) if (inside(x + (sx + 0.5) / 8, y + (sy + 0.5) / 8)) c++
          }
          cover[y * w + x] = c / 64
        }
      }
      const img = rasterOf(w, h, (x, y) => {
        const v = Math.round(ink * cover[y * w + x] + paper * (1 - cover[y * w + x]))
        return [v, v, v, 255]
      })
      const seg = segmentRegions(img, { minRegionArea: 4 })
      let dark = 0
      let kept = 0
      for (let p = 0; p < w * h; p++) {
        if (cover[p] < 0.5) continue
        dark++
        if (seg.labels.data[p] !== seg.labels.data[0]) kept++
      }
      return kept / dark
    }
    const ring = hairline(40, 40, (x, y) => Math.abs(Math.hypot(x - 20.3, y - 19.6) - 7) <= 0.5)
    expect(ring).toBeGreaterThan(0.9)
    const [ax, ay, bx, by] = [5, 10, 55, 25]
    const len = Math.hypot(bx - ax, by - ay)
    const stroke = hairline(60, 40, (x, y) => {
      const t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (len * len)
      return t >= 0 && t <= 1 && Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / len <= 0.65
    })
    expect(stroke).toBeGreaterThan(0.9)
  })

  it('separates distinct flat blocks and keeps every color', () => {
    const img = rasterOf(40, 40, (x, y) => {
      if (y < 20 && x < 20) return [220, 30, 30, 255]
      if (y < 20) return [30, 180, 60, 255]
      if (x < 20) return [40, 60, 220, 255]
      return [235, 220, 60, 255]
    })
    const seg = segmentRegions(img)
    expect(seg.labels.count).toBe(4)
  })

  it('folds near-duplicate regions into one color', () => {
    const img = rasterOf(40, 20, (x) => (x < 20 ? [200, 50, 50, 255] : [202, 52, 51, 255]))
    const seg = segmentRegions(img, { mergeThreshold: 0.1 })
    expect(seg.labels.count).toBe(1)
  })

  it('keeps two exact fills a drawing made apart, and folds them when noise could have split them', () => {
    // Two greens of a mosaic (ΔE ≈ 0.03, the noise floor SRM_FLOOR): rendered
    // exactly they are two colors, with sensor-like jitter they are one.
    const A: Rgba = [0x45, 0xd3, 0x68, 255]
    const B: Rgba = [0x58, 0xd3, 0x45, 255]
    const exact = rasterOf(160, 40, (x) => (x < 80 ? A : B))
    expect(segmentRegions(exact, { mergeSizeBias: 0.8 }).labels.count).toBe(2)
    let seed = 11
    const jitter = (): number => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      return (seed % 5) - 2
    }
    const noisy = rasterOf(160, 40, (x) => {
      const c = x < 80 ? A : B
      return [c[0] + jitter(), c[1] + jitter(), c[2] + jitter(), 255] as Rgba
    })
    expect(segmentRegions(noisy, { mergeSizeBias: 0.8 }).labels.count).toBe(1)
  })

  it('never exceeds the region cap, however distinct the remaining hues', () => {
    // Six vivid fields: every cap below six is met exactly, down to one color.
    const cols: Rgba[] = [
      [220, 30, 30, 255],
      [30, 180, 60, 255],
      [40, 60, 220, 255],
      [235, 220, 60, 255],
      [200, 60, 200, 255],
      [40, 200, 210, 255],
    ]
    const img = rasterOf(90, 60, (x, y) => cols[((x / 30) | 0) + 3 * ((y / 30) | 0)])
    expect(segmentRegions(img).labels.count).toBe(6)
    for (const cap of [5, 3, 2, 1]) {
      const seg = segmentRegions(img, { maxRegions: cap })
      expect(seg.labels.count).toBe(cap)
      expect(seg.paletteHex).toHaveLength(cap)
    }
  })

  it('keeps visibly different fills past a cap that stops before a visible fold, up to twice it', () => {
    // The same six vivid fields: folding any two would paint one of them a color
    // it is not, so the cap stops before its first fold and the budget is unmet
    // — within twice the cap, past which it folds as a hard cap does.
    const cols: Rgba[] = [
      [220, 30, 30, 255],
      [30, 180, 60, 255],
      [40, 60, 220, 255],
      [235, 220, 60, 255],
      [200, 60, 200, 255],
      [40, 200, 210, 255],
    ]
    const img = rasterOf(90, 60, (x, y) => cols[((x / 30) | 0) + 3 * ((y / 30) | 0)])
    for (const cap of [5, 3]) {
      expect(segmentRegions(img, { maxRegions: cap, keepVisibleColors: true }).labels.count).toBe(6)
    }
    for (const cap of [2, 1]) {
      expect(segmentRegions(img, { maxRegions: cap, keepVisibleColors: true }).labels.count).toBe(
        2 * cap,
      )
    }
  })

  // Fields of 24 pixels a side, ten a row, every two of them at least `apart`
  // ΔE00 from each other: the first `count` such colors of a 9-level RGB grid.
  const distinctFields = (count: number, apart: number): ReturnType<typeof rasterOf> => {
    const cols: Rgba[] = []
    const labs: number[][] = []
    for (let k = 0; k < 729 && cols.length < count; k++) {
      const rgb = [(k % 9) * 31, (Math.floor(k / 9) % 9) * 31, Math.floor(k / 81) * 31]
      const lab = rgbToLab(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255)
      if (labs.some((o) => ciede2000(o[0], o[1], o[2], lab[0], lab[1], lab[2]) < apart)) continue
      labs.push(lab)
      cols.push([rgb[0], rgb[1], rgb[2], 255])
    }
    expect(cols).toHaveLength(count)
    return rasterOf(240, 24 * Math.ceil(count / 10), (x, y) => {
      const k = ((x / 24) | 0) + 10 * ((y / 24) | 0)
      return cols[Math.min(k, count - 1)]
    })
  }

  it('lets a budget of 24 keep visibly different fills up to 64, a smaller one twice itself', () => {
    // Fifty fields that differ at a glance: the illustration profile's budget
    // keeps them all; one of 23 keeps twice itself, as do 16 and 8.
    const fifty = distinctFields(50, 12)
    const count = (img: ReturnType<typeof rasterOf>, maxRegions: number): number =>
      segmentRegions(img, { mergeSizeBias: 0.8, maxRegions, keepVisibleColors: true }).labels.count
    expect(count(fifty, 24)).toBe(50)
    expect(count(fifty, 23)).toBe(46)
    expect(count(fifty, 16)).toBe(32)
    expect(count(fifty, 8)).toBe(16)
    expect(segmentRegions(fifty, { mergeSizeBias: 0.8, maxRegions: 24 }).labels.count).toBe(24)
    // Seventy: past 64 the cap folds on, whatever shows.
    const seventy = distinctFields(70, 12)
    expect(count(seventy, 24)).toBe(64)
    expect(count(seventy, 40)).toBe(64)
  })

  /** Six flat grays, each `step` of Oklab lightness from the next. */
  const sixGrays = (step: number): ReturnType<typeof rasterOf> =>
    rasterOf(360, 60, (x) => okPixel(0.5 + step * ((x / 60) | 0), 0, 0))

  it('keeps the clean fills of two colors past the budget, up to its ceiling', () => {
    // Grays a few ΔE00 apart, each a fill of exact pixels: no two of them fold
    // within twice the budget, and past it they do.
    const grays = sixGrays(0.03)
    const opts = { mergeSizeBias: 0.8, keepVisibleColors: true }
    for (const [cap, kept] of [
      [5, 6],
      [3, 6],
      [2, 4],
    ]) {
      expect(segmentRegions(grays, { ...opts, maxRegions: cap }).labels.count).toBe(kept)
    }
    expect(segmentRegions(grays, { mergeSizeBias: 0.8, maxRegions: 3 }).labels.count).toBe(3)
  })

  it('still folds shades no eye tells apart, and specks of any color, to meet the budget', () => {
    // Two pairs of flat grays, four levels apart in each (0.014), black bars
    // between them, on a noise-free image, whose merge keeps all four: the budget
    // folds each pair.
    const lightness = [0.5, 0.514, 0.6, 0.614]
    const grays = rasterOf(240, 60, (x) =>
      x % 60 < 6 ? BLACK : okPixel(lightness[(x / 60) | 0], 0, 0),
    )
    const opts = { mergeSizeBias: 0.8, keepVisibleColors: true }
    expect(segmentRegions(grays, opts).labels.count).toBe(5)
    for (const cap of [4, 3]) {
      expect(segmentRegions(grays, { ...opts, maxRegions: cap }).labels.count).toBe(cap)
    }
    // Two vivid fields and two 3×3 dots of other vivid colors: the dots are
    // specks, so the budget folds them together whatever their colors.
    const dots = rasterOf(80, 40, (x, y) => {
      if (x >= 10 && x < 13 && y >= 10 && y < 13) return [40, 60, 220, 255]
      if (x >= 60 && x < 63 && y >= 25 && y < 28) return [235, 220, 60, 255]
      return x < 40 ? [220, 30, 30, 255] : [30, 180, 60, 255]
    })
    const speckOpts = { ...opts, minRegionArea: 4 }
    expect(segmentRegions(dots, speckOpts).labels.count).toBe(4)
    expect(segmentRegions(dots, { ...speckOpts, maxRegions: 3 }).labels.count).toBe(3)
    // A speck is measured in source pixels: on a 2× working copy the dots are
    // still specks.
    const twice = upscaleImage(dots, 2)
    const scaled = { ...speckOpts, minRegionArea: 16, scale: 2 }
    expect(segmentRegions(twice, scaled).labels.count).toBe(4)
    expect(segmentRegions(twice, { ...scaled, maxRegions: 3 }).labels.count).toBe(3)
  })

  it('stops at the first fold that would show, folding nothing the hard cap would not', () => {
    // Two large grays a few ΔE00 apart and a 5×5 red block: the hard cap folds
    // the cheap red block first and repaints it gray; stopping there keeps all
    // three, rather than going on to fold the grays the hard cap never touched.
    const img = rasterOf(120, 60, (x, y) => {
      if (x >= 20 && x < 25 && y >= 20 && y < 25) return okPixel(0.6, 0.2, 0.1)
      return okPixel(x < 60 ? 0.5 : 0.54, 0, 0)
    })
    const opts = { mergeSizeBias: 0.8, minRegionArea: 4 }
    expect(segmentRegions(img, opts).labels.count).toBe(3)
    const hard = segmentRegions(img, { ...opts, maxRegions: 2 })
    expect(hard.labels.count).toBe(2)
    const grays = [hard.labels.data[10 * 120 + 10], hard.labels.data[10 * 120 + 100]]
    expect(grays[0]).not.toBe(grays[1])
    expect(grays).toContain(hard.labels.data[22 * 120 + 22])
    const kept = segmentRegions(img, { ...opts, maxRegions: 2, keepVisibleColors: true })
    expect(kept.labels.count).toBe(3)
    // A cap of one leaves no room for the block past twice the cap: it folds,
    // and the grays, two clean fills, stay.
    const one = segmentRegions(img, { ...opts, maxRegions: 1, keepVisibleColors: true })
    expect(one.paletteHex).toHaveLength(2)
    expect(one.labels.data[10 * 120 + 10]).not.toBe(one.labels.data[10 * 120 + 100])
  })

  it('leaves the result untouched when the cap is not reached', () => {
    const img = rasterOf(40, 40, (x, y) => {
      if (y < 20 && x < 20) return [220, 30, 30, 255]
      if (y < 20) return [30, 180, 60, 255]
      if (x < 20) return [40, 60, 220, 255]
      return [235, 220, 60, 255]
    })
    const free = segmentRegions(img)
    const capped = segmentRegions(img, { maxRegions: 4 })
    expect(capped.labels.count).toBe(4)
    expect(Array.from(capped.labels.data)).toEqual(Array.from(free.labels.data))
    expect(capped.paletteHex).toEqual(free.paletteHex)
  })

  it('spends the cap on the merge that adds the least squared color error', () => {
    // Two large fields of close colors (kept apart by size-aware merging) and
    // one small far-off blue mark. Recoloring the mark costs 144 px × a large ΔE²;
    // folding the fields costs 3200 px × a tiny ΔE², so the fields fold and the
    // blue survives — a closest-pair merge would do the opposite.
    const w = 160
    const h = 40
    const BLUE: Rgba = [30, 60, 220, 255]
    const img = rasterOf(w, h, (x, y) => {
      if (x >= 20 && x < 32 && y >= 14 && y < 26) return BLUE
      return x < w / 2 ? CORAL : PINK
    })
    const free = segmentRegions(img, { mergeSizeBias: 0.8, minRegionArea: 1 })
    expect(free.labels.count).toBe(3)
    const seg = segmentRegions(img, { mergeSizeBias: 0.8, minRegionArea: 1, maxRegions: 2 })
    expect(seg.labels.count).toBe(2)
    const mark = seg.labels.data[20 * w + 24]
    const field = seg.labels.data[20 * w + 100]
    expect(mark).not.toBe(field)
    expect(seg.paletteRgb[mark * 3 + 2]).toBeGreaterThan(seg.paletteRgb[mark * 3]) // still blue
  })

  it('marks masked-out pixels as -1 and segments only the rest', () => {
    const img = rasterOf(20, 20, (x) => (x < 10 ? [10, 10, 10, 255] : [200, 200, 200, 255]))
    const mask: BinaryMask = { width: 20, height: 20, data: new Uint8Array(400) }
    for (let i = 0; i < 400; i++) mask.data[i] = i % 20 < 10 ? 1 : 0
    const seg = segmentRegions(img, { mask })
    let masked = 0
    for (const v of seg.labels.data) if (v === -1) masked++
    expect(masked).toBe(200)
    expect(seg.labels.count).toBe(1)
  })

  it('palette length matches the label count', () => {
    const seg = segmentRegions(rampImage())
    expect(seg.paletteHex).toHaveLength(seg.labels.count)
    expect(seg.paletteRgb).toHaveLength(seg.labels.count * 3)
    expect(seg.counts).toHaveLength(seg.labels.count)
  })
})

const WHITE: Rgba = [255, 255, 255, 255]

/** Perceptual lightness (Oklab L) of a palette entry, from its RGB bytes. */
function paletteL(seg: ReturnType<typeof segmentRegions>, label: number): number {
  const r = seg.paletteRgb[label * 3] / 255
  const g = seg.paletteRgb[label * 3 + 1] / 255
  const b = seg.paletteRgb[label * 3 + 2] / 255
  // Rec. 601 luma is enough to tell "dark" from "light" here.
  return 0.299 * r + 0.587 * g + 0.114 * b
}

describe('segmentRegions — rescuing marker-less thin features', () => {
  // A 2px black bar across a white field: too thin to hold a flat core, so it
  // gets no marker of its own. Without the rescue pass the flood dissolves it
  // into the white on either side and it vanishes (one region); the rescue pass
  // seeds it as its own marker so it survives as a distinct dark region.
  function thinBarImage(w = 40, h = 40): ReturnType<typeof rasterOf> {
    const mid = h >> 1
    return rasterOf(w, h, (_x, y) => (y === mid || y === mid + 1 ? BLACK : WHITE))
  }

  it('keeps a thin coreless bar instead of dissolving it into the field', () => {
    const w = 40
    const h = 40
    const seg = segmentRegions(thinBarImage(w, h))
    expect(seg.labels.count).toBe(2)
    const corner = seg.labels.data[0]
    const bar = seg.labels.data[(h >> 1) * w + (w >> 1)]
    expect(bar).not.toBe(corner) // the bar is not painted with the background
    expect(paletteL(seg, bar)).toBeLessThan(0.2) // and it stays dark
    expect(paletteL(seg, corner)).toBeGreaterThan(0.8)
  })

  it('rescues the feature as one region (deterministically)', () => {
    const img = thinBarImage()
    const a = segmentRegions(img)
    const b = segmentRegions(img)
    expect(b.labels.count).toBe(a.labels.count)
    expect(Array.from(b.labels.data)).toEqual(Array.from(a.labels.data))
  })

  it('does not invent a third color on a genuine black↔white ramp', () => {
    // The mirror case: a two-sided ramp borders two different colors and must
    // still split between them — the rescue pass must not seed the mid-gray band
    // as its own region. Checked across ramp widths (a wide, hard edge is the
    // case whose near-endpoint sliver most tempts the rescue).
    for (const width of [2, 4, 6, 8]) {
      const w = 60
      const ramp = rasterOf(w, 20, (x) => {
        const t = Math.min(1, Math.max(0, (x - (w / 2 - width / 2)) / width))
        const v = Math.round(t * 255)
        return [v, v, v, 255] as Rgba
      })
      expect(segmentRegions(ramp).labels.count).toBe(2)
    }
  })

  it('rescues thin line-art on a colored field despite its soft rim (fur, facial strokes)', () => {
    // A 2px navy stroke on a mid-blue field, wrapped in an anti-aliased rim: the
    // rim is a chain of small color steps that joins the stroke to the field's
    // edge web, and navy-on-blue is far below black-on-white contrast. The stroke
    // must still come out as its own dark region, with the field on both sides.
    const FIELD: Rgba = [70, 150, 200, 255]
    const STROKE: Rgba = [20, 40, 70, 255]
    const RIM: Rgba = [58, 122, 168, 255] // 25% stroke / 75% field
    const w = 40
    const h = 40
    const mid = h >> 1
    const img = rasterOf(w, h, (_x, y) => {
      if (y === mid || y === mid + 1) return STROKE
      if (y === mid - 1 || y === mid + 2) return RIM
      return FIELD
    })
    const seg = segmentRegions(img)
    expect(seg.labels.count).toBe(2)
    const corner = seg.labels.data[0]
    const stroke = seg.labels.data[mid * w + (w >> 1)]
    expect(stroke).not.toBe(corner)
    expect(paletteL(seg, stroke)).toBeLessThan(0.3) // navy, not a rim-diluted teal
    expect(paletteL(seg, corner)).toBeGreaterThan(0.45)
  })

  it('keeps a dark contour line between two different colors', () => {
    // A 2px black line where a red field meets a blue one — a cartoon outline,
    // a tooth separator. It is not a mixture of its two sides (it is farther from
    // both than they are from each other), so it must survive as its own dark
    // region instead of being split between red and blue and vanishing.
    const RED: Rgba = [220, 30, 30, 255]
    const BLUE: Rgba = [40, 60, 220, 255]
    const w = 40
    const img = rasterOf(w, 40, (x) => (x === 19 || x === 20 ? BLACK : x < 19 ? RED : BLUE))
    const seg = segmentRegions(img)
    expect(seg.labels.count).toBe(3)
    const line = seg.labels.data[20 * w + 19]
    expect(line).not.toBe(seg.labels.data[0])
    expect(line).not.toBe(seg.labels.data[w - 1])
    expect(paletteL(seg, line)).toBeLessThan(0.2)
  })

  it('rescues a faint crease within one field (a wrinkle a shade darker than its skin)', () => {
    // The profile of a forehead wrinkle on a cartoon poster, row by row across
    // it: blue skin, a soft rim, a dark-blue core two pixels wide, a rim, skin.
    // At ΔE ≈ 0.2 from the skin it is under the bar for a line between two
    // colors, but both its sides are one field, so no rim can pass for it: it
    // must come out as its own dark region.
    const FIELD: Rgba = [91, 126, 174, 255]
    const rows: Rgba[] = [
      [76, 99, 120, 255],
      [57, 71, 89, 255],
      [48, 56, 73, 255],
      [62, 67, 86, 255],
      [79, 89, 113, 255],
    ]
    const w = 48
    const h = 40
    const top = 18
    const img = rasterOf(w, h, (_x, y) =>
      y >= top && y < top + rows.length ? rows[y - top] : FIELD,
    )
    const seg = segmentRegions(img)
    expect(seg.labels.count).toBe(2)
    const skin = seg.labels.data[0]
    const crease = seg.labels.data[(top + 2) * w + (w >> 1)]
    expect(crease).not.toBe(skin)
    expect(paletteL(seg, crease)).toBeLessThan(paletteL(seg, skin) - 0.15)
  })

  it('rescues a gray glyph whose paper is too noisy to be flat, below a dark rim', () => {
    // A clock numeral under the dial's rim: a 2px gray stroke on white, a black
    // band above it, and between the two a strip of paper whose compression
    // noise keeps it from flat. A walk up from the stroke crosses that paper to
    // the black band, but the paper is the stroke's side there: it is a gray
    // glyph on white, not a rim between black and white, and survives as its
    // own region.
    const w = 40
    const img = rasterOf(w, 40, (x, y) => {
      if (y >= 4 && y < 10) return BLACK
      if (y >= 10 && y < 16) return (x + y) % 2 === 0 ? WHITE : [243, 243, 243, 255]
      if ((y === 16 || y === 17) && x >= 15 && x < 25) return [112, 112, 112, 255]
      return WHITE
    })
    const seg = segmentRegions(img)
    expect(seg.labels.count).toBe(3)
    const stroke = seg.labels.data[16 * w + 20]
    expect(stroke).not.toBe(seg.labels.data[30 * w + 5])
    expect(stroke).not.toBe(seg.labels.data[6 * w + 5])
    expect(paletteL(seg, stroke)).toBeGreaterThan(0.4)
    expect(paletteL(seg, stroke)).toBeLessThan(0.7)
  })

  it('leaves a low-contrast thin feature to the flood (only high-contrast is rescued)', () => {
    // A faint bar (ΔE well under the rescue contrast gate) is one the flood
    // renders acceptably; it must not be seeded as its own region.
    const w = 40
    const h = 40
    const mid = h >> 1
    const faint = rasterOf(w, h, (_x, y) =>
      y === mid || y === mid + 1 ? [232, 232, 232, 255] : WHITE,
    )
    expect(segmentRegions(faint).labels.count).toBe(1)
  })
})

describe('segmentRegions — palette colors come from flat interiors', () => {
  it('does not let an absorbed rim tint a region toward its neighbor', () => {
    // A white square on black with a 1px anti-aliased rim (the 50% mixture every
    // rim pixel of a real edge is). The rim has no flat interior, so the flood
    // hands it to the nearer region (white) — correct, no third color — but the
    // square's palette entry must stay white, taken from its flat interior, not
    // a rim-darkened grey.
    const GREY: Rgba = [128, 128, 128, 255]
    const w = 60
    const img = rasterOf(w, 60, (x, y) => {
      const inSquare = x >= 20 && x < 40 && y >= 20 && y < 40
      const inRim = x >= 19 && x < 41 && y >= 19 && y < 41
      return inSquare ? WHITE : inRim ? GREY : BLACK
    })
    const seg = segmentRegions(img)
    expect(seg.labels.count).toBe(2)
    const square = seg.labels.data[30 * w + 30]
    expect(paletteL(seg, square)).toBeGreaterThan(0.98)
    expect(paletteL(seg, seg.labels.data[0])).toBeLessThan(0.02)
  })
})

/** Two flat blocks of the close pair, left | right. */
function twoBlocks(w: number, h: number): ReturnType<typeof rasterOf> {
  return rasterOf(w, h, (x) => (x < w / 2 ? CORAL : PINK))
}

describe('segmentRegions — a region without a flat core is painted the color of its inside', () => {
  const FIELD = [240, 238, 230]
  const RED = [178, 74, 62]
  const GREEN = [60, 120, 70]
  /**
   * The color a grainy red patch on a pale field is painted: `w` × `h` pixels
   * within a rim two pixels wide, the grain up to 12 levels and even over any
   * five pixels in a row, in an image enlarged `scale` times. A bar two pixels
   * high and `bar` long goes on from its right side and turns green on the way.
   * Past the first `edge` pixels from its border, `pale` of the color is the
   * field's.
   */
  const patch = (
    w: number,
    h: number,
    { scale = 1, bar = 0, edge = 2, pale = 0 } = {},
  ): number[] => {
    const [left, top] = [16, 16]
    const W = left + w + bar + 16
    const H = top + h + 16
    const image = painted(W, H, (x, y) => {
      /** How far the middle of the pixel lies out of a box, negative inside it. */
      const out = (x0: number, y0: number, x1: number, y1: number): number =>
        Math.max(x0 - x - 0.5, x + 0.5 - x1, y0 - y - 0.5, y + 0.5 - y1)
      const far = Math.min(
        out(left, top, left + w, top + h),
        out(left, H / 2 - 1, left + w + bar, H / 2 + 1),
      )
      const along = bar > 0 ? clamp01((x - left - w) / bar) : 0
      const grain = (((x * 7 + y * 13) % 5) - 2) * 6
      const ink = blend(blend(RED, GREEN, along), FIELD, far < -edge ? pale : 0)
      return blend(
        FIELD,
        ink.map((c) => c + grain),
        clamp01(0.5 - far / 2),
      )
    })
    const seg = segmentRegions(upscaleImage(image, scale, true), {
      mergeSizeBias: 0.8,
      minRegionArea: 4 * scale * scale,
      scale,
    })
    const middle = [left + (w >> 1), top + (h >> 1)].map((v) => v * scale)
    const at = seg.labels.data[middle[1] * W * scale + middle[0]]
    return Array.from(seg.paletteRgb.subarray(at * 3, at * 3 + 3))
  }
  const off = (color: number[], from = RED): number =>
    Math.hypot(...color.map((c, k) => c - from[k]))

  it.each([1, 2])('takes the mean of the pixels off its border (%i×)', (scale) => {
    expect(off(patch(17, 15, { scale }))).toBeLessThan(2)
  })

  it.each([1, 2])('takes it over an ink read from its darkest pixels (%i×)', (scale) => {
    expect(off(patch(12, 12, { scale }))).toBeLessThan(2)
  })

  it('leaves that ink to a region with less than a third of it off its border', () => {
    expect(patch(6, 4)).toEqual(RED)
    expect(patch(5, 4)[0]).toBeLessThan(RED[0] - 3)
  })

  it('leaves its mean to a patch whose inside is nearer to the field', () => {
    // A red rim one pixel wide around a paler ground, one region.
    const color = patch(16, 12, { edge: 1, pale: 0.35 })
    expect(off(color, blend(RED, FIELD, 0.35))).toBeGreaterThan(5)
  })

  it.each([false, true])(
    'weighs what is around it by their common border (turned: %s)',
    (turned) => {
      // The same rim and ground, 30 × 10 pixels: its long sides on the pale field,
      // its ends on two dark ones.
      const DARK = [30, 26, 40]
      const ground = blend(RED, FIELD, 0.35)
      const image = painted(60, 60, (x, y) => {
        const [u, v] = turned ? [y, x] : [x, y]
        const end = Math.min(u - 15, 44 - u)
        const side = Math.min(v - 25, 34 - v)
        const deep = Math.min(end, side)
        const grain = (((x * 7 + y * 13) % 5) - 2) * 6
        const ink = (deep < 1 ? RED : ground).map((c) => c + grain)
        return blend(end < side || end < 0 ? DARK : FIELD, ink, clamp01(0.75 + deep / 2))
      })
      const seg = segmentRegions(image, { mergeSizeBias: 0.8, minRegionArea: 4 })
      const at = seg.labels.data[30 * 60 + 30] * 3
      expect(off(Array.from(seg.paletteRgb.subarray(at, at + 3)), ground)).toBeGreaterThan(5)
    },
  )

  it('takes it over that ink a little nearer to the field, not much nearer', () => {
    expect(off(patch(12, 12, { pale: 0.05 }), blend(RED, FIELD, 0.05))).toBeLessThan(5)
    expect(off(patch(12, 12, { pale: 0.1 }))).toBeLessThan(5)
  })

  it('leaves its mean to a thin line with one wide place', () => {
    // Nine pixels off the border: over a twentieth of the line, then under it.
    expect(off(patch(5, 5, { bar: 100 }))).toBeLessThan(5)
    expect(off(patch(5, 5, { bar: 150 }))).toBeGreaterThan(40)
  })
})

describe('segmentRegions — a fill is painted the color most of its flat pixels carry', () => {
  const OPTS = { mergeSizeBias: 0.8, minRegionArea: 4 }
  const TEAL = [40, 150, 140]
  /** The one fill of a 40 × 40 image, `shade` levels over teal in each pixel. */
  const fill = (shade: (x: number, y: number) => number): string[] =>
    segmentRegions(
      rasterOf(40, 40, (x, y) => [...TEAL.map((c) => c + shade(x, y)), 255] as Rgba),
      OPTS,
    ).paletteHex

  it('takes the color of more than half of them over the mean', () => {
    expect(fill((x) => (x < 22 ? 0 : 2))).toEqual(['#28968c'])
    expect(fill((x) => (x < 18 ? 0 : 2))).toEqual(['#2a988e'])
  })

  it('takes the mean where no color holds more than half', () => {
    expect(fill((x) => (x < 20 ? 0 : 2))).toEqual(['#29978d'])
    expect(fill((x) => (x < 14 ? 0 : x < 27 ? 2 : 4))).toEqual(['#2a988e'])
  })

  it('takes the mean where that color stands apart from it', () => {
    // Just over half the fill in teal, the rest a slow ramp away from it: the
    // teal is 5 ΔE00 from their mean.
    expect(fill((x) => (x < 21 ? 0 : (x - 20) * 3))).toEqual(['#37a49a'])
  })

  it('takes the mean of a fill of a few source pixels', () => {
    /** A `side`² teal square on white, its first `up` rows a shade up, in an image enlarged `scale` times. */
    const square = (side: number, up: number, scale = 1): string[] =>
      segmentRegions(
        rasterOf(40, 40, (x, y) => {
          if (x < 10 || y < 10 || x >= 10 + side || y >= 10 + side) return [255, 255, 255, 255]
          return [...TEAL.map((c) => c + (y < 10 + up ? 2 : 0)), 255] as Rgba
        }),
        { ...OPTS, scale },
      ).paletteHex
    expect(square(12, 3)).toEqual(['#ffffff', '#28968c'])
    expect(square(7, 3)).toEqual(['#ffffff', '#29978d'])
    expect(square(16, 5)).toEqual(['#ffffff', '#28968c'])
    expect(square(16, 5, 2)).toEqual(['#ffffff', '#29968c'])
  })

  it('gives two fills painted the same color one label', () => {
    // A teal field cut in two by a black bar, a shade up at its left end and a
    // shade down at its right one: two means apart, one color most of each carries.
    const seg = segmentRegions(
      rasterOf(200, 80, (x) => {
        if (x >= 97 && x < 103) return [0, 0, 0, 255]
        return [...TEAL.map((c) => c + (x < 39 ? 5 : x >= 161 ? -5 : 0)), 255] as Rgba
      }),
      OPTS,
    )
    expect(seg.paletteHex).toEqual(['#28968c', '#000000'])
    expect(Array.from(seg.counts)).toEqual([194 * 80, 6 * 80])
    expect(Array.from(seg.paletteRgb)).toEqual([...TEAL, 0, 0, 0])
    expect(seg.labels.data[190]).toBe(seg.labels.data[10])
  })

  it('counts the flat pixels of a fill, not its soft rim', () => {
    // A 14² teal square, its first five rows a shade up, that fades to white
    // over six pixels: half of it and more is rim.
    const { paletteHex } = segmentRegions(
      rasterOf(40, 40, (x, y) => {
        const out = Math.max(13 - x, 13 - y, x - 26, y - 26, 0)
        const t = Math.min(1, out / 6)
        const up = y < 18 ? 2 : 0
        return [...TEAL.map((c) => Math.round((c + up) * (1 - t) + 255 * t)), 255] as Rgba
      }),
      OPTS,
    )
    expect(paletteHex).toEqual(['#ffffff', '#28968c'])
  })
})

describe('segmentRegions — size-aware merge (SRM)', () => {
  it('is byte-identical to the flat threshold when off (default and explicit 0)', () => {
    const img = twoBlocks(160, 80)
    const dflt = segmentRegions(img)
    const off = segmentRegions(img, { mergeSizeBias: 0 })
    expect(off.labels.count).toBe(dflt.labels.count)
    expect(Array.from(off.labels.data)).toEqual(Array.from(dflt.labels.data))
    expect(off.paletteHex).toEqual(dflt.paletteHex)
  })

  it('keeps close-but-distinct large colors apart that the flat threshold washes together', () => {
    const img = twoBlocks(160, 80)
    // Flat 0.1 merges the pair into one mean color (the wash-out); size-aware
    // merging keeps the two large regions distinct.
    expect(segmentRegions(img).labels.count).toBe(1)
    expect(segmentRegions(img, { mergeSizeBias: 0.8 }).labels.count).toBe(2)
  })

  it('keeps a small ink no mixture of its neighbors explains (a pupil, a star)', () => {
    // A 4×4 pink spot on coral: the size term alone would fold it, but its pixels
    // are a color the coral around it cannot make, so it is an ink of its own.
    const img = rasterOf(40, 40, (x, y) => (x >= 18 && x < 22 && y >= 18 && y < 22 ? PINK : CORAL))
    const seg = segmentRegions(img, { mergeSizeBias: 0.8 })
    expect(seg.labels.count).toBe(2)
    expect(seg.labels.data[20 * 40 + 20]).not.toBe(seg.labels.data[0])
    // A spot of the same ink (within 1.5 ΔE00) still folds.
    const near = okPixel(0.6, 0.055, 0.02)
    const same = rasterOf(40, 40, (x, y) => (x >= 18 && x < 22 && y >= 18 && y < 22 ? near : CORAL))
    expect(segmentRegions(same, { mergeSizeBias: 0.8 }).labels.count).toBe(1)
  })

  it('is deterministic with size-aware merging on', () => {
    const img = twoBlocks(160, 80)
    const a = segmentRegions(img, { mergeSizeBias: 0.8 })
    const b = segmentRegions(img, { mergeSizeBias: 0.8 })
    expect(b.labels.count).toBe(a.labels.count)
    expect(Array.from(b.labels.data)).toEqual(Array.from(a.labels.data))
  })

  it('never repaints a dark line the color of a fill a fragment of it sat beside', () => {
    // A dark brown hose four pixels wide loops over a dark teal field and a
    // slightly greener band, enlarged 2× (supersampling). A fragment of its
    // anti-aliased rim sits beside a fragment of teal, close enough in color to
    // be queued as a pair; by the time the pair is reached the rim fragment has
    // joined the line, and the teal fragment's larger flat core would paint
    // their union teal. The line keeps its own dark color along its length.
    const w = 60
    const h = 60
    const ink = [35, 27, 24]
    const teal = [4, 51, 69]
    const band = [19, 62, 64]
    const img = coverageImage(
      w,
      h,
      (x, y) =>
        Math.abs(y - (h / 2 + 0.3 * h * Math.sin((x / w) * Math.PI * 2))) < 2 ||
        Math.abs(x - (w / 2 + 0.3 * w * Math.sin((y / h) * Math.PI * 3))) < 2,
      ink,
      (_x, y) => (y < 20 ? band : teal),
    )
    const seg = segmentRegions(upscaleImage(img, 2), {
      ...ENGINE,
      minRegionArea: 16,
      keepVisibleColors: true,
      scale: 2,
    })
    let core = 0
    let dark = 0
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4
        if (img.data[o] !== ink[0] || img.data[o + 1] !== ink[1] || img.data[o + 2] !== ink[2])
          continue
        core++
        const label = seg.labels.data[2 * y * 2 * w + 2 * x]
        const [r, g, b] = [0, 1, 2].map((k) => seg.paletteRgb[label * 3 + k])
        if (Math.abs(r - ink[0]) + Math.abs(g - ink[1]) + Math.abs(b - ink[2]) < 24) dark++
      }
    }
    expect(core).toBeGreaterThan(200)
    expect(dark).toBe(core)
  })

  it('never takes a fill in on the distance between two patches that joined it and its ground', () => {
    // A brown block on a slate ground, and against its side two patches of four
    // pixels by three, shaded on the way from the one to the other. Each patch is
    // a sliver and joins the color beside it, and the pair the two patches make,
    // close as the round began, is by then the block and the ground. Grain of one
    // level leaves the block hardly an exact pixel.
    const brown = [120, 60, 55]
    const slate = [50, 56, 58]
    const shade = (t: number): number[] => slate.map((v, k) => v + (brown[k] - v) * t)
    const seg = segmentRegions(
      rasterOf(200, 110, (x, y) => {
        let c = slate
        if (x >= 60 && x < 80 && y >= 15 && y < 40) c = brown
        if (y >= 24 && y < 27 && x >= 52 && x < 60) c = shade(x < 56 ? 0.35 : 0.65)
        const grain = ((x * 7 + y * 13 + ((x * y) % 5)) % 3) - 1
        return [c[0] + grain, c[1] + grain, c[2] + grain, 255]
      }),
      { ...ENGINE, minRegionArea: 16, keepVisibleColors: true },
    )
    const colorAt = (x: number, y: number): string => seg.paletteHex[seg.labels.data[y * 200 + x]]
    expect([colorAt(70, 20), colorAt(5, 5)]).toEqual(['#783c37', '#32383a'])
  })
})

/** Pixel coverage (8×8 samples) of a shape, as a blend of `ink` over `paper` per channel. */
function coverageImage(
  w: number,
  h: number,
  inside: (x: number, y: number) => boolean,
  ink: readonly number[],
  paper: (x: number, y: number) => readonly number[],
): ReturnType<typeof rasterOf> {
  return rasterOf(w, h, (x, y) => {
    let c = 0
    for (let sy = 0; sy < 8; sy++) {
      for (let sx = 0; sx < 8; sx++) if (inside(x + (sx + 0.5) / 8, y + (sy + 0.5) / 8)) c++
    }
    const t = c / 64
    const p = paper(x, y)
    return [
      Math.round(ink[0] * t + p[0] * (1 - t)),
      Math.round(ink[1] * t + p[1] * (1 - t)),
      Math.round(ink[2] * t + p[2] * (1 - t)),
      255,
    ]
  })
}

/** The engine's region-growing options. */
const ENGINE = { mergeSizeBias: 0.8, minRegionArea: 4, maxRegions: 24 }

/** The ring of `width` px around a disc of radius `r` on a ground, each its own color. */
interface Ringed {
  disc: readonly number[]
  ring: readonly number[]
  ground: readonly number[]
  r: number
  width: number
}

/** {@link Ringed}, centered a little off the pixel grid, `size` px across. */
function ringed(size: number, { disc, ring, ground, r, width }: Ringed) {
  const middle = size / 2 + 0.4
  return rendered(size, size, (x, y) => {
    const d = Math.hypot(x - middle, y - middle)
    return d <= r ? disc : d <= r + width ? ring : ground
  })
}

/** The share of the ring's pixels, in the middle of its width, whose region holds neither the disc's center nor a corner. */
function ringKept(seg: ReturnType<typeof segmentRegions>, { r, width }: Ringed): number {
  const { width: size, data } = seg.labels
  const middle = size / 2 + 0.4
  const inner = data[Math.floor(middle) * (size + 1)]
  const steps = 360
  let kept = 0
  for (let k = 0; k < steps; k++) {
    const angle = (2 * Math.PI * k) / steps
    const x = Math.floor(middle + (r + width / 2) * Math.cos(angle))
    const y = Math.floor(middle + (r + width / 2) * Math.sin(angle))
    if (data[y * size + x] !== inner && data[y * size + x] !== data[0]) kept++
  }
  return kept / steps
}

describe('segmentRegions — a thin outline near the color of one of its sides', () => {
  const KEEP = { ...ENGINE, minRegionArea: 10, keepVisibleColors: true }
  const WHITE_GROUND = [255, 255, 255]

  it.each([2.4, 2.5, 2.6])('is no soft edge: pale gray on white, %f px wide', (width) => {
    const drawing = { disc: [0, 0, 0], ring: [225, 225, 225], ground: WHITE_GROUND, r: 33, width }
    expect(ringKept(segmentRegions(ringed(96, drawing), KEEP), drawing)).toBeGreaterThan(0.95)
  })
})

describe('segmentRegions — a sharpened image', () => {
  it.each([
    ['navy', [30, 30, 45]],
    ['slate', [35, 40, 55]],
    ['maroon', [50, 30, 30]],
    ['bottle green', [25, 45, 35]],
  ])('draws no outline where sharpening darkens the edge of a fill (%s)', (_, disc) => {
    const drawing = { disc, ring: disc, ground: [255, 255, 255], r: 24, width: 0 }
    const image = ringed(80, drawing)
    // A black square: the ink the darkened pixels are nearest to.
    paint(image, 2, 2, 14, 14, [0, 0, 0])
    const { width: w, data } = image
    const soft = data.slice()
    for (let y = 1; y < w - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = (y * w + x) * 4
        for (const k of [0, 1, 2]) {
          let mean = 0
          for (const [dy, dx, weight] of [
            [0, 0, 4],
            [0, 1, 2],
            [0, -1, 2],
            [1, 0, 2],
            [-1, 0, 2],
            [1, 1, 1],
            [1, -1, 1],
            [-1, 1, 1],
            [-1, -1, 1],
          ]) {
            mean += (weight * soft[p + (dy * w + dx) * 4 + k]) / 16
          }
          data[p + k] = clamp(Math.round(soft[p + k] + 1.2 * (soft[p + k] - mean)), 0, 255)
        }
      }
    }
    const seg = segmentRegions(image, { ...ENGINE, minRegionArea: 10, keepVisibleColors: true })
    // The pixels as dark as the square, away from it.
    let dark = 0
    seg.labels.data.forEach((l, p) => {
      const inSquare = p % w < 16 && p < 16 * w
      if (!inSquare && seg.paletteRgb[l * 3] + seg.paletteRgb[l * 3 + 1] < 45) dark++
    })
    expect(dark).toBe(0)
  })
})

describe('segmentRegions — thin features take their unmixed ink', () => {
  it('paints a thin anti-aliased ring its ink, not the mean of its rim', () => {
    // A black ring two pixels wide on white: no pixel of it is flat, so its mean
    // over every pixel is a dark grey; the ink its rim blends toward is black.
    const img = coverageImage(
      48,
      48,
      (x, y) => Math.abs(Math.hypot(x - 24.3, y - 23.6) - 14) <= 1,
      [0, 0, 0],
      () => [255, 255, 255],
    )
    const seg = segmentRegions(img, ENGINE)
    const ring = seg.labels.data[Math.round(23.6) * 48 + Math.round(24.3 + 14)]
    expect(ring).not.toBe(seg.labels.data[0])
    expect(paletteL(seg, ring)).toBeLessThan(0.03)
  })

  it('paints a small counter inside a dark shape white, not grey', () => {
    // A white hole three pixels across in a black disc (a glyph's counter).
    const img = coverageImage(
      40,
      40,
      (x, y) => {
        const r = Math.hypot(x - 20.3, y - 19.6)
        return r <= 12 && r > 1.5
      },
      [0, 0, 0],
      () => [255, 255, 255],
    )
    const seg = segmentRegions(img, ENGINE)
    const hole = seg.labels.data[20 * 40 + 20]
    expect(hole).not.toBe(seg.labels.data[20 * 40 + 27])
    expect(paletteL(seg, hole)).toBeGreaterThan(0.97)
  })

  it('keeps a small dark pad inside its black outline apart from the outline', () => {
    // Navy claws ringed by a black outline on a blue field, none of them with a
    // flat core: their rims blend the means of pad and outline toward each
    // other until the merge folds them into one dark blue, while their inks
    // are two colors.
    const BLUE = [71, 121, 170]
    const NAVY = [39, 42, 82]
    const pads = [
      [14.3, 16.2],
      [30.6, 16.7],
      [22.4, 30.1],
    ]
    const inPad = (x: number, y: number): boolean =>
      pads.some(([cx, cy]) => Math.hypot((x - cx) / 2.2, (y - cy) / 1.6) <= 1)
    const inRing = (x: number, y: number): boolean =>
      pads.some(([cx, cy]) => Math.hypot((x - cx) / 3.8, (y - cy) / 3.2) <= 1 && !inPad(x, y))
    const padded = coverageImage(44, 44, inPad, NAVY, () => BLUE)
    const img = coverageImage(44, 44, inRing, [0, 0, 0], (x, y) => {
      const o = (y * 44 + x) * 4
      return [padded.data[o], padded.data[o + 1], padded.data[o + 2]]
    })
    const seg = segmentRegions(img, ENGINE)
    const pad = seg.labels.data[16 * 44 + 14]
    const ring = seg.labels.data[16 * 44 + 17]
    expect(pad).not.toBe(ring)
    expect(paletteL(seg, ring)).toBeLessThan(0.03)
    expect(paletteL(seg, pad)).toBeGreaterThan(0.1)
  })

  it('floods a stripe of blend colors seeded inside a ramp back into its two sides', () => {
    // A soft edge between orange and blue, fourteen pixels wide, where a few
    // pixels of the ramp hold one blend flat: the marker they seed grows along
    // the whole ramp as a stripe of the blend, enlarged twice. Its pixels are
    // blends of the two sides, so the edge splits between them.
    const A = [224, 87, 41]
    const B = [91, 126, 172]
    const img = rasterOf(60, 40, (x, y) => {
      const x0 = 23 + Math.round(3 * Math.sin(y / 6))
      let t = Math.min(1, Math.max(0, (x - x0) / 14))
      if (y >= 18 && y < 21 && Math.abs(x - x0 - 7) < 2) t = 0.5
      return [
        Math.round(A[0] * (1 - t) + B[0] * t),
        Math.round(A[1] * (1 - t) + B[1] * t),
        Math.round(A[2] * (1 - t) + B[2] * t),
        255,
      ]
    })
    const seg = segmentRegions(upscaleImage(img, 2, true), {
      ...ENGINE,
      minRegionArea: 16,
      scale: 2,
    })
    expect(seg.labels.count).toBe(2)
  })

  it('folds the overshoot seam between two fills of nearly one color', () => {
    // Two magenta tiles a few units apart, meeting along a row a resampler
    // pushed off both (greener than either): a seam, not a feature.
    const img = rasterOf(240, 240, (_x, y) =>
      y < 120 ? [211, 69, 211, 255] : y === 120 ? [213, 80, 204, 255] : [211, 69, 188, 255],
    )
    const seg = segmentRegions(upscaleImage(img, 2, true), {
      ...ENGINE,
      minRegionArea: 16,
      scale: 2,
    })
    expect(seg.labels.count).toBe(2)
  })

  it('folds a compression-tinted rim along an edge into the edge', () => {
    // Black against orange with a one-pixel dark red rim between them — the
    // chroma a compressed edge smears across it. The rim is no mixture of the
    // two, yet it sits within a rim's reach of the black: no third color.
    const img = rasterOf(60, 30, (x) =>
      x < 30 ? [13, 3, 4, 255] : x === 30 ? [42, 8, 5, 255] : [236, 144, 62, 255],
    )
    const seg = segmentRegions(img, ENGINE)
    expect(seg.labels.count).toBe(2)
  })
})

describe('segmentRegions — a soft pixel goes to a color that covers it', () => {
  it.each([1, 2])('paints the thin outline of a dark pad its ink (%i×)', (scale) => {
    // Beside the pad, a disc of the ink: the outline has no flat core to show it.
    // A dot of the ink in the middle of the pad, not four pixels, is no line of it.
    const FIELD = [71, 121, 170]
    const PAD = [39, 42, 82]
    const OUTLINE = [4, 6, 14]
    const inkAt = (x: number, y: number): readonly number[] => {
      const r = Math.hypot(x - 14, y - 15.2)
      if (r <= 6.6) return r <= 1.1 ? OUTLINE : PAD
      return r <= 8 || Math.hypot(x - 37, y - 28) <= 6 ? OUTLINE : FIELD
    }
    const [w, h] = [48, 40]
    const seg = segmentRegions(upscaleImage(rendered(w, h, inkAt, 8), scale), {
      ...ENGINE,
      minRegionArea: 4 * scale * scale,
      keepVisibleColors: true,
      scale,
    })
    const colorOf = (l: number): number[] => Array.from(seg.paletteRgb.subarray(l * 3, l * 3 + 3))
    /** The color the middle of the outline is painted, eight times around the pad. */
    const around = Array.from({ length: 8 }, (_, i) => {
      const at = [14 + 7.3 * Math.cos((i * Math.PI) / 4), 15.2 + 7.3 * Math.sin((i * Math.PI) / 4)]
      const [x, y] = at.map((v) => Math.floor(v * scale))
      return colorOf(seg.labels.data[y * w * scale + x])
    })
    expect(around).toEqual(around.map(() => OUTLINE))
    const middle = seg.labels.data[Math.floor(15.2 * scale) * w * scale + 14 * scale]
    expect(colorOf(middle)).toEqual(PAD)
  })

  it('paints no pixel a color that covers less than a fifth of it where outlines meet', () => {
    // On a green ground, two outlined discs and a third without an outline over
    // both: their outlines end on it, and run into one another beside it.
    const OUTLINE = [16, 18, 24]
    const GROUND = [108, 213, 148]
    const LIGHT = [137, 223, 161]
    const inks = [OUTLINE, GROUND, LIGHT]
    const discs = [
      { x: 9, y: 32.3, r: 11.1, fill: 1, outline: 2.3 },
      { x: 28.9, y: 30.5, r: 19.8, fill: 2, outline: 1.4 },
      { x: 3.4, y: 25, r: 7.3, fill: 2, outline: 0 },
    ]
    const inkAt = (x: number, y: number): number => {
      let ink = 1
      for (const d of discs) {
        const r = Math.hypot(x - d.x, y - d.y)
        if (r <= d.r - d.outline) ink = d.fill
        else if (r <= d.r) ink = 0
      }
      return ink
    }
    const [w, h] = [64, 48]
    const seg = segmentRegions(
      rendered(w, h, (x, y) => inks[inkAt(x, y)], 8),
      ENGINE,
    )
    /** The ink nearest to the color pixel (`x`, `y`) is painted. */
    const inkOf = (x: number, y: number): number => {
      const l = seg.labels.data[y * w + x]
      const far = inks.map((c) => Math.hypot(...c.map((v, k) => v - seg.paletteRgb[l * 3 + k])))
      return far.indexOf(Math.min(...far))
    }
    const wrong: string[] = []
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ink = inkOf(x, y)
        let covered = 0
        for (let i = 0; i < 64; i++) {
          if (inkAt(x + ((i % 8) + 0.5) / 8, y + (Math.floor(i / 8) + 0.5) / 8) === ink) covered++
        }
        if (covered < 64 / 5) wrong.push(`${x},${y}`)
      }
    }
    expect(wrong).toEqual([])
  })

  it('keeps a small dot as large as the smallest region drawn', () => {
    // A light dot on a dark ground, more than half covered by its ink on two
    // source pixels only: eight pixels of the image enlarged 2×.
    const INK = [214, 216, 220]
    const GROUND = [12, 15, 22]
    const DOT = [
      [0, 0.5, 0.5, 0],
      [0.2, 0.9, 0.9, 0.2],
      [0, 0.2, 0.2, 0],
    ]
    const [w, h] = [40, 40]
    const image = rasterOf(w, h, (x, y) => {
      const inBar = x >= 6 && x < 34 && y >= 6 && y < 16
      const t = inBar ? 1 : (DOT[y - 29]?.[x - 18] ?? 0)
      return [...GROUND.map((c, k) => Math.round(c + t * (INK[k] - c))), 255] as Rgba
    })
    const minRegionArea = 16
    const seg = segmentRegions(upscaleImage(image, 2), { ...ENGINE, minRegionArea, scale: 2 })
    const ground = seg.labels.data[0]
    let drawn = 0
    for (let y = 25; y < 35; y++) {
      for (let x = 14; x < 26; x++) {
        for (const p of [0, 1, 2 * w, 2 * w + 1]) {
          if (seg.labels.data[2 * (2 * w * y + x) + p] !== ground) drawn++
        }
      }
    }
    expect(drawn).toBeGreaterThanOrEqual(minRegionArea)
  })

  it('keeps a textured band between two fills, flatter than the edges of the image', () => {
    // A band six pixels wide between the ink and the paper, one soft pixel on
    // either side, its grain broken by small flat patches; and a square of the
    // ink whose edges are one soft pixel.
    const INK = [20, 24, 40]
    const PAPER = [236, 232, 214]
    const BAND = [0.7, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.3]
    const [w, h] = [100, 60]
    const image = rasterOf(w, h, (x, y) => {
      const across = Math.max(Math.abs(x - 74.5), Math.abs(y - 29.5)) - 15
      const square = across < 0 ? 1 : across < 1 ? 0.5 : 0
      const flat = x < 30 || x > 35 || (x > 30 && x < 35 && y % 16 < 2)
      const grain = flat ? 0 : 20 * (((x * 7 + y * 13) % 5) - 2)
      const t = x < 29 ? 1 : (BAND[x - 29] ?? square)
      return [...PAPER.map((c, k) => Math.round(c + t * (INK[k] - c) + grain)), 255] as Rgba
    })
    const seg = segmentRegions(image, ENGINE)
    const at = (x: number, y: number): number => seg.labels.data[y * w + x]
    const middle = at(32, 0)
    expect([at(0, 0), at(50, 0)]).not.toContain(middle)
    for (let y = 0; y < h; y++) {
      expect([31, 32, 33, 34].map((x) => at(x, y))).toEqual([middle, middle, middle, middle])
    }
  })
})

describe('segmentRegions — near-duplicate consolidation', () => {
  it('folds separate fills no eye tells apart into one color, however dark', () => {
    // A black field and, past a white bar, a dithered one (#010101 and #020202
    // alternating, as compression leaves a black): their colors lie 0.07 apart
    // in Oklab, which spreads the darkest values, above the near-duplicate
    // floor, while CIEDE2000 puts them under half a unit apart.
    const ONE: Rgba = [1, 1, 1, 255]
    const TWO: Rgba = [2, 2, 2, 255]
    const w = 100
    const img = rasterOf(w, 60, (x, y) =>
      x < 45 ? BLACK : x < 55 ? WHITE : (x + y) % 2 === 1 ? ONE : TWO,
    )
    const seg = segmentRegions(img, { mergeSizeBias: 0.8 })
    expect(seg.labels.count).toBe(2)
    expect(seg.labels.data[30 * w + 10]).toBe(seg.labels.data[30 * w + 90])
  })

  it('folds repeated shapes of one size into one color, and meets a fixed budget', () => {
    // Twenty identical white squares on blue over eight vivid stripes: ten
    // colors. Every square is as large as the first, so each joins that one's
    // color however the ties between them fall, and a budget of four is met.
    const stripes: Rgba[] = [
      [220, 30, 30, 255],
      [30, 180, 60, 255],
      [235, 220, 60, 255],
      [200, 60, 200, 255],
      [40, 200, 210, 255],
      [250, 140, 20, 255],
      [120, 70, 20, 255],
      [20, 20, 20, 255],
    ]
    const img = rasterOf(200, 100, (x, y) => {
      if (y >= 80) return stripes[(x / 25) | 0]
      const inSquare = x % 20 >= 7 && x % 20 < 13 && y % 20 >= 7 && y % 20 < 13
      return inSquare ? WHITE : [40, 60, 220, 255]
    })
    expect(segmentRegions(img, { mergeSizeBias: 0.8 }).labels.count).toBe(10)
    expect(segmentRegions(img, { mergeSizeBias: 0.8, maxRegions: 4 }).labels.count).toBe(4)
  })

  // Two pinks a drawing shades a skirt with (ΔE00 6.9), each a fill of its own
  // past a white gap, and a fold line of the darker one, 3 × 16 pixels, inside
  // the lighter; `k` enlarges the scene.
  const LIGHT_PINK: Rgba = [236, 78, 155, 255]
  const DARK_PINK: Rgba = [239, 44, 123, 255]
  const skirt = (k: number): ReturnType<typeof rasterOf> =>
    rasterOf(512 * k, 256 * k, (px, py) => {
      const x = Math.floor(px / k)
      const y = Math.floor(py / k)
      if (x >= 20 && x < 220 && y >= 20 && y < 220) return DARK_PINK
      if (x >= 260 && x < 410 && y >= 40 && y < 190) {
        return x >= 330 && x < 333 && y >= 100 && y < 116 ? DARK_PINK : LIGHT_PINK
      }
      return WHITE
    })

  it.each([1, 2])(
    "leaves a fill its own color when a line of another fill's tone runs inside it (%i×)",
    (k) => {
      // The line is too small to stand against the panel around it and folds into
      // it, votes for its ink included; the panel is still its own pink.
      const w = 512 * k
      const seg = segmentRegions(skirt(k), { ...ENGINE, keepVisibleColors: true, scale: k })
      const at = (x: number, y: number): number[] => {
        const label = seg.labels.data[y * k * w + x * k]
        return [0, 1, 2].map((c) => seg.paletteRgb[label * 3 + c])
      }
      expect(seg.labels.count).toBe(3)
      expect(at(100, 100)).toEqual(DARK_PINK.slice(0, 3))
      expect(at(280, 60)).toEqual(LIGHT_PINK.slice(0, 3))
      expect(at(400, 180)).toEqual(LIGHT_PINK.slice(0, 3))
    },
  )

  // A near-black line two pixels wide on red, every third row of it lighter (a
  // compressed outline: no pixel of it is flat), `rows` long, and a black fill
  // it does not touch; `k` enlarges the scene, and `knot` paints working pixels
  // of the line's own tone over it.
  const roughLine = (
    k: number,
    rows: number,
    knot: (px: number, py: number) => boolean,
  ): ReturnType<typeof rasterOf> =>
    rasterOf(200 * k, 100 * k, (px, py) => {
      const x = Math.floor(px / k)
      const y = Math.floor(py / k)
      if (x >= 120 && x < 180 && y >= 20 && y < 80) return BLACK
      if (knot(px, py)) return [6, 6, 6, 255]
      if (x >= 40 && x < 42 && y >= 50 - rows / 2 && y < 50 + rows / 2) {
        return y % 3 === 0 ? [40, 40, 40, 255] : [6, 6, 6, 255]
      }
      return [200, 60, 40, 255]
    })

  it('joins a rough line to the fill of its ink by its votes', () => {
    // The line's mean is a dark gray 2.6 ΔE00 and more from the black; the pixels
    // that vote for it are its darkest, and they are that black.
    const w = 200
    const seg = segmentRegions(
      roughLine(1, 40, () => false),
      { ...ENGINE, keepVisibleColors: true },
    )
    const line = seg.labels.data[50 * w + 40]
    expect(seg.labels.count).toBe(2)
    expect(line).toBe(seg.labels.data[50 * w + 150])
    expect([0, 1, 2].map((c) => seg.paletteRgb[line * 3 + c])).toEqual([0, 0, 0])
  })

  it('joins it too when a knot gives it a few flat pixels that do not speak for it, enlarged 2×', () => {
    // A knot of 5 × 9 working pixels on a line of 14 rows: flat pixels, fewer
    // than a core needs at 2× (`CORE_MIN_PIXELS` source pixels).
    const w = 400
    const seg = segmentRegions(
      roughLine(2, 14, (px, py) => px >= 80 && px < 85 && py >= 96 && py < 105),
      { ...ENGINE, keepVisibleColors: true, scale: 2 },
    )
    expect(seg.labels.count).toBe(2)
    expect(seg.labels.data[100 * w + 82]).toBe(seg.labels.data[100 * w + 300])
  })

  it('keeps two dark fills apart that differ at a glance', () => {
    const DARK_GREY: Rgba = [40, 40, 40, 255]
    const w = 100
    const img = rasterOf(w, 60, (x) => (x < 45 ? BLACK : x < 55 ? WHITE : DARK_GREY))
    const seg = segmentRegions(img, { mergeSizeBias: 0.8 })
    expect(seg.labels.count).toBe(3)
  })
})

describe('segmentRegions — clean fills of an image that is not noise-free', () => {
  const OPTS = { mergeSizeBias: 0.8, minRegionArea: 4 }
  const W = 180
  const H = 120

  /**
   * A drawing in grays on the upper 80 rows, `tone` the Oklab lightness of each
   * pixel, over 40 rows of brown grain, which keep the image from reading as
   * noise-free. Where `marked` holds, the gray strays a level either way, so no
   * pixel there equals its four neighbors.
   */
  const drawing = (
    tone: (x: number, y: number) => number,
    marked: (x: number, y: number) => boolean = () => false,
  ): ReturnType<typeof rasterOf> =>
    rasterOf(W, H, (x, y) => {
      const odd = (x + y) % 2
      if (y >= 80) return [140 + 6 * odd, 90 + 5 * odd, 60 - 4 * odd, 255]
      const [r, g, b] = okPixel(tone(x, y), 0, 0)
      const d = marked(x, y) ? 2 * odd - 1 : 0
      return [r + d, g + d, b + d, 255]
    })
  /** Repaints the rows of {@link drawing} over the grain, `gray` the level of each column. */
  const paintGray = (image: ReturnType<typeof rasterOf>, gray: (x: number) => number): void => {
    for (let x = 0; x < W; x++) paint(image, x, 0, x + 1, 80, [gray(x), gray(x), gray(x)])
  }
  /** The color each of `points` is painted. */
  const colorAt = (image: ReturnType<typeof rasterOf>, ...points: [number, number][]): string[] => {
    const seg = segmentRegions(image, OPTS)
    return points.map(([x, y]) => seg.paletteHex[seg.labels.data[y * W + x]])
  }

  it('keeps two of them apart under the noise floor', () => {
    // Two grays 0.025 apart, side by side: two fills of exact pixels are two
    // colors, two a level of noise marks everywhere are one the noise split.
    const tone = (x: number): number => (x < 90 ? 0.5 : 0.525)
    const [a, b] = colorAt(drawing(tone), [20, 40], [160, 40])
    expect(a).not.toBe(b)
    const [c, d] = colorAt(
      drawing(tone, () => true),
      [20, 40],
      [160, 40],
    )
    expect(c).toBe(d)
  })

  it('joins two stretches of one that compression left a few levels apart', () => {
    // Parted by a black bar, 0.01 apart, then 0.02.
    const tone =
      (step: number) =>
      (x: number): number =>
        x < 85 ? 0.5 : x < 95 ? 0 : 0.5 + step
    const [a, b] = colorAt(drawing(tone(0.01)), [20, 40], [160, 40])
    expect(a).toBe(b)
    const [c, d] = colorAt(drawing(tone(0.02)), [20, 40], [160, 40])
    expect(c).not.toBe(d)
  })

  it('reads a fill as clean from a quarter of its flat pixels exact', () => {
    // Fields of 80 × 80 on either side of a black bar, 0.025 apart, a level of
    // noise over each but for a block at its center: 38 × 38 of 6400 pixels
    // exact, then 42 × 42.
    const tone = (x: number): number => (x < 80 ? 0.5 : x < 100 ? 0 : 0.525)
    const block =
      (half: number) =>
      (x: number, y: number): boolean =>
        Math.max(Math.abs((x % 100) - 39.5), Math.abs(y - 39.5)) > half
    const [a, b] = colorAt(drawing(tone, block(20)), [5, 40], [175, 40])
    expect(a).toBe(b)
    const [c, d] = colorAt(drawing(tone, block(22)), [5, 40], [175, 40])
    expect(c).not.toBe(d)
  })

  it('takes none into a region that has moved away from it since the round began', () => {
    // Three grays 0.012 apart in a row, each two parted by a column of another
    // shade: the wide one takes in the middle one, and stands 0.02 from the
    // last by then.
    const tone = (x: number): number =>
      x === 100 || x === 140 ? 0.45 : x < 100 ? 0.5 : x < 140 ? 0.512 : 0.524
    const [a, b, c] = colorAt(drawing(tone), [40, 40], [120, 40], [160, 40])
    expect(a).toBe(b)
    expect(c).not.toBe(a)
  })

  it('joins a region to the nearest of the colors it matches', () => {
    // Fields parted by black bars: a wide gray, a narrower one 0.018 lighter,
    // and a patch within the floor of both, nearer the second.
    const tone = (x: number): number =>
      x < 90 ? 0.5 : x < 96 ? 0 : x < 146 ? 0.518 : x < 152 ? 0 : 0.512
    const [a, b, c] = colorAt(drawing(tone), [40, 40], [120, 40], [170, 40])
    expect(a).not.toBe(b)
    expect(c).toBe(b)
  })

  it('reads the fills of a split marker as clean, whatever share of them is exact', () => {
    // Two grays 0.025 apart that blend over a pixel seed one marker. One block
    // of 12 × 12 in four is exact, the others a level of noise over them: a
    // sixth of either fill.
    const tone = (x: number): number => (x < 90 ? 0.5 : x === 90 ? 0.5125 : 0.525)
    const marked = (x: number, y: number): boolean => ((x / 12) & 1) === 1 || ((y / 12) & 1) === 1
    const [a, b] = colorAt(drawing(tone, marked), [20, 40], [160, 40])
    expect(a).not.toBe(b)
  })

  it('reads none in a region its flat core does not speak for', () => {
    // Two fields 0.025 apart on either side of a black bar, each a checkerboard
    // of steps past the flat threshold around a block of 14 × 14 exact pixels, a
    // fortieth of the field.
    const tone = (x: number, y: number): number => {
      if (x >= 85 && x < 95) return 0
      const plain = Math.abs((x < 85 ? x : x - 95) - 42) < 7 && Math.abs(y - 40) < 7
      return (x < 85 ? 0.5 : 0.525) + (plain ? 0 : 0.015 * (2 * ((x + y) % 2) - 1))
    }
    const [a, b] = colorAt(drawing(tone), [42, 40], [137, 40])
    expect(a).toBe(b)
  })

  it('judges them on their flat cores, not on the rims they gathered', () => {
    // Two strips 0.022 apart, side by side, one fading into white over four
    // pixels and the other into black: the pixels of the ramp each gathers
    // bring their means within 0.01.
    const tone = (x: number): number => {
      if (x < 66) return 1
      if (x < 70) return 1 - 0.1 * (x - 65)
      if (x < 90) return 0.5
      if (x < 110) return 0.522
      return x < 114 ? 0.522 * (1 - (x - 109) / 5) : 0
    }
    const [a, b] = colorAt(drawing(tone), [80, 40], [100, 40])
    expect(a).not.toBe(b)
  })

  it('counts the exact pixels of all the pieces a fill was joined from', () => {
    // Two pieces of one gray, 48 exact pixels each, a row of another shade
    // between them, beside a field 0.025 lighter: neither piece is a clean fill,
    // and the fill they make is.
    const tone = (x: number, y: number): number => {
      if (x >= 60) return 0.525
      return x < 50 || y < 30 || y > 46 ? 0 : y === 38 ? 0.475 : 0.5
    }
    const [a, b, c] = colorAt(drawing(tone), [54, 34], [54, 42], [120, 40])
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })

  it('takes two near-blacks no eye tells apart for one ink, parted or blended', () => {
    // Levels 10 and 15 stand 0.024 apart, past the flat threshold, and 0.9
    // ΔE00; 10 and 16, 1.1 ΔE00. A light bar parts them, then a pixel of blend.
    const parted =
      (level: number) =>
      (x: number): number =>
        x < 85 ? 10 : x < 95 ? 200 : level
    const blended =
      (level: number) =>
      (x: number): number =>
        x < 90 ? 10 : x === 90 ? Math.round((10 + level) / 2) : level
    const colors = (gray: (x: number) => number): string[] => {
      const image = drawing(() => 0)
      paintGray(image, gray)
      return colorAt(image, [20, 40], [160, 40])
    }
    for (const scene of [parted, blended]) {
      const [a, b] = colors(scene(15))
      expect(a).toBe(b)
      const [c, d] = colors(scene(16))
      expect(c).not.toBe(d)
    }
  })

  it('reads two fills in a marker where the shades between them hold under a tenth of either', () => {
    // Levels 99 and 107, 0.028 apart, that blend over a pixel, with a patch of
    // each of three shades on the way from one to the other: 18 × 18 exact
    // pixels of each, then 38 × 38, where a fill holds some 5000.
    const scene = (side: number): ReturnType<typeof rasterOf> => {
      const image = drawing(() => 0)
      const field = (x0: number, x1: number, y0: number, y1: number, level: number): void =>
        paint(image, x0, y0, x1, y1, [level, level, level])
      field(0, 90, 0, 80, 99)
      field(90, 91, 0, 80, 103)
      field(91, W, 0, 80, 107)
      field(5, 5 + side, 20, 20 + side, 101)
      field(5 + side, 5 + 2 * side, 20, 20 + side, 103)
      field(120, 120 + side, 20, 20 + side, 105)
      return image
    }
    const [a, b] = colorAt(scene(20), [88, 40], [175, 40])
    expect(a).not.toBe(b)
    const [c, d] = colorAt(scene(40), [88, 40], [175, 40])
    expect(c).toBe(d)
  })

  it('leaves a flat merge threshold as it is', () => {
    const tone = (x: number): number => (x < 85 ? 0.5 : x < 95 ? 0 : 0.53)
    const seg = segmentRegions(drawing(tone), { mergeThreshold: 0.04, minRegionArea: 4 })
    expect(seg.labels.data[40 * W + 160]).toBe(seg.labels.data[40 * W + 20])
  })
})

describe('toneModes', () => {
  /** Grays at the given lightnesses, each carried by `weight` pixels. */
  const tonesOf = (grays: [lightness: number, weight: number][]): number[] =>
    Array.from(
      toneModes(
        Float64Array.from(grays.flatMap(([L]) => [L, 0, 0])),
        Float64Array.from(grays, ([, weight]) => weight),
        0.01,
        0.1,
      ),
    )

  it('keeps the steps of a gradient, which hold as many pixels each, one tone', () => {
    const steps = Array.from({ length: 20 }, (_, i): [number, number] => [0.4 + i * 0.004, 100])
    expect(new Set(tonesOf(steps)).size).toBe(1)
  })

  it('parts two fills whose shades thin out between them', () => {
    // Fills 0.024 apart, each with the shades compression leaves around it.
    const tones = tonesOf([
      [0.5, 1000],
      [0.504, 90],
      [0.508, 12],
      [0.512, 4],
      [0.516, 12],
      [0.52, 90],
      [0.524, 1000],
    ])
    expect(tones[1]).toBe(tones[0])
    expect(tones[5]).toBe(tones[6])
    expect(tones[6]).not.toBe(tones[0])
  })

  it('leaves two peaks one tone when the valley holds a tenth of the lower one', () => {
    const between = (weight: number): number[] =>
      tonesOf([
        [0.5, 1000],
        [0.508, weight],
        [0.516, 500],
      ])
    expect(new Set(between(50)).size).toBe(1)
    expect(new Set(between(49)).size).toBe(2)
  })

  it('leaves colors farther apart than the link apart, and names a tone by its peak', () => {
    expect(
      tonesOf([
        [0.5, 10],
        [0.504, 30],
        [0.6, 20],
      ]),
    ).toEqual([1, 1, 2])
  })

  it('finds the same tones whatever the order of the colors', () => {
    let seed = 7
    const random = (): number => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      return seed / 0x7fffffff
    }
    for (let round = 0; round < 100; round++) {
      const count = 2 + Math.floor(random() * 40)
      const lab = Float64Array.from({ length: count * 3 }, () => random() * 0.05)
      // No two colors weigh the same, so no tie is left to the order.
      const weight = Float64Array.from({ length: count }, (_, i) => 1 + random() * 100 + i / 1e6)
      const order = Array.from({ length: count }, (_, i) => i).toSorted(() => random() - 0.5)
      const shuffled = toneModes(
        Float64Array.from(order.flatMap((i) => [lab[i * 3], lab[i * 3 + 1], lab[i * 3 + 2]])),
        Float64Array.from(order, (i) => weight[i]),
        0.01,
        0.1,
      )
      const back = new Array<number>(count)
      order.forEach((i, at) => (back[i] = order[shuffled[at]]))
      expect(back).toEqual(Array.from(toneModes(lab, weight, 0.01, 0.1)))
    }
  })
})
