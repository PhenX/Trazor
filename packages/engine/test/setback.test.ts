import { describe, expect, it } from 'vitest'
import { createRaster, fillRaster, normalizeSettings, setPixel } from '@trazor/core'
import type { PathCommand, RasterImage } from '@trazor/core'
import { vectorize } from '@trazor/engine'
import { decomposeMask } from '@trazor/trace'
import { sheetSetback } from '../src/setback'

const S = 96
/** The red disk: center and radius. */
const DX = 60
const DY = 48
const DR = 16

/**
 * A blue square [20, 60) × [20, 76) on a transparent canvas with a red disk
 * painted over its right edge, so half the disk hangs out over transparency —
 * each pixel carrying its exact area coverage, as a rasterizer writes it.
 */
function scene(): RasterImage {
  const img = createRaster(S, S)
  fillRaster(img, 0, 0, 0, 0)
  const sub = 8
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let red = 0
      let blue = 0
      for (let j = 0; j < sub; j++) {
        for (let i = 0; i < sub; i++) {
          const px = x + (i + 0.5) / sub
          const py = y + (j + 0.5) / sub
          if (Math.hypot(px - DX, py - DY) < DR) red++
          else if (px >= 20 && px < 60 && py >= 20 && py < 76) blue++
        }
      }
      const cover = red + blue
      if (cover === 0) continue
      // Straight-alpha color of the covered part, alpha the covered fraction.
      const r = Math.round((220 * red + 40 * blue) / cover)
      const g = Math.round((40 * red + 90 * blue) / cover)
      const b = Math.round((50 * red + 200 * blue) / cover)
      setPixel(img, x, y, r, g, b, Math.round((cover * 255) / (sub * sub)))
    }
  }
  return img
}

/** Points along every subpath, cubics sampled densely. */
function outline(commands: PathCommand[]): [number, number][] {
  const pts: [number, number][] = []
  let x = 0
  let y = 0
  for (const c of commands) {
    if (c.type === 'M' || c.type === 'L') {
      x = c.x
      y = c.y
      pts.push([x, y])
    } else if (c.type === 'C') {
      for (let i = 1; i <= 16; i++) {
        const t = i / 16
        const u = 1 - t
        pts.push([
          u * u * u * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
          u * u * u * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y,
        ])
      }
      x = c.x
      y = c.y
    } else if (c.type === 'A') {
      x = c.x
      y = c.y
      pts.push([x, y])
    }
  }
  return pts
}

describe('stacked base layer under a sheet above it', () => {
  it('sets the base edge back beneath the sheet where the sheet meets the outside', async () => {
    const result = await vectorize(
      scene(),
      normalizeSettings({
        maxDimension: 0,
        mode: 'color',
        paletteSize: 2,
        background: 'transparent',
        alphaThreshold: 128,
        layering: 'stacked',
        minRegionArea: 2,
        optimizeSvg: false,
      }),
      undefined,
      { withDocument: true },
    )
    const shapes = result.document?.shapes ?? []
    const blue = shapes.find((s) => s.fill?.toLowerCase().startsWith('#2'))
    const red = shapes.find((s) => s.fill?.toLowerCase().startsWith('#d'))
    expect(blue).toBeDefined()
    expect(red).toBeDefined()
    // Along the disk's outer arc (right of the square), the base runs hidden
    // under the red sheet: its outline stays well inside the disk, clear of the
    // pixels the red edge anti-aliases, while the red outline is the circle.
    const arc = (p: [number, number]): boolean => p[0] > 64 && Math.abs(p[1] - DY) < 10
    const bluePts = outline(blue!.commands).filter(arc)
    const redPts = outline(red!.commands).filter(arc)
    expect(bluePts.length).toBeGreaterThan(4)
    expect(redPts.length).toBeGreaterThan(4)
    for (const [x, y] of redPts)
      expect(Math.abs(Math.hypot(x - DX, y - DY) - DR)).toBeLessThan(0.15)
    for (const [x, y] of bluePts) expect(Math.hypot(x - DX, y - DY)).toBeLessThan(DR - 0.6)
  })
})

describe('stacked sheets on an enlarged working image', () => {
  it.each([1, 2])('lap and set back in source pixels, at supersample %i', async (supersample) => {
    // A gray field with a yellow rim along its left end and a dark band across it,
    // which hides the end of the rim's lap: four pixels under it, less the pixel a
    // hidden edge is set back.
    const img = createRaster(100, 60)
    fillRaster(img, 250, 248, 240)
    for (let y = 8; y < 52; y++) {
      for (let x = 6; x < 90; x++) {
        if (x < 40) setPixel(img, x, y, 240, 200, 60)
        else if (y >= 20 && y < 40) setPixel(img, x, y, 20, 20, 30)
        else setPixel(img, x, y, 150, 150, 160)
      }
    }
    const result = await vectorize(
      img,
      normalizeSettings({ maxDimension: 0, mode: 'color', paletteSize: 4, supersample }),
      undefined,
      { withDocument: true },
    )
    /** Furthest right the shape of one color reaches along the middle of the band. */
    const reach = (fill: string): number => {
      const crossings: number[] = []
      for (const shape of result.document?.shapes ?? []) {
        if (shape.fill?.toLowerCase() !== fill) continue
        const pts = outline(shape.commands)
        pts.forEach(([x1, y1], i) => {
          const [x0, y0] = pts[(i || pts.length) - 1]
          if (y0 < 30 !== y1 < 30) crossings.push(x0 + ((30 - y0) / (y1 - y0)) * (x1 - x0))
        })
      }
      return Math.max(...crossings)
    }
    expect(reach('#f0c83c')).toBeCloseTo(43, 1)
  })
})

describe('sheetSetback', () => {
  const W = 32
  /** The outer ring of the pixels `label` gives 0 (the layer's own) or 1 (painted above it); −1 is unlabeled. */
  function ringOf(label: (x: number, y: number) => number): {
    points: number[]
    mask: Uint8Array
    labels: Int32Array
  } {
    const labels = Int32Array.from({ length: W * W }, (_, p) => label(p % W, Math.floor(p / W)))
    const mask = Uint8Array.from(labels, (l) => (l >= 0 ? 1 : 0))
    const [ring] = decomposeMask({ width: W, height: W, data: mask }, 'minority', 1)
    return { points: ring.points, mask, labels }
  }
  /** A 16×16 square at [4, 20), painted above the layer where `above` holds. */
  const square = (above: (x: number, y: number) => boolean) =>
    ringOf((x, y) => (x < 4 || x >= 20 || y < 4 || y >= 20 ? -1 : above(x, y) ? 1 : 0))
  /** How far each ring point is set back, with the point: `[x, y, distance]`. */
  function setBack(
    { points, mask, labels }: ReturnType<typeof ringOf>,
    scale = 1,
  ): [number, number, number][] {
    const back = sheetSetback(points, mask, labels, position, 0, W, W, scale)
    return Array.from(back ?? [], (b, i) => [points[i * 2], points[i * 2 + 1], Math.abs(b)])
  }
  const position = new Int32Array([0, 1])
  /** The set-backs of the square's right side, by the height of the point. */
  function alongRight(ring: ReturnType<typeof ringOf>, scale = 1): number[] {
    const at: number[] = []
    for (const [x, y, b] of setBack(ring, scale)) if (x === 20) at[y] = b
    return at
  }

  it('sets back only the stretch under what is painted above, ramped at its ends', () => {
    const back = setBack(square((x) => x >= 12))
    // The layer's own color (left half, x < 12) is visible and stays put; the
    // right side, deep inside its hidden stretch, moves a full pixel inward, and
    // nothing moves further.
    const own = back.filter(([x]) => x < 12).map(([, , b]) => b)
    const deep = back.filter(([x, y]) => x === 20 && y >= 8 && y <= 16).map(([, , b]) => b)
    expect(own.length).toBeGreaterThan(0)
    expect(Math.max(...own)).toBe(0)
    expect(deep.length).toBeGreaterThan(0)
    for (const b of deep) expect(b).toBeCloseTo(1, 10)
    expect(Math.max(...back.map(([, , b]) => b))).toBeLessThanOrEqual(1)
  })

  it('moves inward whichever way round the ring is walked', () => {
    const ring = square((x) => x >= 12)
    const turned: number[] = []
    for (let i = ring.points.length - 2; i >= 0; i -= 2) turned.push(...ring.points.slice(i, i + 2))
    const back = sheetSetback(ring.points, ring.mask, ring.labels, position, 0, W, W)
    const other = sheetSetback(turned, ring.mask, ring.labels, position, 0, W, W)
    expect(Array.from(other as Float64Array).toReversed()).toEqual(
      Array.from(back as Float64Array, (b) => -b),
    )
  })

  it.each([
    [1, 0.25],
    [2, 1],
  ])(
    'stays three quarters of a pixel short of the far edge of a line %i px wide',
    (width, most) => {
      const back = setBack(square((x) => x >= 20 - width))
      expect(Math.max(...back.map(([, , b]) => b))).toBeCloseTo(most, 10)
    },
  )

  it.each([1, 2])('leaves two fifths of a pixel under a slanted line, at scale %i', (scale) => {
    /**
     * The set-backs, in source pixels, along the edge of half-planes facing six
     * ways with a line `across` source pixels wide along it.
     */
    const along = (across: number): number[] => {
      const backs: number[] = []
      for (const [a, b] of [
        [0, 1],
        [1, 6],
        [1, 3],
        [1, 2],
        [2, 3],
        [1, 1],
      ]) {
        const reach = (x: number, y: number): number => (a * x + b * y) / Math.hypot(a, b)
        const edge = reach(16, 20.3)
        const ring = ringOf((x, y) => {
          const d = edge - reach(x + 0.5, y + 0.5)
          return x < 2 || x > 29 || y < 2 || d <= 0 ? -1 : d <= across * scale ? 1 : 0
        })
        for (const [x, y, back] of setBack(ring, scale)) {
          if (x < 8 || x > 24 || y < 8 || Math.abs(reach(x, y) - edge) > 1.5) continue
          backs.push(back / scale)
        }
      }
      return backs
    }
    for (const across of [1, 1.5, 2, 2.5]) {
      expect(across - Math.max(...along(across))).toBeGreaterThan(0.4)
    }
    // Where there is room for the whole of it, the edge moves nearly a pixel.
    const free = along(2.5)
    expect(free.reduce((sum, b) => sum + b, 0) / free.length).toBeGreaterThan(0.9)
  })

  it('reads the room past a pixel that juts out of the edge', () => {
    // A straight side, sixteen pixels deep, with one pixel out of it at half height.
    const ring = ringOf((x, y) =>
      (x >= 4 && x < 20 && y >= 4 && y < 20) || (x === 20 && y === 12) ? (x >= 12 ? 1 : 0) : -1,
    )
    const jut = setBack(ring).filter(([x, y]) => x >= 20 && y > 8 && y < 17)
    expect(jut).toHaveLength(10)
    for (const [, , b] of jut) expect(b).toBeCloseTo(1, 10)
  })

  it('rises from a place with no room no faster than at the end of a hidden stretch', () => {
    // Six pixels deep along the right side but for one pixel at half height.
    const at = alongRight(square((x, y) => x >= (y === 12 ? 19 : 14)))
    const third = 1 / 3
    const expected = [1, 0.25 + 2 * third, 0.25 + third, 0.25, 0.25, 0.25 + third, 0.25 + 2 * third]
    expected.forEach((b, i) => expect(at[9 + i]).toBeCloseTo(b, 10))
  })

  it('bridges a gap of three pixels in what is painted above, and stops at one of four', () => {
    const gap = (size: number) =>
      alongRight(square((x, y) => x >= 14 && !(x === 19 && y >= 11 && y < 11 + size)))
    for (let y = 8; y <= 16; y++) expect(gap(3)[y]).toBeCloseTo(1, 10)
    for (let y = 11; y <= 15; y++) expect(gap(4)[y]).toBe(0)
  })

  it('passes over a hidden stretch of three pixels, and moves under one of four', () => {
    const run = (size: number) => alongRight(square((x, y) => x >= 14 && y >= 10 && y < 10 + size))
    expect(run(3)).toEqual([])
    expect(run(4)[12]).toBeCloseTo(2 / 3, 10)
  })

  it('gives each point the same set-back wherever the ring starts', () => {
    const ring = square((x, y) => x >= 14 || y === 4)
    const n = ring.points.length / 2
    const back = Array.from(
      sheetSetback(ring.points, ring.mask, ring.labels, position, 0, W, W) as Float64Array,
    )
    for (let from = 1; from < n; from++) {
      const turned = [...ring.points.slice(from * 2), ...ring.points.slice(0, from * 2)]
      const other = sheetSetback(turned, ring.mask, ring.labels, position, 0, W, W)
      expect(Array.from(other as Float64Array)).toEqual([
        ...back.slice(from),
        ...back.slice(0, from),
      ])
    }
  })

  it('measures in source pixels', () => {
    // Two working pixels a source pixel: the ends rise over six points to two.
    const at = alongRight(
      square((x) => x >= 8),
      2,
    )
    expect(at[12]).toBeCloseTo(2, 10)
    const top = setBack(
      square((x) => x >= 8),
      2,
    ).filter(([, y]) => y === 4)
    for (const [x, , b] of top) expect(b).toBeCloseTo(Math.min(2, Math.max(0, (x - 8) / 3)), 10)
    // One source pixel wide, a quarter of one to move.
    const thin = alongRight(
      square((x) => x >= 18),
      2,
    )
    expect(thin[12]).toBeCloseTo(0.5, 10)
    // A hidden stretch under four source pixels is passed over.
    const short = square((x, y) => x >= 8 && y >= 8 && y < 15)
    expect(setBack(short, 2)).toEqual([])
  })

  it('hides nothing under a label painted below the layer', () => {
    const { points, mask, labels } = square((x) => x >= 12)
    expect(sheetSetback(points, mask, labels, new Int32Array([1, 0]), 1, W, W)).toBeUndefined()
  })
})
