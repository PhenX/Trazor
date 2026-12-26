import { describe, expect, it } from 'vitest'
import type { BinaryMask, GrayImage, PathCommand } from '@trazor/core'
import { decomposeMask, polygonToCommands, ringPolygon } from '@trazor/trace'

const SIZE = 80
/** Where the wedge's two sides would meet: its blunt end lies 2 px short of it. */
const TIP = [60.3, 40.2]
const END = 58.3
/** Half the angle between the sides: 45° in all. */
const SLOPE = Math.tan(Math.PI / 8)

/** A 45° wedge pointing right whose tip is cut off, as a mask and its coverage field. */
function bluntWedge(): { mask: BinaryMask; field: GrayImage } {
  const mask = new Uint8Array(SIZE * SIZE)
  const data = new Float32Array(SIZE * SIZE)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let hits = 0
      for (let j = 0; j < 8; j++) {
        for (let i = 0; i < 8; i++) {
          const px = x + (i + 0.5) / 8
          const py = y + (j + 0.5) / 8
          if (px > 12 && px < END && Math.abs(py - TIP[1]) < (TIP[0] - px) * SLOPE) hits++
        }
      }
      if (hits >= 32) mask[y * SIZE + x] = 1
      data[y * SIZE + x] = hits / 64 - 0.5
    }
  }
  return {
    mask: { width: SIZE, height: SIZE, data: mask },
    field: { width: SIZE, height: SIZE, data },
  }
}

/** Farthest right the traced wedge reaches, its ring points hidden where `under` holds. */
function reach(smoothing: number, under: (x: number, y: number) => boolean): number {
  const { mask, field } = bluntWedge()
  const ring = decomposeMask(mask, 'minority', 1)[0].points
  const setback: number[] = []
  for (let i = 0; i < ring.length; i += 2) setback.push(under(ring[i], ring[i + 1]) ? 1e-3 : 0)
  const commands: PathCommand[] = polygonToCommands(ring, ringPolygon(ring, field, setback), {
    curveMode: 'spline',
    smoothing,
    curveOptimize: true,
    optTolerance: 0.2,
  })
  return Math.max(...commands.flatMap((c) => ('x' in c ? [c.x] : [])))
}

/** Whether a ring point lies on the wedge's lower side. */
const lower = (_: number, y: number): boolean => y > TIP[1] + 1

describe.each([
  ['geometric', 0.25],
  ['illustration', 0.6],
])('a wedge with a blunt end, at %s smoothing', (_, smoothing) => {
  it('is drawn to the tip its two sides show', () => {
    expect(reach(smoothing, () => false)).toBeCloseTo(TIP[0], 1)
  })

  it('stays blunt where either side is hidden', () => {
    expect(reach(smoothing, lower)).toBeLessThan(END + 0.3)
    expect(reach(smoothing, (x, y) => !lower(x, y) && y < TIP[1] - 1)).toBeLessThan(END + 0.3)
  })

  it('reads a side hidden farther on by what shows of it', () => {
    expect(reach(smoothing, (x, y) => lower(x, y) && x < END - 2)).toBeLessThan(END + 0.3)
    expect(reach(smoothing, (x, y) => lower(x, y) && x < END - 5)).toBeCloseTo(TIP[0], 1)
  })
})
