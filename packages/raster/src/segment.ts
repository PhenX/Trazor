/**
 * Region-growing color segmentation — an alternative front-end to global
 * quantization for flat art (illustrations, logos, cartoons).
 *
 * Global k-means maps every pixel to the nearest color in one palette, so an
 * anti-aliased pixel that is a mix of two flat colors (a black outline meeting
 * skin) can land on a *third* palette color and draw a hairline rim. This
 * segmenter never does that: it grows each region outward from its flat
 * interior, so a soft edge ramp is split between exactly the two regions that
 * border it — no third color can appear on a boundary.
 *
 * Pipeline (marker-controlled watershed, Meyer 1991; Vincent & Soille 1991):
 *   1. Oklab gradient magnitude per pixel.
 *   2. Flat interiors (gradient below `flatThreshold`) are the markers — one
 *      region per 4-connected component, seeded with its mean color. A marker
 *      that holds two fills of the drawing, joined across a seam whose steps
 *      all stay under the threshold, is split into them (`splitExactFills`).
 *   2b. A feature too thin to hold a flat interior (a hairline glyph like an "&",
 *      a fur stroke, a contour line) gets no marker in step 2 and would be
 *      swallowed by the flood; each such blob that is a color extreme between
 *      its sides is rescued as its own marker first (see
 *      {@link rescueMarkerlessFeatures}).
 *   3. A priority flood grows the markers over the remaining (edge/ramp) pixels,
 *      always claiming the cheapest pixel next (smallest Oklab distance to the
 *      claiming region's mean); the boundary settles on the ramp crest. A region
 *      then takes its color from its flat interior (`CORE_MIN_PIXELS`), so the
 *      rim the flood attached never tints it toward a neighbor; a thin region
 *      with no such interior (a line, a counter) takes the ink its rim blends
 *      toward, unmixed from it, and a thin stripe of the blend between two
 *      regions — a marker seeded inside a ramp — is flooded again from them
 *      (`unmixThinInks`).
 *   4. A region-adjacency-graph merge folds near-duplicate neighbors and small
 *      regions together (agglomerative, closest pair first) down to the real
 *      colors; `maxRegions` then caps the count, folding the pairs whose union
 *      costs the least total squared color error (Ward 1963) until it is met
 *      (or, with `keepVisibleColors`, until the cheapest fold left would show,
 *      within its ceiling (`visibleCeiling`: twice the budget, 64 for a
 *      budget of 24 and more); the fills step 2 split apart raise the budget
 *      by as many, within that same bound).
 *   5. The flood claims each pixel for the cheapest region already touching it,
 *      so a third region that reaches a seam from one end — its color nearer the
 *      blend than either side's — can run along it as a line a pixel wide; a
 *      seam run like that goes back to the two regions it separates
 *      (`returnSeamPixels`).
 *   6. A soft edge several pixels wide can hold a flat pixel or two, and the
 *      marker seeded there grows along the whole ramp as a band of the blend
 *      color (a rosy line between an orange field and a blue outline). A thin
 *      band like that, whose pixels are blends of the two regions it runs
 *      between and which is about as steep as the image's plain edges
 *      (`readEdges`), level nowhere, dissolves back into them; a hair that runs
 *      across one field from outline to outline, a stroke of their ink too thin
 *      to reach full coverage, goes to the outline whose ink it is
 *      (`dissolveBlendBands`).
 *   7. Each pixel of a soft edge then goes to a color that covers it: a thin
 *      outline in the color of the dark fill beside it, the specks and dashes a
 *      third fill leaves along an edge, the washed-out end of a line, a corner
 *      that pokes into the next fill, the border compression noise makes ragged
 *      between two near fills (`settleSoftEdges`).
 *   8. A region without a flat interior is painted the mean color of its inside,
 *      clear of the blends along its border (`paintInsideColors`), and a fill
 *      most of whose flat pixels carry one color that color, rather than the
 *      mean of its slight shades (`paintLeadColors`).
 *
 * Deterministic: fixed scan and neighbor order throughout, priority-queue ties
 * broken by pixel index, merge candidates ordered by (ΔE, region ids). The
 * result mirrors {@link QuantizeResult} so the engine consumes it identically.
 */
import {
  ciede2000,
  createLabelMap,
  getProfile,
  oklabToRgb,
  rgbToHex,
  rgbToLab,
  rgbToOklab,
} from '@trazor/core'
import type { BinaryMask, LabelMap, RasterImage } from '@trazor/core'
import { toOklabBuffer } from './convert'
import { dissolveBlendBands, returnSeamPixels } from './mixture'
import { representedRegions } from './represent'
import { allAround, readEdges, settleSoftEdges } from './settle'
import { unmixThinInks } from './unmix'

export interface SegmentOptions {
  /**
   * Oklab gradient magnitude below which a pixel is a flat-region interior (a
   * marker seed). Larger keeps only very flat cores as seeds.
   */
  flatThreshold?: number
  /** Merge adjacent regions whose mean Oklab ΔE is below this (perceptual distance, not squared). */
  mergeThreshold?: number
  /**
   * Size-aware merge strength, 0..1 (0 or absent ⇒ off, byte-identical to the
   * fixed `mergeThreshold`). Above 0, the merge tolerance shrinks as regions
   * grow (Statistical Region Merging, Nock & Nielsen 2004): two *small* regions
   * merge readily — an anti-alias sliver folds into its neighbor as before — but
   * two *large* regions merge only when their colors are near-identical, so
   * close-but-distinct dominant colors (a coral sun against a pink sky) are kept
   * apart instead of washing into one mean. One knob serves flat scenes and
   * clean cartoons where no single fixed threshold can.
   */
  mergeSizeBias?: number
  /** Regions smaller than this many pixels are merged into their most similar neighbor. */
  minRegionArea?: number
  /**
   * Cap on the final region count: pairs keep merging, cheapest total squared
   * color error first (Ward), until at most this many remain. 0 = no cap.
   */
  maxRegions?: number
  /**
   * Stop the `maxRegions` cap at the first fold an eye would see: when the
   * cheapest fold left joins two regions at least `CAP_VISIBLE_DE00` apart, or
   * two clean fills at least `flatThreshold` apart, neither of them a speck,
   * the cap stops and the count stays above it — never above twice
   * `maxRegions`, or `CAP_VISIBLE_LIMIT` for a budget of `CAP_RICH_BUDGET` and
   * more, past which it folds on as the hard cap does. Its folds are a prefix
   * of the hard cap's own. The colors a marker split into its fills holds
   * beyond one are the drawing's and raise the cap by as many, within that same
   * bound. Off, the cap is hard.
   */
  keepVisibleColors?: boolean
  /** Only in-mask pixels (`data[i] !== 0`) are segmented; the rest get label -1. */
  mask?: BinaryMask | null
  /**
   * Working pixels per source pixel (1 or more): the image was enlarged this
   * many times before segmenting (supersampling). The gradient is read across a
   * source pixel — an enlarged edge ramps over `scale` times the pixels, so
   * one-pixel steps would read a soft edge, or a thin line's smooth crest, as
   * flat interior — and every size and width in source pixels: a region's flat
   * core, the size-aware merge bound, the rescue's reach, an anti-aliased seam,
   * a blend band.
   */
  scale?: number
}

export interface SegmentResult {
  /** Compact labels 0..count-1; -1 for masked-out pixels. */
  labels: LabelMap
  paletteHex: string[]
  /** count * 3 bytes. */
  paletteRgb: Uint8Array
  /** Pixels per label, length count. */
  counts: Uint32Array
}

const DEFAULT_FLAT = 0.02
const DEFAULT_MERGE = 0.1
const DEFAULT_MIN_AREA = 16

/**
 * Oklab ΔE two *large* regions must be within to merge under size-aware merging
 * — the near-duplicate floor the per-region bound decays toward as |R| → ∞.
 * ~JND, matching the quantizer's `autoK` centroid-merge distance, so a genuine
 * dominant-color difference above it always survives. Two clean fills go by
 * `CLEAN_FLOOR`.
 */
const SRM_FLOOR = 0.03

/**
 * Share of in-mask pixels exactly equal to their four neighbors at which an
 * image is noise-free flat art — a vector render, where anti-aliasing touches
 * only the edges and every fill is exact.
 */
const PRISTINE_SHARE = 0.85

/**
 * Merge floor for noise-free flat art in place of `SRM_FLOOR`: a sixth of a
 * JND. Two large exact fills that far apart are two colors the drawing used
 * (two greens of a mosaic), not one fill the noise split.
 */
const PRISTINE_FLOOR = 0.005

/**
 * Source pixels of one tone, each equal to its four neighbors, a marker must
 * hold for that tone to be a fill the drawing painted: more than a compression
 * block left flat or a resampler left equal.
 */
const EXACT_FILL_MIN = 64

/**
 * Share of a region's flat core that must be exact (or lie in a fill
 * `splitExactFills` found) for the region to be a clean fill: one whose core's
 * mean is the color the drawing painted, whatever compression did elsewhere.
 */
const CLEAN_SHARE = 0.25

/**
 * Merge floor between two clean fills of an image that is not noise-free. A
 * lossy copy shifts the mean of a fill's block by half a quantization step at
 * most: under 0.005 in Oklab for 99 fills in 100 at JPEG quality 75, so that
 * two stretches of one fill lie within 0.01 of each other, and up to 0.018 at
 * quality 40, where they can stay two colors.
 */
const CLEAN_FLOOR = 0.015

/** CIEDE2000 from which two clean fills are two colors: the just noticeable difference. */
const CLEAN_DE00 = 1

/** Exact colors past which a marker is continuous tone and is not read for fills. */
const EXACT_COLORS_MAX = 512

/** Most fills one marker is split into: what a byte per pixel numbers. */
const FILLS_MAX = 255

/**
 * Valley between two peaks of a marker's exact colors, as a share of the lower
 * peak, under which they are two tones (`toneModes`). The steps of a gradient
 * hold about as many pixels each and stay one tone; the shades compression
 * leaves around two fills thin out between them.
 */
const TONE_VALLEY = 0.1

/**
 * Widest transition between two exact fills of one marker, in source pixels,
 * that is their seam: the pixels between a quarter and three quarters of the
 * way from one color to the other, 1 or 2 of an anti-aliased boundary. Across a
 * wider one a soft shape fades into its field, and the two stay one marker; so
 * do two hues of a lossy copy whose color, stored at half resolution, takes 4
 * to 8 pixels to turn from one to the other.
 */
const SEAM_MAX_RISE = 3

/**
 * Share of a marker's pixels its fills must hold for it to be split. One
 * mostly of other tones is continuous tone (the shades of a map, a gradient
 * with a flat stretch at each end): split, most of it would go back to the
 * flood, to be shared out between two of its tones.
 */
const FILL_SHARE_MIN = 0.5

/**
 * What a pixel a split marker gave up holds in the region map until the
 * flood, where it lies in a piece of `RELEASED_MIN` source pixels and more:
 * unmarked to the flood, and nothing for the rescue to seed a feature from.
 */
const RELEASED = -2

/**
 * Source pixels from which a piece a split marker gave up is left to the flood
 * alone. The rescue looks for thin features among unmarked pixels: a piece the
 * size of a fill (`EXACT_FILL_MIN`) is the seam or the shading of the fills
 * around it, which the flood shares out between them, and a smaller one can be
 * a third tone a few pixels across.
 */
const RELEASED_MIN = 64

/**
 * Scale of the merge's size term: a region's bound is `SRM_SCALE / sqrt(|R|)`
 * (Nock & Nielsen 2004), times the size bias and the supersampling factor.
 */
const SRM_SCALE = 0.5

/**
 * CIEDE2000 a rare ink represented only at its own scale (`represent.ts`, level
 * 2) must differ from a neighbor by to stay apart from it: a claw or a pupil
 * differs from the outline or the iris around it at a glance, while the handful
 * of votes a seam's overshoot or one step of soft shading gathers is for a
 * color a few units from its fill's (the steps of a shaded emoji differ by 5
 * to 10).
 */
const OWN_SCALE_DE00 = 10

/**
 * CIEDE2000 from which a fold under `keepVisibleColors` repaints a feature: two
 * flat fills this far apart read as different colors side by side (clock
 * numerals turned the brown of the hat band, a pink hand the brown of the stick
 * it holds), where the folds a budget is for trim shades of one color.
 */
const CAP_VISIBLE_DE00 = 10

/**
 * Source pixels under which a region is a speck: a fold that takes a speck
 * never stops the cap under `keepVisibleColors`, whatever its color.
 */
const CAP_SPECK_AREA = 16

/**
 * How far past its budget `keepVisibleColors` lets the count stay, as a
 * multiple of `maxRegions`: a budget stays the scale of the result (the color
 * count still follows it), while a few features that would read as repainted
 * keep their colors.
 */
const CAP_VISIBLE_HEADROOM = 2

/** Most colors `keepVisibleColors` keeps: the largest budget the settings allow. */
const CAP_VISIBLE_LIMIT = 64

/**
 * Budget from which the count may stay up to `CAP_VISIBLE_LIMIT`: the
 * illustration profile's, which the recommender gives rich color whatever the
 * drawing holds, so twice it is no measure of the drawing. A smaller budget is
 * most often the count of a clean drawing's flat colors, and the colors past
 * twice such a count are rim blends about a pixel wide.
 */
const CAP_RICH_BUDGET = getProfile('illustration').patch.paletteSize ?? Infinity

/** Most colors `keepVisibleColors` leaves under a budget of `maxRegions`. */
function visibleCeiling(maxRegions: number): number {
  if (maxRegions >= CAP_RICH_BUDGET) return Math.max(maxRegions, CAP_VISIBLE_LIMIT)
  return Math.min(CAP_VISIBLE_HEADROOM * maxRegions, CAP_VISIBLE_LIMIT)
}

/**
 * CIEDE2000 below which two regions are the same ink whatever their evidence
 * (inkvec's `SAME_INK_DE00`, the floor the quantizer's `autoK` also uses).
 */
const SAME_INK_DE00 = 1.5

/**
 * A region's palette color is the mean of its *flat interior* pixels — its core —
 * when that core can speak for it: an anti-aliased rim is a mixture of two
 * colors, and letting it into the mean tints every region toward its neighbors
 * (a coral next to a black outline darkens, a white counter inside a glyph
 * greys). The core speaks when it is at least `CORE_MIN_PIXELS` and at least
 * `CORE_MIN_SHARE` of the region: a *shaded* region — a mouth's shadow, a
 * gradient — is almost entirely non-flat (a few percent of it is flat), and its
 * flattest patch is not its color; it keeps the mean over all its pixels, as does
 * a rescued feature (no core at all). A flat region that compression has
 * roughened keeps well over a tenth flat, so the share sits between the two.
 */
const CORE_MIN_PIXELS = 4
const CORE_MIN_SHARE = 0.05

/**
 * Whether a flat core of `coreN` pixels speaks for a region of `size` pixels,
 * on a grid of `area` pixels per source pixel (supersampling).
 */
function coreSpeaks(coreN: number, size: number, area: number): boolean {
  return coreN >= CORE_MIN_PIXELS * area && coreN >= CORE_MIN_SHARE * size
}

/**
 * Thin features (a hairline glyph like an "&", a dot, a thin serif) have no flat
 * interior, so step 2 gives them no marker and the flood dissolves them into the
 * regions around them. These knobs govern rescuing such a feature as its own
 * marker before the flood (see {@link rescueMarkerlessFeatures}), without
 * disturbing genuine anti-aliased edges — which sit *between two* colors and must
 * still split.
 */
// The rescue's passes. Each carves blobs out of the unmarked web: a pixel joins a
// growing blob while within `coherence` (Oklab ΔE) of the blob's *running mean*.
// Anti-aliasing/compression 4-connects every edge in the image into one web, and
// a soft rim (navy → teal → blue) is a chain of small steps, so a step-to-step
// bound would drift right across it; bounding to the mean instead keeps a blob
// color-tight — a glyph's strokes come out as one near-uniform blob, cut off
// where the rim begins.
//
// The first pass stops at the rim's first pixel: for a mid-grey stroke on paper
// the rim sits ≈0.07 away at 80 % coverage, ≈0.13 at 60 % and ≈0.19 at 45 %, and
// a blob that takes those pixels in dilutes the extreme share measured below
// under RESCUE_ENCLOSURE for any stroke only a few pixels wide, so the flood then
// dissolves the stroke into its field. 0.1 keeps the blob to the stroke's own
// pixels (≥ ~70 % coverage). A feature whose anti-aliasing spreads its ink over
// 20–95 % coverage — a dot, a hairline a pixel wide — has few such pixels and
// breaks into specks under the minimum area, so the second pass carves what the
// first left unmarked at 0.2. A hairline at a shallow slope is broken even there:
// its darkest runs meet only at their corners (a digital line is 8-connected), so
// the third pass also grows across corners. It comes last because a dot grown
// across its corners takes in its own rim and reads as a mixture of dot and
// field; rescued by then, the dot is a marker, and — like a stroke's after the
// first pass — its rim, a mixture of it and the paper, fails the extreme test and
// is left to the flood.
const RESCUE_PASSES: readonly { coherence: number; diagonal: boolean }[] = [
  { coherence: 0.1, diagonal: false },
  { coherence: 0.2, diagonal: false },
  { coherence: 0.2, diagonal: true },
]
// Farthest a pixel looks, in each of the four directions and over any unmarked
// pixel, for the marker on that side (the field). Only a feature's own rim lies
// between it and its field; anything farther has no field to be enclosed by.
const RESCUE_REACH = 24
// A side of the blob's own color met within this many pixels is the region the
// blob is the *edge of* — its anti-aliased rim, or a shade of it — so the pixel
// is that region's, not a feature's. Met farther away, the same color is where a
// line *ends* against an outline or a shadow, and says nothing about the line.
const RESCUE_ADJACENT = 3
// Share of a blob's pixels that must be a color *extreme* between the two sides
// met on some axis. A mixture of its sides — a sliver of a soft edge — lies
// between them in color, so ΔE(b,F1) + ΔE(b,F2) ≈ ΔE(F1,F2); a real feature lies
// outside that segment: a glyph on one field (F1 = F2), a divider between two
// patches of one color, or a contour line between two different colors is
// farther from both sides than they are from each other. This is what tells a
// feature from a ramp, at any contrast, so no ramp threshold is needed. A clear
// majority is demanded: a clean line scores well above it, while a web that
// mixes outline with the rims it drags along (a whole mouth's contour network)
// scores just above half and must not be seeded as one muddy region.
const RESCUE_ENCLOSURE = 0.7
// Oklab ΔE a feature's color must exceed *each* side by, and the excess
// ΔE(b,F1) + ΔE(b,F2) − ΔE(F1,F2) must reach, for a pixel to count as an extreme;
// a side nearer than this, met within `RESCUE_ADJACENT`, is the blob's own region
// (the blob is its anti-aliased rim or a shade of it). Screens a same-color halo the
// flood absorbs anyway; a dark stroke on a mid-tone field (fur, a facial line, ≈0.4)
// clears it, a black glyph on white (≈0.9) easily.
const RESCUE_MIN_CONTRAST = 0.25
// The same bar for a line within one field — both sides the same color, closer
// than `RESCUE_ONE_FIELD` — where no second color's rim can be mistaken for a
// feature: a forehead crease a shade darker than its skin (≈0.2), a web line drawn
// in black over a charcoal fill (≈0.2), a tooth's separator. Such a line is an
// extreme once it clears half the excess bar from its field on both sides, and a
// shade within this of the field is still the field's own.
const RESCUE_LINE_CONTRAST = 0.125
// Oklab ΔE within which the two sides met on an axis are one field.
const RESCUE_ONE_FIELD = 0.1

/** Oklab distance between interleaved-buffer index `i` and a mean triple. */
function distToMean(ok: Float32Array, i: number, mL: number, mA: number, mB: number): number {
  const o = i * 3
  const dl = ok[o] - mL
  const da = ok[o + 1] - mA
  const db = ok[o + 2] - mB
  return Math.sqrt(dl * dl + da * da + db * db)
}

/** A marker to write: its id, the marker it was split out of and its mean color. */
interface MarkerStat {
  id: number
  from: number
  mL: number
  mA: number
  mB: number
}

/**
 * The tones of a marker's exact colors: the peaks of their density, found by
 * mode-seeking on a neighborhood graph (ToMATo, Chazal, Guibas, Oudot & Skraba
 * 2013). `lab` holds the colors as Oklab triples and `weight` how many pixels
 * carry each; a color's density is the weight within half `link` of it. Taken
 * from the densest down, a color joins the tone of the densest one within
 * `link` of it, or starts a tone; where it lies within `link` of two, they are
 * one tone unless the density there, the valley between them, is under `valley`
 * of the lower peak's. Returns each color's tone, as the index of the tone's peak. Of
 * equal densities the color more pixels carry comes first, then the lower index.
 */
export function toneModes(
  lab: Float64Array,
  weight: Float64Array,
  link: number,
  valley: number,
): Int32Array {
  const count = weight.length
  const near = (i: number, j: number, reach: number): boolean => {
    const dL = lab[i * 3] - lab[j * 3]
    const dA = lab[i * 3 + 1] - lab[j * 3 + 1]
    const dB = lab[i * 3 + 2] - lab[j * 3 + 2]
    return dL * dL + dA * dA + dB * dB < reach * reach
  }
  const density = Float64Array.from(weight)
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      if (!near(i, j, link / 2)) continue
      density[i] += weight[j]
      density[j] += weight[i]
    }
  }
  const byDensity = Array.from(weight, (_, i) => i).toSorted(
    (a, b) => density[b] - density[a] || weight[b] - weight[a] || a - b,
  )
  const rank = new Int32Array(count)
  for (let s = 0; s < count; s++) rank[byDensity[s]] = s
  const peak = new Int32Array(count).fill(-1)
  const find = (x: number): number => {
    let r = x
    while (peak[r] !== r) r = peak[r]
    peak[x] = r
    return r
  }
  for (let s = 0; s < count; s++) {
    const i = byDensity[s]
    peak[i] = i
    let own = i
    for (let u = 0; u < s; u++) {
      const j = byDensity[u]
      if (!near(i, j, link)) continue
      const other = find(j)
      if (own === i) {
        // The first tone met is the densest color's within `link`.
        peak[i] = other
        own = other
        continue
      }
      own = find(own)
      if (other === own) continue
      const [low, high] = rank[own] > rank[other] ? [own, other] : [other, own]
      if (density[i] >= valley * density[low]) peak[low] = high
    }
  }
  for (let i = 0; i < count; i++) peak[i] = find(i)
  return peak
}

/**
 * Splits each marker that holds two fills of the drawing. Across an
 * anti-aliased boundary whose two sides differ by less than twice
 * `flatThreshold`, every step from one source pixel to the next can stay under
 * it, so the flat pixels of one fill reach the other's, and both grow as one
 * marker painted their mean. A fill is told by its exact pixels (equal to their
 * four neighbors, gradient 0), which a lossy copy keeps wherever a block of a
 * fill holds nothing else: a marker's exact colors gather into tones
 * (`toneModes` at half `flatThreshold`), and the tones of at least
 * `EXACT_FILL_MIN` source pixels that stand `flatThreshold` apart are its
 * fills. With two or more that hold `FILL_SHARE_MIN` of the marker and meet
 * across a transition of at most `SEAM_MAX_RISE` source pixels (along a row or
 * a column, from an exact pixel of one fill to the next exact pixel, of
 * another, the pixels between a quarter and three quarters of the way between
 * the two colors; the median over the marker, its hard edges between two fills
 * included), the marker becomes the 4-connected components of the pixels within
 * half `flatThreshold` of each fill, each component with an exact pixel a
 * marker. Its other pixels, the seams and any shading, go back to the flood; a
 * piece of them under `RELEASED_MIN` source pixels, a small third tone, to the
 * rescue first.
 *
 * Returns the markers to write: the first component of a marker keeps its id,
 * the others number on from `regionCount`.
 */
function splitExactFills(
  data: Uint8ClampedArray,
  ok: Float32Array,
  grad: Float32Array,
  region: Int32Array,
  mask: Uint8Array | null,
  w: number,
  h: number,
  regionCount: number,
  flatThreshold: number,
  scale: number,
): MarkerStat[] {
  const n = w * h
  // The extent of each marker's exact colors: one under `flatThreshold` across holds one fill.
  const lo = new Float32Array(regionCount * 3).fill(Infinity)
  const hi = new Float32Array(regionCount * 3).fill(-Infinity)
  for (let p = 0; p < n; p++) {
    const r = region[p]
    if (r < 0 || grad[p] !== 0) continue
    for (let c = 0; c < 3; c++) {
      const v = ok[p * 3 + c]
      if (v < lo[r * 3 + c]) lo[r * 3 + c] = v
      if (v > hi[r * 3 + c]) hi[r * 3 + c] = v
    }
  }
  const slot = new Int32Array(regionCount).fill(-1)
  let slots = 0
  for (let r = 0; r < regionCount; r++) {
    if (lo[r * 3] > hi[r * 3]) continue
    const d = Math.hypot(
      hi[r * 3] - lo[r * 3],
      hi[r * 3 + 1] - lo[r * 3 + 1],
      hi[r * 3 + 2] - lo[r * 3 + 2],
    )
    if (d >= flatThreshold) slot[r] = slots++
  }
  if (slots === 0) return []

  // Those markers' exact colors with their pixel counts, tallied by runs along the rows.
  const colors: Map<number, number>[] = Array.from({ length: slots }, () => new Map())
  let runSlot = -1
  let runKey = -1
  let run = 0
  const flush = (): void => {
    if (run > 0) colors[runSlot].set(runKey, (colors[runSlot].get(runKey) ?? 0) + run)
    run = 0
  }
  for (let p = 0; p < n; p++) {
    const r = region[p]
    const sl = r < 0 || grad[p] !== 0 ? -1 : slot[r]
    const key = sl < 0 ? -1 : (data[p * 4] << 16) | (data[p * 4 + 1] << 8) | data[p * 4 + 2]
    if (sl !== runSlot || key !== runKey) {
      flush()
      runSlot = sl
      runKey = key
    }
    if (sl >= 0) run++
  }
  flush()

  // Each marker's fills, as Oklab triples.
  const fills: number[][] = []
  const minFill = EXACT_FILL_MIN * scale * scale
  const link = flatThreshold / 2
  let any = false
  for (let sl = 0; sl < slots; sl++) {
    fills.push([])
    const keys = [...colors[sl].keys()]
    if (keys.length < 2 || keys.length > EXACT_COLORS_MAX) continue
    const lab = new Float64Array(keys.length * 3)
    const weight = new Float64Array(keys.length)
    for (let i = 0; i < keys.length; i++) {
      weight[i] = colors[sl].get(keys[i]) as number
      const [L, A, B] = rgbToOklab(
        ((keys[i] >> 16) & 255) / 255,
        ((keys[i] >> 8) & 255) / 255,
        (keys[i] & 255) / 255,
      )
      lab[i * 3] = L
      lab[i * 3 + 1] = A
      lab[i * 3 + 2] = B
    }
    const tone = toneModes(lab, weight, link, TONE_VALLEY)
    // Tone sums: pixel count, then the count-weighted Oklab.
    const sums = new Map<number, number[]>()
    for (let i = 0; i < keys.length; i++) {
      const sum = sums.get(tone[i]) ?? [0, 0, 0, 0]
      sum[0] += weight[i]
      sum[1] += weight[i] * lab[i * 3]
      sum[2] += weight[i] * lab[i * 3 + 1]
      sum[3] += weight[i] * lab[i * 3 + 2]
      sums.set(tone[i], sum)
    }
    const tones = [...sums.entries()]
      .filter(([, sum]) => sum[0] >= minFill)
      .toSorted((a, b) => b[1][0] - a[1][0] || a[0] - b[0])
    for (const [, sum] of tones) {
      const L = sum[1] / sum[0]
      const A = sum[2] / sum[0]
      const B = sum[3] / sum[0]
      const own = fills[sl]
      let distinct = true
      for (let f = 0; f < own.length; f += 3) {
        if (Math.hypot(own[f] - L, own[f + 1] - A, own[f + 2] - B) < flatThreshold) distinct = false
      }
      if (distinct && own.length < FILLS_MAX * 3) own.push(L, A, B)
    }
    if (fills[sl].length < 6) fills[sl] = []
    else any = true
  }
  if (!any) return []

  // Each pixel of those markers within `link` of one of its fills takes it
  // (1-based; fills stand twice `link` apart, so at most one is); one further
  // from every fill is seam or shading and takes none. Found once a color.
  const fill = new Uint8Array(n)
  const found: Map<number, number>[] = fills.map(() => new Map())
  const held = new Int32Array(slots)
  const total = new Int32Array(slots)
  for (let p = 0; p < n; p++) {
    const r = region[p]
    const sl = r < 0 ? -1 : slot[r]
    if (sl < 0 || fills[sl].length === 0) continue
    const key = (data[p * 4] << 16) | (data[p * 4 + 1] << 8) | data[p * 4 + 2]
    let f = found[sl].get(key)
    if (f === undefined) {
      f = 0
      const own = fills[sl]
      for (let k = 0; k < own.length && f === 0; k += 3) {
        const d = Math.hypot(
          ok[p * 3] - own[k],
          ok[p * 3 + 1] - own[k + 1],
          ok[p * 3 + 2] - own[k + 2],
        )
        if (d < link) f = k / 3 + 1
      }
      found[sl].set(key, f)
    }
    fill[p] = f
    total[sl]++
    if (f !== 0) held[sl]++
  }

  // How wide the transitions between the fills of each marker are: along every
  // row and column, from an exact pixel of one fill to the next exact pixel,
  // when that one is of another fill, the pixels between a quarter and three
  // quarters of the way from the one color to the other. Over pixels no marker
  // holds the two meet across a hard edge where it is as narrow as a seam; a
  // wider one, or one through a third color, says nothing of how they meet, and
  // nor do pixels the mask leaves out.
  const rises: number[][] = Array.from({ length: slots }, () => [])
  const meet = (count: number, first: number, stride: number): void => {
    let from = first
    let fromFill = 0
    for (let k = 0, p = first; k < count; k++, p += stride) {
      const r = region[p]
      // No marker holds the pixels of a hard edge: a run goes on over them into the same marker.
      if (r < 0) {
        if (mask !== null && mask[p] === 0) fromFill = 0
        continue
      }
      if (slot[r] < 0 || fills[slot[r]].length === 0 || r !== region[from]) fromFill = 0
      if (grad[p] !== 0) continue
      if (fill[p] === 0) {
        fromFill = 0
        continue
      }
      if (fromFill !== 0 && fill[p] !== fromFill) {
        const own = fills[slot[r]]
        const a = (fromFill - 1) * 3
        const b = (fill[p] - 1) * 3
        const dL = own[b] - own[a]
        const dA = own[b + 1] - own[a + 1]
        const dB = own[b + 2] - own[a + 2]
        const quarter = (dL * dL + dA * dA + dB * dB) / 4
        let rise = 0
        let leaves = false
        let strays = false
        for (let q = from + stride; q < p; q += stride) {
          const eL = ok[q * 3] - own[a]
          const eA = ok[q * 3 + 1] - own[a + 1]
          const eB = ok[q * 3 + 2] - own[a + 2]
          const along = eL * dL + eA * dA + eB * dB
          if (along > quarter && along < 3 * quarter) rise++
          if (region[q] >= 0) continue
          leaves = true
          // Further from the middle between the two colors than they lie apart: a third.
          if (eL * eL + eA * eA + eB * eB - along + quarter > 4 * quarter) strays = true
        }
        if (!leaves || (!strays && rise <= SEAM_MAX_RISE * scale)) rises[slot[r]].push(rise)
      }
      from = p
      fromFill = fill[p]
    }
  }
  for (let y = 0; y < h; y++) meet(w, y * w, 1)
  for (let x = 0; x < w; x++) meet(h, x, w)
  const split = new Uint8Array(slots)
  for (let sl = 0; sl < slots; sl++) {
    const rs = rises[sl]
    if (rs.length === 0 || held[sl] < FILL_SHARE_MIN * total[sl]) continue
    rs.sort((x, y) => x - y)
    if (rs[rs.length >> 1] <= SEAM_MAX_RISE * scale) split[sl] = 1
  }

  // The components of each fill become the markers.
  const out: MarkerStat[] = []
  const kept = new Uint8Array(regionCount)
  const queue = new Int32Array(n)
  let next = regionCount
  // A pixel its marker gave up holds `LOOSE`; one of marker `r` not yet in a
  // component, `PENDING - r`.
  const LOOSE = RELEASED - 1
  const PENDING = LOOSE - 1
  for (let p = 0; p < n; p++) {
    const r = region[p]
    if (r >= 0 && slot[r] >= 0 && split[slot[r]] === 1) {
      region[p] = fill[p] === 0 ? LOOSE : PENDING - r
    }
  }
  for (let s = 0; s < n; s++) {
    if (region[s] > PENDING) continue
    const from = region[s]
    const r = PENDING - from
    const f = fill[s]
    let head = 0
    let tail = 0
    queue[tail++] = s
    region[s] = LOOSE
    let sumL = 0
    let sumA = 0
    let sumB = 0
    let exact = false
    while (head < tail) {
      const p = queue[head++]
      sumL += ok[p * 3]
      sumA += ok[p * 3 + 1]
      sumB += ok[p * 3 + 2]
      if (grad[p] === 0) exact = true
      const x = p % w
      if (x > 0 && region[p - 1] === from && fill[p - 1] === f) {
        region[p - 1] = LOOSE
        queue[tail++] = p - 1
      }
      if (x < w - 1 && region[p + 1] === from && fill[p + 1] === f) {
        region[p + 1] = LOOSE
        queue[tail++] = p + 1
      }
      if (p >= w && region[p - w] === from && fill[p - w] === f) {
        region[p - w] = LOOSE
        queue[tail++] = p - w
      }
      if (p < n - w && region[p + w] === from && fill[p + w] === f) {
        region[p + w] = LOOSE
        queue[tail++] = p + w
      }
    }
    if (!exact) continue
    const id = kept[r] === 0 ? r : next++
    kept[r] = 1
    for (let k = 0; k < tail; k++) region[queue[k]] = id
    out.push({ id, from: r, mL: sumL / tail, mA: sumA / tail, mB: sumB / tail })
  }
  // What the markers gave up: a piece of `RELEASED_MIN` source pixels and more
  // is `RELEASED`, a smaller one unmarked.
  const least = RELEASED_MIN * scale * scale
  for (let s = 0; s < n; s++) {
    if (region[s] !== LOOSE) continue
    let head = 0
    let tail = 0
    queue[tail++] = s
    region[s] = RELEASED
    while (head < tail) {
      const p = queue[head++]
      const x = p % w
      if (x > 0 && region[p - 1] === LOOSE) {
        region[p - 1] = RELEASED
        queue[tail++] = p - 1
      }
      if (x < w - 1 && region[p + 1] === LOOSE) {
        region[p + 1] = RELEASED
        queue[tail++] = p + 1
      }
      if (p >= w && region[p - w] === LOOSE) {
        region[p - w] = RELEASED
        queue[tail++] = p - w
      }
      if (p < n - w && region[p + w] === LOOSE) {
        region[p + w] = RELEASED
        queue[tail++] = p + w
      }
    }
    if (tail < least) for (let k = 0; k < tail; k++) region[queue[k]] = -1
  }
  return out
}

export function segmentRegions(image: RasterImage, opts: SegmentOptions = {}): SegmentResult {
  const { width: w, height: h } = image
  const n = w * h
  const flatThreshold = opts.flatThreshold ?? DEFAULT_FLAT
  const scale = Math.max(1, opts.scale ?? 1)
  const mergeThreshold = opts.mergeThreshold ?? DEFAULT_MERGE
  const sizeBias = Math.min(1, Math.max(0, opts.mergeSizeBias ?? 0))
  const minArea = Math.max(0, opts.minRegionArea ?? DEFAULT_MIN_AREA)
  const maxRegions = Math.max(0, opts.maxRegions ?? 0)
  const keepVisible = opts.keepVisibleColors === true
  const mask = opts.mask?.data ?? null

  const ok = toOklabBuffer(image)

  // ---- 1. Oklab gradient magnitude (max ΔE to any 4-neighbor) ----
  // Neighbors a source pixel apart: an enlarged image ramps over `scale` times
  // the pixels, and a thin line's smooth crest would otherwise read as flat.
  const step = Math.max(1, Math.round(scale))
  const grad = new Float32Array(n)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (x + step < w) {
        const j = i + step
        const d = distToMean(ok, i, ok[j * 3], ok[j * 3 + 1], ok[j * 3 + 2])
        if (d > grad[i]) grad[i] = d
        if (d > grad[j]) grad[j] = d
      }
      if (y + step < h) {
        const j = i + step * w
        const d = distToMean(ok, i, ok[j * 3], ok[j * 3 + 1], ok[j * 3 + 2])
        if (d > grad[i]) grad[i] = d
        if (d > grad[j]) grad[j] = d
      }
    }
  }

  // Noise-free flat art (fills whose pixels equal all their neighbors) carries no
  // compression or sensor noise for the merge floor to absorb: a difference
  // between two large flat regions is one the drawing made.
  let inMask = 0
  let exact = 0
  for (let i = 0; i < n; i++) {
    if (mask !== null && mask[i] === 0) continue
    inMask++
    if (grad[i] === 0) exact++
  }
  const floor = inMask > 0 && exact >= PRISTINE_SHARE * inMask ? PRISTINE_FLOOR : SRM_FLOOR

  // ---- 2. Markers: 4-connected components of flat in-mask pixels ----
  const region = new Int32Array(n).fill(-1)
  const stack = new Int32Array(n)
  let regionCount = 0
  // Region mean color (Oklab) and pixel count, grown as regions form.
  let mL = new Float64Array(64)
  let mA = new Float64Array(64)
  let mB = new Float64Array(64)
  let size = new Float64Array(64)
  const grow = (id: number): void => {
    if (id < mL.length) return
    const cap = mL.length * 2
    const nl = new Float64Array(cap)
    nl.set(mL)
    mL = nl
    const na = new Float64Array(cap)
    na.set(mA)
    mA = na
    const nb = new Float64Array(cap)
    nb.set(mB)
    mB = nb
    const ns = new Float64Array(cap)
    ns.set(size)
    size = ns
  }
  for (let s = 0; s < n; s++) {
    if (region[s] !== -1 || (mask !== null && mask[s] === 0) || grad[s] >= flatThreshold) continue
    const id = regionCount++
    grow(id)
    let sp = 0
    stack[sp++] = s
    region[s] = id
    let sumL = 0
    let sumA = 0
    let sumB = 0
    let c = 0
    while (sp > 0) {
      const p = stack[--sp]
      sumL += ok[p * 3]
      sumA += ok[p * 3 + 1]
      sumB += ok[p * 3 + 2]
      c++
      const x = p - ((p / w) | 0) * w
      if (
        x > 0 &&
        region[p - 1] === -1 &&
        (mask === null || mask[p - 1] !== 0) &&
        grad[p - 1] < flatThreshold
      ) {
        region[p - 1] = id
        stack[sp++] = p - 1
      }
      if (
        x < w - 1 &&
        region[p + 1] === -1 &&
        (mask === null || mask[p + 1] !== 0) &&
        grad[p + 1] < flatThreshold
      ) {
        region[p + 1] = id
        stack[sp++] = p + 1
      }
      if (
        p >= w &&
        region[p - w] === -1 &&
        (mask === null || mask[p - w] !== 0) &&
        grad[p - w] < flatThreshold
      ) {
        region[p - w] = id
        stack[sp++] = p - w
      }
      if (
        p < n - w &&
        region[p + w] === -1 &&
        (mask === null || mask[p + w] !== 0) &&
        grad[p + w] < flatThreshold
      ) {
        region[p + w] = id
        stack[sp++] = p + w
      }
    }
    mL[id] = sumL / c
    mA[id] = sumA / c
    mB[id] = sumB / c
    size[id] = c
  }

  // Degenerate input (no flat cores at all): fall back to a single region so the
  // caller always gets a usable label map.
  if (regionCount === 0) {
    return singleRegion(image, mask, n)
  }

  // A marker that holds two fills of the drawing, joined across their seam, is two markers.
  const refilled = splitExactFills(
    image.data,
    ok,
    grad,
    region,
    mask,
    w,
    h,
    regionCount,
    flatThreshold,
    scale,
  )
  for (const m of refilled) {
    regionCount = Math.max(regionCount, m.id + 1)
    grow(m.id)
    mL[m.id] = m.mL
    mA[m.id] = m.mA
    mB[m.id] = m.mB
  }

  // ---- 2b. Rescue marker-less features (thin glyphs, dots) as their own markers ----
  // A feature too thin to hold a flat core would otherwise be dissolved by the
  // flood into the field around it; give each such isolated component its own
  // marker, seeded with its own mean color, so the flood grows it as itself.
  // Tight blobs first (a stroke's own pixels), then what they left (a dot, a
  // hairline), then across corners (a hairline at a shallow slope).
  for (const { coherence, diagonal } of RESCUE_PASSES) {
    const rescued = rescueMarkerlessFeatures(
      ok,
      region,
      w,
      h,
      n,
      mask,
      mL,
      mA,
      mB,
      regionCount,
      Math.max(1, minArea),
      coherence,
      diagonal,
      scale,
    )
    for (const f of rescued) {
      const id = regionCount++
      grow(id)
      mL[id] = f.mL
      mA[id] = f.mA
      mB[id] = f.mB
      size[id] = f.size
    }
  }

  // ---- 3. Priority flood: grow markers over edge/ramp pixels ----
  // What the split markers released is unmarked to it.
  if (refilled.length > 0) {
    for (let p = 0; p < n; p++) if (region[p] === RELEASED) region[p] = -1
  }
  floodRegions(ok, region, w, n, mask, mL, mA, mB)

  // Recompute means/sizes over the grown regions, keeping both the sum over every
  // pixel and the sum over the flat core: a region whose core speaks for it (see
  // `coreSpeaks`) takes its color from the core alone — the rim the flood
  // attached is a mixture that would tint it toward its neighbors — while a
  // shaded region, or a rescued feature with no core, uses every pixel.
  const fullL = new Float64Array(regionCount)
  const fullA = new Float64Array(regionCount)
  const fullB = new Float64Array(regionCount)
  const coreL = new Float64Array(regionCount)
  const coreA = new Float64Array(regionCount)
  const coreB = new Float64Array(regionCount)
  const coreN = new Int32Array(regionCount)
  // Core pixels that are exact, every one of a region grown from a fill of a split marker.
  const exactN = new Int32Array(regionCount)
  const ofFill = new Uint8Array(regionCount)
  for (const m of refilled) ofFill[m.id] = 1
  const tally = (): void => {
    size.fill(0, 0, regionCount)
    fullL.fill(0)
    fullA.fill(0)
    fullB.fill(0)
    coreL.fill(0)
    coreA.fill(0)
    coreB.fill(0)
    coreN.fill(0)
    exactN.fill(0)
    for (let p = 0; p < n; p++) {
      const r = region[p]
      if (r < 0) continue
      fullL[r] += ok[p * 3]
      fullA[r] += ok[p * 3 + 1]
      fullB[r] += ok[p * 3 + 2]
      size[r]++
      if (grad[p] < flatThreshold) {
        coreL[r] += ok[p * 3]
        coreA[r] += ok[p * 3 + 1]
        coreB[r] += ok[p * 3 + 2]
        coreN[r]++
        if (grad[p] === 0 || ofFill[r] === 1) exactN[r]++
      }
    }
  }
  tally()
  const coreless = new Uint8Array(regionCount)
  for (let r = 0; r < regionCount; r++) {
    if (coreSpeaks(coreN[r], size[r], scale * scale)) {
      mL[r] = coreL[r] / coreN[r]
      mA[r] = coreA[r] / coreN[r]
      mB[r] = coreB[r] / coreN[r]
    } else if (size[r] > 0) {
      mL[r] = fullL[r] / size[r]
      mA[r] = fullA[r] / size[r]
      mB[r] = fullB[r] / size[r]
      coreless[r] = 1
    }
  }

  // ---- 3a. A thin region with no speaking core takes its ink, unmixed from its rim ----
  // Its mean blends the feature's ink with the field its rim fades into; where
  // the two-color model explains its pixels and the ink is a color extreme
  // standing apart from its sides, the ink is its color instead (see
  // `unmixThinInks`).
  const unmix = unmixThinInks(
    image.data,
    region,
    w,
    h,
    regionCount,
    coreless,
    size,
    mL,
    mA,
    mB,
    scale,
  )
  for (let r = 0; r < regionCount; r++) {
    if (unmix.unmixed[r] === 0) continue
    mL[r] = unmix.ink[r * 3]
    mA[r] = unmix.ink[r * 3 + 1]
    mB[r] = unmix.ink[r * 3 + 2]
  }
  // A thin region of blends of the two colors it runs between is a marker
  // seeded inside an anti-aliased ramp and grown along it as a stripe of the
  // blend: its pixels are flooded again from the regions around it, which split
  // the ramp at its crest as they split any edge.
  let bands = false
  for (let p = 0; p < n; p++) {
    const r = region[p]
    if (r >= 0 && unmix.band[r] === 1) {
      region[p] = -1
      bands = true
    }
  }
  if (bands) {
    floodRegions(ok, region, w, n, mask, mL, mA, mB)
    tally()
  }
  // Each region's color, and its ink times its size (`inkL`/`inkA`/`inkB`):
  // the unmixed ink where there is one, else the sum over every pixel, so a
  // union without a speaking core keeps the size-weighted mean of its parts'
  // inks. A region with neither a speaking core nor an unmixed ink is rim
  // material (`plain`).
  const inkL = Float64Array.from(fullL)
  const inkA = Float64Array.from(fullA)
  const inkB = Float64Array.from(fullB)
  const plain = new Uint8Array(regionCount)
  for (let r = 0; r < regionCount; r++) {
    if (size[r] === 0) continue
    if (coreSpeaks(coreN[r], size[r], scale * scale)) {
      mL[r] = coreL[r] / coreN[r]
      mA[r] = coreA[r] / coreN[r]
      mB[r] = coreB[r] / coreN[r]
    } else if (unmix.unmixed[r] === 1) {
      mL[r] = unmix.ink[r * 3]
      mA[r] = unmix.ink[r * 3 + 1]
      mB[r] = unmix.ink[r * 3 + 2]
      inkL[r] = mL[r] * size[r]
      inkA[r] = mA[r] * size[r]
      inkB[r] = mB[r] * size[r]
    } else {
      mL[r] = fullL[r] / size[r]
      mA[r] = fullA[r] / size[r]
      mB[r] = fullB[r] / size[r]
      plain[r] = 1
    }
  }

  // ---- 3b. Rare inks: the small regions no mixture of their neighbors explains ----
  // Only a region small enough for the merge's size term to fold it into a
  // visibly different neighbor is a candidate: its size term passes the floor.
  const represented = new Uint8Array(regionCount)
  // Each represented region's ink as CIELAB: the mean color of its voting pixels.
  const evidenceLab = new Float64Array(regionCount * 3)
  if (sizeBias > 0) {
    const cap = ((sizeBias * SRM_SCALE * scale) / floor) ** 2
    const candidate = new Uint8Array(regionCount)
    let any = false
    for (let r = 0; r < regionCount; r++) {
      if (size[r] >= Math.max(1, minArea) && size[r] <= cap) {
        candidate[r] = 1
        any = true
      }
    }
    if (any) {
      const regionRgb = new Float64Array(regionCount * 3)
      for (let r = 0; r < regionCount; r++) {
        const [rr, gg, bb] = oklabToRgb(mL[r], mA[r], mB[r])
        regionRgb[r * 3] = rr
        regionRgb[r * 3 + 1] = gg
        regionRgb[r * 3 + 2] = bb
      }
      const rep = representedRegions(image.data, region, w, h, regionRgb, candidate, scale)
      represented.set(rep.represented)
      for (let r = 0; r < regionCount; r++) {
        if (represented[r] === 0) continue
        const [L, A, B] = rgbToLab(
          rep.evidence[r * 3],
          rep.evidence[r * 3 + 1],
          rep.evidence[r * 3 + 2],
        )
        evidenceLab[r * 3] = L
        evidenceLab[r * 3 + 1] = A
        evidenceLab[r * 3 + 2] = B
      }
    }
  }

  // ---- 4. Region-adjacency-graph merge ----
  const parent = mergeRegions(
    region,
    w,
    h,
    regionCount,
    mL,
    mA,
    mB,
    size,
    inkL,
    inkA,
    inkB,
    plain,
    fullL,
    fullA,
    fullB,
    coreL,
    coreA,
    coreB,
    coreN,
    exactN,
    represented,
    evidenceLab,
    flatThreshold,
    mergeThreshold,
    sizeBias,
    floor,
    minArea,
    maxRegions,
    keepVisible,
    refilled,
    scale,
  )

  // ---- Compact labels (first-appearance order) + palette ----
  const rootLabel = new Int32Array(regionCount).fill(-1)
  // How many pixels of each label come from a region whose ink was unmixed.
  const unmixedN = new Float64Array(regionCount)
  let count = 0
  const out = new Int32Array(n)
  for (let p = 0; p < n; p++) {
    const r = region[p]
    if (r < 0) {
      out[p] = -1
      continue
    }
    const root = parent[r]
    let lab = rootLabel[root]
    if (lab === -1) {
      lab = count++
      rootLabel[root] = lab
    }
    out[p] = lab
    unmixedN[lab] += unmix.unmixed[r]
  }
  const labels: LabelMap = { width: w, height: h, data: out, count }

  const paletteRgb = new Uint8Array(count * 3)
  const paletteHex: string[] = new Array(count)
  const counts = new Uint32Array(count)
  // The labels at least half of whose pixels come from such a region.
  const inked = new Uint8Array(count)
  for (let r = 0; r < regionCount; r++) {
    const lab = rootLabel[parent[r]]
    if (lab < 0 || paletteHex[lab] !== undefined) continue
    inked[lab] = unmixedN[lab] >= size[parent[r]] / 2 ? 1 : 0
    const [rr, gg, bb] = oklabToRgb(mL[parent[r]], mA[parent[r]], mB[parent[r]])
    const R = Math.round(rr * 255)
    const G = Math.round(gg * 255)
    const B = Math.round(bb * 255)
    paletteRgb[lab * 3] = R
    paletteRgb[lab * 3 + 1] = G
    paletteRgb[lab * 3 + 2] = B
    paletteHex[lab] = rgbToHex(R, G, B)
  }
  // ---- 5. A seam a third region captured goes back to the two it separates ----
  returnSeamPixels(image, labels, paletteRgb, scale)
  // ---- 6. A thin band of blend colors dissolves into the two regions it runs between ----
  const edges = readEdges(image, labels, paletteRgb, grad, flatThreshold, scale)
  dissolveBlendBands(image, labels, paletteRgb, grad, flatThreshold, scale, edges.slope)
  // ---- 7. Each pixel of a soft edge goes to a color that covers it ----
  settleSoftEdges(image, labels, paletteRgb, grad, flatThreshold, scale, minArea, edges)
  for (let p = 0; p < n; p++) {
    if (out[p] >= 0) counts[out[p]]++
  }
  // ---- 8. A region is painted the color of its inside, or the one its flat pixels carry ----
  const seg: SegmentResult = { labels, paletteHex, paletteRgb, counts }
  paintInsideColors(ok, seg, inked, grad, flatThreshold, scale)
  paintLeadColors(image.data, labels, grad, flatThreshold, paletteRgb, paletteHex, scale)

  return compactLabels(seg)
}

/**
 * Least share of a region its inside holds to stand for it over an ink unmixed
 * from its rim, and how much nearer to the colors around it the inside may then
 * be (Oklab): that ink is read from the region's most extreme pixels, which in a
 * fill are the ends of its noise.
 */
const INSIDE_OVER_INK = 1 / 3
const INK_OVERSHOOT = 0.03

/**
 * Paints each region without a speaking flat core the mean color of its inside,
 * the pixels more than a source pixel from any other region: nearer to the
 * border they are blended with the colors around it. The inside speaks for a
 * region under the bounds a flat core does (`coreSpeaks`) — less of it is one
 * wide place of a thin line — where it is no nearer to the colors around than
 * the region's own color: the inside of a texture (small text, hatching) is the
 * ground between its strokes. Over an unmixed ink (`inked`) it speaks from
 * `INSIDE_OVER_INK` of the region, and up to `INK_OVERSHOOT` nearer.
 */
function paintInsideColors(
  ok: Float32Array,
  { labels, paletteRgb, paletteHex, counts }: SegmentResult,
  inked: Uint8Array,
  grad: Float32Array,
  flatThreshold: number,
  scale: number,
): void {
  const { width: w, data: out, count } = labels
  const area = scale * scale
  const flat = new Float64Array(count)
  for (let p = 0; p < out.length; p++) {
    if (out[p] >= 0 && grad[p] < flatThreshold) flat[out[p]]++
  }
  const inside = new Float64Array(count)
  const sum = new Float64Array(count * 3)
  const reach = Math.round(scale)
  for (let p = 0; p < out.length; p++) {
    const l = out[p]
    if (l < 0 || coreSpeaks(flat[l], counts[l], area)) continue
    if (!allAround(labels, p, reach, (q) => q === l)) continue
    inside[l]++
    for (let m = 0; m < 3; m++) sum[l * 3 + m] += ok[p * 3 + m]
  }
  const own = new Float64Array(count * 3)
  for (let l = 0; l < count; l++) {
    const [r, g, b] = paletteRgb.subarray(l * 3, l * 3 + 3)
    own.set(rgbToOklab(r / 255, g / 255, b / 255), l * 3)
  }
  // The colors around each region, summed along its border.
  const around = new Float64Array(count * 3)
  const border = new Float64Array(count)
  const meet = (a: number, b: number): void => {
    if (a === b || a < 0 || b < 0) return
    border[a]++
    border[b]++
    for (let m = 0; m < 3; m++) {
      around[a * 3 + m] += own[b * 3 + m]
      around[b * 3 + m] += own[a * 3 + m]
    }
  }
  for (let p = 0; p < out.length; p++) {
    if (p % w < w - 1) meet(out[p], out[p + 1])
    if (p + w < out.length) meet(out[p], out[p + w])
  }
  for (let l = 0; l < count; l++) {
    const size = inside[l]
    if (!coreSpeaks(size, counts[l], area)) continue
    if (inked[l] === 1 && size < INSIDE_OVER_INK * counts[l]) continue
    const mean = [0, 1, 2].map((m) => sum[l * 3 + m] / size)
    /** How far a color lies from the mean of those around the region. */
    const apart = (color: ArrayLike<number>): number =>
      Math.sqrt([0, 1, 2].reduce((t, m) => t + (color[m] - around[l * 3 + m] / border[l]) ** 2, 0))
    const nearer = border[l] === 0 ? 0 : apart(own.subarray(l * 3, l * 3 + 3)) - apart(mean)
    if (nearer > (inked[l] === 1 ? INK_OVERSHOOT : 0)) continue
    const rgb = oklabToRgb(mean[0], mean[1], mean[2]).map((c) => Math.round(c * 255))
    paletteRgb.set(rgb, l * 3)
    paletteHex[l] = rgbToHex(rgb[0], rgb[1], rgb[2])
  }
}

/**
 * Paints each region the one color more than half of its flat pixels carry
 * (gradient under `flatThreshold`), found by majority vote (Boyer & Moore 1981):
 * a mean takes in the rims and the slight shades of the fill. A color carried
 * by under `EXACT_FILL_MIN` source pixels, or `SAME_INK_DE00` or more from the
 * region's, is not the fill's, and the region keeps its own.
 */
function paintLeadColors(
  data: Uint8ClampedArray,
  labels: LabelMap,
  grad: Float32Array,
  flatThreshold: number,
  paletteRgb: Uint8Array,
  paletteHex: string[],
  scale: number,
): void {
  const { data: out, count } = labels
  const colorAt = (p: number): number =>
    (data[p * 4] << 16) | (data[p * 4 + 1] << 8) | data[p * 4 + 2]
  const lead = new Int32Array(count)
  const votes = new Float64Array(count)
  const flat = new Float64Array(count)
  for (let p = 0; p < out.length; p++) {
    const l = out[p]
    if (l < 0 || grad[p] >= flatThreshold) continue
    flat[l]++
    if (votes[l] === 0) lead[l] = colorAt(p)
    votes[l] += lead[l] === colorAt(p) ? 1 : -1
  }
  votes.fill(0)
  for (let p = 0; p < out.length; p++) {
    const l = out[p]
    if (l >= 0 && grad[p] < flatThreshold && colorAt(p) === lead[l]) votes[l]++
  }
  for (let l = 0; l < count; l++) {
    if (votes[l] * 2 <= flat[l] || votes[l] < EXACT_FILL_MIN * scale * scale) continue
    const rgb = [lead[l] >> 16, (lead[l] >> 8) & 255, lead[l] & 255]
    const own = paletteRgb.subarray(l * 3, l * 3 + 3)
    if (bytesDe00(own, rgb) >= SAME_INK_DE00) continue
    paletteRgb.set(rgb, l * 3)
    paletteHex[l] = rgbToHex(rgb[0], rgb[1], rgb[2])
  }
}

/** CIEDE2000 between two colors in sRGB bytes. */
function bytesDe00(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const [aL, aA, aB] = rgbToLab(a[0] / 255, a[1] / 255, a[2] / 255)
  const [bL, bA, bB] = rgbToLab(b[0] / 255, b[1] / 255, b[2] / 255)
  return ciede2000(aL, aA, aB, bL, bA, bB)
}

/**
 * Renumber the labels past any the last steps emptied (a dissolved band's whole
 * region) and join those painted one color, keeping their order, so the labels
 * stay compact and no two of them share a color.
 */
function compactLabels(seg: SegmentResult): SegmentResult {
  const { labels, paletteHex, paletteRgb, counts } = seg
  const remap = new Int32Array(labels.count).fill(-1)
  const byColor = new Map<string, number>()
  const hex: string[] = []
  for (let l = 0; l < labels.count; l++) {
    if (counts[l] === 0) continue
    let to = byColor.get(paletteHex[l])
    if (to === undefined) {
      to = hex.length
      byColor.set(paletteHex[l], to)
      hex.push(paletteHex[l])
    }
    remap[l] = to
  }
  const count = hex.length
  if (count === labels.count) return seg
  const data = labels.data
  for (let p = 0; p < data.length; p++) if (data[p] >= 0) data[p] = remap[data[p]]
  const rgb = new Uint8Array(count * 3)
  const kept = new Uint32Array(count)
  for (let l = 0; l < labels.count; l++) {
    const to = remap[l]
    if (to < 0) continue
    rgb.set(paletteRgb.subarray(l * 3, l * 3 + 3), to * 3)
    kept[to] += counts[l]
  }
  return {
    labels: { width: labels.width, height: labels.height, data, count },
    paletteHex: hex,
    paletteRgb: rgb,
    counts: kept,
  }
}

/**
 * Marker-controlled priority flood (Meyer 1991). A binary min-heap keyed by
 * Oklab distance to the claiming region's (marker) mean, ties broken by pixel
 * index for determinism. Each unlabeled pixel is enqueued when a labeled
 * neighbor is popped; the first pop that assigns it wins, so the boundary
 * between two markers settles on the highest-cost crest between them.
 */
function floodRegions(
  ok: Float32Array,
  region: Int32Array,
  w: number,
  n: number,
  mask: Uint8Array | null,
  mL: Float64Array,
  mA: Float64Array,
  mB: Float64Array,
): void {
  // Heap columns: key (cost), pixel, region. Capacity grows by doubling; total
  // pushes are bounded by 4n (each pixel enqueued at most once per neighbor).
  let cap = Math.max(1024, n)
  let hk = new Float64Array(cap)
  let hp = new Int32Array(cap)
  let hr = new Int32Array(cap)
  let hs = 0
  const ensure = (): void => {
    if (hs < cap) return
    cap *= 2
    const nk = new Float64Array(cap)
    nk.set(hk)
    hk = nk
    const np = new Int32Array(cap)
    np.set(hp)
    hp = np
    const nr = new Int32Array(cap)
    nr.set(hr)
    hr = nr
  }
  const push = (key: number, p: number, r: number): void => {
    ensure()
    let i = hs++
    hk[i] = key
    hp[i] = p
    hr[i] = r
    while (i > 0) {
      const par = (i - 1) >> 1
      // Tie-break by pixel index (lower first) for determinism.
      if (hk[par] < hk[i] || (hk[par] === hk[i] && hp[par] <= hp[i])) break
      swap(i, par)
      i = par
    }
  }
  const swap = (i: number, j: number): void => {
    const tk = hk[i]
    hk[i] = hk[j]
    hk[j] = tk
    const tp = hp[i]
    hp[i] = hp[j]
    hp[j] = tp
    const tr = hr[i]
    hr[i] = hr[j]
    hr[j] = tr
  }
  const lower = (a: number, b: number): boolean =>
    hk[a] < hk[b] || (hk[a] === hk[b] && hp[a] < hp[b])
  const pop = (): void => {
    hs--
    if (hs > 0) {
      hk[0] = hk[hs]
      hp[0] = hp[hs]
      hr[0] = hr[hs]
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = 2 * i + 2
        let m = i
        if (l < hs && lower(l, m)) m = l
        if (r < hs && lower(r, m)) m = r
        if (m === i) break
        swap(i, m)
        i = m
      }
    }
  }

  const enqueueNeighbors = (p: number, r: number): void => {
    const x = p - ((p / w) | 0) * w
    if (x > 0) tryPush(p - 1, r)
    if (x < w - 1) tryPush(p + 1, r)
    if (p >= w) tryPush(p - w, r)
    if (p < n - w) tryPush(p + w, r)
  }
  const tryPush = (q: number, r: number): void => {
    if (region[q] !== -1 || (mask !== null && mask[q] === 0)) return
    push(distToMean(ok, q, mL[r], mA[r], mB[r]), q, r)
  }

  // Seed from every labeled (marker) pixel's unlabeled neighbors.
  for (let p = 0; p < n; p++) {
    if (region[p] >= 0) enqueueNeighbors(p, region[p])
  }
  // `hs` (heap size) is mutated by pop()/push() below; the linter cannot see
  // through those closures.
  // eslint-disable-next-line no-unmodified-loop-condition
  while (hs > 0) {
    const p = hp[0]
    const r = hr[0]
    pop()
    if (region[p] !== -1) continue
    region[p] = r
    enqueueNeighbors(p, r)
  }
  // Any pixel unreachable from a marker (isolated in-mask island with no flat
  // core) stays -1; assign it to region 0 so the map has no in-mask holes.
  for (let p = 0; p < n; p++) {
    if (region[p] === -1 && (mask === null || mask[p] !== 0)) region[p] = 0
  }
}

/** A rescued feature: the mean color to seed its new marker with, and its pixel count. */
interface RescuedFeature {
  mL: number
  mA: number
  mB: number
  size: number
}

/**
 * Rescue marker-less features as their own markers, before the flood.
 *
 * Step 2 only seeds a marker inside a *flat* interior, so a feature too thin to
 * hold one — a hairline glyph like an ampersand, a dot, a thin serif — gets no
 * marker at all. The priority flood then has nothing to grow it as and hands its
 * pixels to the regions around it: the feature dissolves.
 *
 * Finding those features is not just a matter of connected components: on an
 * anti-aliased or compressed image every edge in the picture is 4-connected into
 * one unmarked web, so the "&" is not an island. Each blob is grown color-tight —
 * a pixel joins only while within `coherence` of the blob's running mean —
 * which carves a coherent feature (a glyph's near-uniform strokes) back out of
 * that web and stops where the color ramps toward the field, even when the ramp
 * is a chain of small steps. `coherence` is the bound and `diagonal` whether a
 * blob grows across corners too (one of `RESCUE_PASSES`).
 *
 * A blob is rescued as its own marker (seeded with its mean color) when it spans
 * at least `minArea` pixels and, for at least `RESCUE_ENCLOSURE` of its pixels, it
 * is a color extreme between the two sides met on some axis — the first markers
 * found walking out from the pixel, over any unmarked pixel, in opposite
 * directions: at least `RESCUE_MIN_CONTRAST` from each, and farther from both
 * than they are from each other (a line within one field, whose two sides share
 * a color, clears the lower `RESCUE_LINE_CONTRAST`). That covers a glyph on one field, a divider
 * between two patches of one color, and a contour line between two different
 * colors. A sliver of a genuine edge ramp is a mixture of its two sides and lies
 * between them in color, however far it sits from either, so it fails and is left
 * for the flood to split — the no-third-color guarantee holds.
 *
 * Blobs are rescued most-contrasting first and each promotion is written into
 * `region`, so a feature's own rim — evaluated later, now bordered by the just-
 * promoted glyph as well as the field — no longer reads as enclosed and is left
 * to the flood. Deterministic: blobs are discovered in row-major order and ties
 * in contrast break by that order.
 */
function rescueMarkerlessFeatures(
  ok: Float32Array,
  region: Int32Array,
  w: number,
  h: number,
  n: number,
  mask: Uint8Array | null,
  mL: Float64Array,
  mA: Float64Array,
  mB: Float64Array,
  regionCount: number,
  minArea: number,
  coherence: number,
  diagonal: boolean,
  scale: number,
): RescuedFeature[] {
  const coh2 = coherence * coherence
  const reach = Math.round(RESCUE_REACH * scale)
  const adjacent = Math.round(RESCUE_ADJACENT * scale)

  // ---- 1. Carve color-tight blobs out of the unmarked web ----
  // `order` holds each blob's pixels contiguously in [start, start+len). A pixel
  // joins a blob only while within `coherence` of the blob's running mean.
  const blobId = new Int32Array(n).fill(-1)
  const fits = (q: number, bL: number, bA: number, bB: number): boolean => {
    if (blobId[q] !== -1 || region[q] !== -1 || (mask !== null && mask[q] === 0)) return false
    const dl = ok[q * 3] - bL
    const da = ok[q * 3 + 1] - bA
    const db = ok[q * 3 + 2] - bB
    return dl * dl + da * da + db * db < coh2
  }
  const order = new Int32Array(n)
  const stack = new Int32Array(n)
  let cap = 64
  let blobStart = new Int32Array(cap)
  let blobLen = new Int32Array(cap)
  let blobs = 0
  let pos = 0
  for (let s = 0; s < n; s++) {
    if (blobId[s] !== -1 || region[s] !== -1 || (mask !== null && mask[s] === 0)) continue
    if (blobs === cap) {
      cap *= 2
      const ns = new Int32Array(cap)
      ns.set(blobStart)
      blobStart = ns
      const nl = new Int32Array(cap)
      nl.set(blobLen)
      blobLen = nl
    }
    const id = blobs++
    const start = pos
    let sumL = 0
    let sumA = 0
    let sumB = 0
    let sp = 0
    stack[sp++] = s
    blobId[s] = id
    while (sp > 0) {
      const p = stack[--sp]
      order[pos++] = p
      sumL += ok[p * 3]
      sumA += ok[p * 3 + 1]
      sumB += ok[p * 3 + 2]
      const count = pos - start
      const bL = sumL / count
      const bA = sumA / count
      const bB = sumB / count
      const x = p - ((p / w) | 0) * w
      // Grow to an unmarked in-mask neighbor within `coherence` of the running mean:
      // the four sides, and the four corners on a diagonal pass.
      if (x > 0 && fits(p - 1, bL, bA, bB)) {
        blobId[p - 1] = id
        stack[sp++] = p - 1
      }
      if (x < w - 1 && fits(p + 1, bL, bA, bB)) {
        blobId[p + 1] = id
        stack[sp++] = p + 1
      }
      if (p >= w && fits(p - w, bL, bA, bB)) {
        blobId[p - w] = id
        stack[sp++] = p - w
      }
      if (p < n - w && fits(p + w, bL, bA, bB)) {
        blobId[p + w] = id
        stack[sp++] = p + w
      }
      if (diagonal) {
        const up = p >= w
        const down = p < n - w
        const left = x > 0
        const right = x < w - 1
        if (up && left && fits(p - w - 1, bL, bA, bB)) {
          blobId[p - w - 1] = id
          stack[sp++] = p - w - 1
        }
        if (up && right && fits(p - w + 1, bL, bA, bB)) {
          blobId[p - w + 1] = id
          stack[sp++] = p - w + 1
        }
        if (down && left && fits(p + w - 1, bL, bA, bB)) {
          blobId[p + w - 1] = id
          stack[sp++] = p + w - 1
        }
        if (down && right && fits(p + w + 1, bL, bA, bB)) {
          blobId[p + w + 1] = id
          stack[sp++] = p + w + 1
        }
      }
    }
    blobStart[id] = start
    blobLen[id] = pos - start
  }

  // ---- 2. Candidate blobs (big enough to matter), ordered most-contrasting first ----
  const cand: number[] = []
  for (let id = 0; id < blobs; id++) if (blobLen[id] >= minArea) cand.push(id)
  if (cand.length === 0) return []

  // Blob mean colors (candidates only).
  const cmL = new Float64Array(blobs)
  const cmA = new Float64Array(blobs)
  const cmB = new Float64Array(blobs)
  for (const id of cand) {
    const start = blobStart[id]
    const end = start + blobLen[id]
    let sL = 0
    let sA = 0
    let sB = 0
    for (let k = start; k < end; k++) {
      const o = order[k] * 3
      sL += ok[o]
      sA += ok[o + 1]
      sB += ok[o + 2]
    }
    cmL[id] = sL / blobLen[id]
    cmA[id] = sA / blobLen[id]
    cmB[id] = sB / blobLen[id]
  }

  // Marker means, extended as blobs are promoted (ids `regionCount + k`).
  const markerColor = (r: number, c: Float64Array, base: Float64Array): number =>
    r < regionCount ? base[r] : c[r - regionCount]
  const promL = new Float64Array(cand.length)
  const promA = new Float64Array(cand.length)
  const promB = new Float64Array(cand.length)
  /**
   * The first marker met walking from (x, y) in direction (dx, dy), or -1 within
   * `RESCUE_REACH` (source pixels); `walked` is left holding how far it was.
   */
  let walked = 0
  const walk = (x: number, y: number, dx: number, dy: number): number => {
    for (let k = 1; k <= reach; k++) {
      const xx = x + dx * k
      const yy = y + dy * k
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) return -1
      const r = region[yy * w + xx]
      if (r >= 0) {
        walked = k
        return r
      }
    }
    return -1
  }

  /**
   * The first step, short of the marker `k` steps away, at which a walk from
   * (x, y) along (dx, dy) meets a pixel off blob `id` within `RESCUE_ONE_FIELD`
   * of marker `other`'s color; 0 if none.
   */
  const metFirst = (
    id: number,
    x: number,
    y: number,
    dx: number,
    dy: number,
    k: number,
    other: number,
  ): number => {
    const oL = markerColor(other, promL, mL)
    const oA = markerColor(other, promA, mA)
    const oB = markerColor(other, promB, mB)
    for (let t = 1; t < k; t++) {
      const q = (y + dy * t) * w + x + dx * t
      if (blobId[q] !== id && distToMean(ok, q, oL, oA, oB) < RESCUE_ONE_FIELD) return t
    }
    return 0
  }

  /**
   * Judge blob `id` against the sides of its pixels over the current `region`:
   * the first markers met walking out in opposite directions. A pixel is an
   * *extreme* on an axis when its blob is at least `RESCUE_MIN_CONTRAST` from
   * both sides (`RESCUE_LINE_CONTRAST` when the two sides are one field) and
   * farther from both than they are from each other — a mixture of its sides (a
   * ramp sliver) is not. Returns the share of pixels that are an
   * extreme on some axis, and the mean distance to the nearer side (for ordering).
   * It stops where that share can no longer reach `least`, both read so far.
   */
  const judge = (id: number, least: number): { extreme: number; contrast: number } => {
    const start = blobStart[id]
    const len = blobLen[id]
    const bL = cmL[id]
    const bA = cmA[id]
    const bB = cmB[id]
    const toBlob = (r: number): number => {
      const dl = markerColor(r, promL, mL) - bL
      const da = markerColor(r, promA, mA) - bA
      const db = markerColor(r, promB, mB) - bB
      return Math.sqrt(dl * dl + da * da + db * db)
    }
    const apart = (r1: number, r2: number): number => {
      const dl = markerColor(r1, promL, mL) - markerColor(r2, promL, mL)
      const da = markerColor(r1, promA, mA) - markerColor(r2, promA, mA)
      const db = markerColor(r1, promB, mB) - markerColor(r2, promB, mB)
      return Math.sqrt(dl * dl + da * da + db * db)
    }
    let extreme = 0
    let sum = 0
    let seen = 0
    for (let k = 0; k < len; k++) {
      if ((extreme + len - k) / len < least) break
      const p = order[start + k]
      const px = p - ((p / w) | 0) * w
      const py = (p / w) | 0
      // Each axis with both sides found says one of four things. A side of the
      // blob's own color met within RESCUE_ADJACENT is the region this pixel is
      // the edge of — it vetoes the pixel. The same color met farther away is
      // where a line ends against an outline or a shadow, and that axis says
      // nothing. Otherwise the blob is either an extreme between the two sides
      // or a mixture of them (a rim), and one mixture axis vetoes the pixel: a
      // rim ring is given away by its across-axis whatever its along-axis says,
      // while a real line has no axis that calls it a mixture.
      //
      // A walk runs to the first marker, and a field whose noise kept it from
      // flat runs on unmarked to whatever lies beyond it (a glyph's paper to
      // the dial's rim). Where the walk to one side crosses the other side's
      // color first, that side is met there: the other side's field.
      let tested = 0
      let agreed = 0
      let edge = false
      for (let axis = 0; axis < 2; axis++) {
        const dx = axis === 0 ? 1 : 0
        const dy = axis === 0 ? 0 : 1
        let f1 = walk(px, py, -dx, -dy)
        let k1 = walked
        let f2 = walk(px, py, dx, dy)
        let k2 = walked
        if (f1 < 0 || f2 < 0) continue
        if (f1 !== f2) {
          const g1 = f1
          const g2 = f2
          const t1 = metFirst(id, px, py, -dx, -dy, k1, g2)
          const t2 = metFirst(id, px, py, dx, dy, k2, g1)
          if (t1 > 0) {
            f1 = g2
            k1 = t1
          }
          if (t2 > 0) {
            f2 = g1
            k2 = t2
          }
        }
        const d1 = toBlob(f1)
        const d2 = toBlob(f2)
        const near = d1 < d2 ? d1 : d2
        sum += near
        seen++
        const across = apart(f1, f2)
        const bar = across < RESCUE_ONE_FIELD ? RESCUE_LINE_CONTRAST : RESCUE_MIN_CONTRAST
        if (near < bar) {
          if ((d1 <= d2 ? k1 : k2) <= adjacent) edge = true
          continue
        }
        tested++
        if (d1 + d2 - across >= RESCUE_MIN_CONTRAST) agreed++
      }
      if (!edge && tested > 0 && agreed === tested) extreme++
    }
    return { extreme: extreme / len, contrast: seen > 0 ? sum / seen : 0 }
  }

  // Order most-contrasting first (judged against the original markers).
  const ext = new Float64Array(blobs)
  for (const id of cand) ext[id] = judge(id, 0).contrast
  cand.sort((x, y) => ext[y] - ext[x] || x - y)

  // ---- 3. Promote each qualifying blob, writing it into `region` as it goes ----
  const out: RescuedFeature[] = []
  for (const id of cand) {
    if (judge(id, RESCUE_ENCLOSURE).extreme < RESCUE_ENCLOSURE) continue
    const newId = regionCount + out.length
    const start = blobStart[id]
    const end = start + blobLen[id]
    for (let k = start; k < end; k++) region[order[k]] = newId
    promL[out.length] = cmL[id]
    promA[out.length] = cmA[id]
    promB[out.length] = cmB[id]
    out.push({ mL: cmL[id], mA: cmA[id], mB: cmB[id], size: blobLen[id] })
  }
  return out
}

/** CIEDE2000 between two Oklab colors, as the sRGB colors they render. */
function oklabDe00(l1: number, a1: number, b1: number, l2: number, a2: number, b2: number): number {
  const [r1, g1, bl1] = oklabToRgb(l1, a1, b1)
  const [r2, g2, bl2] = oklabToRgb(l2, a2, b2)
  const [L1, A1, B1] = rgbToLab(r1, g1, bl1)
  const [L2, A2, B2] = rgbToLab(r2, g2, bl2)
  return ciede2000(L1, A1, B1, L2, A2, B2)
}

/**
 * How many colors the markers split into their fills hold beyond one each,
 * after merging: the regions (roots of `find`) their components ended up in,
 * less one for each set of those regions that markers tie together — the
 * fills of one marker, and of any marker sharing a region with it, would have
 * been one color unsplit. Fills that merged back into one region count for
 * nothing.
 */
function splitColors(split: MarkerStat[], find: (region: number) => number): number {
  const first = new Map<number, number>()
  const tie = new Map<number, number>()
  const top = (region: number): number => {
    let r = region
    while (tie.get(r) !== r) r = tie.get(r) as number
    return r
  }
  for (const m of split) {
    const root = find(m.id)
    if (!tie.has(root)) tie.set(root, root)
    const other = first.get(m.from)
    if (other === undefined) first.set(m.from, root)
    else tie.set(top(other), top(root))
  }
  let sets = 0
  for (const [root, to] of tie) if (to === root) sets++
  return tie.size - sets
}

/**
 * Agglomerative region-adjacency-graph merge. Union-find over regions; each
 * round folds every adjacent pair whose ΔE is under `mergeThreshold` or where
 * either side is below `minArea`, closest pair first. A round ranks and judges
 * its pairs on their distances as it began, so a rim folds into the region a
 * fragment of it was close to. A union that would visibly repaint the larger
 * side (by `SAME_INK_DE00`) must also pass on the regions as they are when it
 * is reached — statistical region merging tests its predicate on the current
 * regions (Nock & Nielsen 2004) — so a line never takes the color of a fill
 * one of its rim fragments sat beside. Adjacent pairs are judged
 * on their means over *every* pixel, rims included: a sliver the flood grew
 * from a lone flat pixel is rim material (a chroma-bled speck of black along a
 * pupil), and what folds it into the region it lies against is the tint of
 * that region's own rim — which its flat core would hide. A thin feature whose
 * ink was unmixed from its rim stands for that ink instead (`inkL`/`inkA`/
 * `inkB`, each region's ink times its size) against any region that is not rim
 * material (`plain`: neither a speaking core nor an unmixed ink), so a black
 * outline and the dark navy claws inside it, which their rims would blend
 * toward each other, stay two colors. The surviving *color* is that of the
 * merged flat cores when they speak for the region (see `coreSpeaks` — so the
 * rims a region gathers never tint it, and a white counter split into specks
 * by compression still reads white), else the size-weighted mean of its parts'
 * inks; consolidation and the `maxRegions` cap compare those rendered colors,
 * so two regions that would paint the same become one palette entry. The cap
 * folds pairs by least added squared color error (Ward) until the count is
 * met, however different the remaining hues are — or, under `keepVisible`,
 * until the cheapest fold left would repaint a feature, within the budget's
 * ceiling (`visibleCeiling`), the budget raised by the colors the markers of
 * `split` hold beyond one each (`splitColors`).
 * Returns the parent array (each region's representative root).
 */
function mergeRegions(
  region: Int32Array,
  w: number,
  h: number,
  regionCount: number,
  mL: Float64Array,
  mA: Float64Array,
  mB: Float64Array,
  size: Float64Array,
  inkL: Float64Array,
  inkA: Float64Array,
  inkB: Float64Array,
  plain: Uint8Array,
  fullL: Float64Array,
  fullA: Float64Array,
  fullB: Float64Array,
  coreL: Float64Array,
  coreA: Float64Array,
  coreB: Float64Array,
  coreN: Int32Array,
  exactN: Int32Array,
  represented: Uint8Array,
  evidenceLab: Float64Array,
  flatThreshold: number,
  mergeThreshold: number,
  sizeBias: number,
  floor: number,
  minArea: number,
  maxRegions: number,
  keepVisible: boolean,
  split: MarkerStat[],
  scale: number,
): Int32Array {
  const parent = new Int32Array(regionCount)
  for (let i = 0; i < regionCount; i++) parent[i] = i
  const find = (x: number): number => {
    let r = x
    while (parent[r] !== r) r = parent[r]
    while (parent[x] !== r) {
      const next = parent[x]
      parent[x] = r
      x = next
    }
    return r
  }
  // ΔE between the colors two regions are rendered with.
  const meanDelta = (a: number, b: number): number => {
    const dl = mL[a] - mL[b]
    const da = mA[a] - mA[b]
    const db = mB[a] - mB[b]
    return Math.sqrt(dl * dl + da * da + db * db)
  }
  // Whether a region is a clean fill: a flat core that speaks for it, enough of
  // it exact, so the core's mean is the color the drawing painted.
  const minFill = EXACT_FILL_MIN * scale * scale
  const clean = (r: number): boolean =>
    exactN[r] >= minFill &&
    exactN[r] >= CLEAN_SHARE * coreN[r] &&
    coreSpeaks(coreN[r], size[r], scale * scale)
  // Two clean fills are judged on those colors alone, under size-aware merging:
  // no rim to tint them and no noise to allow for past `cleanFloor`.
  const cleanPair = (a: number, b: number): boolean => sizeBias > 0 && clean(a) && clean(b)
  const cleanFloor = Math.min(floor, CLEAN_FLOOR)
  // ΔE the adjacency rounds merge on: between the colors of two clean fills,
  // else between two regions' inks (an unmixed ink, else the mean over every
  // pixel), or between their means over every pixel when either is rim material
  // (see `mergeRegions`).
  const inkDelta = (a: number, b: number): number => {
    if (cleanPair(a, b)) return meanDelta(a, b)
    const ink = plain[a] === 0 && plain[b] === 0
    const dl = ink ? inkL[a] / size[a] - inkL[b] / size[b] : fullL[a] / size[a] - fullL[b] / size[b]
    const da = ink ? inkA[a] / size[a] - inkA[b] / size[b] : fullA[a] / size[a] - fullA[b] / size[b]
    const db = ink ? inkB[a] / size[a] - inkB[b] / size[b] : fullB[a] / size[a] - fullB[b] / size[b]
    return Math.sqrt(dl * dl + da * da + db * db)
  }
  // Size-aware merge tolerance (Nock & Nielsen 2004). Off (`sizeBias === 0`) it
  // is the flat `mergeThreshold` — byte-identical. On, the per-region bound
  // b(|R|) = SRM_SCALE / sqrt(|R|) decays with area, so the pair limit floors at
  // `floor` (SRM_FLOOR, or PRISTINE_FLOOR on noise-free art) for two large
  // regions (near-identical to merge) and rises for small ones (a sliver folds
  // freely). Root sizes, so it tracks each round. Two clean fills merge under
  // `cleanFloor`, whatever their sizes.
  // Areas count source pixels: a supersampled region is `scale²` times its size.
  const mergeLimit = (a: number, b: number): number => {
    if (sizeBias <= 0) return mergeThreshold
    if (cleanPair(a, b)) return cleanFloor
    return floor + sizeBias * SRM_SCALE * scale * (1 / Math.sqrt(size[a]) + 1 / Math.sqrt(size[b]))
  }
  // The color a union of `a` and `b` is rendered with, into `paint`: their
  // merged flat interior when it speaks for the region — the rims it gathered
  // do not — else the size-weighted mean of the parts' inks.
  const paint = new Float64Array(3)
  const unionPaint = (a: number, b: number): void => {
    const nn = size[a] + size[b]
    const core = coreN[a] + coreN[b]
    if (coreSpeaks(core, nn, scale * scale)) {
      paint[0] = (coreL[a] + coreL[b]) / core
      paint[1] = (coreA[a] + coreA[b]) / core
      paint[2] = (coreB[a] + coreB[b]) / core
    } else {
      paint[0] = (inkL[a] + inkL[b]) / nn
      paint[1] = (inkA[a] + inkA[b]) / nn
      paint[2] = (inkB[a] + inkB[b]) / nn
    }
  }
  // Whether a union of `a` and `b` visibly repaints the larger of the two, the
  // region it keeps: its color moves by `SAME_INK_DE00` or more (a line taking
  // the color of a fill's flat core, where a rim folding into its region leaves
  // that region's color as it is).
  const repaintsKept = (a: number, b: number): boolean => {
    const keep = size[a] >= size[b] ? a : b
    unionPaint(a, b)
    return oklabDe00(mL[keep], mA[keep], mB[keep], paint[0], paint[1], paint[2]) >= SAME_INK_DE00
  }
  // Whether a union of `a` and `b` takes a fill of the drawing into the larger
  // of the two: a region with as much flat core as a clean fill holds.
  const takesFill = (a: number, b: number): boolean => coreN[size[a] < size[b] ? a : b] >= minFill
  const union = (a: number, b: number): void => {
    // Fold the smaller into the larger (keep the dominant color id stable).
    const keep = size[a] >= size[b] ? a : b
    const drop = keep === a ? b : a
    const nn = size[a] + size[b]
    if (nn > 0) {
      unionPaint(keep, drop)
      mL[keep] = paint[0]
      mA[keep] = paint[1]
      mB[keep] = paint[2]
    }
    fullL[keep] += fullL[drop]
    fullA[keep] += fullA[drop]
    fullB[keep] += fullB[drop]
    inkL[keep] += inkL[drop]
    inkA[keep] += inkA[drop]
    inkB[keep] += inkB[drop]
    plain[keep] &= plain[drop]
    coreL[keep] += coreL[drop]
    coreA[keep] += coreA[drop]
    coreB[keep] += coreB[drop]
    coreN[keep] += coreN[drop]
    exactN[keep] += exactN[drop]
    size[keep] = nn
    parent[drop] = keep
    if (
      represented[drop] > 0 &&
      (represented[keep] === 0 || represented[drop] < represented[keep])
    ) {
      represented[keep] = represented[drop]
      evidenceLab[keep * 3] = evidenceLab[drop * 3]
      evidenceLab[keep * 3 + 1] = evidenceLab[drop * 3 + 1]
      evidenceLab[keep * 3 + 2] = evidenceLab[drop * 3 + 2]
    }
  }
  // CIEDE2000 between the colors two regions are rendered with.
  const renderedDe00 = (a: number, b: number): number =>
    oklabDe00(mL[a], mA[a], mB[a], mL[b], mA[b], mB[b])
  // CIEDE2000 between a represented region's ink and the color another region
  // is rendered with.
  const inkDe00 = (ink: number, other: number): number => {
    const [r, g, b] = oklabToRgb(mL[other], mA[other], mB[other])
    const [L, A, B] = rgbToLab(r, g, b)
    return ciede2000(
      evidenceLab[ink * 3],
      evidenceLab[ink * 3 + 1],
      evidenceLab[ink * 3 + 2],
      L,
      A,
      B,
    )
  }
  // A rare ink stays its own region against a neighbor whose color is visibly
  // not that ink, when only the size term would fold it: the smaller of the two
  // is represented, both clear the speck floor, they are no near-duplicates, and
  // the ink its votes are for differs from the neighbor's color by the same-ink
  // floor (a strand of hair the rim blends darken still folds into the hair) —
  // by a visible difference (`OWN_SCALE_DE00`) when its votes reach only its own
  // scale's floor.
  const keepsApart = (a: number, b: number, d: number): boolean => {
    const small = size[a] <= size[b] ? a : b
    const other = small === a ? b : a
    return (
      represented[small] > 0 &&
      size[a] >= minArea &&
      size[b] >= minArea &&
      d >= floor &&
      inkDe00(small, other) >= (represented[small] === 1 ? SAME_INK_DE00 : OWN_SCALE_DE00)
    )
  }

  // Directed adjacency edges (unique unordered root pairs collected per round).
  const collectEdges = (): Array<[number, number]> => {
    const seen = new Set<number>()
    const edges: Array<[number, number]> = []
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        const a = region[i]
        if (a < 0) continue
        const ra = find(a)
        if (x + 1 < w) {
          const b = region[i + 1]
          if (b >= 0) {
            const rb = find(b)
            if (ra !== rb) {
              const key = ra < rb ? ra * regionCount + rb : rb * regionCount + ra
              if (!seen.has(key)) {
                seen.add(key)
                edges.push(ra < rb ? [ra, rb] : [rb, ra])
              }
            }
          }
        }
        if (y + 1 < h) {
          const b = region[i + w]
          if (b >= 0) {
            const rb = find(b)
            if (ra !== rb) {
              const key = ra < rb ? ra * regionCount + rb : rb * regionCount + ra
              if (!seen.has(key)) {
                seen.add(key)
                edges.push(ra < rb ? [ra, rb] : [rb, ra])
              }
            }
          }
        }
      }
    }
    return edges
  }

  // Regions a band left empty take no part.
  let activeRegions = 0
  for (let i = 0; i < regionCount; i++) if (size[i] > 0) activeRegions++
  for (let round = 0; round < 64; round++) {
    const edges = collectEdges()
    // Candidates ordered by ΔE, then region ids, for a deterministic sequence.
    const cand = edges
      .map(([a, b]): [number, number, number] => [a, b, inkDelta(a, b)])
      .toSorted((p, q) => p[2] - q[2] || p[0] - q[0] || p[1] - q[1])
    let merged = false
    for (const [a, b, d] of cand) {
      const ra = find(a)
      const rb = find(b)
      if (ra === rb) continue
      const limit = mergeLimit(ra, rb)
      const small = size[ra] < minArea || size[rb] < minArea
      if (!(d < limit || small) || keepsApart(ra, rb, d)) continue
      // `d` is the pair's distance as the round began, and a side may have
      // grown since: two alike fragments, one now part of a line and the other
      // of a fill. A union that leaves the larger side its color (a rim or a
      // speck folding into the region it borders) stands on that distance; one
      // that would visibly repaint it, or that would take a fill in, must also
      // pass on the regions as they are, where statistical region merging tests
      // its predicate (Nock & Nielsen 2004).
      if (
        !small &&
        inkDelta(ra, rb) >= limit &&
        (repaintsKept(ra, rb) || (sizeBias > 0 && takesFill(ra, rb)))
      ) {
        continue
      }
      union(ra, rb)
      activeRegions--
      merged = true
    }
    if (!merged) break
  }

  // Global near-duplicate consolidation: fold together regions whose mean
  // colors are within the consolidation distance even when they do not touch,
  // regions rendered in colors no eye tells apart (under `SAME_INK_DE00`: Oklab
  // spreads the darkest values, so #000000 and #010101 lie further apart there
  // than the distance allows while CIEDE2000 puts them 0.3 apart), and a rare
  // ink no flat core speaks for into the region of the same ink — two separate
  // black outlines become one palette color. Greedy by descending size, so the
  // largest region of a color is the representative; a region joins the nearest
  // of those it matches. Two clean fills are held to `cleanFloor` and
  // `CLEAN_DE00` instead. The first two tests are gated on the distance between
  // the colors the regions paint, so they never merge genuinely different ones
  // (a blue strap into a black outline); the third reads a region's votes,
  // which a union hands on from the part it drops, so a coreless region can
  // still join the ink of a fragment it took in. Under size-aware merging the
  // pass uses the near-duplicate `floor` so it consolidates true duplicates
  // without re-merging the close-but-distinct dominant colors the adjacency
  // pass kept apart.
  const consolidateDist = sizeBias > 0 ? floor : mergeThreshold
  const roots: number[] = []
  for (let i = 0; i < regionCount; i++) if (find(i) === i && size[i] > 0) roots.push(i)
  roots.sort((a, b) => size[b] - size[a] || a - b)
  const reps: number[] = []
  for (const r of roots) {
    let repFor = -1
    let nearest = Infinity
    // A rare ink's fragment cut off from the rest of its ink (a strand of hair
    // between two outlines) joins it: its votes are for that ink, whatever color
    // its rims tint it toward. They speak only where no flat core does: a fill
    // that took in such a fragment is still the color of its own core.
    if (represented[r] > 0 && !coreSpeaks(coreN[r], size[r], scale * scale)) {
      for (const rep of reps) {
        const d = inkDe00(r, rep)
        if (d >= SAME_INK_DE00 || d >= nearest) continue
        repFor = rep
        nearest = d
      }
    }
    if (repFor === -1) {
      for (const rep of reps) {
        const d = meanDelta(r, rep)
        if (d >= nearest) continue
        const both = cleanPair(r, rep)
        if (
          d < (both ? cleanFloor : consolidateDist) ||
          renderedDe00(r, rep) < (both ? CLEAN_DE00 : SAME_INK_DE00)
        ) {
          repFor = rep
          nearest = d
        }
      }
    }
    if (repFor === -1) reps.push(r)
    else {
      // The representative keeps its id (it is at least as large, so it stays
      // the root on a tie), so a later match joins it, not a folded region.
      union(repFor, r)
      activeRegions--
    }
  }

  // Cap: while more than `maxRegions` colors remain, fold the pair of
  // representatives whose union adds the least total squared color error (Ward
  // 1963): cost = |A|·|B| / (|A| + |B|) · ΔE², on the rendered colors. A tiny
  // odd-colored speck folds before two large fields of one hue, and two large
  // distinct hues fold last, so a budget spends its damage where it shows
  // least. Under `keepVisible` the cap stops at the first fold that would show
  // — a pair at least `CAP_VISIBLE_DE00` apart, or two clean fills at least
  // `flatThreshold` apart, neither of them a speck (`CAP_SPECK_AREA`) — once
  // the count is within the cap's ceiling (`visibleCeiling`): its folds are a
  // prefix of the hard cap's own, cut short where they would start to show, and
  // the count may stay above the cap.
  // Each root tracks its cheapest partner; a merge refreshes the merged root
  // and every root whose partner it consumed. Ties break on the lower id.
  // A budget the engine spends for itself is raised by the colors the split
  // markers still hold beyond one each, within the same bound. Past that bound
  // the cap folds by cost alone, as it does without a split: the extra color of
  // a split marker can then cost a small feature its own, and split fills,
  // close colors, fold when theirs is the cheapest fold left with the count
  // within the bound and above the budget.
  const ceiling = visibleCeiling(maxRegions)
  const budget =
    maxRegions > 0 && keepVisible
      ? Math.min(maxRegions + splitColors(split, find), ceiling)
      : maxRegions
  if (budget > 0 && activeRegions > budget) {
    const capRoots: number[] = []
    for (let i = 0; i < regionCount; i++) if (find(i) === i && size[i] > 0) capRoots.push(i)
    const active = new Uint8Array(regionCount)
    for (const r of capRoots) active[r] = 1
    const partner = new Int32Array(regionCount).fill(-1)
    const partnerCost = new Float64Array(regionCount).fill(Infinity)
    const speck = CAP_SPECK_AREA * scale * scale
    const wardCost = (a: number, b: number): number => {
      const d = meanDelta(a, b)
      return ((size[a] * size[b]) / (size[a] + size[b])) * d * d
    }
    const shows = (a: number, b: number): boolean =>
      size[a] >= speck &&
      size[b] >= speck &&
      (renderedDe00(a, b) >= CAP_VISIBLE_DE00 ||
        (cleanPair(a, b) && meanDelta(a, b) >= flatThreshold))
    const refresh = (a: number): void => {
      let best = -1
      let bestCost = Infinity
      for (const b of capRoots) {
        if (b === a || active[b] === 0) continue
        const c = wardCost(a, b)
        if (c < bestCost || (c === bestCost && b < best)) {
          bestCost = c
          best = b
        }
      }
      partner[a] = best
      partnerCost[a] = bestCost
    }
    for (const r of capRoots) refresh(r)
    while (activeRegions > budget) {
      let a = -1
      for (const r of capRoots) {
        if (active[r] === 0 || partner[r] < 0) continue
        if (a === -1 || partnerCost[r] < partnerCost[a]) a = r
      }
      if (a === -1) break
      const b = partner[a]
      if (keepVisible && activeRegions <= ceiling && shows(a, b)) break
      union(a, b)
      activeRegions--
      const keep = find(a)
      const drop = keep === a ? b : a
      active[drop] = 0
      refresh(keep)
      for (const c of capRoots) {
        if (active[c] === 0 || c === keep) continue
        if (partner[c] === keep || partner[c] === drop) refresh(c)
        else {
          const cost = wardCost(c, keep)
          if (cost < partnerCost[c] || (cost === partnerCost[c] && keep < partner[c])) {
            partner[c] = keep
            partnerCost[c] = cost
          }
        }
      }
    }
  }

  for (let i = 0; i < regionCount; i++) parent[i] = find(i)
  return parent
}

/** Whole (in-mask) image as one region — fallback when no flat cores exist. */
function singleRegion(image: RasterImage, mask: Uint8Array | null, n: number): SegmentResult {
  const { data } = image
  let sr = 0
  let sg = 0
  let sb = 0
  let c = 0
  const labels = createLabelMap(image.width, image.height, 1)
  for (let p = 0; p < n; p++) {
    if (mask !== null && mask[p] === 0) {
      labels.data[p] = -1
      continue
    }
    labels.data[p] = 0
    sr += data[p * 4]
    sg += data[p * 4 + 1]
    sb += data[p * 4 + 2]
    c++
  }
  const R = c > 0 ? Math.round(sr / c) : 0
  const G = c > 0 ? Math.round(sg / c) : 0
  const B = c > 0 ? Math.round(sb / c) : 0
  return {
    labels,
    paletteHex: [rgbToHex(R, G, B)],
    paletteRgb: new Uint8Array([R, G, B]),
    counts: new Uint32Array([c]),
  }
}
