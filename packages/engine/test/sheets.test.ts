import { describe, expect, it } from 'vitest'
import { mulberry32 } from '@trazor/core'
import { fillSheet, stackSheets } from '../src/sheets'
import type { SheetPlan } from '../src/sheets'

/** Letters (or `.` for unlabeled) as a stack painted in the order of `paint`. */
function drawn(rows: string[], paint: string, over: Partial<SheetPlan> = {}) {
  const width = rows[0].length
  const stackLabels = Int32Array.from(rows.join(''), (c) => paint.indexOf(c))
  const plan: SheetPlan = {
    stackLabels,
    labelCount: paint.length,
    order: Array.from(paint, (_, i) => i),
    scale: 1,
    whole: false,
    ...over,
  }
  const sheets = stackSheets(plan, width)
  const cut = new Uint8Array(stackLabels.length).fill(7)
  /** The sheet of `label`, as rows of `#` (inside) and `.`. */
  const sheet = (label: string): string[] => {
    fillSheet(sheets, paint.indexOf(label), cut)
    return rows.map((_, y) =>
      Array.from(cut.subarray(y * width, (y + 1) * width), (v) => '.#'[v]).join(''),
    )
  }
  return { sheet, sheets, cut }
}

/** The union component each layer's own pixels reach, by flood: a whole sheet. */
function reached(labels: Int32Array, width: number, layer: number): Uint8Array {
  const cut = new Uint8Array(labels.length)
  const stack: number[] = []
  labels.forEach((l, p) => {
    if (l === layer) {
      cut[p] = 1
      stack.push(p)
    }
  })
  while (stack.length > 0) {
    const p = stack.pop() as number
    const x = p % width
    const near = [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, p - width, p + width]
    for (const q of near) {
      if (q < 0 || q >= labels.length || cut[q] === 1 || labels[q] < layer) continue
      cut[q] = 1
      stack.push(q)
    }
  }
  return cut
}

/** The outline of a mask in pixel sides, the image frame included. */
function outlineOf(cut: Uint8Array, width: number): number {
  let sides = 0
  cut.forEach((v, p) => {
    if (v === 0) return
    const x = p % width
    if (x === 0 || cut[p - 1] === 0) sides++
    if (x === width - 1 || cut[p + 1] === 0) sides++
    if (p < width || cut[p - width] === 0) sides++
    if (p >= cut.length - width || cut[p + width] === 0) sides++
  })
  return sides
}

/** The most of `pixels` that hang together by their sides and corners. */
function longestRun(pixels: number[], width: number): number {
  const left = new Set(pixels)
  let longest = 0
  for (const from of pixels) {
    if (!left.delete(from)) continue
    const run = [from]
    for (const p of run) {
      for (const q of left) {
        const across = Math.abs((q % width) - (p % width))
        const down = Math.abs(Math.floor(q / width) - Math.floor(p / width))
        if (across <= 1 && down <= 1 && left.delete(q)) run.push(q)
      }
    }
    longest = Math.max(longest, run.length)
  }
  return longest
}

/** Overlapping random boxes of `count` labels, some of them unlabeled. */
function scatter(seed: number, width: number, height: number, count: number): Int32Array {
  const random = mulberry32(seed)
  const labels = new Int32Array(width * height)
  for (let k = 0; k < 40; k++) {
    const l = Math.floor(random() * (count + 1)) - 1
    const x0 = Math.floor(random() * width)
    const y0 = Math.floor(random() * height)
    const x1 = Math.min(width, x0 + 1 + Math.floor(random() * 14))
    const y1 = Math.min(height, y0 + 1 + Math.floor(random() * 14))
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) labels[y * width + x] = l
  }
  return labels
}

describe('stacked sheets', () => {
  // A backdrop B, a letter's fill F with a rim R along its left end, and a line
  // L drawn across the fill from the rim.
  const LETTER = [
    'BBBBBBBBBBBBBBBBBB', //
    'RRRRRRFFFFFFFFFFFB',
    'RRRRRRFFFFFFFFFFFB',
    'RRRRRRLLLLLLLLLLLB',
    'RRRRRRFFFFFFFFFFFB',
    'RRRRRRFFFFFFFFFFFB',
    'BBBBBBBBBBBBBBBBBB',
  ]

  it('runs on under what lies on it and ends where a line only touches it', () => {
    const { sheet } = drawn(LETTER, 'BFRL')
    // The line lies on the fill, and the rim ends at its tip.
    expect(sheet('R')).toEqual(LETTER.map((row) => row.replace(/[^R]/g, '.').replaceAll('R', '#')))
    // The rim lies on the backdrop: the fill stops under it.
    expect(sheet('F')).toEqual([
      '..................',
      '.....############.',
      '....#############.',
      '...##############.',
      '....#############.',
      '.....############.',
      '..................',
    ])
    expect(sheet('B')).toEqual(LETTER.map(() => '##################'))
  })

  it('returns the outline it draws, its laps included', () => {
    const { sheets, cut } = drawn(LETTER, 'BFRL')
    expect([0, 1, 2, 3].map((k) => fillSheet(sheets, k, cut))).toEqual([
      2 * (18 + 7),
      2 * (14 + 5),
      2 * (6 + 5),
      2 * (11 + 1),
    ])
  })

  it('laps under an edge at least as long as the lap is deep', () => {
    // D lies on the ground G, which holds more of its border than S.
    const across = (rows: number) => {
      const { sheet } = drawn(
        Array.from({ length: rows }, (_, y) => (y > 0 ? 'SSSSDDDDDDDDG' : 'SSSSDDDDDDDGG')),
        'GSD',
      )
      return sheet('S')
    }
    expect(across(3)).toEqual(Array(3).fill('####.........'))
    expect(across(4)).toEqual(Array(4).fill('########.....'))
  })

  it('laps under the other part of a line however thin, where the line goes on in another color', () => {
    // On the ground G a line three pixels wide, S to its middle and D from there.
    const line = [
      ...Array<string>(3).fill('GGGGGGGGGGGGGG'),
      ...Array<string>(3).fill('GSSSSSSDDDDDDG'),
      ...Array<string>(3).fill('GGGGGGGGGGGGGG'),
    ]
    const lapped = [
      ...Array<string>(3).fill('..............'),
      '.#######......',
      '.########.....',
      '.#######......',
      ...Array<string>(3).fill('..............'),
    ]
    expect(drawn(line, 'GSD').sheet('S')).toEqual(lapped)
    const across = (rows: readonly string[]): string[] =>
      Array.from(rows[0], (_, x) => rows.map((row) => row[x]).join(''))
    expect(drawn(across(line), 'GSD').sheet('S')).toEqual(across(lapped))
  })

  it('ends at the tip of a line on its side, wherever along the side the line ends', () => {
    // D touches the side of S at three pixels, `from` rows from its end.
    const rows = (from: number): string[] =>
      Array.from({ length: 14 }, (_, y) =>
        y > 10 ? 'GGGGGGGGGGGG' : `SSSS${y >= from && y < from + 3 ? 'DDDDDDD' : 'GGGGGGG'}G`,
      )
    const kept = (from: number): boolean =>
      drawn(rows(from), 'GSD')
        .sheet('S')
        .every((row) => !row.startsWith('#####'))
    // To the top the image ends, to the bottom the side.
    expect([0, 1, 4, 6].map(kept)).toEqual([true, true, true, true])
    expect([7, 8].map(kept)).toEqual([false, false])
    // The same drawing at two working pixels a source pixel.
    const twice = (from: number): boolean =>
      drawn(
        rows(from).flatMap((row) => Array<string>(2).fill(row.replace(/./g, '$&$&'))),
        'GSD',
        { scale: 2 },
      )
        .sheet('S')
        .every((row) => !row.startsWith('#########'))
    expect([4, 6].map(twice)).toEqual([true, true])
    expect([7, 8].map(twice)).toEqual([false, false])
  })

  it('tells the end of a slanted line from the side of a slanted edge', () => {
    // Down to the right run a line three pixels across, S and then D, and below
    // the same corner an edge of S that a line of D ends at.
    const steps = Array.from({ length: 24 }, (_, i) => i)
    const slanted = (color: (along: number, across: number) => string): string[] =>
      steps.map((y) => steps.map((x) => color(x + y - 23, x - y)).join(''))
    const held = (rows: string[]): number =>
      drawn(rows, 'GSD')
        .sheet('S')
        .reduce(
          (sum, row, y) =>
            sum + Array.from(row).filter((c, x) => c === '#' && rows[y][x] !== 'S').length,
          0,
        )
    const line = (along: number, across: number): string =>
      Math.abs(across) > 1 ? 'G' : along < 0 ? 'S' : 'D'
    const edge = (along: number, across: number): string =>
      along < 0 ? 'S' : Math.abs(across) > 1 ? 'G' : 'D'
    expect(held(slanted(line))).toBeGreaterThan(2)
    expect(held(slanted(edge))).toBe(0)
  })

  it('reads the length of an edge along its steps', () => {
    const { sheet } = drawn(
      [
        'SDDDDDDDDDDG', //
        'SSDDDDDDDGGG',
        'SSSDDDDDDDDG',
        'SSSSDDDDDGGG',
      ],
      'GSD',
    )
    expect(sheet('S')).toEqual([
      '#####.......', //
      '######......',
      '#######.....',
      '########....',
    ])
  })

  it('runs on under a piece it holds half the border of, and not under one it holds less of', () => {
    // The strip D borders S on the left (eight sides) and the ground G on the right.
    const strip = Array.from({ length: 7 }, () => 'SSDDDDDDDDDG')
    const half = drawn([...strip, 'SSDDDDDDDDDG'], 'GSD')
    expect(half.sheet('S')).toEqual(Array(8).fill('###########.'))
    const less = drawn([...strip, 'SSDDDDDDDDGG'], 'GSD')
    expect(less.sheet('S')).toEqual(Array(8).fill('######......'))
  })

  it('counts the sides of a piece against the page in its border', () => {
    // D borders S on the left (four sides) and the page on the right.
    const { sheet } = drawn(
      [
        'GSSDDDDDDDDD', //
        'GSSDDDDDDDDD',
        'GSSDDDDDDDDD',
        'GSSDDDDDDD..',
        'G...........',
      ],
      'GSD',
    )
    expect(sheet('S').map((row) => row.length - row.replaceAll('#', '').length)).toEqual([
      6, 5, 4, 3, 0,
    ])
  })

  it.each([
    ['a piece painted below it', 'G'],
    ['the page', '.'],
  ])('laps no nearer an edge with %s than the sheet is', (_, beside) => {
    const { sheet } = drawn(
      [
        `${beside.repeat(12)}G`, //
        'SSSSDDDDDDDDG',
        'SSSSDDDDDDDDG',
        'SSSSDDDDDDDDG',
        'SSSSDDDDDDDDG',
        'SSSSDDDDDDDDG',
        'SSSSDDDDDDDDG',
        `${beside.repeat(12)}G`,
      ],
      'GSD',
    )
    expect(sheet('S')).toEqual([
      '.............', //
      '#####........',
      '######.......',
      '#######......',
      '#######......',
      '######.......',
      '#####........',
      '.............',
    ])
  })

  it('laps in source pixels', () => {
    const across = (rows: number) => {
      const { sheet } = drawn(
        Array.from({ length: rows }, (_, y) => `SS${'D'.repeat(y > 0 ? 18 : 17)}GG`.slice(0, 21)),
        'GSD',
        { scale: 2 },
      )
      return sheet('S')
    }
    expect(across(7)).toEqual(Array(7).fill('##...................'))
    expect(across(8)).toEqual(Array(8).fill('##########...........'))
  })

  it('runs the first color painted in a part of the drawing on under all of that part', () => {
    const { sheet } = drawn(
      [
        '........................', //
        'AABBBBBBBBB..CCCCCCCCCBB',
        '........................',
      ],
      'ABC',
    )
    expect([sheet('A')[1], sheet('B')[1], sheet('C')[1]]).toEqual([
      '###########.............',
      '..#########..###########',
      '.............#########..',
    ])
  })

  it('holds a piece only through what is painted below it', () => {
    // B lies on A and touches C, which is painted below B and lies on the ground.
    const { sheet } = drawn(
      [
        'GGGGGGGGGGGGGG',
        'GAAAAAAAAAAAAG',
        'GABBBBBBBBBBAG',
        'GABBBBBBBBBBAG',
        'GCCCCCCCCCCCCG',
        'GCCCCCCCCCCCCG',
        'GCCCCCCCCCCCCG',
        'GCCCCCCCCCCCCG',
        'GGGGGGGGGGGGGG',
      ],
      'GACB',
    )
    expect(sheet('A')).toEqual([
      '..............',
      '.############.',
      '.############.',
      '.############.',
      '.############.',
      '..##########..',
      '..............',
      '..............',
      '..............',
    ])
  })

  it('leaves no hole under a pocket only pieces painted above it surround', () => {
    // A ground G, a block A, a ring B lying on it and a pocket C inside the ring.
    const rows = Array.from({ length: 16 }, (_, y) =>
      Array.from({ length: 16 }, (__, x) => {
        const inside = Math.min(x, y, 15 - x, 15 - y)
        return 'GAB'[inside] ?? 'C'
      }).join(''),
    )
    const { sheet } = drawn(rows, 'GACB')
    expect(sheet('A')).toEqual(rows.map((row) => row.replace(/[^G]/g, '#').replaceAll('G', '.')))
  })

  it('takes a pocket for lying on it by the same half of its border', () => {
    // B lies on A and holds one end of the pocket C; D, which lies on the
    // ground, holds the rest of it.
    const { sheet } = drawn(
      [
        'GGGGGGGGGGGGGGGGGG',
        'GAAAAAADDDDDDDDDDG',
        'GABBBBBCCCCCCCCCDG',
        'GABBBBBCCCCCCCCCDG',
        'GAAAAAADDDDDDDDDDG',
        'GGGGGGGGGGGGGGGGGG',
      ],
      'GACBD',
    )
    expect(sheet('A')).toEqual([
      '..................',
      '.#######..........',
      '.########.........',
      '.########.........',
      '.#######..........',
      '..................',
    ])
  })

  it.each([1, 2, 3, 4, 5, 6])(
    'covers its color and every edge of it, and nothing painted below it (map %i)',
    (seed) => {
      const [width, height, count] = [48, 40, 6]
      const stackLabels = scatter(seed, width, height, count)
      const order = Array.from({ length: count }, (_, i) => i)
      const plan = { stackLabels, labelCount: count, order, scale: 1 }
      const laid = stackSheets({ ...plan, whole: false }, width)
      const whole = stackSheets({ ...plan, whole: true }, width)
      const cut = new Uint8Array(stackLabels.length)
      const masks = order.map((k) => {
        fillSheet(laid, k, cut)
        return cut.slice()
      })
      for (const k of order) {
        const all = reached(stackLabels, width, k)
        const mask = masks[k]
        // Pixels of the layer the sheet does not hold, and those painted above it
        // that share a side with one and that it does not run on under.
        const missing: number[] = []
        const bare: number[] = []
        // Pixels it holds that are painted below it, or that it does not reach.
        const stray: number[] = []
        stackLabels.forEach((l, p) => {
          const x = p % width
          const near = [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, p - width, p + width]
          const edge = l > k && near.some((q) => stackLabels[q] === k)
          if (l === k && mask[p] === 0) missing.push(p)
          if (edge && mask[p] === 0) bare.push(p)
          if (mask[p] === 1 && all[p] === 0) stray.push(p)
        })
        expect({ missing, stray }).toEqual({ missing: [], stray: [] })
        expect(longestRun(bare, width)).toBeLessThan(4)
        const outline = fillSheet(whole, k, cut)
        expect(cut).toEqual(all)
        expect(outline).toBe(outlineOf(all, width))
      }
      // The sheets come out the same whatever order they are filled in.
      for (const k of order.toReversed()) {
        const outline = fillSheet(laid, k, cut)
        expect(cut).toEqual(masks[k])
        expect(outline).toBe(outlineOf(cut, width))
      }
    },
  )
})
