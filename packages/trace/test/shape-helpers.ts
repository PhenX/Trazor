import type { GrayImage, PathCommand } from '@trazor/core'
import type { SignedField } from '@trazor/trace'
import { layerField } from '@trazor/trace'
import { pathCoverage } from '../src/coverage'

/** A drawing's corners (px), its outline closed from the last back to the first. */
export type Corners = readonly (readonly [number, number])[]

const INK = [30, 60, 140]
const PAPER = [245, 240, 225]

/** The outline of `corners` as path commands. */
export function outlineOf(corners: Corners): PathCommand[] {
  return [
    ...corners.map(([x, y], i): PathCommand => ({ type: i === 0 ? 'M' : 'L', x, y })),
    { type: 'Z' },
  ]
}

/** How much of each pixel of a `size`-px square image a closed path covers. */
export function coverageOf(path: readonly PathCommand[], size: number, scale = 1): Float64Array {
  const n = size * size
  const patch = { x0: 0, y0: 0, w: size, h: size, unit: 1 / scale }
  return pathCoverage(path, { ...patch, data: new Float32Array(n), weight: new Uint8Array(n) })
}

/**
 * A square image of `size` px enlarged `times` over as an enlarged image is traced:
 * Catmull-Rom along each axis, held between the two pixels a sample falls between.
 */
export function enlarged(image: ArrayLike<number>, size: number, times: number): Float64Array {
  /** Stretch the rows of `from`, `width` pixels each, and turn the result on its side. */
  const alongRows = (from: ArrayLike<number>, width: number): Float64Array => {
    const rows = from.length / width
    const out = new Float64Array(times * from.length)
    for (let y = 0; y < rows; y++) {
      const at = (x: number): number => from[y * width + Math.max(0, Math.min(width - 1, x))]
      for (let x = 0; x < times * width; x++) {
        const center = (x + 0.5) / times - 0.5
        const near = Math.floor(center)
        const t = center - near
        const [a, b, c, d] = [at(near - 1), at(near), at(near + 1), at(near + 2)]
        const value =
          b + (t / 2) * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
        out[x * rows + y] = Math.max(Math.min(b, c), Math.min(Math.max(b, c), value))
      }
    }
    return out
  }
  return alongRows(alongRows(image, size), size)
}

/** The mask and the signed field of a coverage read as one gray channel. */
export function grayField(
  coverage: ArrayLike<number>,
  size: number,
): { mask: Uint8Array; field: GrayImage } {
  const data = Float32Array.from(coverage, (c) => c - 0.5)
  return {
    mask: Uint8Array.from(data, (v) => (v >= 0 ? 1 : 0)),
    field: { width: size, height: size, data },
  }
}

/** The pixels of `mask`, a `size`-px square, joined to pixel `from` along rows and columns. */
function areaAround(mask: Uint8Array, size: number, from: number): Uint8Array {
  const area = new Uint8Array(mask.length)
  const stack = [from]
  for (let p = stack.pop(); p !== undefined; p = stack.pop()) {
    if (mask[p] === 0 || area[p] === 1) continue
    area[p] = 1
    if (p % size > 0) stack.push(p - 1)
    if (p % size < size - 1) stack.push(p + 1)
    if (p >= size) stack.push(p - size)
    if (p < size * (size - 1)) stack.push(p + size)
  }
  return area
}

/**
 * The mask and the layer field of a coverage painted as one color over another, in
 * 8-bit levels: of all that color covers, or of its area around pixel `from`.
 */
export function colorField(
  coverage: ArrayLike<number>,
  size: number,
  from?: number,
): { mask: Uint8Array; field: SignedField } {
  const n = size * size
  const pixels = new Uint8ClampedArray(4 * n)
  const labels = new Int32Array(n)
  for (let p = 0; p < n; p++) {
    for (let c = 0; c < 3; c++) {
      pixels[p * 4 + c] = Math.round(PAPER[c] + (INK[c] - PAPER[c]) * coverage[p])
    }
    pixels[p * 4 + 3] = 255
    labels[p] = coverage[p] >= 0.5 ? 1 : 0
  }
  const covered = Uint8Array.from(labels)
  const mask = from === undefined ? covered : areaAround(covered, size, from)
  const paletteRgb = Uint8Array.from([...PAPER, ...INK])
  const field = layerField({
    width: size,
    height: size,
    mask,
    labels,
    pixels,
    paletteRgb,
    label: 1,
  })
  return { mask, field }
}

/** The area (px²) by which a closed path drawn over a `size`-px image misses the drawing of `corners`. */
export function missedArea(path: readonly PathCommand[], corners: Corners, size: number): number {
  const fine = 4 * size
  const drawn = coverageOf(path, fine, 1 / 4)
  const meant = coverageOf(outlineOf(corners), fine, 1 / 4)
  return drawn.reduce((sum, c, p) => sum + Math.abs(c - meant[p]), 0) / 16
}

/** The outline as a closed polyline, its curves cut into twelve. */
export function polyline(commands: PathCommand[]): [number, number][] {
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
export function crossings(points: [number, number][]): [number, number][] {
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
