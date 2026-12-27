/**
 * Which pixels each base layer of a stacked label map covers: its sheet.
 *
 * Layers paint back to front, and where two colors meet the one painted first
 * runs on beneath the other, so the edge they share cannot crack. It runs on
 * under all of a piece (a 4-connected region of one color) that lies on it, and
 * laps up to `LAP_PX` under one it only touches, but for the tip of a line that
 * ends at its side. A piece lies on the sheet that holds at least half of its
 * border with whatever is painted below it: black web lines drawn across gray
 * letters lie on the gray, and the cream rim their tips touch ends at the tips.
 * The first color painted in a connected part of the drawing runs on under all of
 * that part, so where the fits of two edges leave a gap it is that color that
 * shows, not the page.
 */

/** Share of a piece's border with what is painted below it that puts the piece on the sheet holding it. */
const LIES_ON = 0.5
/**
 * How far a sheet laps under a piece it only touches (source px, in steps across
 * and down): past the depth a hidden edge is set back by. The lap keeps to the
 * pixels at least as near the sheet as any edge of the piece the sheet would
 * show past, so its outline leaves that edge where the two meet, and runs down
 * the middle of a thin line. Where fewer of the piece's pixels in a row touch the
 * sheet than the lap is deep, and the side of the sheet they touch goes on past
 * both ends of them ({@link sideGoesOn}), a line ends at that side: the lap would
 * jut out of it, and there is none. Where that side ends with them, the sheet and
 * the piece are parts of one line.
 */
const LAP_PX = 4
/** How far past the ends of a row of touching pixels the sheet is looked for (source px). */
const SIDE_PAST = 2

/** What one side of a pixel adds to the outline of a sheet it joins, by what `cut` holds across it. */
const SIDE = [1, -1, 0]

/** How far the sheets of a stack run on beneath each other. */
export interface SheetReach {
  /** Working pixels per source pixel (supersampling). */
  scale: number
  /**
   * Each sheet runs on under everything painted above it that it reaches,
   * whatever that lies on: a solid part to cut and lay the others on.
   */
  whole: boolean
}

/** The base layers {@link stackSheets} cuts sheets for. */
export interface SheetPlan extends SheetReach {
  /** Label per pixel as the base layers paint it (−1 unlabeled). */
  stackLabels: Int32Array
  /** Size of the label space (the palette length) the labels index into. */
  labelCount: number
  /** Base-layer paint order (layer index ⇒ label). */
  order: ArrayLike<number>
}

/** A stacked label map split into pieces, with the buffers {@link fillSheet} works in. */
export interface StackSheets {
  plan: SheetPlan
  width: number
  /** Paint position of each label among the base layers (−1 none). */
  position: Int32Array
  /** Lap under a piece that does not lie on the sheet, in working px. */
  lap: number
  /** Piece of each pixel (−1 unlabeled). */
  piece: Int32Array
  /** Pixels bucketed by piece: piece `c` owns `pixels[start[c]..start[c + 1]]`. */
  pixels: Int32Array
  start: Int32Array
  /** Paint position of each piece. */
  level: Int32Array
  /** Pieces bucketed by paint position: layer `k` owns `byLayer[layerStart[k]..layerStart[k + 1]]`. */
  byLayer: Int32Array
  layerStart: Int32Array
  /**
   * What each piece lies on: its sides against pieces painted below it and
   * against unlabeled pixels, or against every piece where it has neither
   * (`pocket`: only pieces painted above it surround it).
   */
  border: Int32Array
  pocket: Uint8Array
  /** Lowest paint position in the connected part of the drawing each piece belongs to. */
  floor: Int32Array
  /**
   * Sheets filled so far: the number of the one being filled, which marks what
   * the arrays below hold about it.
   */
  fills: number
  /** Sides of a piece's border the sheet holds, valid while `heldBy` names it. */
  held: Int32Array
  heldBy: Int32Array
  /** Last sheet that runs on under all of a piece, and the last that has taken its pixels in. */
  under: Int32Array
  laid: Int32Array
  queue: Int32Array
  /**
   * Pixels of the lap: those `d` steps under are `wave[rings[d - 1]..rings[d]]`,
   * and `shore` counts the steps from each to the nearest edge the sheet would
   * show past (0 none near).
   */
  wave: Int32Array
  rings: Int32Array
  shore: Uint8Array
}

/** Split a plan's label map, `width` pixels a row, into pieces and measure what each lies on. */
export function stackSheets(plan: SheetPlan, width: number): StackSheets {
  const { stackLabels: labels, order, labelCount } = plan
  const n = labels.length
  const w = width
  const position = new Int32Array(labelCount).fill(-1)
  for (let i = 0; i < order.length; i++) position[order[i]] = i

  const piece = new Int32Array(n).fill(-1)
  const pixels = new Int32Array(n)
  const starts: number[] = []
  const levels: number[] = []
  let filled = 0
  for (let s = 0; s < n; s++) {
    const l = labels[s]
    if (piece[s] >= 0 || l < 0 || position[l] < 0) continue
    const c = levels.length
    levels.push(position[l])
    starts.push(filled)
    let head = filled
    pixels[filled++] = s
    piece[s] = c
    while (head < filled) {
      const p = pixels[head++]
      const x = p % w
      if (x > 0 && labels[p - 1] === l && piece[p - 1] < 0) {
        piece[p - 1] = c
        pixels[filled++] = p - 1
      }
      if (x < w - 1 && labels[p + 1] === l && piece[p + 1] < 0) {
        piece[p + 1] = c
        pixels[filled++] = p + 1
      }
      if (p >= w && labels[p - w] === l && piece[p - w] < 0) {
        piece[p - w] = c
        pixels[filled++] = p - w
      }
      if (p < n - w && labels[p + w] === l && piece[p + w] < 0) {
        piece[p + w] = c
        pixels[filled++] = p + w
      }
    }
  }
  starts.push(filled)
  const count = levels.length
  const level = Int32Array.from(levels)

  const layerStart = new Int32Array(order.length + 1)
  for (let c = 0; c < count; c++) layerStart[level[c] + 1]++
  for (let k = 0; k < order.length; k++) layerStart[k + 1] += layerStart[k]
  const byLayer = new Int32Array(count)
  const cursor = layerStart.slice(0, order.length)
  for (let c = 0; c < count; c++) byLayer[cursor[level[c]]++] = c

  const border = new Int32Array(count)
  const sides = new Int32Array(count)
  // Union-find over the pieces that touch, each part's root a piece painted first in it.
  const part = Int32Array.from({ length: count }, (_, c) => c)
  const partOf = (c: number): number => {
    while (part[c] !== c) {
      part[c] = part[part[c]]
      c = part[c]
    }
    return c
  }
  const meet = (a: number, b: number): void => {
    if (a === b) return
    if (a < 0) border[b]++
    else if (b < 0) border[a]++
    else {
      sides[a]++
      sides[b]++
      border[level[a] < level[b] ? b : a]++
      const ra = partOf(a)
      const rb = partOf(b)
      if (level[ra] <= level[rb]) part[rb] = ra
      else part[ra] = rb
    }
  }
  for (let p = 0; p < n; p++) {
    if (p % w < w - 1) meet(piece[p], piece[p + 1])
    if (p < n - w) meet(piece[p], piece[p + w])
  }
  const pocket = new Uint8Array(count)
  for (let c = 0; c < count; c++) {
    if (border[c] > 0) continue
    pocket[c] = 1
    border[c] = sides[c]
  }
  const lap = Math.round(LAP_PX * plan.scale)
  return {
    plan,
    width,
    position,
    lap,
    piece,
    pixels,
    start: Int32Array.from(starts),
    level,
    byLayer,
    layerStart,
    border,
    pocket,
    floor: Int32Array.from(level, (_, c) => level[partOf(c)]),
    fills: 0,
    held: new Int32Array(count),
    heldBy: new Int32Array(count),
    under: new Int32Array(count),
    laid: new Int32Array(count),
    queue: new Int32Array(count),
    wave: new Int32Array(n),
    rings: new Int32Array(lap + 1),
    shore: new Uint8Array(n),
  }
}

/**
 * Mark in `cut` (1 inside, 0 outside, cleared first) the sheet of base layer
 * `layer`: its own pieces, the pieces above that lie on it — taken in as the
 * sheet grows, so a piece lying on those lies on it too — and the lap under the
 * other pieces above that touch it; never a pixel painted below the layer. The
 * sheets may be filled in any order, and again. Returns the length of the
 * sheet's outline (pixel sides facing out of it).
 */
export function fillSheet(s: StackSheets, layer: number, cut: Uint8Array): number {
  const { width: w, lap, piece, pixels, start, level, border, pocket, floor } = s
  const { held, heldBy, under, laid, queue, wave, rings, shore } = s
  const { whole } = s.plan
  const n = piece.length
  const sheet = ++s.fills
  cut.fill(0)
  let tail = 0
  for (let k = s.layerStart[layer]; k < s.layerStart[layer + 1]; k++) {
    const c = s.byLayer[k]
    under[c] = sheet
    queue[tail++] = c
  }
  // The pixels of other pieces above that touch the sheet, marked 2 until the
  // sheet takes their piece in.
  let touched = 0
  let outline = 0
  const touch = (from: number, q: number): void => {
    const c = piece[q]
    if (c === from) return
    // A side between two pieces of the sheet counts when the first is taken in
    // and is taken off again with the second.
    outline += c >= 0 && laid[c] === sheet ? -1 : 1
    if (c < 0 || under[c] === sheet || level[c] <= layer) return
    if (cut[q] === 0) {
      cut[q] = 2
      wave[touched++] = q
    }
    if (!whole && floor[c] !== layer) {
      if (pocket[c] === 0 && level[from] > level[c]) return
      if (heldBy[c] !== sheet) {
        heldBy[c] = sheet
        held[c] = 0
      }
      if (++held[c] < LIES_ON * border[c]) return
    }
    under[c] = sheet
    queue[tail++] = c
  }
  for (let head = 0; head < tail; head++) {
    const c = queue[head]
    for (let k = start[c]; k < start[c + 1]; k++) {
      const p = pixels[k]
      cut[p] = 1
      const x = p % w
      if (x > 0) touch(c, p - 1)
      else outline++
      if (x < w - 1) touch(c, p + 1)
      else outline++
      if (p >= w) touch(c, p - w)
      else outline++
      if (p < n - w) touch(c, p + w)
      else outline++
    }
    laid[c] = sheet
  }

  // The lap, marked 2: the pixels that still only touch the sheet, but for the
  // tips of lines, and the steps from them on into the pieces above.
  let end = dropTips(s, cut, touched)
  if (end === 0) return outline
  const step = (q: number): void => {
    if (cut[q] !== 0 || piece[q] < 0 || level[piece[q]] <= layer) return
    cut[q] = 2
    wave[end++] = q
  }
  rings[1] = end
  for (let d = 2; d <= lap; d++) {
    for (let k = rings[d - 2]; k < rings[d - 1]; k++) {
      const p = wave[k]
      const x = p % w
      if (x > 0) step(p - 1)
      if (x < w - 1) step(p + 1)
      if (p >= w) step(p - w)
      if (p < n - w) step(p + w)
    }
    rings[d] = end
  }
  // The sheet would show past an edge with the page or with a piece painted
  // below it. A pixel of the lap nearer such an edge than the sheet is left out.
  const shows = (q: number): boolean => piece[q] < 0 || level[piece[q]] < layer
  for (let k = 0; k < end; k++) {
    const p = wave[k]
    const x = p % w
    if (
      (x > 0 && shows(p - 1)) ||
      (x < w - 1 && shows(p + 1)) ||
      (p >= w && shows(p - w)) ||
      (p < n - w && shows(p + w))
    ) {
      shore[p] = 1
    }
  }
  for (let d = 1; d < lap - 1; d++) {
    for (let k = 0; k < end; k++) {
      const p = wave[k]
      if (shore[p] !== 0) continue
      const x = p % w
      if (
        (x > 0 && shore[p - 1] === d) ||
        (x < w - 1 && shore[p + 1] === d) ||
        (p >= w && shore[p - w] === d) ||
        (p < n - w && shore[p + w] === d)
      ) {
        shore[p] = d + 1
      }
    }
  }
  for (let d = 2; d <= lap; d++) {
    for (let k = rings[d - 1]; k < rings[d]; k++) {
      const p = wave[k]
      if (shore[p] > 0 && shore[p] < d) cut[p] = 0
    }
  }
  for (let k = 0; k < end; k++) {
    const p = wave[k]
    shore[p] = 0
    if (cut[p] === 0) continue
    const x = p % w
    outline += x > 0 ? SIDE[cut[p - 1]] : 1
    outline += x < w - 1 ? SIDE[cut[p + 1]] : 1
    outline += p >= w ? SIDE[cut[p - w]] : 1
    outline += p < n - w ? SIDE[cut[p + w]] : 1
  }
  for (let k = 0; k < end; k++) if (cut[wave[k]] === 2) cut[wave[k]] = 1
  return outline
}

/**
 * Keep, among the first `count` pixels of `wave` still marked 2 in `cut`, those in
 * runs (joined by a side or a corner) of `lap` pixels or more, or that the sheet
 * ends with, and clear the mark of the others. The kept ones come first in
 * `wave`, in their order; returns how many there are.
 */
function dropTips({ width, wave, lap, plan }: StackSheets, cut: Uint8Array, count: number): number {
  const run: number[] = []
  for (let k = 0; k < count; k++) {
    if (cut[wave[k]] !== 2) continue
    run.length = 0
    run.push(wave[k])
    cut[wave[k]] = 3
    for (let i = 0; i < run.length; i++) {
      const x = run[i] % width
      const y = (run[i] - x) / width
      const x1 = Math.min(width - 1, x + 1)
      const last = Math.min(cut.length - 1, (y + 1) * width + x1)
      for (let row = Math.max(0, y - 1) * width; row <= last; row += width) {
        for (let q = row + Math.max(0, x - 1); q <= row + x1; q++) {
          if (cut[q] !== 2) continue
          cut[q] = 3
          run.push(q)
        }
      }
    }
    if (run.length < lap && sideGoesOn(cut, width, run, plan.scale)) for (const p of run) cut[p] = 0
  }
  let kept = 0
  for (let k = 0; k < count; k++) {
    const p = wave[k]
    if (cut[p] !== 3) continue
    cut[p] = 2
    wave[kept++] = p
  }
  return kept
}

/**
 * Whether the side of the sheet (1 in `cut`) that the pixels of `run` touch goes
 * on past both ends of them: `SIDE_PAST` farther along it, a source pixel into
 * the sheet, lies the sheet or the outside of the image. True too where the sheet
 * touches them from two opposite sides.
 */
function sideGoesOn(
  cut: Uint8Array,
  width: number,
  run: readonly number[],
  scale: number,
): boolean {
  const height = cut.length / width
  // The middle of the run, and the way from it into the sheet.
  let mx = 0
  let my = 0
  let ix = 0
  let iy = 0
  for (const p of run) {
    const x = p % width
    const y = (p - x) / width
    mx += x / run.length
    my += y / run.length
    if (x > 0 && cut[p - 1] === 1) ix--
    if (x < width - 1 && cut[p + 1] === 1) ix++
    if (y > 0 && cut[p - width] === 1) iy--
    if (y < height - 1 && cut[p + width] === 1) iy++
  }
  const length = Math.hypot(ix, iy)
  if (length === 0) return true
  ix /= length
  iy /= length
  // The ends of the run, along the side.
  let first = 0
  let last = 0
  for (const p of run) {
    const x = p % width
    const along = ((p - x) / width - my) * ix - (x - mx) * iy
    first = Math.min(first, along)
    last = Math.max(last, along)
  }
  const holds = (along: number): boolean => {
    const x = Math.round(mx + ix * scale - iy * along)
    const y = Math.round(my + iy * scale + ix * along)
    return x < 0 || y < 0 || x >= width || y >= height || cut[y * width + x] === 1
  }
  return holds(first - SIDE_PAST * scale) && holds(last + SIDE_PAST * scale)
}
