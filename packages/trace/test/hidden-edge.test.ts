import { describe, expect, it } from 'vitest'
import type { BinaryMask, GrayImage, PathCommand } from '@trazor/core'
import { decomposeMask, polygonToCommands, ringPolygon } from '@trazor/trace'

const SIZE = 100
/** Where the wedge's two sides meet, and where the pixels it fills by half end. */
const TIP = [85.3, 50.2]
const PIXELS_END = 84
/** Half the angle between the sides: 36° in all. */
const SLOPE = Math.tan(Math.PI / 10)

/** A wedge pointing right, cut off at x = `end` — or a block it is `carved` out of —, as a mask and its coverage field. */
function wedge(end: number, carved: boolean): { mask: BinaryMask; field: GrayImage } {
  const mask = new Uint8Array(SIZE * SIZE)
  const data = new Float32Array(SIZE * SIZE)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let hits = 0
      for (let j = 0; j < 8; j++) {
        for (let i = 0; i < 8; i++) {
          const px = x + (i + 0.5) / 8
          const py = y + (j + 0.5) / 8
          const inWedge = px < end && Math.abs(py - TIP[1]) < (TIP[0] - px) * SLOPE
          const inBlock = !carved || (px < 95 && py > 8 && py < 92)
          if (px > 12 && inBlock && inWedge !== carved) hits++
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

/** Whether a ring point is hidden. */
type Hidden = (x: number, y: number) => boolean

/** Farthest right the wedge cut off at `end` is traced to, near its axis. */
function reach(smoothing: number, hidden: Hidden, end = TIP[0], carved = false): number {
  const { mask, field } = wedge(end, carved)
  const ring = decomposeMask(mask, 'minority', 1)[0].points
  const setback: number[] = []
  for (let i = 0; i < ring.length; i += 2) setback.push(hidden(ring[i], ring[i + 1]) ? 1e-3 : 0)
  const commands: PathCommand[] = polygonToCommands(ring, ringPolygon(ring, field, setback), {
    curveMode: 'spline',
    smoothing,
    curveOptimize: true,
    optTolerance: 0.2,
  })
  const near = commands.flatMap((c) => ('x' in c && Math.abs(c.y - TIP[1]) < 4 ? [c.x] : []))
  return Math.max(...near)
}

const none: Hidden = () => false
/** The wedge's lower side, and its upper one. */
const lower: Hidden = (_, y) => y > TIP[1] + 1
const upper: Hidden = (x, y) => !lower(x, y) && y < TIP[1] - 1

describe.each([
  ['geometric', 0.25],
  ['illustration', 0.6],
])('a wedge at %s smoothing', (_, smoothing) => {
  it('is drawn to the tip its two sides show', () => {
    expect(reach(smoothing, none)).toBeCloseTo(TIP[0], 1)
  })

  it('ends with its pixels where either side is hidden', () => {
    expect(reach(smoothing, lower)).toBeLessThan(PIXELS_END + 0.6)
    expect(reach(smoothing, upper)).toBeLessThan(PIXELS_END + 0.6)
  })

  it('reads a side hidden farther on by what shows of it', () => {
    expect(reach(smoothing, (x, y) => lower(x, y) && x < PIXELS_END - 2)).toBeLessThan(
      PIXELS_END + 0.6,
    )
    expect(reach(smoothing, (x, y) => lower(x, y) && x < PIXELS_END - 5)).toBeCloseTo(TIP[0], 1)
  })

  it.each([1.5, 2, 2.5, 3])('ends where it is cut off, %f px short of the tip', (cut) => {
    const end = TIP[0] - cut
    expect(Math.abs(reach(smoothing, none, end) - end)).toBeLessThan(0.3)
  })

  it('is as deep where it is carved out of a block', () => {
    expect(reach(smoothing, none, TIP[0], true)).toBeCloseTo(TIP[0], 1)
    const end = TIP[0] - 2.5
    expect(Math.abs(reach(smoothing, none, end, true) - end)).toBeLessThan(0.3)
  })
})
