/**
 * Where a stacked base layer's edge runs under what is painted above it.
 *
 * A base layer's sheet runs on beneath the pieces painted above it
 * (`sheets.ts`), so wherever one of them reaches the sheet's outline, the two
 * trace the same edge. Drawn that way the two anti-aliased edges composite over
 * each other as independent coverages (Porter & Duff), and a thin seam of the
 * base's color shows along the piece's edge — a light rim around a dark shape,
 * a dark one around a light shape — while two fits of one edge never quite
 * agree either, leaving slivers where the base pokes out. The base's paint along
 * such an edge is hidden anyway, so it is set back beneath the piece: the
 * refined edge moves `SETBACK_PX` inward, clear of the pixels the piece's own
 * anti-aliased edge covers. Under a thin line it moves less, and stays
 * `COVER_PX` short of the line's other edge: past that edge the base would no
 * longer meet the line, and the page would show between the two.
 */

/** How far a hidden edge sits beneath the edge above it (px). */
const SETBACK_PX = 1
/** How far what is painted above reaches past the hidden edge at least (px). */
const COVER_PX = 0.75
/** Points over which a set-back grows from nothing at each end of a hidden stretch. */
const SETBACK_RAMP = 3
/**
 * Shortest run of boundary steps the hidden / visible reading keeps: a shorter
 * visible gap inside a hidden stretch is a stray own-color pixel on the rim,
 * and a shorter hidden stretch a speck, neither worth a jog in the outline.
 */
const SETBACK_MIN_RUN = 4
/** Boundary steps to either side of one that its outline's direction is read over. */
const CHORD_STEPS = 2

/**
 * Signed set-back per ring point for `refineRingToField` (positive towards the
 * pixel on the right of the walk, y down), or undefined when no edge of the
 * ring runs under what is painted above the layer.
 *
 * A boundary step is hidden when its inside pixel belongs to a label painted
 * above the layer (`position` above `layer`). There the edge has room to move
 * as deep as what is painted above the layer reaches along the outline's normal,
 * less `COVER_PX`. A step on the image border is never hidden. The hidden /
 * visible reading is cleaned as a circular signal (short visible gaps closed,
 * short hidden runs dropped), and each point's set-back is the least any step of
 * the ring leaves room for, growing with the distance from it by `SETBACK_PX`
 * over `SETBACK_RAMP` points, so the outline bends into it smoothly.
 *
 * @param points the ring's lattice points (flat, not closed by a repeat)
 * @param mask the layer's mask the ring was cut from (1 inside)
 * @param labels the stacked label per pixel (−1 unlabeled)
 * @param position each label's paint position among the base layers (−1 none)
 * @param layer this layer's paint position
 * @param scale working pixels per source pixel (supersampling): the depths, the
 *   ramp and the runs are source pixels, so they scale with it
 */
export function sheetSetback(
  points: readonly number[],
  mask: Uint8Array,
  labels: Int32Array,
  position: Int32Array,
  layer: number,
  width: number,
  height: number,
  scale = 1,
): Float64Array | undefined {
  const n = points.length >> 1
  const depthPx = SETBACK_PX * scale
  const cover = COVER_PX * scale
  const rise = depthPx / Math.max(1, Math.round(SETBACK_RAMP * scale))
  const minRun = Math.max(1, Math.round(SETBACK_MIN_RUN * scale))
  const chord = Math.min(n >> 1, Math.max(1, Math.round(CHORD_STEPS * scale)))
  const hidden = new Uint8Array(n)
  const side = new Int8Array(n)
  // How far each hidden step's edge can move. A gap closed below reads nothing
  // of its own and sets no limit.
  const room = new Float64Array(n).fill(Infinity)
  let any = false
  const inBounds = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < width && y < height
  const above = (x: number, y: number): boolean => {
    if (!inBounds(x, y)) return false
    const l = labels[y * width + x]
    return l >= 0 && position[l] > layer
  }
  for (let i = 0; i < n; i++) {
    const j = i + 1 < n ? i + 1 : 0
    const x0 = points[i * 2]
    const y0 = points[i * 2 + 1]
    const dx = points[j * 2] - x0
    const dy = points[j * 2 + 1] - y0
    // The pixels on the right (a) and the left (b) of the unit step.
    let ax: number
    let ay: number
    let bx: number
    let by: number
    if (dx > 0) {
      ax = x0
      ay = y0
      bx = x0
      by = y0 - 1
    } else if (dx < 0) {
      ax = x0 - 1
      ay = y0 - 1
      bx = x0 - 1
      by = y0
    } else if (dy > 0) {
      ax = x0 - 1
      ay = y0
      bx = x0
      by = y0
    } else {
      ax = x0
      ay = y0 - 1
      bx = x0 - 1
      by = y0 - 1
    }
    if (!inBounds(ax, ay) || !inBounds(bx, by)) continue
    const aIn = mask[ay * width + ax] !== 0
    if (aIn === (mask[by * width + bx] !== 0)) continue
    side[i] = aIn ? 1 : -1
    if (!above(aIn ? ax : bx, aIn ? ay : by)) continue
    hidden[i] = 1
    any = true
    // The inward normal: across the chord around the step, to the side of the
    // walk the inside is on, or the step's own where the ring closes on itself.
    const from = (i - chord + n) % n
    const to = (j + chord) % n
    let nx = points[to * 2 + 1] - points[from * 2 + 1]
    let ny = points[from * 2] - points[to * 2]
    const length = Math.hypot(nx, ny)
    const inX = side[i] * (ax - bx)
    const inY = side[i] * (ay - by)
    if (length === 0) {
      nx = inX
      ny = inY
    } else {
      nx *= -side[i] / length
      ny *= -side[i] / length
    }
    // Half a pixel at a time from the edge, read just short of each mark so that
    // a mark on the far side of a pixel is still in it, along the line through
    // the inside pixel's center: at the end of a pixel that juts out of the edge,
    // a line from the step itself would run beside it.
    const lean = 0.5 * (nx * inX + ny * inY)
    const ox = (aIn ? ax : bx) + 0.5 - lean * nx
    const oy = (aIn ? ay : by) + 0.5 - lean * ny
    let deep = 0
    while (deep < depthPx + cover) {
      const reach = deep + 0.499
      if (!above(Math.floor(ox + reach * nx), Math.floor(oy + reach * ny))) break
      deep += 0.5
    }
    room[i] = Math.max(0, deep - cover)
  }
  if (!any) return undefined
  settleRuns(hidden, 0, minRun)
  settleRuns(hidden, 1, minRun)
  // Point i joins step i − 1 to step i.
  const back = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const h = i > 0 ? i - 1 : n - 1
    back[i] = hidden[h] === 1 && hidden[i] === 1 ? Math.min(depthPx, room[h], room[i]) : 0
  }
  // Each way twice around, so a limit reaches across the ring's start.
  for (let turn = 0; turn < 2; turn++) {
    for (let i = 0; i < n; i++) back[i] = Math.min(back[i], back[i > 0 ? i - 1 : n - 1] + rise)
    for (let i = n - 1; i >= 0; i--) back[i] = Math.min(back[i], back[i + 1 < n ? i + 1 : 0] + rise)
  }
  any = false
  for (let i = 0; i < n; i++) {
    back[i] *= side[i]
    if (back[i] !== 0) any = true
  }
  return any ? back : undefined
}

/**
 * Flip every circular run of `value` shorter than `minRun` that is bounded by
 * the other value (a signal that is `value` throughout is left alone).
 */
function settleRuns(flags: Uint8Array, value: number, minRun: number): void {
  const n = flags.length
  let start = -1
  for (let i = 0; i < n; i++) {
    if (flags[i] !== value) {
      start = i
      break
    }
  }
  if (start < 0) return
  const flip = value === 1 ? 0 : 1
  let i = 0
  while (i < n) {
    const k = (start + i) % n
    if (flags[k] !== value) {
      i++
      continue
    }
    let len = 0
    while (len < n && flags[(k + len) % n] === value) len++
    if (len < minRun) for (let m = 0; m < len; m++) flags[(k + m) % n] = flip
    i += len
  }
}
