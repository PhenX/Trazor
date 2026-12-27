import { describe, expect, it } from 'vitest'
import type { BinaryMask, GrayImage } from '@trazor/core'
import {
  coverageOf,
  decomposeMask,
  layerField,
  negatedField,
  ringPolygon,
  signedFieldOf,
} from '@trazor/trace'

const W = 16
const H = 12
const RED: [number, number, number] = [220, 40, 50]
const BLUE: [number, number, number] = [40, 110, 190]

/**
 * Red on the left (label 0), blue on the right (label 1), one anti-aliased
 * column at x = 7 holding their 50% sRGB mix and labeled red. The blue layer's
 * mask is x ≥ 8, so its left edge is a color edge against red.
 */
function scene(): {
  mask: Uint8Array
  labels: Int32Array
  pixels: Uint8ClampedArray
  paletteRgb: Uint8Array
} {
  const mask = new Uint8Array(W * H)
  const labels = new Int32Array(W * H)
  const pixels = new Uint8ClampedArray(W * H * 4)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x
      labels[p] = x < 8 ? 0 : 1
      mask[p] = x >= 8 ? 1 : 0
      const rgb: [number, number, number] = x < 7 ? RED : x === 7 ? [130, 75, 120] : BLUE
      pixels[p * 4] = rgb[0]
      pixels[p * 4 + 1] = rgb[1]
      pixels[p * 4 + 2] = rgb[2]
      pixels[p * 4 + 3] = 255
    }
  }
  const paletteRgb = new Uint8Array([...RED, ...BLUE])
  return { mask, labels, pixels, paletteRgb }
}

describe('layerField', () => {
  it('reads a color edge as the pixel’s position between the two palette colors', () => {
    const field = layerField({ width: W, height: H, ...scene(), label: -1 })
    // Deep inside and deep outside are saturated; the pure blue pixel at the
    // edge is fully its own color.
    expect(field.at(9, 5)).toBe(0.5)
    expect(field.at(6, 5)).toBe(-0.5)
    expect(field.at(8, 5)).toBeCloseTo(0.5, 5)
    // The half-mixed rim pixel sits on the zero contour.
    expect(Math.abs(field.at(7, 5))).toBeLessThan(0.01)
  })

  it('names the painted color for a lifted island', () => {
    const src = scene()
    const base = layerField({ width: W, height: H, ...src, label: -1 })
    const island = layerField({ width: W, height: H, ...src, label: 1 })
    for (let x = 5; x < 11; x++) expect(island.at(x, 4)).toBe(base.at(x, 4))
  })

  it('tells a blend of the two colors a rim pixel is read between from another color', () => {
    const src = scene()
    const paint = (x: number, y: number, rgb: [number, number, number]): void =>
      src.pixels.set(rgb, (y * W + x) * 4)
    // A fifth of the way to blue, then off that mix by 30 levels and by 70.
    paint(5, 4, [184, 54, 78])
    paint(5, 5, [184, 84, 78])
    paint(5, 6, [184, 124, 78])
    const field = layerField({ width: W, height: H, ...src, label: -1 })
    const read = (y: number): boolean => field.blends!(5, y, 7, y)
    expect([4, 5, 6].map(read)).toEqual([true, true, false])
    expect(field.along!(5, 4, 7, 4)).toBeCloseTo(-0.3, 2)
    // A pixel with no neighbor across the mask is read between no two colors.
    expect(field.blends!(5, 4, 4, 4)).toBe(false)
    // Between two colors 40 levels apart, 10 off is still their blend, 25 is not.
    const near = Uint8Array.from([100, 100, 100, 140, 100, 100])
    paint(5, 4, [110, 110, 100])
    paint(5, 5, [110, 125, 100])
    const pale = layerField({ width: W, height: H, ...src, paletteRgb: near, label: -1 })
    expect([4, 5].map((y) => pale.blends!(5, y, 7, y))).toEqual([true, false])
  })

  it('reads the exterior edge from the transparency coverage', () => {
    const src = scene()
    // Rows 0–1 are clear, row 2 is a quarter covered, the rest is solid.
    const alpha: GrayImage = { width: W, height: H, data: new Float32Array(W * H) }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) alpha.data[y * W + x] = y < 2 ? -0.5 : y === 2 ? -0.25 : 0.5
    }
    const field = layerField({ width: W, height: H, ...src, label: -1, alpha })
    expect(field.at(9, 1)).toBe(-0.5)
    expect(field.at(9, 2)).toBe(-0.25)
    expect(field.at(9, 5)).toBe(0.5)
    // Solid pixels still read their color edge.
    expect(Math.abs(field.at(7, 5))).toBeLessThan(0.01)
  })

  it('reads a translucent paint across the mask as a color edge, not as transparency', () => {
    const src = scene()
    // Red is a translucent paint (alpha 115, just under the opaque cut): its
    // alpha coverage reads slightly negative, and the rim pixel carries the
    // blend of both paints' alphas.
    const alpha: GrayImage = { width: W, height: H, data: new Float32Array(W * H) }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) alpha.data[y * W + x] = x < 7 ? -0.05 : x === 7 ? 0.22 : 0.5
    }
    const field = layerField({ width: W, height: H, ...src, label: -1, alpha })
    // The half-mixed rim sits on the zero contour, the translucent paint beyond
    // it is deep outside, and the opaque side is inside.
    expect(Math.abs(field.at(7, 5))).toBeLessThan(0.01)
    expect(field.at(6, 5)).toBe(-0.5)
    expect(field.at(8, 5)).toBeCloseTo(0.5, 5)
  })

  it('refines a slanted edge against a translucent paint onto the true line', () => {
    // An opaque dark paint (label 1) right of x = 12 + y/5 over a translucent
    // light paint (label 0, alpha 115), anti-aliased by exact area coverage and
    // flattened over white as the working image is. At the opaque cut (128)
    // the translucent side reads almost half covered, so a field built from
    // alpha would place the edge at its pixel centers, a staircase.
    const S = 40
    const edge = (y: number): number => 12 + y / 5
    const dark = [67, 50, 41]
    const light = [199, 235, 251]
    const mask = new Uint8Array(S * S)
    const labels = new Int32Array(S * S)
    const pixels = new Uint8ClampedArray(S * S * 4)
    const alpha: GrayImage = { width: S, height: S, data: new Float32Array(S * S) }
    const cut = 128 / 255
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hits = 0
        for (let j = 0; j < 16; j++) {
          for (let i = 0; i < 16; i++) if (x + (i + 0.5) / 16 > edge(y + (j + 0.5) / 16)) hits++
        }
        const c = hits / 256
        const p = y * S + x
        labels[p] = c >= 0.5 ? 1 : 0
        mask[p] = labels[p]
        for (let k = 0; k < 3; k++) pixels[p * 4 + k] = Math.round(c * dark[k] + (1 - c) * light[k])
        pixels[p * 4 + 3] = 255
        const d = (c * 255 + (1 - c) * 115) / 255 - cut
        alpha.data[p] = d > 0 ? (d * 0.5) / (1 - cut) : (d * 0.5) / cut
      }
    }
    const field = layerField({
      width: S,
      height: S,
      mask,
      labels,
      pixels,
      paletteRgb: new Uint8Array([...light, ...dark]),
      label: -1,
      alpha,
    })
    const [ring] = decomposeMask({ width: S, height: S, data: mask }, 'minority', 1)
    const fit = ringPolygon(ring.points, field)
    expect(fit).not.toBeNull()
    const geom = fit!.geom
    const cos = 1 / Math.hypot(1, 1 / 5)
    let worst = 0
    let checked = 0
    for (let i = 0; i < geom.length; i += 2) {
      const [x, y] = [geom[i], geom[i + 1]]
      // The slanted edge, clear of the image border and of the corners it makes there.
      if (y < 2 || y > S - 2 || x > 30) continue
      worst = Math.max(worst, Math.abs(x - edge(y)) * cos)
      checked++
    }
    expect(checked).toBeGreaterThan(30)
    expect(worst).toBeLessThan(0.1)
  })

  it('reads a hard edge where the two palette colors coincide', () => {
    const src = scene()
    const same = new Uint8Array([...RED, ...RED])
    const field = layerField({ width: W, height: H, ...src, paletteRgb: same, label: -1 })
    expect(field.at(7, 5)).toBe(-0.5)
    expect(field.at(8, 5)).toBe(0.5)
  })

  it('reports an edge over a label painted more than one layer below as underlaid', () => {
    const src = scene()
    // Red paints at position 0; the blue layer at position 2 has a layer
    // (position 1) painted between them, at position 1 none.
    const position = new Int32Array([0, 2])
    const field = layerField({ width: W, height: H, ...src, label: -1, position, layer: 2 })
    expect(field.underlaid?.(7, 5)).toBe(true)
    expect(field.underlaid?.(8, 5)).toBe(false)
    const next = layerField({
      width: W,
      height: H,
      ...src,
      label: -1,
      position: new Int32Array([0, 1]),
      layer: 1,
    })
    expect(next.underlaid?.(7, 5)).toBe(false)
    // An island carries no stacking: nothing is set back beneath it.
    expect(layerField({ width: W, height: H, ...src, label: 1 }).underlaid?.(7, 5)).toBe(false)
  })

  it('is deterministic', () => {
    const src = scene()
    const a = layerField({ width: W, height: H, ...src, label: -1 })
    const b = layerField({ width: W, height: H, ...src, label: -1 })
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) expect(a.at(x, y)).toBe(b.at(x, y))
  })
})

describe('layerField on a soft color band', () => {
  const OCHRE: [number, number, number] = [200, 100, 0]
  const AMBER: [number, number, number] = [220, 120, 0]

  /**
   * Ochre (label 0) left of x = 10, amber (label 1) from it, the amber layer's
   * mask x ≥ 10, the image's amber share per column given by `share`.
   */
  function band(share: (x: number) => number): ReturnType<typeof layerField> {
    const w = 20
    const h = 12
    const mask = new Uint8Array(w * h)
    const labels = new Int32Array(w * h)
    const pixels = new Uint8ClampedArray(w * h * 4)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x
        labels[p] = x < 10 ? 0 : 1
        mask[p] = x >= 10 ? 1 : 0
        const t = Math.min(Math.max(share(x), 0), 1)
        for (let c = 0; c < 3; c++) {
          pixels[p * 4 + c] = Math.round(OCHRE[c] + (AMBER[c] - OCHRE[c]) * t)
        }
        pixels[p * 4 + 3] = 255
      }
    }
    return layerField({
      width: w,
      height: h,
      mask,
      labels,
      pixels,
      paletteRgb: new Uint8Array([...OCHRE, ...AMBER]),
      label: 1,
    })
  }

  /** A soft band: a ramp over sixteen columns whose ½ level lies 2½ px inside the mask. */
  const soft = (x: number): number => (x + 0.5 - 4.5) / 16
  /** A clean edge: column 10 a 70% mix, everything else flat. */
  const clean = (x: number): number => (x < 10 ? 0 : x === 10 ? 0.7 : 1)
  /** A clean edge at x = 10.64 spread over four columns, as a 2× enlargement leaves it. */
  const spread = (x: number): number => (x + 0.5 - 10.64) / 4 + 0.5

  /** The amber ring's points on its left edge (x = 10), as refined, with their σ. */
  function leftEdge(share: (x: number) => number): { x: number; sigma: number }[] {
    const field = band(share)
    const mask: BinaryMask = { width: 20, height: 12, data: new Uint8Array(20 * 12) }
    for (let y = 0; y < 12; y++) for (let x = 10; x < 20; x++) mask.data[y * 20 + x] = 1
    const ring = decomposeMask(mask, 'minority', 1)[0].points
    const fit = ringPolygon(ring, field)
    expect(fit).not.toBeNull()
    const out: { x: number; sigma: number }[] = []
    for (let i = 0; i < ring.length >> 1; i++) {
      const y = ring[i * 2 + 1]
      if (ring[i * 2] === 10 && y > 1 && y < 11) {
        out.push({ x: fit?.geom[i * 2] ?? Number.NaN, sigma: fit?.sigma[i] ?? Number.NaN })
      }
    }
    expect(out.length).toBeGreaterThan(4)
    return out
  }

  it('leaves a band edge where the image shows no ½ crossing, held loosely', () => {
    // Both pixels beside the boundary, and the one past them, read under ½
    // amber: only the saturated values filled in beyond the rim would make a
    // step of it. The ramp puts its ½ level 2½ px off, past the search's one
    // pixel of reach, which bounds how loosely the point is held.
    for (const p of leftEdge(soft)) {
      expect(p.x).toBe(10)
      expect(p.sigma).toBeGreaterThanOrEqual(0.5)
      expect(p.sigma).toBeLessThanOrEqual(1)
    }
  })

  it('still moves a clean anti-aliased edge onto its ½ crossing, held tightly', () => {
    // The 70% column puts the edge 0.3 px into it.
    for (const p of leftEdge(clean)) {
      expect(p.x).toBeCloseTo(10.3, 1)
      expect(p.sigma).toBeLessThanOrEqual(0.1)
    }
  })

  it('moves an edge spread over several pixels whose ½ crossing lies past the rim', () => {
    // Both rim pixels read under ½, but the column past them reads over it:
    // the image shows the edge within the search, and the point leaves the
    // lattice towards it.
    for (const p of leftEdge(spread)) expect(p.x).toBeGreaterThan(10.1)
  })

  it('reports measured values as measured and filled-in ones as not', () => {
    const field = band(soft)
    // The two rim pixels unmix ochre against amber; deep pixels are filled in.
    expect(field.uncertainty?.(9, 5)).toBeGreaterThan(0)
    expect(field.uncertainty?.(10, 5)).toBeGreaterThan(0)
    expect(Number.isNaN(field.uncertainty?.(5, 5) ?? 0)).toBe(true)
    expect(Number.isNaN(field.uncertainty?.(15, 5) ?? 0)).toBe(true)
  })
})

describe('coverageOf', () => {
  it('inverts an sRGB blend exactly and clamps colors off the segment', () => {
    const palette = new Uint8Array([...RED, ...BLUE])
    const mix = (t: number): Uint8ClampedArray =>
      new Uint8ClampedArray([
        Math.round(RED[0] * t + BLUE[0] * (1 - t)),
        Math.round(RED[1] * t + BLUE[1] * (1 - t)),
        Math.round(RED[2] * t + BLUE[2] * (1 - t)),
        255,
      ])
    for (const t of [0, 0.25, 0.5, 0.8, 1]) {
      // Byte rounding of the blend moves the recovered weight by well under 0.01.
      expect(Math.abs(coverageOf(mix(t), 0, palette, 0, 3) - t)).toBeLessThan(0.01)
    }
    // Beyond either end the weight clamps; identical colors carry no edge.
    expect(coverageOf(new Uint8ClampedArray([255, 0, 0, 255]), 0, palette, 0, 3)).toBe(1)
    expect(coverageOf(mix(0.5), 0, new Uint8Array([...RED, ...RED]), 0, 3)).toBe(-1)
  })
})

describe('signedFieldOf / negatedField', () => {
  it('wraps a gray field and flips its sign', () => {
    const gray: GrayImage = { width: 2, height: 1, data: new Float32Array([0.25, -0.5]) }
    const field = signedFieldOf(gray)
    expect(field.at(0, 0)).toBe(0.25)
    expect(field.at(1, 0)).toBe(-0.5)
    const flipped = negatedField(gray)
    expect(flipped.at(0, 0)).toBe(-0.25)
    expect(flipped.at(1, 0)).toBe(0.5)
    expect(negatedField(field).at(0, 0)).toBe(-0.25)
  })
})
