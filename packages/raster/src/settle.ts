/**
 * Soft edges, settled on the finished regions.
 *
 * Every pixel of a soft edge — anti-aliased, resampled, compressed — is a blend
 * of the fills that meet there, weighted by how much of it each one covers (the
 * ink-idea test of `mixture.ts`). The flood gives such a pixel to the region
 * that reaches it first, which need not be one of those: a third fill leaves
 * specks and dashes along an outline, the end of a line keeps a washed-out
 * color of its own, a corner of one fill pokes into the next, a thin outline
 * takes the color of the dark fill beside it. The steps here read those pixels
 * again and give each to a color that covers it. A flat core (a gradient under
 * the segmenter's marker bound) stays where it is.
 *
 * Deterministic: each step decides on the labels as it found them, in a fixed
 * pixel order, and applies its moves after the scan.
 */
import { clamp, rgbToOklab } from '@trazor/core'
import type { LabelMap, RasterImage } from '@trazor/core'
import {
  BAND_FLAT_SHARE,
  BAND_MAX_WIDTH,
  RESID_MAX2,
  blendOf,
  gap2,
  isSteep,
  meanReach2Of,
  medianOf,
  paletteBlend,
  project,
  reach2Of,
  slopeAcross,
} from './mixture'

/** Widest a hair is, in source pixels: two soft pixels side by side show no level of their own. */
const HAIR_WIDTH = 2

/**
 * Largest share of a line's pixels that lie more than a source pixel inside it,
 * in the odd wide place. An area of the drawing has a core: an iris, a blush, a
 * band of shade.
 */
const LINE_CORE = 0.15

/**
 * Two colors nearer than this (sRGB levels) are near: compression noise can move
 * the border between their fills. Past it a pixel's color tells its side.
 */
const NEAR_FILLS = 40

/** Whether the colors of labels `a` and `b` are near. */
const isNear = (paletteRgb: Uint8Array, a: number, b: number): boolean =>
  gap2(paletteRgb, a, b) <= NEAR_FILLS * NEAR_FILLS

/** What an image's plain edges are like ({@link readEdges}). */
interface Edges {
  /** Whether compression smeared their chroma. */
  smeared: boolean
  /** Their usual slope ({@link slopeAcross}), infinite where none shows. */
  slope: number
  /** How far past its own color sharpening takes a fill beside them ({@link pastOwn}), 0 where it does not. */
  overshoot: number
}

/** What the steps read: the image, its edges, its regions and their colors, and the segmenter's marker bound. */
interface Scene extends Edges {
  px: Uint8ClampedArray
  labels: LabelMap
  paletteRgb: Uint8Array
  gradient: Float32Array
  flatThreshold: number
  /** Working pixels per source pixel. */
  scale: number
  /** The fewest working pixels a piece is drawn with. */
  minArea: number
}

/**
 * How far (squared sRGB levels) from the blends of two colors a pixel of a soft
 * edge between them may lie, their squared distance being `apart2`: `RESID_MAX2`,
 * and as far as {@link reach2Of} where the image's edges are smeared.
 */
const edgeReach2 = ({ smeared }: Scene, apart2: number): number =>
  smeared ? reach2Of(apart2) : RESID_MAX2

/** Calls `visit` with each of the four neighbors pixel `p` has in the image. */
function eachNeighbor(
  { width: w, height: h }: LabelMap,
  p: number,
  visit: (q: number) => void,
): void {
  const x = p % w
  if (x + 1 < w) visit(p + 1)
  if (x > 0) visit(p - 1)
  if (p + w < w * h) visit(p + w)
  if (p >= w) visit(p - w)
}

/** Whether pixel `p` has label `l` across one of its four sides. */
function touches({ width: w, height: h, data }: LabelMap, p: number, l: number): boolean {
  const x = p % w
  return (
    (x + 1 < w && data[p + 1] === l) ||
    (x > 0 && data[p - 1] === l) ||
    (p + w < w * h && data[p + w] === l) ||
    (p >= w && data[p - w] === l)
  )
}

/**
 * The shorter way across its own region at each pixel, along its row or its
 * column, from one end of the region to the other: a way that runs into the
 * image's edge is none.
 */
interface Ways {
  /** Infinite where there is none. */
  length: Float32Array
  /** The labels at its two ends, −1 in no region. */
  a: Int32Array
  b: Int32Array
}

function waysAcross(labels: LabelMap): Ways {
  const { width: w, height: h, data } = labels
  const n = w * h
  const length = new Float32Array(n).fill(Infinity)
  const a = new Int32Array(n).fill(-1)
  const b = new Int32Array(n).fill(-1)
  /** One line of `count` pixels, `step` apart from `first`. */
  const walk = (first: number, step: number, count: number): void => {
    let from = 0
    while (from < count) {
      const l = data[first + from * step]
      let to = from + 1
      while (to < count && data[first + to * step] === l) to++
      const long = from > 0 && to < count ? to - from : Infinity
      for (let k = from; k < to; k++) {
        const p = first + k * step
        if (long >= length[p]) continue
        length[p] = long
        a[p] = data[first + (from - 1) * step]
        b[p] = data[first + to * step]
      }
      from = to
    }
  }
  for (let y = 0; y < h; y++) walk(y * w, 1, w)
  for (let x = 0; x < w; x++) walk(x, w, h)
  return { length, a, b }
}

/** The 4-connected pieces of the regions. */
interface Pieces {
  /** The piece of each pixel, −1 in no region. */
  of: Int32Array
  /** Piece `i` holds the pixels `members[start[i]]` up to `members[start[i + 1]]`. */
  members: Int32Array
  start: number[]
  /** Pixel sides on its border, those along the image's edge included. */
  border: number[]
}

function piecesOf(labels: LabelMap): Pieces {
  const { width: w, height: h, data } = labels
  const n = w * h
  const of = new Int32Array(n).fill(-1)
  const members = new Int32Array(n)
  const start = [0]
  const border: number[] = []
  let tail = 0
  for (let s = 0; s < n; s++) {
    if (data[s] < 0 || of[s] >= 0) continue
    const l = data[s]
    const id = border.length
    let sides = 0
    let head = tail
    members[tail++] = s
    of[s] = id
    while (head < tail) {
      const p = members[head++]
      const x = p % w
      for (let dir = 0; dir < 4; dir++) {
        let q: number
        if (dir === 0) q = x < w - 1 ? p + 1 : -1
        else if (dir === 1) q = x > 0 ? p - 1 : -1
        else if (dir === 2) q = p < n - w ? p + w : -1
        else q = p >= w ? p - w : -1
        if (q < 0 || data[q] !== l) {
          sides++
        } else if (of[q] < 0) {
          of[q] = id
          members[tail++] = q
        }
      }
    }
    border.push(sides)
    start.push(tail)
  }
  return { of, members, start, border }
}

/** The share of a piece's pixels that lie in its flat core. */
function flatShare(scene: Scene, pieces: Pieces, id: number): number {
  const { gradient, flatThreshold } = scene
  const { members, start } = pieces
  let flat = 0
  for (let j = start[id]; j < start[id + 1]; j++) if (gradient[members[j]] < flatThreshold) flat++
  return flat / (start[id + 1] - start[id])
}

/** Mean width of a piece in source pixels: twice its area over its border. */
const meanWidth = (pieces: Pieces, id: number, scale: number): number =>
  (2 * (pieces.start[id + 1] - pieces.start[id])) / (pieces.border[id] * scale)

/** Whether the piece of `pixels` is a line nearly everywhere (`LINE_CORE`). */
function isThin({ labels, scale }: Scene, pixels: Int32Array): boolean {
  const own = labels.data[pixels[0]]
  const r = Math.round(scale)
  const isCore = (p: number): boolean => allAround(labels, p, r, (l) => l === own)
  return pixels.filter(isCore).length <= LINE_CORE * pixels.length
}

/** Squared distance (sRGB levels) from pixel `p` to the color of label `l`. */
const off2 = ({ px, paletteRgb }: Scene, p: number, l: number): number =>
  (px[p * 4] - paletteRgb[l * 3]) ** 2 +
  (px[p * 4 + 1] - paletteRgb[l * 3 + 1]) ** 2 +
  (px[p * 4 + 2] - paletteRgb[l * 3 + 2]) ** 2

/** The nearer in color to pixel `p` of labels `a` and `b`, either of which may be none (−1). */
function nearer(scene: Scene, p: number, a: number, b: number): number {
  if (a < 0 || b < 0) return Math.max(a, b)
  return off2(scene, p, a) <= off2(scene, p, b) ? a : b
}

/** Gives each pixel of `moves` the label it names. Returns how many changed. */
function apply({ data }: LabelMap, moves: ReadonlyMap<number, number>): number {
  let moved = 0
  for (const [p, l] of moves) {
    if (l === data[p]) continue
    data[p] = l
    moved++
  }
  return moved
}

/** How much darker than the colors around it (Oklab lightness) an ink is where a line of it stands out. */
const INK_DARKER = 0.125

/** How far around a pixel those colors are read, in source pixels. */
const INK_AROUND = 2

/** Least area of the clear pixels of a line that goes back to its ink, in source pixels. */
const INK_MIN_AREA = 8

/** How many times the usual overshoot of the image's edges a pixel may lie past its region's color and be no more than that. */
const OVERSHOOT_TIMES = 2

/** How many times nearer (squared distance) a soft pixel is to the blends of an ink than to those of its own region where it belongs to the rim of a line of that ink. */
const RIM_TIMES = 2

/**
 * Gives a line back to its ink where another region holds it.
 *
 * The regions of a thin outline and of a dark fill beside it can merge under
 * the color of the fill. The pixels of the outline still show its ink: a color
 * of the image darker than every color around them (`INK_DARKER`, within
 * `INK_AROUND`), the region that holds them included, and nearer to them than
 * any of those. No edge between two of the colors reaches it: a blend of two
 * colors is no darker than the darker one. Sharpening takes the darker one past
 * its color there: a pixel no farther past than that ({@link isOvershoot}) shows
 * no ink. A color near the ink ({@link isNear}) around them counts as the same ink.
 *
 * The pixels go back in connected sets. Each needs `INK_MIN_AREA` of clear ones,
 * at most half as far from the ink as from any color around them, and no flat
 * core (`BAND_FLAT_SHARE`): the dark end of a gradient has one, a line has none.
 * Their soft rims go with them ({@link addRims}).
 */
function returnLines(scene: Scene): number {
  const { labels, paletteRgb, gradient, flatThreshold, scale } = scene
  const { width: w, height: h, data, count: k } = labels
  const n = w * h
  const lightness = Array.from(
    { length: k },
    (_, l) =>
      rgbToOklab(
        paletteRgb[l * 3] / 255,
        paletteRgb[l * 3 + 1] / 255,
        paletteRgb[l * 3 + 2] / 255,
      )[0],
  )
  /** The inks a line of which stands out on each color. */
  const inks = lightness.map((light) =>
    [...lightness.keys()].filter((c) => light - lightness[c] >= INK_DARKER),
  )
  /** How far (squared) from each color its pixels are nearer to no ink: half the way to the nearest. */
  const within2 = inks.map((cs, l) => Math.min(...cs.map((c) => gap2(paletteRgb, l, c) / 4)))
  const ink = new Int32Array(n).fill(-1)
  const clear = new Uint8Array(n)
  for (let p = 0; p < n; p++) {
    const l = data[p]
    if (l < 0) continue
    let least = off2(scene, p, l)
    if (least <= within2[l]) continue
    let around: number[] | null = null
    for (const c of inks[l]) {
      const off = off2(scene, p, c)
      if (off >= least) continue
      around ??= labelsWithin(labels, p, Math.round(INK_AROUND * scale))
      const others = around.filter((b) => b === l || !isNear(paletteRgb, b, c))
      if (others.some((b) => !inks[b].includes(c) || off2(scene, p, b) <= off)) continue
      if (others.some((b) => b !== l && isOvershoot(scene, p, l, b))) continue
      ink[p] = c
      clear[p] = others.every((b) => off2(scene, p, b) >= 4 * off) ? 1 : 0
      least = off
    }
  }
  const moves = new Map<number, number>()
  const read = new Uint8Array(n)
  for (let s = 0; s < n; s++) {
    if (ink[s] < 0 || read[s] === 1) continue
    read[s] = 1
    const line = [s]
    for (const p of line) {
      eachNeighbor(labels, p, (q) => {
        if (read[q] === 1 || ink[q] !== ink[s]) return
        read[q] = 1
        line.push(q)
      })
    }
    let sure = 0
    let flat = 0
    for (const p of line) {
      sure += clear[p]
      if (gradient[p] < flatThreshold) flat++
    }
    if (sure < INK_MIN_AREA * scale * scale || flat > BAND_FLAT_SHARE * line.length) continue
    for (const p of line) moves.set(p, ink[s])
  }
  addRims(scene, moves, ink)
  return apply(labels, moves)
}

/**
 * How far past the color of label `own` pixel `p` lies, seen from that of `other`,
 * as a share of the distance between the two: negative short of it.
 */
function pastOwn(
  px: Uint8ClampedArray,
  p: number,
  paletteRgb: Uint8Array,
  own: number,
  other: number,
): number {
  let past = 0
  for (let m = 0; m < 3; m++) {
    const o = paletteRgb[own * 3 + m]
    past += (px[p * 4 + m] - o) * (o - paletteRgb[other * 3 + m])
  }
  return past / gap2(paletteRgb, own, other)
}

/**
 * Whether the color of pixel `p` is that of label `own` taken past it by the
 * image's sharpening, at an edge with `other`: on the line through the two
 * colors, cut to the bytes, at most `OVERSHOOT_TIMES` as far as the image's edges
 * usually go.
 */
function isOvershoot(scene: Scene, p: number, own: number, other: number): boolean {
  const { px, paletteRgb, overshoot } = scene
  const past = pastOwn(px, p, paletteRgb, own, other)
  if (past <= 0 || past > OVERSHOOT_TIMES * overshoot) return false
  let off = 0
  for (let m = 0; m < 3; m++) {
    const o = paletteRgb[own * 3 + m]
    off += (px[p * 4 + m] - clamp(o + past * (o - paletteRgb[other * 3 + m]), 0, 255)) ** 2
  }
  return off <= edgeReach2(scene, gap2(paletteRgb, own, other))
}

/**
 * Adds the soft rims of the lines in `moves`, `ink` holding the ink of each of
 * their pixels: from a line outward, no farther than `INK_AROUND`, the pixels of
 * the region that held it which are a rim of the ink ({@link isRimOf}).
 */
function addRims(scene: Scene, moves: Map<number, number>, ink: Int32Array): void {
  const { labels, scale } = scene
  const { data } = labels
  let front = [...moves.keys()]
  for (let step = 0; step < INK_AROUND * scale; step++) {
    const next: number[] = []
    for (const p of front) {
      eachNeighbor(labels, p, (q) => {
        if (moves.has(q) || data[q] !== data[p] || !isRimOf(scene, q, ink[p])) return
        ink[q] = ink[p]
        moves.set(q, ink[p])
        next.push(q)
      })
    }
    front = next
  }
}

/**
 * Whether pixel `p` lies on an edge between `ink` and another color around it,
 * `RIM_TIMES` nearer to their blends than to any of its own region's.
 */
function isRimOf(scene: Scene, p: number, ink: number): boolean {
  const { px, labels, paletteRgb, scale } = scene
  const own = labels.data[p]
  const others = labelsWithin(labels, p, Math.round(INK_AROUND * scale)).filter(
    (l) => l !== own && l !== ink,
  )
  const nearest = Math.min(
    ...[ink, ...others].map((l) => blendOf(px, p, paletteRgb, own, l).resid2),
  )
  return others.some((l) => {
    const { resid2 } = blendOf(px, p, paletteRgb, ink, l)
    return RIM_TIMES * resid2 < nearest && resid2 <= edgeReach2(scene, gap2(paletteRgb, ink, l))
  })
}

/** The labels found within `r` of pixel `p` (a square). */
function labelsWithin({ width: w, height: h, data }: LabelMap, p: number, r: number): number[] {
  const x = p % w
  const y = (p - x) / w
  const met: number[] = []
  for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) {
    for (let xx = Math.max(0, x - r); xx <= Math.min(w - 1, x + r); xx++) {
      const l = data[yy * w + xx]
      if (l >= 0 && !met.includes(l)) met.push(l)
    }
  }
  return met
}

/** Least share of a thin piece's pixels that lie on an edge between two others for all of it to be that edge. */
const EDGE_PIECE_SHARE = 0.8

/**
 * Hands the pixels of an edge between two regions back from a third one that
 * holds them.
 *
 * A soft pixel lies on such an edge when the shorter way across its own region
 * is at most `BAND_MAX_WIDTH` source pixels long, leads from one region to
 * another, and the pixel is a blend of those two ({@link edgeReach2}). It goes
 * to the one that covers half of it or more, in two cases:
 *
 * - A thin piece ({@link isThin}) is nothing but edge: `EDGE_PIECE_SHARE` of its
 *   pixels are such blends and it has no flat core (`BAND_FLAT_SHARE`). All of it
 *   goes ({@link movePiece}) where it is as steep as a soft edge ({@link isSteep}),
 *   none of it where it is flatter. The piece may run between several pairs of
 *   regions, one after the other. A thicker one is left to
 *   {@link dissolveBlendBands}.
 * - A cluster of such pixels, where the region is a hair wide, from which it goes
 *   on in one place at most: a spur along the edge, a speck. A line that goes on
 *   at both ends is one line that thins out — unless the cluster is an edge as
 *   plain as any ({@link isPlainEdge}), with a line at each end of it. The
 *   cluster grows from the two regions: a pixel is in it when it touches the one
 *   it goes to, or another pixel of it. A pixel is its own region's rim, and no
 *   part of a cluster, unless a blend of the two explains it `RIM_TIMES` better
 *   than one of its own region and either of them — except where the region's
 *   color is itself a blend of the two, clear of both, as every pixel of their
 *   edge then is.
 */
function returnEdgePixels(scene: Scene): number {
  const { px, labels, paletteRgb, gradient, flatThreshold, scale } = scene
  const { data } = labels
  const n = data.length
  const ways = waysAcross(labels)
  /** The side that covers most of each edge pixel. */
  const side = new Int32Array(n).fill(-1)
  const rim = new Uint8Array(n)
  for (let p = 0; p < n; p++) {
    const l = data[p]
    if (l < 0 || gradient[p] < flatThreshold || ways.length[p] > BAND_MAX_WIDTH * scale) continue
    const a = Math.min(ways.a[p], ways.b[p])
    const b = Math.max(ways.a[p], ways.b[p])
    if (a < 0 || a === b) continue
    const { t, resid2 } = blendOf(px, p, paletteRgb, a, b)
    const reach2 = edgeReach2(scene, gap2(paletteRgb, a, b))
    if (t < 0 || resid2 > reach2) continue
    side[p] = t >= 0.5 ? a : b
    const clear = Math.min(gap2(paletteRgb, l, a), gap2(paletteRgb, l, b)) > reach2
    if (clear && paletteBlend(paletteRgb, l, a, b).resid2 <= reach2) continue
    const own = Math.min(
      blendOf(px, p, paletteRgb, l, a).resid2,
      blendOf(px, p, paletteRgb, l, b).resid2,
    )
    if (own < RIM_TIMES * resid2) rim[p] = 1
  }
  const moves = new Map<number, number>()
  const pieces = piecesOf(labels)
  const { members, start } = pieces
  for (let id = 0; id < pieces.border.length; id++) {
    const pixels = members.subarray(start[id], start[id + 1])
    const edge = Array.from(pixels.filter((p) => side[p] >= 0))
    if (edge.length < EDGE_PIECE_SHARE * pixels.length) continue
    if (flatShare(scene, pieces, id) > BAND_FLAT_SHARE || !isThin(scene, pixels)) continue
    const ends = (p: number): [number, number] => [ways.a[p], ways.b[p]]
    if (isSteep(px, labels, paletteRgb, edge, ends, scene.slope)) {
      movePiece(scene, edge, ways, moves)
    }
    for (const p of edge) side[p] = -1
  }
  returnClusters(scene, ways, side, rim, moves)
  return apply(labels, moves)
}

/** The slopes ({@link slopeAcross}) that `pixels` show between the two ends of their ways. */
const slopesOf = (
  { px, labels, paletteRgb }: Scene,
  pixels: readonly number[],
  ways: Ways,
): number[] =>
  pixels.flatMap((p) => slopeAcross(px, labels, paletteRgb, p, ways.a[p], ways.b[p]) ?? [])

/**
 * Moves a whole piece to the regions it is the edge between, `edge` being its
 * pixels that lie on one: each pixel to the nearer in color of the two that the
 * nearest of `edge`, through the piece, lies between.
 */
function movePiece(
  scene: Scene,
  edge: readonly number[],
  ways: Ways,
  moves: Map<number, number>,
): void {
  const { labels } = scene
  /** The pixel of `edge` each one is read with. */
  const from = new Map(edge.map((p) => [p, p]))
  for (const [p, e] of from) {
    moves.set(p, nearer(scene, p, ways.a[e], ways.b[e]))
    eachNeighbor(labels, p, (q) => {
      if (labels.data[q] === labels.data[p] && !from.has(q)) from.set(q, e)
    })
  }
}

/** The second case of {@link returnEdgePixels}: its clusters, moved each pixel to its `side`. */
function returnClusters(
  scene: Scene,
  ways: Ways,
  side: Int32Array,
  rim: Uint8Array,
  moves: Map<number, number>,
): void {
  const { labels, scale } = scene
  const { width: w, data } = labels
  const n = data.length
  /** 1 in the pixels the two regions reach, 2 once their cluster is read. */
  const reached = new Uint8Array(n)
  const isHair = (p: number): boolean =>
    side[p] >= 0 && rim[p] === 0 && ways.length[p] <= HAIR_WIDTH * scale
  const front: number[] = []
  for (let p = 0; p < n; p++) {
    if (!isHair(p) || !touches(labels, p, side[p])) continue
    reached[p] = 1
    front.push(p)
  }
  for (const p of front) {
    eachNeighbor(labels, p, (q) => {
      if (reached[q] === 1 || data[q] !== data[p] || !isHair(q)) return
      reached[q] = 1
      front.push(q)
    })
  }
  for (const s of front) {
    if (reached[s] === 2) continue
    reached[s] = 2
    const cluster = [s]
    const beyond = new Set<number>()
    for (const p of cluster) {
      eachNeighbor(labels, p, (q) => {
        if (data[q] !== data[s] || reached[q] === 2) return
        if (reached[q] === 0) {
          beyond.add(q)
          return
        }
        reached[q] = 2
        cluster.push(q)
      })
    }
    if (placesOf(beyond, w) > 1 && !isPlainEdge(scene, cluster, ways)) continue
    for (const p of cluster) moves.set(p, side[p])
  }
}

/** Least length, in source pixels, at which a cluster is read by its slope. */
const EDGE_RUN = 24

/** Least slope of such a cluster, as a share of the usual one of the image's edges. */
const EDGE_STEEPNESS = 0.8

/**
 * Whether a cluster is an edge between two regions with nothing in between: it
 * runs at least `EDGE_RUN` along them, and the color changes across it nearly as
 * fast as across the image's plain edges ({@link slopeAcross}, its median). A
 * line there, in whatever color, would take the way from one to the other longer.
 */
function isPlainEdge(scene: Scene, cluster: readonly number[], ways: Ways): boolean {
  const { width: w } = scene.labels
  const span = (at: (p: number) => number): number => {
    let least = Infinity
    let most = -Infinity
    for (const p of cluster) {
      least = Math.min(least, at(p))
      most = Math.max(most, at(p))
    }
    return most - least + 1
  }
  const run = Math.hypot(
    span((p) => p % w),
    span((p) => Math.floor(p / w)),
  )
  if (run < EDGE_RUN * scene.scale) return false
  const slopes = slopesOf(scene, cluster, ways)
  return slopes.length > 0 && medianOf(slopes) >= EDGE_STEEPNESS * scene.slope
}

/** How many separate places (8-connected) `pixels` form, in an image `w` wide. */
function placesOf(pixels: Iterable<number>, w: number): number {
  const left = new Set(pixels)
  let places = 0
  for (const s of pixels) {
    if (!left.delete(s)) continue
    places++
    const queue = [s]
    for (let p = queue.pop(); p !== undefined; p = queue.pop()) {
      const x = p % w
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (x + dx < 0 || x + dx >= w) continue
          const q = p + dy * w + dx
          if (left.delete(q)) queue.push(q)
        }
      }
    }
  }
  return places
}

/**
 * Largest share of a soft piece that may run beside an ink — the ink at one end
 * of its pixels' shorter way, or no way, the image ending there — for the piece
 * to go on from it: a stroke meets the line it goes on from at an end, a rim
 * lies along it.
 */
const STROKE_BESIDE = 0.5

/** Least share of a soft piece's pixels that are blends of the ink and the fields beside them. */
const STROKE_EXPLAINED = 0.8

/** Steps between the two fields beside a pixel at which the field it is blended with is tried. */
const FIELD_STEPS = 4

/**
 * How a stroke that thins out reads along its length: the ink's coverage falls
 * by `TAPER_FALL` from its first third to its last, the ink covers `TAPER_COVER`
 * of it on average — less is a shade the line runs into — and `TAPER_STRAND` of
 * the way it is one strand, and so is what the ink covers half of: a piece that
 * goes around an outline, or branches, is no end of a line, nor is a dark grain.
 */
const TAPER_FALL = 0.25
const TAPER_COVER = 0.25
const TAPER_STRAND = 0.9

/**
 * Coverage a stroke of a line's ink holds along its length: the median of the
 * most covered pixel at each source pixel of the way.
 */
const LINE_COVER = 0.75

/**
 * What makes the ink a line where a stroke goes on from it: the pieces it
 * belongs to are at most `LINE_WIDTH` source pixels wide on average and hold
 * `LINE_TIMES` the stroke's area. A stroke that meets a dark fill is a line of
 * its own color.
 */
const LINE_WIDTH = 12
const LINE_TIMES = 3

/** A soft piece read as a stroke of an ink it goes on from. */
interface Stroke {
  ink: number
  /** The ink's coverage of each of the piece's pixels, and its median along the way. */
  cover: Float64Array
  level: number
  /** Whether it thins out, rather than hold the ink all along. */
  tapers: boolean
}

/**
 * Gives the soft end of a line back to the line.
 *
 * Where a line thins out, or is too thin for any pixel to reach its full ink,
 * its pixels are blends of the ink and the fields beside it, and the region the
 * flood grew there has their mean for a color: the line goes on in a washed-out
 * piece. Such a piece is thin (`BAND_MAX_WIDTH`), has no flat core
 * (`BAND_FLAT_SHARE`) and goes on from a region, its ink, which it does not run
 * beside (`STROKE_BESIDE`); `STROKE_EXPLAINED` of its pixels are blends of that
 * ink and the fields at the ends of their shortest way, and so is their mean
 * ({@link meanReach2Of}). Read away from the ink, one source pixel after another,
 * it
 *
 * - thins out (`TAPER_FALL`, `TAPER_COVER`, `TAPER_STRAND`): each pixel goes to
 *   the ink where the ink covers half of it, else to the field nearer in color,
 *   so the line ends where it does in the image;
 * - or holds the ink all along (`LINE_COVER`), is a line nearly everywhere
 *   ({@link isThin}) and the ink is a line there (`LINE_WIDTH`): the whole piece is
 *   the line's.
 *
 * Of several such inks, the one that covers most of the piece takes it. A thin
 * line in a color of its own stays, unless that color is near enough to the ink
 * to be read as the ink's own soft line.
 */
function joinSoftPieces(scene: Scene): number {
  const { labels, scale } = scene
  const ways = waysAcross(labels)
  const pieces = piecesOf(labels)
  const moves = new Map<number, number>()
  const steps = new Int32Array(labels.data.length).fill(-1)
  for (let id = 0; id < pieces.border.length; id++) {
    if (meanWidth(pieces, id, scale) > BAND_MAX_WIDTH) continue
    if (flatShare(scene, pieces, id) > BAND_FLAT_SHARE) continue
    const pixels = pieces.members.subarray(pieces.start[id], pieces.start[id + 1])
    let best: Stroke | null = null
    for (const ink of neighborsOf(labels, pixels)) {
      const stroke = readStroke(scene, ways, pixels, ink, steps)
      if (stroke === null || (best !== null && stroke.level <= best.level)) continue
      const joins =
        stroke.level >= LINE_COVER && isLine(scene, pieces, pixels, ink) && isThin(scene, pixels)
      if (stroke.tapers || joins) best = stroke
    }
    if (best === null) continue
    const { ink, cover, tapers } = best
    for (let j = 0; j < pixels.length; j++) {
      const p = pixels[j]
      const [a, b] = fieldsOf(ways, p, ink)
      moves.set(p, !tapers || cover[j] >= 0.5 ? ink : nearer(scene, p, a, b))
    }
  }
  return apply(labels, moves)
}

/** The labels a piece touches. */
function neighborsOf(labels: LabelMap, pixels: Int32Array): Set<number> {
  const { data } = labels
  const own = data[pixels[0]]
  const met = new Set<number>()
  for (const p of pixels) {
    eachNeighbor(labels, p, (q) => {
      if (data[q] >= 0 && data[q] !== own) met.add(data[q])
    })
  }
  return met
}

/** The two fields a pixel of a stroke of `ink` is blended with: the ends of its shorter way, one of them twice where the other is the ink or none. */
function fieldsOf(ways: Ways, p: number, ink: number): [number, number] {
  const a = ways.a[p] === ink ? -1 : ways.a[p]
  const b = ways.b[p] === ink ? -1 : ways.b[p]
  return [a < 0 ? b : a, b < 0 ? a : b]
}

/** The mean of `values`. */
const meanOf = (values: Float64Array): number => values.reduce((t, v) => t + v, 0) / values.length

/**
 * Reads a piece as a stroke of `ink`, or null where it runs beside it or its
 * pixels are no blends of it. `steps` is scratch, −1 in every pixel between calls.
 */
function readStroke(
  scene: Scene,
  ways: Ways,
  pixels: Int32Array,
  ink: number,
  steps: Int32Array,
): Stroke | null {
  const { px, labels, scale } = scene
  const { width: w, data } = labels
  const size = pixels.length
  const own = data[pixels[0]]
  let beside = 0
  for (const p of pixels) {
    if (ways.length[p] === Infinity || ways.a[p] === ink || ways.b[p] === ink) beside++
  }
  if (beside > STROKE_BESIDE * size) return null
  const cover = new Float64Array(size)
  const off = [0, 0, 0]
  let explained = 0
  let apart = 0
  for (let j = 0; j < size; j++) {
    const p = pixels[j]
    const [a, b] = fieldsOf(ways, p, ink)
    const { t, resid2, apart2, color } = inkBlend(scene, p, ink, a, b)
    cover[j] = t
    if (resid2 <= edgeReach2(scene, apart2)) explained++
    // Not enough of them, were all the ones to come blends.
    if (explained + size - 1 - j < STROKE_EXPLAINED * size) return null
    apart += Math.sqrt(apart2) / size
    for (let m = 0; m < 3; m++) off[m] += (px[p * 4 + m] - color[m]) / size
  }
  if (off[0] ** 2 + off[1] ** 2 + off[2] ** 2 > meanReach2Of(apart ** 2)) return null
  const inked = new Set(pixels.filter((_, j) => cover[j] >= 0.5))
  // The way from the ink: each round of `front` is one working pixel farther.
  let front = Array.from(pixels.filter((p) => touches(labels, p, ink)))
  for (const p of front) steps[p] = 0
  let far = 0
  let single = 0
  while (front.length > 0) {
    far++
    const dark = front.filter((p) => inked.has(p))
    if (placesOf(front, w) === 1 && placesOf(dark, w) <= 1) single++
    const next: number[] = []
    for (const p of front) {
      eachNeighbor(labels, p, (q) => {
        if (data[q] !== own || steps[q] >= 0) return
        steps[q] = far
        next.push(q)
      })
    }
    front = next
  }
  const peaks = new Float64Array(Math.floor((far - 1) / scale) + 1)
  for (let j = 0; j < size; j++) {
    const at = Math.floor(steps[pixels[j]] / scale)
    peaks[at] = Math.max(peaks[at], cover[j])
    steps[pixels[j]] = -1
  }
  const third = Math.max(1, Math.floor(peaks.length / 3))
  const head = meanOf(peaks.subarray(0, third))
  const tail = meanOf(peaks.subarray(peaks.length - third))
  return {
    ink,
    cover,
    level: peaks.toSorted()[(peaks.length - 1) >> 1],
    tapers:
      single >= TAPER_STRAND * far && head - tail >= TAPER_FALL && meanOf(cover) >= TAPER_COVER,
  }
}

/** A pixel read as an ink over a field. */
interface InkBlend {
  /** How much of the pixel the ink covers. */
  t: number
  /** The blend, and how far off it the pixel lies (sRGB levels²). */
  color: [number, number, number]
  resid2: number
  /** Squared distance between the ink and the field. */
  apart2: number
}

/**
 * The blend of `ink` over a mix of the two fields nearest to pixel `p`. A pixel
 * with no field beside it can only be ink, whole.
 */
function inkBlend(scene: Scene, p: number, ink: number, a: number, b: number): InkBlend {
  const { px, paletteRgb } = scene
  const pr = px[p * 4]
  const pg = px[p * 4 + 1]
  const pb = px[p * 4 + 2]
  const ir = paletteRgb[ink * 3]
  const ig = paletteRgb[ink * 3 + 1]
  const ib = paletteRgb[ink * 3 + 2]
  const best: InkBlend = { t: 1, color: [ir, ig, ib], resid2: off2(scene, p, ink), apart2: 0 }
  if (a < 0) return best
  best.resid2 = Infinity
  for (let k = a === b ? FIELD_STEPS : 0; k <= FIELD_STEPS; k++) {
    const u = k / FIELD_STEPS
    const fr = u * paletteRgb[a * 3] + (1 - u) * paletteRgb[b * 3]
    const fg = u * paletteRgb[a * 3 + 1] + (1 - u) * paletteRgb[b * 3 + 1]
    const fb = u * paletteRgb[a * 3 + 2] + (1 - u) * paletteRgb[b * 3 + 2]
    const { t, resid2 } = project(pr, pg, pb, ir, ig, ib, fr, fg, fb)
    if (t < 0 || resid2 >= best.resid2) continue
    best.t = t
    best.color = [fr + t * (ir - fr), fg + t * (ig - fg), fb + t * (ib - fb)]
    best.resid2 = resid2
    best.apart2 = (ir - fr) ** 2 + (ig - fg) ** 2 + (ib - fb) ** 2
  }
  return best
}

/** Whether `ink` is a line where the piece of `pixels` goes on from it (`LINE_WIDTH`). */
function isLine(
  { labels, scale }: Scene,
  pieces: Pieces,
  pixels: Int32Array,
  ink: number,
): boolean {
  const met = new Set<number>()
  for (const p of pixels) {
    eachNeighbor(labels, p, (q) => {
      if (labels.data[q] === ink) met.add(pieces.of[q])
    })
  }
  let area = 0
  let border = 0
  for (const id of met) {
    area += pieces.start[id + 1] - pieces.start[id]
    border += pieces.border[id]
  }
  return area >= LINE_TIMES * pixels.length && 2 * area <= LINE_WIDTH * scale * border
}

/**
 * Farthest (sRGB levels²) a pixel where three regions meet may lie from the
 * blends of their colors: compression smears the chroma of all three over it.
 */
const JUNCTION_REACH2 = 40 * 40

/**
 * Least squared sine of the angle two colors make seen from the third for the
 * three to be told apart in a blend: nearer to one line, a share of one of them
 * reads as shares of the other two.
 */
const JUNCTION_SPREAD = 0.1

/**
 * Gives each soft pixel where three regions or more meet — within a source pixel
 * of it — to the one that covers most of it: its color is read as the blend of
 * its own region's and two others' (of the three most present around it) that
 * comes nearest, and it goes to the largest share of the three where it touches
 * that region. A border moves by a source pixel at most, a working pixel a round.
 */
function settleJunctions(scene: Scene): number {
  const { px, labels, paletteRgb } = scene
  return settleBorders(scene, scene.scale, (moves, p, around, times) => {
    if (around.length < 3) return
    const l = labels.data[p]
    const others = around
      .map((label, i) => ({ label, n: times[i] }))
      .filter(({ label }) => label !== l)
      .toSorted((s, t) => t.n - s.n || s.label - t.label)
      .slice(0, 3)
    let least = JUNCTION_REACH2
    let to = l
    for (let i = 0; i < others.length; i++) {
      for (let j = i + 1; j < others.length; j++) {
        const trio = [l, others[i].label, others[j].label]
        const blend = blendOfThree(px, p, paletteRgb, trio)
        if (blend === null || blend.resid2 >= least) continue
        least = blend.resid2
        to = trio[blend.shares.indexOf(Math.max(...blend.shares))]
      }
    }
    if (to !== l && touches(labels, p, to)) moves.set(p, to)
  })
}

/** Source pixels a border between two regions may be off, and move. */
const SIDE_REACH = 2

/**
 * Least slope at which half coverage tells where a border runs, as a share of the
 * usual one of the image's edges: on a tone the drawing holds between the two
 * colors it follows the grain.
 */
const SIDE_STEEPNESS = 0.25

/**
 * Gives each soft pixel on the border of two regions, no third within a source
 * pixel of it, to the other one where that covers more than half of it: the
 * pixel is a blend of the two ({@link edgeReach2}), on no level stretch between
 * them (`SIDE_STEEPNESS`). A border moves by `SIDE_REACH` at most, a working pixel
 * a round.
 *
 * An island too small to reach its full color covers less than half of most of
 * its pixels: one that would no longer be drawn stays as it was
 * ({@link restoreIslands}).
 */
function settleSides(scene: Scene): number {
  const { px, labels, paletteRgb, scale, slope } = scene
  const before = labels.data.slice()
  const pieces = piecesOf(labels)
  const moved = settleBorders(scene, SIDE_REACH * scale, (moves, p, around, _times, open) => {
    if (around.length !== 2 || open) return
    const l = labels.data[p]
    const other = around[0] === l ? around[1] : around[0]
    const { t, resid2 } = blendOf(px, p, paletteRgb, other, l)
    if (t <= 0.5 || resid2 > edgeReach2(scene, gap2(paletteRgb, other, l))) return
    const steep = slopeAcross(px, labels, paletteRgb, p, other, l)
    if (steep !== null && slope !== Infinity && steep < SIDE_STEEPNESS * slope) return
    moves.set(p, other)
  })
  return moved - restoreIslands(scene, before, pieces)
}

/**
 * Gives their pixels back to the islands that are no longer drawn: the `pieces`
 * of the labels `before` that lie in one region, and had `minArea` pixels or more
 * of which fewer are left. Returns how many go back.
 */
function restoreIslands({ labels, minArea }: Scene, before: Int32Array, pieces: Pieces): number {
  const { data } = labels
  const { members, start, border } = pieces
  let restored = 0
  for (let id = 0; id < border.length; id++) {
    const pixels = members.subarray(start[id], start[id + 1])
    const own = before[pixels[0]]
    const lost = pixels.filter((p) => data[p] !== own)
    if (pixels.length < minArea || pixels.length - lost.length >= minArea) continue
    const around = new Set<number>()
    for (const p of pixels) {
      eachNeighbor(labels, p, (q) => {
        if (before[q] !== own) around.add(before[q])
      })
    }
    if (around.size > 1) continue
    for (const p of lost) data[p] = own
    restored += lost.length
  }
  return restored
}

/** What tells the soft pixels of the regions. */
type SoftPixels = Pick<Scene, 'labels' | 'gradient' | 'flatThreshold' | 'scale'>

/** Reads one soft border pixel of {@link settleBorders} and may put it in `moves`. */
type BorderReader = (
  moves: Map<number, number>,
  p: number,
  /** The labels within a source pixel of it, its own included, and how many pixels carry each. */
  around: number[],
  times: number[],
  /** Whether some of those pixels lie in no region. */
  open: boolean,
) => void

/**
 * Calls `read` on every soft pixel at the border of its region and applies the
 * moves it makes, up to `rounds` times over.
 */
function settleBorders(
  { labels, gradient, flatThreshold, scale }: SoftPixels,
  rounds: number,
  read: BorderReader,
): number {
  const { width: w, height: h, data } = labels
  const r = Math.round(scale)
  const around: number[] = []
  const times: number[] = []
  let moved = 0
  for (let round = 0; round < rounds; round++) {
    const moves = new Map<number, number>()
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x
        const l = data[p]
        if (l < 0 || gradient[p] < flatThreshold) continue
        const inside =
          (x === 0 || data[p - 1] === l) &&
          (x === w - 1 || data[p + 1] === l) &&
          (y === 0 || data[p - w] === l) &&
          (y === h - 1 || data[p + w] === l)
        if (inside) continue
        around.length = 0
        times.length = 0
        let open = false
        for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) {
          for (let xx = Math.max(0, x - r); xx <= Math.min(w - 1, x + r); xx++) {
            const q = data[yy * w + xx]
            if (q < 0) {
              open = true
              continue
            }
            const at = around.indexOf(q)
            if (at >= 0) times[at]++
            else {
              around.push(q)
              times.push(1)
            }
          }
        }
        read(moves, p, around, times, open)
      }
    }
    const m = apply(labels, moves)
    if (m === 0) break
    moved += m
  }
  return moved
}

/**
 * How far off the blends of its two sides, as a share of the distance between
 * them, most pixels of an image's soft edges lie where compression smeared their
 * chroma. A rasterizer's edge is such a blend up to its rounding.
 */
const SMEARED_EDGES = 0.01

/**
 * How far past its color, as a share of the distance between the two, a fill must
 * have room to go in every channel for its edge to tell the overshoot: black and
 * white show none.
 */
const OVERSHOOT_ROOM = 0.1

/**
 * Least share of the way past its region's color that a line still goes a source
 * pixel further in: what sharpening adds beside an edge fades.
 */
const OVERSHOOT_HOLDS = 0.9

/** The label at (`x`, `y`), -1 outside the image. */
const labelAt = ({ width, height, data }: LabelMap, x: number, y: number): number =>
  x >= 0 && y >= 0 && x < width && y < height ? data[y * width + x] : -1

/** Whether a fill of label `own` has that room past its color, away from label `other`'s. */
function hasRoom(paletteRgb: Uint8Array, own: number, other: number): boolean {
  for (let m = 0; m < 3; m++) {
    const o = paletteRgb[own * 3 + m]
    const past = o + OVERSHOOT_ROOM * (o - paletteRgb[other * 3 + m])
    if (past < 0 || past > 255) return false
  }
  return true
}

/**
 * How far past its color sharpening takes the region `own` at pixel `p` of its
 * border with `other` ({@link pastOwn}): as far as `p` goes, or the pixel of the
 * region a source pixel, `r` working ones, further from `other` where that is
 * more, and no way where the next one in holds it (`OVERSHOOT_HOLDS`), as a line
 * drawn along the border does.
 */
function overshootAt(
  px: Uint8ClampedArray,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  p: number,
  own: number,
  other: number,
  r: number,
): number {
  const { width: w } = labels
  const x = p % w
  const y = (p - x) / w
  const border = pastOwn(px, p, paletteRgb, own, other)
  let past = border
  let further = 0
  for (let k = 0; k < 4; k++) {
    const dx = k === 0 ? 1 : k === 1 ? -1 : 0
    const dy = k === 2 ? 1 : k === 3 ? -1 : 0
    if (labelAt(labels, x - dx, y - dy) !== other) continue
    if (labelAt(labels, x + r * dx, y + r * dy) !== own) continue
    const step = r * (dy * w + dx)
    const at = pastOwn(px, p + step, paletteRgb, own, other)
    if (at <= past) {
      if (past === border) further = Math.max(further, at)
      continue
    }
    past = at
    const holds = labelAt(labels, x + 2 * r * dx, y + 2 * r * dy) === own
    further = holds ? pastOwn(px, p + 2 * step, paletteRgb, own, other) : 0
  }
  return further >= OVERSHOOT_HOLDS * past ? 0 : past
}

/**
 * What the image's plain edges are like, read in the soft pixels on the border of
 * two regions with no third within a source pixel. They are smeared where more
 * than half of those pixels lie farther than `SMEARED_EDGES` from the blends of
 * the two; their usual slope is the median one, and so is their overshoot
 * ({@link overshootAt}). Fills nearer than `NEAR_FILLS` are left out:
 * rounding is a good part of the distance between them. The parameters are those
 * of {@link settleSoftEdges}; `labels` stays as it is.
 */
export function readEdges(
  { data: px }: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  gradient: Float32Array,
  flatThreshold: number,
  scale = 1,
): Edges {
  let read = 0
  let off = 0
  const slopes: number[] = []
  const pasts: number[] = []
  const r = Math.round(scale)
  settleBorders(
    { labels, gradient, flatThreshold, scale },
    1,
    (_moves, p, around, _times, open) => {
      if (around.length !== 2 || open) return
      const [a, b] = around
      if (isNear(paletteRgb, a, b)) return
      const { resid2 } = blendOf(px, p, paletteRgb, a, b)
      read++
      if (resid2 > SMEARED_EDGES * SMEARED_EDGES * gap2(paletteRgb, a, b)) off++
      const slope = slopeAcross(px, labels, paletteRgb, p, a, b)
      if (slope !== null) slopes.push(slope)
      const own = labels.data[p]
      const other = own === a ? b : a
      if (hasRoom(paletteRgb, own, other)) {
        pasts.push(overshootAt(px, labels, paletteRgb, p, own, other, r))
      }
    },
  )
  return {
    smeared: 2 * off > read,
    slope: slopes.length > 0 ? medianOf(slopes) : Infinity,
    overshoot: pasts.length > 0 ? Math.max(0, medianOf(pasts)) : 0,
  }
}

/**
 * The blend of the colors of three labels nearest to pixel `p`: the share of
 * each and the squared distance left (sRGB levels²), or null where the three
 * colors lie too near to one line to be told apart (`JUNCTION_SPREAD`).
 */
function blendOfThree(
  px: Uint8ClampedArray,
  p: number,
  paletteRgb: Uint8Array,
  [a, b, c]: readonly number[],
): { shares: number[]; resid2: number } | null {
  // u and v are a and b seen from c, e the pixel; the shares x and y solve e = x·u + y·v.
  let uu = 0
  let vv = 0
  let uv = 0
  let ue = 0
  let ve = 0
  for (let m = 0; m < 3; m++) {
    const o = paletteRgb[c * 3 + m]
    const u = paletteRgb[a * 3 + m] - o
    const v = paletteRgb[b * 3 + m] - o
    const e = px[p * 4 + m] - o
    uu += u * u
    vv += v * v
    uv += u * v
    ue += u * e
    ve += v * e
  }
  const det = uu * vv - uv * uv
  if (det <= JUNCTION_SPREAD * uu * vv) return null
  const x = (ue * vv - ve * uv) / det
  const y = (ve * uu - ue * uv) / det
  const read = (sx: number, sy: number): { shares: number[]; resid2: number } => {
    let resid2 = 0
    for (let m = 0; m < 3; m++) {
      const o = paletteRgb[c * 3 + m]
      const q = o + sx * (paletteRgb[a * 3 + m] - o) + sy * (paletteRgb[b * 3 + m] - o)
      resid2 += (px[p * 4 + m] - q) ** 2
    }
    return { shares: [sx, sy, 1 - sx - sy], resid2 }
  }
  if (x >= 0 && y >= 0 && x + y <= 1) return read(x, y)
  // Outside the three: the nearest blend of two of them.
  const s = clamp((ue - ve - uv + vv) / (uu + vv - 2 * uv), 0, 1)
  const sides = [read(clamp(ue / uu, 0, 1), 0), read(0, clamp(ve / vv, 0, 1)), read(s, 1 - s)]
  return sides.reduce((best, side) => (side.resid2 < best.resid2 ? side : best))
}

/**
 * Noise, as a share of the distance between two near fills, that hides which of
 * the two a pixel belongs to: with less, its color can be so much of the way from
 * a fill's, in proportion, and still be that fill's.
 */
const CALM_NOISE = 0.1

/** How far the border may move, and the radius its pixels are averaged over, in source pixels. */
const CALM_DEPTH = 6
const CALM_RADIUS = 3

/**
 * Straightens the border between two near fills through compression noise.
 *
 * Where the noise is a good part of the difference between two fills
 * (`NEAR_FILLS` apart or less), each pixel's own color says little about which
 * of the two it belongs to, and their border is ragged, with islands of one
 * inside the other. There a pixel within `CALM_DEPTH` of the border goes to the
 * fill its neighborhood (`CALM_RADIUS`) is nearer to on average: the border runs
 * where the mean of the colors around it crosses halfway between the two. The
 * mean leaves out the pixels within a source pixel of a third region, or of none,
 * which are blended with it.
 *
 * A pixel only moves to a fill the noise can have taken its color from
 * (`CALM_NOISE`), so a thin line in a color near the fill beside it stays, and a
 * drawing without noise keeps its border. The noise is the standard deviation of
 * a pixel's share of the two colors, from the differences between flat pixels a
 * source pixel apart in the same fill.
 *
 * The pairs of fills are settled one after the other, in label order.
 */
function calmBorders(scene: Scene): number {
  const { px, labels, paletteRgb, gradient, flatThreshold, scale } = scene
  const { width: w, height: h, data, count: k } = labels
  const n = w * h
  const step = Math.round(scale)
  /** The pixels on the border of each pair of near fills. */
  const borders = new Map<number, number[]>()
  for (let p = 0; p < n; p++) {
    const l = data[p]
    if (l < 0) continue
    for (const q of [p % w < w - 1 ? p + 1 : -1, p + w < n ? p + w : -1]) {
      const t = q < 0 ? -1 : data[q]
      if (t < 0 || t === l || !isNear(paletteRgb, l, t)) continue
      const pair = Math.min(l, t) * k + Math.max(l, t)
      const border = borders.get(pair)
      if (border) border.push(p, q)
      else borders.set(pair, [p, q])
    }
  }
  /** Working pixels from the border at hand, −1 outside its band. */
  const depth = new Int32Array(n).fill(-1)
  /** The share of the pair's first fill in each pixel read, −1 in any other. */
  const share = new Float32Array(n).fill(-1)
  let moved = 0
  for (const pair of [...borders.keys()].toSorted((s, t) => s - t)) {
    const a = Math.floor(pair / k)
    const b = pair % k
    const within = (l: number): boolean => l === a || l === b
    const band: number[] = []
    for (const p of borders.get(pair) ?? []) {
      // An earlier pair's border can have moved over this one's.
      if (depth[p] === 0 || !within(data[p])) continue
      depth[p] = 0
      band.push(p)
    }
    for (let head = 0; head < band.length; head++) {
      const p = band[head]
      if (depth[p] >= CALM_DEPTH * scale) continue
      eachNeighbor(labels, p, (q) => {
        if (depth[q] >= 0 || !within(data[q])) return
        depth[q] = depth[p] + 1
        band.push(q)
      })
    }
    for (const p of band) {
      if (allAround(labels, p, step, within)) share[p] = blendOf(px, p, paletteRgb, a, b).t
    }
    let sum = 0
    let pairs = 0
    const isRead = (p: number): boolean => share[p] >= 0 && gradient[p] < flatThreshold
    for (const p of band) {
      if (!isRead(p)) continue
      for (const q of [(p % w) + step < w ? p + step : -1, p + step * w < n ? p + step * w : -1]) {
        if (q < 0 || data[q] !== data[p] || !isRead(q)) continue
        sum += (share[p] - share[q]) ** 2
        pairs++
      }
    }
    const reach = pairs === 0 ? 0 : Math.sqrt(sum / pairs / 2) / CALM_NOISE
    const moves = new Map<number, number>()
    for (const p of band) {
      const isA = data[p] === a
      const own = blendOf(px, p, paletteRgb, a, b).t
      if ((isA ? own : 1 - own) > reach) continue
      const mean = meanAround(share, w, h, p, CALM_RADIUS * scale)
      if (mean >= 0 && mean >= 0.5 !== isA) moves.set(p, isA ? b : a)
    }
    moved += apply(labels, moves)
    for (const p of band) {
      depth[p] = -1
      share[p] = -1
    }
  }
  return moved
}

/** Whether every pixel of the image within `r` of `p` (a square) has a label `test` holds for. */
export function allAround(
  { width: w, height: h, data }: LabelMap,
  p: number,
  r: number,
  test: (l: number) => boolean,
): boolean {
  const x = p % w
  const y = (p - x) / w
  for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) {
    for (let xx = Math.max(0, x - r); xx <= Math.min(w - 1, x + r); xx++) {
      if (!test(data[yy * w + xx])) return false
    }
  }
  return true
}

/** The mean of the values of `field` that are not negative within `r` of `p` (a disc), or −1 where there is none. */
function meanAround(field: Float32Array, w: number, h: number, p: number, r: number): number {
  const x = p % w
  const y = (p - x) / w
  let sum = 0
  let count = 0
  for (let yy = Math.max(0, Math.ceil(y - r)); yy <= Math.min(h - 1, y + r); yy++) {
    for (let xx = Math.max(0, Math.ceil(x - r)); xx <= Math.min(w - 1, x + r); xx++) {
      const v = field[yy * w + xx]
      if (v < 0 || (xx - x) ** 2 + (yy - y) ** 2 > r * r) continue
      sum += v
      count++
    }
  }
  return count === 0 ? -1 : sum / count
}

/**
 * Settles the soft edges of a finished label map: a line another region holds
 * goes back to its ink ({@link returnLines}), the pixels of an edge between two
 * regions to those two ({@link returnEdgePixels}), the soft end of a line to the
 * line ({@link joinSoftPieces}), a pixel where three regions meet
 * ({@link settleJunctions}) or on the border of two ({@link settleSides}) to the
 * one that covers most of it, and the border of two near fills runs through the
 * noise ({@link calmBorders}).
 *
 * Mutates `labels`; `paletteRgb` is the RGB bytes per label, `gradient` the
 * segmenter's per-pixel gradient magnitude and `flatThreshold` its marker bound,
 * `scale` the working pixels per source pixel, in which every length is read,
 * `minArea` the fewest working pixels a piece is drawn with, and `edges` what the
 * image's plain edges are like. Returns the number of moves, a pixel counted once
 * for each step that moves it. Deterministic.
 */
export function settleSoftEdges(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  gradient: Float32Array,
  flatThreshold: number,
  scale = 1,
  minArea = 1,
  edges = readEdges(image, labels, paletteRgb, gradient, flatThreshold, scale),
): number {
  const scene: Scene = {
    px: image.data,
    labels,
    paletteRgb,
    gradient,
    flatThreshold,
    scale,
    minArea: Math.max(1, minArea),
    ...edges,
  }
  let moved = 0
  for (const step of [
    returnLines,
    returnEdgePixels,
    joinSoftPieces,
    settleJunctions,
    settleSides,
    calmBorders,
  ]) {
    moved += step(scene)
  }
  return moved
}
