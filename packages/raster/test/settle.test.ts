import { mulberry32 } from '@trazor/core'
import type { LabelMap } from '@trazor/core'
import { describe, expect, it } from 'vitest'
import { readEdges, settleSoftEdges } from '../src/settle'
import { rasterOf } from './helpers'
import type { Rgba } from './helpers'

type Rgb = readonly [number, number, number]

/** The colors of regions `a`, `b`, `c` and `d`. */
type Palette = readonly Rgb[]

const INK: Rgb = [16, 18, 24]
const PAPER: Rgb = [244, 240, 228]
const RED: Rgb = [208, 38, 44]

/** The blend of colors by the share of each. */
const mix = (...parts: readonly (readonly [number, Rgb])[]): Rgb =>
  [0, 1, 2].map((m) => Math.round(parts.reduce((t, [w, c]) => t + w * c[m], 0))) as unknown as Rgb

/** `n` times the character `c`. */
const row = (c: string, n: number): string => c.repeat(n)

/** The rows of a drawing read as its columns. */
const turned = (rows: readonly string[]): string[] =>
  Array.from(rows[0], (_, x) => rows.map((line) => line[x]).join(''))

/**
 * Settles a scene and returns its regions, drawn like `regions`: one string a
 * row, one letter a pixel, `a` for the first color of `palette` and so on. The
 * image is drawn the same way, a letter for a region's own color and any other
 * character for the color `soft` gives it. A pixel is flat when its four
 * neighbors have its color. With `scale` 2 each character is 2 × 2 pixels, read
 * back at its first one. A piece is drawn with `minArea` pixels or more. Throws
 * where the same scene turned on its side does not settle alike, or where pixels
 * are said to have moved in a scene that stays as it is, or none in another.
 */
function settle(
  drawing: readonly string[],
  regions: readonly string[],
  palette: Palette,
  soft: Readonly<Record<string, Rgb>> = {},
  scale = 1,
  minArea = 1,
): string[] {
  const settled = settleDrawn(drawing, regions, palette, soft, scale, minArea)
  const side = turned(settleDrawn(turned(drawing), turned(regions), palette, soft, scale, minArea))
  if (side.join('\n') !== settled.join('\n')) {
    throw new Error(
      `settles otherwise on its side:\n${side.join('\n')}\nfor\n${settled.join('\n')}`,
    )
  }
  return settled
}

function settleDrawn(
  drawing: readonly string[],
  regions: readonly string[],
  palette: Palette,
  soft: Readonly<Record<string, Rgb>>,
  scale: number,
  minArea: number,
): string[] {
  const w = drawing[0].length * scale
  const h = drawing.length * scale
  const charAt = (rows: readonly string[], x: number, y: number): string =>
    rows[Math.floor(y / scale)][Math.floor(x / scale)]
  const colorOf = (c: string): Rgb => soft[c] ?? palette[c.charCodeAt(0) - 97]
  const image = rasterOf(w, h, (x, y) => [...colorOf(charAt(drawing, x, y)), 255])
  const data = new Int32Array(w * h)
  const gradient = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = charAt(regions, x, y)
      data[y * w + x] = c === '.' ? -1 : c.charCodeAt(0) - 97
      const own = charAt(drawing, x, y)
      const differs = [
        [x - scale, y],
        [x + scale, y],
        [x, y - scale],
        [x, y + scale],
      ].some(([X, Y]) => X >= 0 && Y >= 0 && X < w && Y < h && charAt(drawing, X, Y) !== own)
      gradient[y * w + x] = differs ? 1 : 0
    }
  }
  const labels: LabelMap = { width: w, height: h, data, count: palette.length }
  const before = data.slice()
  const colors = Uint8Array.from(palette.flat())
  const moved = settleSoftEdges(image, labels, colors, gradient, 0.02, scale, minArea)
  if (moved > 0 !== data.some((l, p) => l !== before[p])) throw new Error(`${moved} moved`)
  return regions.map((line, y) =>
    Array.from(line, (_, x) => {
      const l = data[y * scale * w + x * scale]
      return l < 0 ? '.' : String.fromCharCode(97 + l)
    }).join(''),
  )
}

/** The colors of the ink, of region `d` and of the pad, the soft ones and the scale of a held line. */
interface HeldOptions {
  ink?: Rgb
  d?: Rgb
  pad?: Rgb
  soft?: Readonly<Record<string, Rgb>>
  scale?: number
}

describe('settleSoftEdges — a line of ink another region holds', () => {
  const PAD: Rgb = [64, 58, 112]
  const field = row('c', 14)

  /** A dash inside the pad, two rows of four pixels, over whatever lies `below`; `end` runs on from its second row. */
  const dash = (color: string, end = '', below: readonly string[] = [field, field]): string[] => [
    field,
    field,
    field,
    `ccccc${row(color, 4)}`.padEnd(14, 'c'),
    `ccccc${row(color, 4)}${end}`.padEnd(14, 'c'),
    ...below,
  ]

  /** What `drawing` settles to where the pad holds all of it but the region `d`. */
  const held = (
    drawing: readonly string[],
    { ink = INK, d = PAPER, pad = PAD, soft = {}, scale = 1 }: HeldOptions = {},
  ): string[] =>
    settle(
      drawing,
      drawing.map((line) => line.replace(/[^d]/g, 'c')),
      [ink, PAPER, pad, d],
      soft,
      scale,
    )

  it.each([1, 2])('goes back to its ink, soft side and all (%i×)', (scale) => {
    // An outline between the paper and the pad, its outer row blended with the paper.
    const under = [row('a', 14), row('a', 14), field, field, field]
    const drawing = [row('b', 14), row('b', 14), row('s', 14), ...under]
    const regions = [row('b', 14), row('b', 14), ...Array.from({ length: 6 }, () => field)]
    const soft = { s: mix([0.7, INK], [0.3, PAPER]) }
    const settled = [row('b', 14), row('b', 14), row('a', 14), ...under]
    expect(settle(drawing, regions, [INK, PAPER, PAD], soft, scale)).toEqual(settled)
  })

  it('goes back beside no region', () => {
    const drawing = [row('a', 14), row('a', 14), field, field, field]
    const regions = [row('.', 14), field, field, field, field]
    expect(settle(drawing, regions, [INK, PAPER, PAD])).toEqual([row('.', 14), ...drawing.slice(1)])
  })

  it.each([1, 2])('needs 8 pixels that show the ink clearly (%i×)', (scale) => {
    const soft = { s: mix([0.6, INK], [0.4, PAD]) }
    const short = dash('a').map((line, y) => (y === 4 ? line.replace('aaaa', 'aaas') : line))
    expect(held(short, { soft, scale })).toEqual(short.map(() => field))
    expect(held(dash('a', 's'), { soft, scale })).toEqual(dash('a', 'a'))
  })

  it('needs them however near the ink its fill is', () => {
    const [ink, pad]: Palette = [
      [0, 0, 0],
      [22, 22, 22],
    ]
    expect(held(dash('a'), { ink, pad })).toEqual(dash('a'))
    expect(held(dash('s'), { ink, pad, soft: { s: [9, 9, 9] } })).toEqual(dash('c'))
  })

  it('goes back from two fills at once, one row in each', () => {
    const above = Array.from({ length: 3 }, () => row('b', 14))
    const drawing = [...above, `bbbbbaaaa${row('b', 5)}`, `cccccaaaa${row('c', 5)}`, field, field]
    const regions = [...above, row('b', 14), field, field, field]
    expect(settle(drawing, regions, [INK, [120, 40, 60], PAD])).toEqual(drawing)
  })

  it('stays in a fill hardly lighter than the ink', () => {
    expect(held(dash('a'), { pad: [48, 40, 80] })).toEqual(dash('c'))
    expect(held(dash('a'), { pad: [51, 43, 84] })).toEqual(dash('a'))
  })

  it('stays where a color within 2 pixels is as dark, unless it is near the ink', () => {
    const near = [field, row('d', 14), row('d', 14)]
    const DIM: Rgb = [36, 30, 60]
    expect(held(dash('a', '', near), { d: DIM })).toEqual(dash('c', '', near))
    expect(held(dash('a', '', [field, ...near]), { d: DIM })).toEqual(
      dash('a', '', [field, ...near]),
    )
    expect(held(dash('a', '', near), { d: [30, 30, 40] })).toEqual(dash('a', '', near))
    // Past the image's edge there is no color, least of all the next row's.
    const edges = [
      field,
      field,
      ...Array.from({ length: 4 }, () => `caa${row('c', 9)}dd`),
      field,
      field,
    ]
    expect(held(edges, { d: DIM })).toEqual(edges)
    const other = edges.map((line) => Array.from(line).toReversed().join(''))
    expect(held(other, { d: DIM })).toEqual(other)
  })

  it('leaves the pixels nearer to a color around them', () => {
    const near = [field, row('d', 14), row('d', 14)]
    const GREEN: Rgb = [20, 60, 50]
    expect(held(dash('a', 'gg', near), { d: GREEN, soft: { g: GREEN } })).toEqual(
      dash('a', 'cc', near),
    )
  })

  it('goes to the nearest of two inks', () => {
    const BROWN: Rgb = [60, 12, 16]
    expect(held(dash('a'), { d: BROWN })).toEqual(dash('a'))
    expect(held(dash('n'), { d: BROWN, soft: { n: BROWN } })).toEqual(dash('d'))
    // Four pixels of each are too few of either.
    const both = dash('a').map((line, y) => (y === 4 ? line.replace('aaaa', 'nnnn') : line))
    expect(held(both, { d: BROWN, soft: { n: BROWN } })).toEqual(dash('c'))
  })

  it.each([
    ['as dark as sharpening makes an edge', 0.35, 'c'],
    ['darker than that', 0.45, 'a'],
    ['as dark, off the line through the two colors', [0, 0, 45], 'a'],
  ] as const)('is no line where the edge of a fill is only sharpened: %s', (_, dark, goesTo) => {
    const SLATE: Rgb = [60, 66, 84]
    const SKY: Rgb = [200, 220, 236]
    /** The slate `share` of the way from the sky past it. */
    const past = (share: number): Rgb => mix([1 + share, SLATE], [-share, SKY])
    const fills = [row('b', 40), row('b', 40)]
    const below = [row('c', 40), row('c', 40), row('c', 40), row('.', 40), row('a', 40)]
    const drawing = [...fills, `${row('1', 28)}${row('2', 12)}`, ...below]
    const soft = { 1: past(0.2), 2: typeof dark === 'number' ? past(dark) : dark, '.': SLATE }
    expect(
      settle(drawing, [...fills, row('c', 40), ...below], [[0, 0, 0], SKY, SLATE], soft),
    ).toEqual([...fills, `${row('c', 28)}${row(goesTo, 12)}`, ...below])
  })

  it('stays where it has a flat core, more than the few flat pixels of a crossing', () => {
    const bar = [field, field, ...Array.from({ length: 5 }, () => 'cccaaaaaaaaccc'), field, field]
    expect(held(bar)).toEqual(bar.map(() => field))
    const arm = `${row('c', 14)}aa${row('c', 14)}`
    const arms = Array.from({ length: 13 }, () => arm)
    const middle = `c${row('a', 28)}c`
    const cross = [row('c', 30), ...arms, middle, middle, ...arms, row('c', 30)]
    expect(held(cross)).toEqual(cross)
  })

  describe('and its soft rim', () => {
    /** An outline short of both ends of the image, `rim` between it and the paper. */
    const outlined = (rim: readonly string[], line = 'caaaaaaaaaaaac'): string[] => [
      row('b', 14),
      row('b', 14),
      ...rim,
      line,
      field,
      field,
      field,
    ]
    /** What `rim` settles to where the pad holds it and the outline. */
    const rimOf = (
      rim: readonly string[],
      soft: Readonly<Record<string, Rgb>>,
      scale = 1,
      pad = PAD,
    ): string[] => {
      const regions = outlined(
        rim.map(() => field),
        field,
      )
      return settle(outlined(rim), regions, [INK, PAPER, pad], soft, scale).slice(2, -4)
    }
    const soft = row('s', 14)

    it.each([1, 2])(
      'goes with it, each pixel to the side that covers most of it (%i×)',
      (scale) => {
        const covered = (t: number): string[] =>
          rimOf([soft], { s: mix([t, INK], [1 - t, PAPER]) }, scale)
        expect(covered(0.7)).toEqual([row('a', 14)])
        expect(covered(0.3)).toEqual([row('b', 14)])
      },
    )

    it('stays where it is the edge of its own region, or half as near to that', () => {
      const pad: Rgb = [64, 58, 90]
      /** Between the edge of the ink, at 0, and that of the pad, at 1. */
      const between = (t: number): string => {
        const s = mix([0.7 - 0.7 * t, INK], [0.7 * t, pad], [0.3, PAPER])
        return rimOf([soft], { s }, 1, pad)[0].slice(4, 10)
      }
      expect(between(0)).toBe(row('a', 6))
      expect(between(0.5)).toBe(row('a', 6))
      expect(between(0.53)).toBe(row('c', 6))
      expect(between(1)).toBe(row('c', 6))
    })

    it('stays where it lies between the ink and its own region', () => {
      const pad: Rgb = [70, 66, 84]
      const s = mix([0.4, INK], [0.6, pad])
      expect(rimOf([soft], { s }, 1, pad)[0].slice(4, 10)).toBe(row('c', 6))
    })

    it('stays in a color that is no blend of the ink', () => {
      const off = (green: number): string =>
        rimOf([soft], { s: [84, 85 + green, 85] })[0].slice(4, 10)
      expect(off(12)).toBe(row('a', 6))
      expect(off(20)).toBe(row('c', 6))
    })

    it('stays in another region than the one that held the line', () => {
      // Two mauve bars stand on the outline, and the rim between them is theirs.
      const MAUVE: Rgb = [145, 116, 126]
      const barred = (rim: string, line: string): string[] => [
        'bbbddbbbbddbbb',
        'bbbddbbbbddbbb',
        rim,
        line,
        field,
        field,
        field,
      ]
      const drawing = barred('sssddssssddsss', row('a', 14))
      const regions = barred('cccddddddddccc', field)
      const palette = [INK, PAPER, PAD, MAUVE]
      const s = mix([0.7, INK], [0.3, PAPER])
      expect(settle(drawing, regions, palette, { s })).toEqual(
        barred('aaaddddddddaaa', row('a', 14)),
      )
    })

    it('goes no farther than 2 pixels along an edge that goes on without the line', () => {
      // One more goes with the corner where the three regions then meet.
      const drawing = outlined([soft], 'cccccaaaaaaaac').map((r) => r + row(r[13], 14))
      const regions = drawing.map((r) => r.replace(/[as]/g, 'c'))
      const s = mix([0.7, INK], [0.3, PAPER])
      expect(settle(drawing, regions, [INK, PAPER, PAD], { s })[2]).toBe(
        `ccc${row('a', 12)}${row('c', 13)}`,
      )
    })
  })
})

describe('settleSoftEdges — the pixels of an edge between two regions', () => {
  // Ink over paper, their edge one row of soft pixels, and a red blob on it.
  const PALETTE = [INK, PAPER, RED]
  const blob = (edge: string): string[] => [
    row('a', 20),
    row('a', 20),
    `${row('a', 12)}ccccc${row('a', 3)}`,
    `${edge.slice(0, 12)}ccccc${edge.slice(17)}`,
    `${row('b', 12)}ccccc${row('b', 3)}`,
    row('b', 20),
    row('b', 20),
  ]

  it.each([1, 2])(
    'go back to the one that covers them from a third that runs on (%i×)',
    (scale) => {
      // The blob's region runs on along the edge, to the left border of the image.
      const spur = blob(`${row('c', 17)}aaa`)
      expect(
        settle(blob(row('1', 20)), spur, PALETTE, { 1: mix([0.6, INK], [0.4, PAPER]) }, scale),
      ).toEqual(blob(row('a', 20)))
      expect(
        settle(blob(row('1', 20)), spur, PALETTE, { 1: mix([0.4, INK], [0.6, PAPER]) }, scale),
      ).toEqual(blob(row('b', 20)))
    },
  )

  it('go back with the pixels they reach through others', () => {
    // Two rows of the edge under the blob's region, both mostly paper: only the
    // second one touches it. The blob is a blend of the ink and the paper.
    const gray = mix([0.5, INK], [0.5, PAPER])
    const two = (edge: readonly [string, string]): string[] => [
      row('a', 20),
      `${row('a', 12)}ccccc${row('a', 3)}`,
      `${row(edge[0], 12)}ccccc${row('a', 3)}`,
      `${row(edge[1], 12)}ccccc${row('b', 3)}`,
      `${row('b', 12)}ccccc${row('b', 3)}`,
      row('b', 20),
    ]
    const soft = { 1: mix([0.4, INK], [0.6, PAPER]), 2: mix([0.1, INK], [0.9, PAPER]) }
    expect(settle(two(['1', '2']), two(['c', 'c']), [INK, PAPER, gray], soft)).toEqual(
      two(['b', 'b']),
    )
  })

  it('stay in the depth of a line, away from the region that covers them', () => {
    // A red line two pixels wide, and on its ink side one pixel of mostly paper.
    const lined = (first: string): string[] => [
      row('a', 16),
      row('a', 16),
      first,
      row('c', 16),
      row('b', 16),
      row('b', 16),
    ]
    const soft = { 1: mix([0.3, INK], [0.7, PAPER]) }
    const regions = lined(row('c', 16))
    expect(settle(lined(`${row('c', 8)}1${row('c', 7)}`), regions, PALETTE, soft)).toEqual(regions)
  })

  it('stay in a line that goes on at both ends', () => {
    // A gray that is a blend of the ink and the paper: two blobs of it on their
    // edge, joined by a line one pixel wide.
    const gray = mix([0.5, INK], [0.5, PAPER])
    const palette = [INK, PAPER, gray]
    const joined = [
      row('a', 24),
      'aaccccaaaaaaaaaaaaccccaa',
      'aaccccaaaaaaaaaaaaccccaa',
      'aaccccccccccccccccccccaa',
      'bbccccbbbbbbbbbbbbccccbb',
      'bbccccbbbbbbbbbbbbccccbb',
      row('b', 24),
    ]
    expect(settle(joined, joined, palette)).toEqual(joined)
    // Without the second blob the line is the edge between the two.
    const open = joined.map((line) =>
      line.replace(/ccccaa$/, 'aaaaaa').replace(/ccccbb$/, 'bbbbbb'),
    )
    const drawn = open.map((line, y) => (y === 3 ? `aacccc${row('1', 18)}` : line))
    const regions = open.map((line, y) => (y === 3 ? `aa${row('c', 22)}` : line))
    const settled = open.map((line, y) => (y === 3 ? `aacccc${row('a', 18)}` : line))
    expect(settle(drawn, regions, palette, { 1: mix([0.55, INK], [0.45, PAPER]) })).toEqual(settled)
  })

  describe('from a strip that joins two parts of a line', () => {
    // Three soft rows from the ink to the paper, two gray stems across them, and
    // between the stems a strip of the gray's region along the rows.
    const PLAIN = [0.9, 0.55, 0.1]
    interface Strip {
      /** The ink's share of the rows between the stems, and of those beyond. */
      rows?: readonly number[]
      beyond?: readonly number[]
      /** The regions of the rows between the stems. */
      held?: string
      scale?: number
    }
    /** What the middle row settles to between stems `run` pixels apart. */
    const between = (
      run: number,
      { rows = PLAIN, beyond = PLAIN, held = 'acb', scale }: Strip = {},
    ): string => {
      const soft = Object.fromEntries(
        [...beyond, ...rows].map((t, i) => [`${i}`, mix([t, INK], [1 - t, PAPER])]),
      )
      const stems = (outer: string, inner: string): string[] =>
        Array.from(`aaa${outer}bbb`, (c, y) => {
          const strip = row(`aaa${inner}bbb`[y], run)
          return `${row(c, 40)}cccc${strip}cccc${row(c, 40)}`
        })
      const gray = mix([0.5, INK], [0.5, PAPER])
      const palette = [INK, PAPER, gray]
      return settle(stems('012', '345'), stems('aab', held), palette, soft, scale)[4].slice(44, -44)
    }

    it.each([1, 2])('go back over 24 pixels, not fewer (%i×)', (scale) => {
      expect(between(24, { scale })).toBe(row('a', 24))
      expect(between(23, { scale })).toBe(row('c', 23))
    })

    it('go back where the edge is nearly as steep there as elsewhere', () => {
      expect(between(30, { rows: [0.86, 0.55, 0.18] })).toBe(row('a', 30))
      expect(between(30, { rows: [0.8, 0.55, 0.2] })).toBe(row('c', 30))
    })

    it('stay where the strip is a line two pixels wide', () => {
      expect(between(30, { rows: [1, 0.5, 0.5], held: 'acc' })).toBe(row('c', 30))
    })

    it('stay where no other edge tells how steep they are', () => {
      expect(between(30, { beyond: [1, 1, 0] })).toBe(row('c', 30))
    })
  })

  it('stay in a region whose own rim they are', () => {
    // A tongue one pixel deep on the edge of the ink and the paper, in a color
    // 20 levels off their blends that covers more than half of it: 11 levels off
    // the blends itself, and none off one of its own color and the ink.
    const MAUVE: Rgb = [145, 116, 126]
    const soft = { 1: mix([0.55, MAUVE], [0.45, INK]) }
    const drawing = blob(`${row('a', 6)}${row('1', 6)}ccccc${row('a', 3)}`)
    const regions = blob(`${row('a', 6)}${row('c', 11)}${row('a', 3)}`)
    expect(settle(drawing, regions, [INK, PAPER, MAUVE], soft)).toEqual(regions)
  })

  it('stay in that region unless a blend of the two explains them twice as well', () => {
    // The same tongue between its own blends and those of the ink and the paper:
    // 5.7 levels off the first and 5.2 off the others, then 7.1 and 3.8.
    const MAUVE: Rgb = [145, 116, 126]
    const drawing = blob(`${row('a', 6)}${row('1', 6)}ccccc${row('a', 3)}`)
    const regions = blob(`${row('a', 6)}${row('c', 11)}${row('a', 3)}`)
    const settled = (soft: Rgb): string[] =>
      settle(drawing, regions, [INK, PAPER, MAUVE], { 1: soft })
    expect(settled([83, 76, 80])).toEqual(regions)
    expect(settled([82, 77, 80])).toEqual(blob(`${row('a', 12)}ccccc${row('a', 3)}`))
  })

  it('stay in a region near in color to one of the two where compression smears the edges', () => {
    // The tongue of a navy line between the ink and the paper, a blend of the
    // navy and the paper, or that of a sand one, a blend of the sand and the
    // ink. The edges of a bar of ink below, off their blends, smear the scene.
    const NAVY: Rgb = [14, 34, 66]
    const SAND: Rgb = [226, 212, 178]
    const over = (tongue: string, bar: string): string[] => [
      ...blob(`${row('a', 6)}${row(tongue, 6)}ccccc${row('a', 3)}`),
      ...Array.from(bar, (c) => row(c, 20)),
    ]
    const regions = over('c', 'baaab')
    const settled = (line: Rgb, tongue: Rgb): string[] => {
      const soft = { 1: tongue, 2: [226, 234, 206], 3: [44, 32, 60] } as const
      return settle(over('1', '23a32'), regions, [INK, PAPER, line], soft)
    }
    expect(settled(NAVY, mix([0.55, NAVY], [0.45, PAPER]))).toEqual(regions)
    expect(settled(SAND, mix([0.55, SAND], [0.45, INK]))).toEqual(regions)
  })

  it('go back from a region in a blend of the two, nearer to its color or not', () => {
    // The tongue's region is 6 levels off the blends, its pixels 5.
    const GRAY: Rgb = [135, 128, 122]
    const soft = { 1: mix([0.85, GRAY], [0.15, INK]) }
    const drawing = blob(`${row('a', 6)}${row('1', 6)}ccccc${row('a', 3)}`)
    const regions = blob(`${row('a', 6)}${row('c', 11)}${row('a', 3)}`)
    expect(settle(drawing, regions, [INK, PAPER, GRAY], soft)).toEqual(
      blob(`${row('a', 12)}ccccc${row('a', 3)}`),
    )
  })

  it('go back alone from a piece that also holds its own color', () => {
    // A red dash on the edge, soft for seven tenths of its length.
    const dash = (edge: string): string[] =>
      [row('a', 20), row('a', 20), edge, row('b', 20)].map((line) => line.padEnd(28, line[0]))
    const soft = { 1: mix([0.6, INK], [0.4, PAPER]) }
    const drawing = dash(`aaaa${row('1', 14)}${row('c', 6)}aaaa`)
    expect(settle(drawing, dash(`aaaa${row('c', 20)}aaaa`), PALETTE, soft)).toEqual(
      dash(`aaaa${row('a', 14)}${row('c', 6)}aaaa`),
    )
  })

  it('stay where they are flat, and along the border of the image', () => {
    const gray = mix([0.6, INK], [0.4, PAPER])
    // The middle one of three rows of one gray.
    const flat = ['aaaaaa', '111111', '111111', '111111', 'bbbbbb']
    const held = ['aaaaaa', 'aaaaaa', 'cccccc', 'bbbbbb', 'bbbbbb']
    expect(settle(flat, held, [INK, PAPER, RED], { 1: gray })[2]).toBe('cccccc')
    // The first column of the image, ink on its right and paper beyond.
    const framed = Array.from({ length: 6 }, () => '1aaaabbbb')
    const kept = framed.map((line) => line.replace('1', 'c'))
    expect(settle(framed, kept, [INK, PAPER, gray], { 1: gray })).toEqual(kept)
  })

  // Rows of the gray between the ink and the paper.
  const GRAY = mix([0.5, INK], [0.5, PAPER])
  const band = (rows: readonly string[]): string[] => [
    row('a', 24),
    row('a', 24),
    ...rows,
    row('b', 24),
    row('b', 24),
  ]

  it.each([1, 2])('all go back when a thin piece is nothing but edge (%i×)', (scale) => {
    // Two rows from the ink to the paper, one pixel of them off their blends.
    const soft = {
      1: mix([0.7, INK], [0.3, PAPER]),
      2: mix([0.3, INK], [0.7, PAPER]),
      '#': [250, 200, 120],
    } as const
    const drawing = band([`${row('1', 11)}#${row('1', 12)}`, row('2', 24)])
    const regions = band([row('c', 24), row('c', 24)])
    expect(settle(drawing, regions, [INK, PAPER, GRAY], soft, scale)).toEqual(
      band([`${row('a', 11)}b${row('a', 12)}`, row('b', 24)]),
    )
  })

  it('all go back from a hair, whatever its color', () => {
    // One row of the edge in a color 20 levels off the blends of the two, the
    // blend of that color and the ink.
    const MAUVE: Rgb = [145, 116, 126]
    const soft = { 1: mix([0.55, MAUVE], [0.45, INK]) }
    expect(settle(band([row('1', 24)]), band([row('c', 24)]), [INK, PAPER, MAUVE], soft)).toEqual(
      band([row('a', 24)]),
    )
  })

  it('all go back from a band as steep as a soft edge, and stay in a flatter one', () => {
    // Between the ink and the paper: on the left two rows of the gray's region
    // with a soft row on either side, on the right one soft row.
    const gray = mix([0.5, INK], [0.5, PAPER])
    const across = (left: string, right: string): string[] =>
      Array.from(left, (c, y) => `${row(c, 24)}${row(right[y], 64)}`)
    const banded = (beside: number): string[] => {
      const soft = {
        1: mix([1 - beside, INK], [beside, PAPER]),
        2: mix([0.6, INK], [0.4, PAPER]),
        3: mix([0.4, INK], [0.6, PAPER]),
        4: mix([beside, INK], [1 - beside, PAPER]),
        5: gray,
      }
      const drawing = across('aa1234bb', 'aaaa5bbb')
      const settled = settle(drawing, across('aaaccbbb', 'aaaaabbb'), [INK, PAPER, gray], soft)
      return settled.map((line) => line.slice(2, 20))
    }
    const held = (rows: string): string[] => Array.from(rows, (c) => row(c, 18))
    expect(banded(0.18)).toEqual(held('aaaabbbb'))
    expect(banded(0.22)).toEqual(held('aaaccbbb'))
  })

  it('take the rest of their piece along, to the nearer of the same two regions', () => {
    // The soft side of a line of ink, in the gray's region, runs on past the end
    // the line's region has: the last three pixels lie between paper and paper.
    // The red beside the paper is no part of it.
    const lined = (first: string, second: string): string[] => [
      row('b', 24),
      `${first}bbbbbbb`,
      `${second}bbbb`,
      row('b', 24),
      row('d', 24),
      row('d', 24),
    ]
    const gray = mix([0.5, INK], [0.5, PAPER])
    const read = (t: number): string[] =>
      settle(
        lined(row('a', 17), `${row('1', 17)}222`),
        lined(row('a', 17), row('c', 20)),
        [INK, PAPER, gray, RED],
        { 1: mix([0.6, INK], [0.4, PAPER]), 2: mix([t, INK], [1 - t, PAPER]) },
      )
    expect(read(0.6)).toEqual(lined(row('a', 17), row('a', 20)))
    expect(read(0.4)).toEqual(lined(row('a', 17), `${row('a', 17)}bbb`))
  })

  it('stay in the middle of a wide blur', () => {
    // From the ink to the paper in nine rows: beside the gray, the first two
    // are mostly ink and the last two mostly paper.
    const blur = Object.fromEntries(
      Array.from({ length: 9 }, (_, i): [string, Rgb] => {
        const t = (9 - i) / 10
        return [`${i + 1}`, mix([t, INK], [1 - t, PAPER])]
      }),
    )
    const rows = (letters: string): string[] => band(Array.from(letters, (c) => row(c, 24)))
    expect(settle(rows('123456789'), rows('ccccccccc'), [INK, PAPER, GRAY], blur)).toEqual(
      rows('aacccccbb'),
    )
  })

  it('stay in a band three pixels wide, of one level or of several', () => {
    const regions = band([row('c', 24), row('c', 24), row('c', 24)])
    const soft = {
      1: mix([0.55, INK], [0.45, PAPER]),
      2: mix([0.45, INK], [0.55, PAPER]),
      3: mix([0.7, INK], [0.3, PAPER]),
      4: mix([0.3, INK], [0.7, PAPER]),
    }
    for (const rows of [
      [row('12', 12), row('21', 12), row('12', 12)],
      [row('3', 24), row('12', 12), row('4', 24)],
    ]) {
      expect(settle(band(rows), regions, [INK, PAPER, GRAY], soft)).toEqual(regions)
    }
  })

  // A dark fill over a green ground, and between them an outline two pixels
  // wide, 25 levels from the fill's color: 13 % of the fill's distance to the
  // green. The outline's second row and the ground's first are drawn as given.
  const DARK: Rgb = [40, 22, 30]
  const GREEN: Rgb = [60, 200, 110]
  const outlined = (outline: string, ground: string): string[] => [
    ...Array.from({ length: 3 }, () => row('a', 24)),
    row('c', 24),
    row(outline, 24),
    row(ground, 24),
    ...Array.from({ length: 3 }, () => row('b', 24)),
  ]
  const OUTLINED = [DARK, GREEN, INK]

  it('stay in an outline near the color of its fill where the edges are clean', () => {
    const regions = outlined('c', 'b')
    expect(settle(regions, regions, OUTLINED)).toEqual(regions)
  })

  it('go to the fill where compression smears the edges as far', () => {
    // Both rows of the edge lie off every blend of the outline and the ground.
    const soft = { 1: [22, 14, 24], 2: [70, 182, 92] } as const
    expect(settle(outlined('1', '2'), outlined('c', 'b'), OUTLINED, soft)).toEqual(
      outlined('c', 'b').map((line) => line.replaceAll('c', 'a')),
    )
  })
})

describe('settleSoftEdges — the soft end of a line', () => {
  const PALETTE = [INK, PAPER, mix([0.6, INK], [0.4, PAPER])]
  /** The ink's coverage of a pixel, a letter for each twentieth: `t` is 0.95, `k` half, `b` 0.05. */
  const cover = Object.fromEntries(
    Array.from('bcdefghijklmnopqrst', (c, i) => {
      const t = (i + 1) / 20
      return [c.toUpperCase(), mix([t, INK], [1 - t, PAPER])]
    }),
  )
  /** A line of the ink that goes on in a piece of `end.length` pixels, on paper. */
  const line = (length: number, end: string): string[] => [
    row('b', length + end.length + 3),
    row('b', length + end.length + 3),
    `${row('a', length)}${end}bbb`,
    row('b', length + end.length + 3),
    row('b', length + end.length + 3),
  ]
  const piece = (length: number, n: number): string[] => line(length, row('c', n))

  it('goes to the line up to half coverage, then to the paper', () => {
    expect(settle(line(12, 'TSRPNKHFDB'), piece(12, 10), PALETTE, cover)).toEqual(
      line(12, 'aaaaaabbbb'),
    )
  })

  it('goes to the line whole where the ink covers most of it all along', () => {
    expect(settle(line(40, 'RSRQSRQRSR'), piece(40, 10), PALETTE, cover)).toEqual(
      line(40, row('a', 10)),
    )
  })

  it('stays where the ink covers too little of it for the same line', () => {
    const regions = piece(40, 10)
    expect(settle(line(40, 'NONMONMNON'), regions, PALETTE, cover)).toEqual(regions)
  })

  it('stays where more than a fifth of it is no blend of the ink', () => {
    const greener = (n: number): string => `${row('1', n)}${row('R', 20 - n)}`
    const soft = { ...cover, 1: [cover.R[0], cover.R[1] + 30, cover.R[2]] } as const
    expect(settle(line(80, greener(3)), piece(80, 20), PALETTE, soft)).toEqual(
      line(80, row('a', 20)),
    )
    expect(settle(line(80, greener(6)), piece(80, 20), PALETTE, soft)).toEqual(piece(80, 20))
  })

  it('goes there where the ink covers a little over a quarter of it', () => {
    const palette = [INK, PAPER, mix([0.3, INK], [0.7, PAPER])]
    expect(settle(line(40, `PNLIGE${row('C', 6)}`), piece(40, 12), palette, cover)).toEqual(
      line(40, `aaa${row('b', 9)}`),
    )
  })

  it('stays where the ink covers little of it on average', () => {
    // A shade the line runs into: more than half ink at first, a tenth farther on.
    const palette = [INK, PAPER, mix([0.15, INK], [0.85, PAPER])]
    const regions = piece(40, 18)
    expect(settle(line(40, `NLIGEC${row('C', 12)}`), regions, palette, cover)).toEqual(regions)
  })

  it('goes to the line between two fields, blended with both', () => {
    // The end of a line drawn along the border of a red field and the paper.
    const both = Object.fromEntries(
      Object.entries(cover).map(([c, over], i): [string, Rgb] => {
        const t = (i + 1) / 20
        const field = mix([0.5, RED], [0.5, PAPER])
        return [c, over === PAPER ? over : mix([t, INK], [1 - t, field])]
      }),
    )
    const scene = (end: string): string[] => [
      row('d', 25),
      row('d', 25),
      `${row('a', 12)}${end}`,
      row('b', 25),
      row('b', 25),
    ]
    const palette = [INK, PAPER, mix([0.6, INK], [0.2, RED], [0.2, PAPER]), RED]
    const settled = settle(scene('TSRPNKHFDBddd'), scene(`${row('c', 10)}ddd`), palette, both)[2]
    expect(settled.slice(0, 18)).toBe(row('a', 18))
    expect(settled.slice(18)).toMatch(/^[bd]+$/)
  })

  it('goes to the line that covers it most of the two it goes on from', () => {
    // A stroke of a violet black between a line of that black and one of the
    // ink, whose blends with the paper lie 10 levels apart.
    const VIOLET: Rgb = [24, 22, 40]
    const palette = [INK, PAPER, mix([0.9, VIOLET], [0.1, PAPER]), VIOLET]
    const scene = (left: string, stroke: string, right: string): string[] => [
      row('b', 90),
      row('b', 90),
      `${row(left, 40)}${stroke}${row(right, 40)}`,
      row('b', 90),
      row('b', 90),
    ]
    const soft = { 1: mix([0.9, VIOLET], [0.1, PAPER]) }
    for (const [left, right] of [
      ['a', 'd'],
      ['d', 'a'],
    ]) {
      expect(
        settle(scene(left, row('1', 10), right), scene(left, row('c', 10), right), palette, soft),
      ).toEqual(scene(left, row('d', 10), right))
    }
  })

  it('stays where the ink it meets is no line, or no longer than it', () => {
    // Out of a line twice as long as the stroke.
    const short = piece(20, 10)
    expect(settle(line(20, 'RSRQSRQRSR'), short, PALETTE, cover)).toEqual(short)
    // The same covered stroke, out of a square of the ink.
    const square = (stroke: string): string[] =>
      Array.from({ length: 34 }, (_, y) =>
        y < 2 || y > 31 ? row('b', 46) : `bb${row('a', 30)}${y === 16 ? stroke : row('b', 10)}bbbb`,
      )
    const regions = square(row('c', 10))
    expect(settle(square('RSRQSRQRSR'), regions, PALETTE, cover)).toEqual(regions)
  })

  /** `end` on a line of the ink seventy pixels long, the last `wide` of its ten pixels three pixels wide. */
  const swollen = (end: string, wide: number, side: string): string[] => {
    const beside = `${row('b', 80 - wide)}${row(side, wide)}bbb`
    return [row('b', 83), beside, `${row('a', 70)}${end}bbb`, beside, row('b', 83)]
  }

  it.each([
    ['goes to the line with a wide place in it', 4, 'a'],
    ['stays where it is wide for more of its length', 6, 'c'],
  ])('%s', (_, wide, settled) => {
    const palette = [INK, PAPER, mix([0.85, INK], [0.15, PAPER])]
    expect(
      settle(swollen('RSRQSRQRSR', wide, 'R'), swollen(row('c', 10), wide, 'c'), palette, cover),
    ).toEqual(swollen(row(settled, 10), wide, settled))
  })

  it('stays where it is an area beside a line', () => {
    // Seven pixels by five of a soft gray, out of an outline two pixels wide.
    const beside = (rows: readonly string[]): string[] =>
      Array.from({ length: 60 }, (_, y) => `bbbaa${rows[y - 25] ?? row('b', 7)}bbbb`)
    const palette = [INK, PAPER, mix([0.85, INK], [0.15, PAPER])]
    const area = ['RSRQSRQ', 'SRQRSRQ', 'QRSRQSR', 'RQSRQRS', 'SRSQRQR']
    const regions = beside(area.map(() => row('c', 7)))
    expect(settle(beside(area), regions, palette, cover)).toEqual(regions)
  })

  it('goes to the line off its blends as far as compression smears an edge, not farther on average', () => {
    // The paper along the line is tinted. The stroke lies off its blends by 13 %
    // of the contrast, then by 16 %.
    const smeared = (end: string): string[] => [
      row('b', 53),
      `${row('1', 40)}${row('b', 13)}`,
      `${row('a', 40)}${end}bbb`,
      `${row('1', 40)}${row('b', 13)}`,
      row('b', 53),
    ]
    const read = (green: number): string => {
      const stroke = Object.fromEntries(
        Object.entries(cover).map(([c, [r, g, b]]): [string, Rgb] => [
          c,
          [r - green / 2, g + green, b - green / 2],
        ]),
      )
      const palette = [INK, PAPER, stroke.R]
      const soft = { ...stroke, 1: [244, 240, 205] } as const
      const settled = settle(smeared('RSRQSRQRSR'), piece(40, 10), palette, soft)[2]
      return settled.slice(40, 50)
    }
    expect(read(40)).toBe(row('a', 10))
    expect(read(50)).toBe(row('c', 10))
  })

  it('stays where it is in a color of its own, however it thins out', () => {
    // The colors of the stroke that thins out, 45 levels greener.
    const greener = Object.fromEntries(
      Object.entries(cover).map(([c, [r, g, b]]): [string, Rgb] => [c, [r, g + 45, b]]),
    )
    const regions = piece(12, 10)
    expect(settle(line(12, 'TSRPNKHFDB'), regions, PALETTE, greener)).toEqual(regions)
  })

  it('stays where a wide bar fades', () => {
    // A bar of the ink sixteen pixels wide fades over twenty: beside the gray,
    // the ink covers most of the first two.
    const bar = (end: string): string[] =>
      Array.from({ length: 20 }, (_, y) =>
        y < 2 || y > 17 ? row('b', 36) : `bb${row('a', 12)}${end}bb`,
      )
    const settled = settle(bar('RRQQPPOONNMMLLKKJJII'), bar(row('c', 20)), PALETTE, cover)
    expect(settled.slice(4, 16)).toEqual(bar(`a${row('c', 19)}`).slice(4, 16))
  })

  it('stays where the ink covers most of it in two strands', () => {
    // Three rows that go on from a bar of the ink, most of them half covered:
    // the middle one less than that, or as much as the outer ones.
    const bar = (rows: readonly string[]): string[] => [
      row('b', 26),
      row('b', 26),
      ...rows.map((end) => `${row('a', 12)}${end}bbbb`),
      row('b', 26),
      row('b', 26),
    ]
    const regions = bar([row('c', 10), row('c', 10), row('c', 10)])
    /** The first seven pixels of the middle row past the bar. */
    const settled = (middle: string): string =>
      settle(bar(['LLLLLLLCCC', middle, 'LLLLLLLCCC']), regions, PALETTE, cover)[3].slice(12, 19)
    expect(settled('KKKKKKKCCC')).toBe('aaaaaaa')
    expect(settled('JJJJJJJCCC')).toBe('ccccccc')
  })

  it('goes to a line on no ground only in the color of its ink', () => {
    const open = (end: string): string[] =>
      line(40, end).map((pixels) => pixels.replaceAll('b', '.'))
    const regions = open(row('c', 10))
    const read = (level: number): string[] =>
      settle(open(row('1', 10)), regions, [[230, 230, 230], PAPER, [128, 128, 128]], {
        1: [level, level, level],
        '.': PAPER,
      })
    expect(read(224)).toEqual(open(row('a', 10)))
    expect(read(128)).toEqual(regions)
    // A grain about that color, and paper past the end of a line on paper.
    const grain = { 1: [88, 88, 88], 2: [168, 168, 168], '.': PAPER } as const
    const middle: Palette = [[128, 128, 128], PAPER, [200, 200, 200]]
    expect(settle(open('1212121212'), regions, middle, grain)).toEqual(regions)
    const past = (end: string): string[] =>
      line(40, end).map(
        (pixels) => `${pixels.slice(0, 48)}${pixels.slice(48).replaceAll('b', '.')}`,
      )
    const held = past(row('c', 10))
    expect(settle(past('RSRQSRQR11'), held, PALETTE, { ...cover, 1: PAPER, '.': PAPER })).toEqual(
      held,
    )
  })

  it('stays where it branches', () => {
    // A stroke that thins out along two branches: the last three pixels of each
    // are more paper than the stroke's own gray.
    const fork = (stem: string, branch: string): string[] => [
      row('b', 25),
      `${row('b', 13)}${branch}bbb`,
      `${row('a', 12)}${stem}${row('b', 11)}`,
      `${row('b', 13)}${branch}bbb`,
      row('b', 25),
    ]
    expect(settle(fork('TS', 'RRPNKHFDB'), fork('cc', row('c', 9)), PALETTE, cover)).toEqual(
      fork('cc', 'ccccccbbb'),
    )
  })
})

describe('settleSoftEdges — the borders of the regions', () => {
  const PALETTE = [INK, PAPER, RED]

  it('gives a pixel where three regions meet to the one that covers most of it', () => {
    const drawing = ['aaaaaaa', 'aaaaaaa', 'aaa1aaa', 'bbbbccc', 'bbbbccc', 'bbbbccc']
    const regions = drawing.map((line) => line.replace('1', 'a'))
    const at = (c: string): string[] => drawing.map((line) => line.replace('1', c))
    const read = (ink: number, paper: number, red: number): string[] =>
      settle(drawing, regions, PALETTE, { 1: mix([ink, INK], [paper, PAPER], [red, RED]) })
    expect(read(0.2, 0.7, 0.1)).toEqual(at('b'))
    expect(read(0.5, 0.2, 0.3)).toEqual(at('a'))
    // Red covers most of it but does not touch it.
    expect(read(0.2, 0.2, 0.6)).toEqual(at('a'))
  })

  it('leaves such a pixel in a color the three do not make', () => {
    const drawing = ['aaaaaaa', 'aaaaaaa', 'aaa1aaa', 'bbbbccc', 'bbbbccc', 'bbbbccc']
    const regions = drawing.map((line) => line.replace('1', 'a'))
    // A green, off the plane of the three; and a pale teal on it, as far from
    // the blends of the ink and the paper on the side the red is not.
    const GREEN: Rgb = [110, 220, 110]
    const TEAL = mix([0.5, INK], [0.9, PAPER], [-0.4, RED])
    expect(settle(drawing, regions, PALETTE, { 1: GREEN })).toEqual(regions)
    expect(settle(drawing, regions, PALETTE, { 1: TEAL })).toEqual(regions)
  })

  it('leaves such a pixel where the three colors are blends of one another', () => {
    const gray = mix([0.5, INK], [0.5, PAPER])
    const drawing = ['aaaaaaa', 'aaaaaaa', 'aaa1aaa', 'bbbbccc', 'bbbbccc', 'bbbbccc']
    const regions = drawing.map((line) => line.replace('1', 'a'))
    expect(
      settle(drawing, regions, [INK, PAPER, gray], { 1: mix([0.3, INK], [0.7, PAPER]) }),
    ).toEqual(regions)
  })

  it.each([1, 2])('gives a pixel between two to the one that covers most of it (%i×)', (scale) => {
    const field = (rows: readonly string[]): string[] => [
      row('a', 12),
      row('a', 12),
      ...rows.map((c) => row(c, 12)),
      row('b', 12),
      row('b', 12),
    ]
    const soft = {
      1: mix([0.6, INK], [0.4, PAPER]),
      2: mix([0.4, INK], [0.6, PAPER]),
      3: mix([0.1, INK], [0.9, PAPER]),
    }
    const inks = [INK, PAPER]
    expect(settle(field(['1', '3']), field(['a', 'a']), inks, soft, scale)).toEqual(
      field(['a', 'b']),
    )
    expect(settle(field(['2', '3']), field(['a', 'a']), inks, soft, scale)).toEqual(
      field(['b', 'b']),
    )
    expect(settle(field(['1', '2']), field(['b', 'b']), inks, soft, scale)).toEqual(
      field(['a', 'b']),
    )
  })

  it('leaves a pixel no blend of the two explains, and one beside no region', () => {
    const drawing = [row('a', 9), row('a', 9), 'aaaa1aaaa', row('b', 9), row('b', 9)]
    const regions = drawing.map((line) => line.replace('1', 'a'))
    expect(settle(drawing, regions, [INK, PAPER], { 1: [120, 220, 130] })).toEqual(regions)
    // Mostly paper, with a hole of the drawing within a pixel of it.
    const holed = regions.map((line, y) => (y === 3 ? 'bbbbb.bbb' : line))
    const soft = { 1: mix([0.3, INK], [0.7, PAPER]), '.': PAPER }
    expect(
      settle(
        drawing.map((line, y) => (y === 3 ? 'bbbbb.bbb' : line)),
        holed,
        [INK, PAPER],
        soft,
      ),
    ).toEqual(holed)
  })

  it('leaves a pixel on a level stretch between the two', () => {
    // On the left four rows of a tone between the ink and the paper, mostly
    // paper over eight columns; on the right a plain edge.
    const across = (left: string, right: string): string[] =>
      Array.from(
        right,
        (c, y) => `${left[y] === '1' ? row('1', 20) : row(left[y], 20)}${row(c, 40)}`,
      )
    const drawing = across('aa1111bb', 'aaaaambb').map((line) =>
      line.replace(row('1', 20), `${row('1', 6)}${row('2', 8)}${row('1', 6)}`),
    )
    const soft = {
      1: mix([0.6, INK], [0.4, PAPER]),
      2: mix([0.4, INK], [0.6, PAPER]),
      m: mix([0.5, INK], [0.5, PAPER]),
    }
    const settled = settle(drawing, across('aaaaaabb', 'aaaaaabb'), [INK, PAPER], soft)
    expect(settled.map((line) => line.slice(0, 20))).toEqual([
      ...Array.from({ length: 5 }, () => row('a', 20)),
      `${row('a', 6)}${row('b', 8)}${row('a', 6)}`,
      row('b', 20),
      row('b', 20),
    ])
  })

  it('leaves one where the edge is under a quarter as steep as the others are', () => {
    // On the left an edge that fades by `step` a row, its border a row too low;
    // on the right a plain edge, half covered along one row.
    const fades = (step: number): string => {
      const shades = 'mnopqrstuvwx'
      const soft = Object.fromEntries(
        Array.from(shades, (c, y) => {
          const t = Math.max(0, Math.min(1, 0.5 + step * (5.5 - y)))
          return [c, mix([t, INK], [1 - t, PAPER])]
        }),
      )
      const drawing = Array.from(shades, (c, y) => `${row(c, 20)}${row('aaaaaa1bbbbb'[y], 40)}`)
      const regions = Array.from('aaaaaaabbbbb', (c) => row(c, 60))
      const half = mix([0.5, INK], [0.5, PAPER])
      const settled = settle(drawing, regions, [INK, PAPER], { ...soft, 1: half })
      return settled.map((line) => line[10]).join('')
    }
    expect(fades(0.12)).toBe('aaaaaaabbbbb')
    expect(fades(0.13)).toBe('aaaaaabbbbbb')
  })

  it('keeps an island that would no longer be drawn, not the end of a line', () => {
    const soft = {
      1: mix([0.45, RED], [0.55, PAPER]),
      2: mix([0.2, RED], [0.8, PAPER]),
    }
    const dot = (rows: readonly string[]): string[] => [
      row('b', 11),
      row('b', 11),
      ...rows.map((middle) => `bbbb${middle}bbbb`),
      row('b', 11),
      row('b', 11),
    ]
    const drawing = dot(['212', '1c1', '212'])
    const regions = dot(['ccc', 'ccc', 'ccc'])
    expect(settle(drawing, regions, PALETTE, soft, 1, 1)).toEqual(dot(['bbb', 'bcb', 'bbb']))
    const pale = dot(['222', '212', '222'])
    expect(settle(pale, regions, PALETTE, soft, 1, 0)).toEqual(regions)
    expect(settle(drawing, regions, PALETTE, soft, 1, 2)).toEqual(regions)
    expect(settle(drawing, regions, PALETTE, soft, 1, 9)).toEqual(regions)
    expect(settle(drawing, regions, PALETTE, soft, 1, 10)).toEqual(dot(['bbb', 'bcb', 'bbb']))
    // A dash that starts at the ink.
    const dash = (from: string): string[] => [
      ...Array.from({ length: 3 }, () => `aaaa${row('b', 12)}`),
      `aaaa${from.padEnd(12, 'b')}`,
      ...Array.from({ length: 3 }, () => `aaaa${row('b', 12)}`),
    ]
    expect(settle(dash('c1111111'), dash(row('c', 8)), PALETTE, soft, 1, 4)).toEqual(dash('c'))
  })

  it('leaves the flat pixels where they are', () => {
    // The ink's region holds two rows of paper, the second one flat.
    const drawing = ['aaaaaaa', 'aaaaaaa', 'bbbbbbb', 'bbbbbbb', 'bbbbbbb', 'bbbbbbb']
    const regions = ['aaaaaaa', 'aaaaaaa', 'aaaaaaa', 'aaaaaaa', 'bbbbbbb', 'bbbbbbb']
    expect(settle(drawing, regions, [INK, PAPER])).toEqual(regions)
  })
})

describe('settleSoftEdges — the border of two near fills', () => {
  const TEAL: Rgb = [96, 150, 140]
  const LIGHT: Rgb = [106, 160, 150]

  /**
   * Settles a `w` × `h` picture of the two fills: `light` is the share of the
   * second one in each pixel, `noise` levels are added to it, and `dark` is how
   * much of the pixel an outline of the ink covers. The region of a pixel is the
   * ink where that covers more than half of it, else the fill nearer to its color
   * (the fill it holds most of, along the outline). A pixel is flat when it holds
   * the same shares as its four neighbors, and everywhere where the fills are too
   * near for their border to `show`. Returns how many pixels moved and how many
   * hold the wrong region, before and after.
   */
  function settleFills(
    [w, h]: readonly [number, number],
    light: (x: number, y: number) => number,
    noise: () => number,
    dark: (x: number, y: number) => number = () => 0,
    show = true,
  ): { moved: number; before: number; after: number } {
    const image = rasterOf(w, h, (x, y) => {
      const add = 10 * light(x, y) + noise()
      const ink = dark(x, y)
      return [...TEAL.map((v, m) => Math.round((v + add) * (1 - ink) + INK[m] * ink)), 255] as Rgba
    })
    const shares = (x: number, y: number): string => `${light(x, y)} ${dark(x, y)}`
    const gradient = new Float32Array(w * h)
    const truth = new Int32Array(w * h)
    const data = new Int32Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x
        const around = [
          [Math.max(0, x - 1), y],
          [Math.min(w - 1, x + 1), y],
          [x, Math.max(0, y - 1)],
          [x, Math.min(h - 1, y + 1)],
        ]
        gradient[p] = show && around.some(([X, Y]) => shares(X, Y) !== shares(x, y)) ? 1 : 0
        truth[p] = dark(x, y) > 0.5 ? 2 : light(x, y) < 0.5 ? 0 : 1
        data[p] = dark(x, y) > 0 ? truth[p] : image.data[p * 4] < 101 ? 0 : 1
      }
    }
    const wrong = (): number => data.reduce((t, l, p) => t + (l === truth[p] ? 0 : 1), 0)
    const before = wrong()
    const labels: LabelMap = { width: w, height: h, data, count: 3 }
    const palette = Uint8Array.from([...TEAL, ...LIGHT, ...INK])
    const moved = settleSoftEdges(image, labels, palette, gradient, 0.02)
    return { moved, before, after: wrong() }
  }
  /** Noise of `spread` levels, three draws to a value. */
  const noiseOf = (spread: number): (() => number) => {
    const rng = mulberry32(7)
    return () => (rng() + rng() + rng() - 1.5) * 2 * spread
  }
  const none = (): number => 0

  it('runs straight through compression noise', () => {
    const { before, after } = settleFills([60, 48], (x) => (x < 30 ? 0 : 1), noiseOf(4))
    expect(before).toBeGreaterThan(150)
    expect(after).toBeLessThan(10)
  })

  it('does not bend beside an outline whose rim darkens both fills', () => {
    const rim = (_x: number, y: number): number =>
      y >= 20 && y < 24 ? 1 : y === 19 || y === 24 ? 0.3 : 0
    const { before, after } = settleFills([60, 48], (x) => (x < 30 ? 0 : 1), noiseOf(3), rim)
    expect(before).toBeGreaterThan(50)
    expect(after).toBeLessThan(5)
  })

  it('keeps a thin line that stands clear of the noise', () => {
    // A light line two pixels wide, in noise of a tenth of the difference.
    const line = (x: number): number => (x === 30 || x === 31 ? 1 : 0)
    expect(settleFills([60, 48], line, noiseOf(1)).moved).toBe(0)
  })

  it('is left alone where there is no noise', () => {
    // A zigzag border, which the mean of the colors around it would round.
    const zigzag = (x: number, y: number): number => (x < 26 + (y % 8) ? 0 : 1)
    expect(settleFills([60, 48], zigzag, none).moved).toBe(0)
    expect(settleFills([60, 48], zigzag, none, none, false).moved).toBe(0)
    // A slanted line, whose soft rims are no noise.
    const slanted = (x: number, y: number): number =>
      Math.min(1, Math.max(0, 1.2 - Math.abs(x - 20 - y / 4) / 1.5))
    expect(settleFills([60, 48], slanted, none).moved).toBe(0)
  })
})

describe('readEdges — how far sharpening takes a fill past its color', () => {
  const SLATE: Rgb = [60, 66, 84]
  const SKY: Rgb = [200, 220, 236]
  /**
   * What it reads beside a border whose slate pixels lie `past` the slate, the first
   * the nearest to the sky, as shares of the way between the two colors. Each is a
   * column of the drawing, or a row where it is `inRows`, and `scale` pixels wide.
   * With `inBlack`, a black region takes over after them.
   */
  const overshoot = (
    past: readonly number[],
    { scale = 1, inRows = false, inBlack = false } = {},
  ): number => {
    const n = 14 * scale
    const at = (x: number, y: number): number => Math.floor((inRows ? y : x) / scale) - 7
    const isBlack = (x: number, y: number): boolean => inBlack && at(x, y) >= past.length
    const image = rasterOf(n, n, (x, y) => {
      if (isBlack(x, y)) return [0, 0, 0, 255]
      const share = at(x, y) < 0 ? -1 : (past[at(x, y)] ?? 0)
      return [...mix([1 + share, SLATE], [-share, SKY]), 255]
    })
    const data = Int32Array.from({ length: n * n }, (_, p) => {
      const [x, y] = [p % n, Math.floor(p / n)]
      return at(x, y) < 0 ? 0 : isBlack(x, y) ? 2 : 1
    })
    const labels: LabelMap = { width: n, height: n, data, count: 3 }
    const colors = Uint8Array.from([SKY, SLATE, [0, 0, 0]].flat())
    // Only the slate's pixels lie in the soft edge.
    const gradient = Float32Array.from(data, (l) => (l === 1 ? 1 : 0))
    return readEdges(image, labels, colors, gradient, 0.02, scale).overshoot
  }

  it.each([{}, { inRows: true }, { scale: 2 }])(
    'is the farthest of the two next to it (%o)',
    (o) => {
      expect(overshoot([0.2], o)).toBeCloseTo(0.2, 1)
      expect(overshoot([-0.3, 0.2, 0.1], o)).toBeCloseTo(0.2, 1)
      expect(overshoot([0.2, 0.1, 0.1], o)).toBeCloseTo(0.2, 1)
    },
  )

  it.each([{}, { inRows: true }, { scale: 2 }])('is none beside a line that holds (%o)', (o) => {
    expect(overshoot([-0.3, 0.3, 0.3], o)).toBe(0)
    expect(overshoot([-0.3, 0.3, 0.28], o)).toBe(0)
    expect(overshoot([-0.3, 0.3, 0.24], o)).toBeCloseTo(0.3, 1)
    // A line whose edge is hard, its first pixel all ink.
    expect(overshoot([0.3, 0.3], o)).toBe(0)
    expect(overshoot([0.3, 0.26], o)).toBeCloseTo(0.3, 1)
  })

  it.each([{}, { inRows: true }, { scale: 2 }])(
    'takes no region beyond the fill for the line (%o)',
    (o) => {
      expect(overshoot([0, 0.3], { ...o, inBlack: true })).toBeCloseTo(0.3, 1)
    },
  )
})

describe('readEdges — whether compression smeared the edges', () => {
  /** Those of two columns of blends between ink and paper, their red and green moved `off` levels apart. */
  const smeared = (off: number): boolean => {
    const [w, h] = [20, 12]
    const image = rasterOf(w, h, (x) => {
      const paper = x < 10 ? 0 : x === 10 ? 0.3 : x === 11 ? 0.7 : 1
      const [r, g, b] = mix([1 - paper, INK], [paper, PAPER])
      return x === 10 || x === 11 ? [r + off, g - off, b, 255] : [r, g, b, 255]
    })
    const data = Int32Array.from({ length: w * h }, (_, p) => (p % w <= 10 ? 0 : 1))
    const gradient = Float32Array.from(data, (_, p) => (p % w >= 9 && p % w <= 12 ? 1 : 0))
    const colors = Uint8Array.from([INK, PAPER].flat())
    return readEdges(image, { width: w, height: h, data, count: 2 }, colors, gradient, 0.02).smeared
  }

  it('tells by the pixels over a hundredth of the contrast off the blends', () => {
    // The two colors lie 378 levels apart.
    expect(smeared(2)).toBe(false)
    expect(smeared(5)).toBe(true)
  })
})
