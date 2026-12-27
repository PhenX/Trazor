/**
 * Mixture-label absorption.
 *
 * K-means can hand a palette entry to the anti-aliased rim between two flat
 * fills: the blend colors along a black-on-red edge cluster into their own
 * centroid, and that centroid then paints a thin ring of an invented color
 * along every such edge (spurious hue). Such a color is not an ink — an
 * anti-aliased pixel is by definition a coverage-weighted blend of the two inks
 * it sits between, so it lies on the segment joining them (inkvec's ink-idea
 * test, `crates/inkvec-trace/src/color.rs`). This pass dissolves a label whose
 * pixels are blends of its two dominant neighbors, splitting each pixel back to
 * whichever neighbor its coverage favors, before the small-region merge.
 *
 * A color that merely happens to sit on a chord is protected: a designer-chosen
 * tint covers flat interior area, an anti-aliased ramp does not, so a label is a
 * candidate only when it has little flat interior, and it is dissolved only when
 * its pixels genuinely straddle the two neighbors (blend evidence on both sides
 * of the chord), never on the chord geometry alone. Deterministic: integer
 * census and a fixed pixel order.
 */
import { oklabLightness } from '@trazor/core'
import type { LabelMap, RasterImage } from '@trazor/core'

/**
 * Below this fraction of interior pixels (all four 4-neighbors share the label)
 * a label is thin enough to be a rim rather than a filled region. A designer's
 * tint fills area and clears this bar, so it is never a candidate.
 */
const INTERIOR_MAX = 0.5

/** The two dominant neighbors must account for at least this share of a candidate's edge adjacencies. */
const NEIGHBOR_COVERAGE = 0.7

/** Max squared sRGB residual (byte distance²) of a pixel from the A–B segment to count it explained as a blend. */
export const RESID_MAX2 = 12 * 12

/**
 * A pixel counts as a genuine interior blend only when its coverage weight sits
 * this far inside (0, 1): a pixel at the very ends is essentially one of the two
 * inks — a near-duplicate autoK's merge handles — not a mixture. Keeping the
 * band's evidence to real mid-chord blends is what separates an anti-aliased rim
 * from a chosen tint that merely lies near one ink (inkvec's chord caveat).
 */
const T_INTERIOR = 0.1

/** Fraction of a candidate's pixels that must be interior blends on the A–B segment for it to be a blend band. */
const EXPLAINED_MIN = 0.8

/** Fewest pixels a candidate needs before the blend statistics are trusted. */
const MIN_CANDIDATE_PIXELS = 8

/**
 * Weight of color `a` against `b` for pixel `(pr, pg, pb)` and the squared sRGB
 * residual from the segment: the least-squares mixing weight `t = (P−b)·(a−b) /
 * |a−b|²` clamped to [0, 1], and `|P − (b + t(a−b))|²`. A rasterizer blends an
 * anti-aliased edge in encoded sRGB (SVG `color-interpolation: sRGB`, canvas,
 * Skia, Cairo), so the projection is exact in those same values — the identical
 * derivation as `@trazor/trace`'s `coverageOf`, here also returning the residual
 * the blend test needs. `t < 0` (colors coincide) reports no edge.
 */
export function project(
  pr: number,
  pg: number,
  pb: number,
  ar: number,
  ag: number,
  ab: number,
  br: number,
  bg: number,
  bb: number,
): { t: number; resid2: number } {
  const dr = ar - br
  const dg = ag - bg
  const db = ab - bb
  const d2 = dr * dr + dg * dg + db * db
  if (d2 < 1) return { t: -1, resid2: Infinity }
  let t = ((pr - br) * dr + (pg - bg) * dg + (pb - bb) * db) / d2
  if (t < 0) t = 0
  else if (t > 1) t = 1
  const qr = br + t * dr
  const qg = bg + t * dg
  const qb = bb + t * db
  const er = pr - qr
  const eg = pg - qg
  const eb = pb - qb
  return { t, resid2: er * er + eg * eg + eb * eb }
}

/** Pixel `p` of `px` read as a blend of labels `a` and `b` ({@link project} on their colors). */
export function blendOf(
  px: Uint8ClampedArray,
  p: number,
  paletteRgb: Uint8Array,
  a: number,
  b: number,
): { t: number; resid2: number } {
  return project(
    px[p * 4],
    px[p * 4 + 1],
    px[p * 4 + 2],
    paletteRgb[a * 3],
    paletteRgb[a * 3 + 1],
    paletteRgb[a * 3 + 2],
    paletteRgb[b * 3],
    paletteRgb[b * 3 + 1],
    paletteRgb[b * 3 + 2],
  )
}

/** Label `c`'s own color read as a blend of labels `a` and `b`. */
export function paletteBlend(
  paletteRgb: Uint8Array,
  c: number,
  a: number,
  b: number,
): { t: number; resid2: number } {
  return project(
    paletteRgb[c * 3],
    paletteRgb[c * 3 + 1],
    paletteRgb[c * 3 + 2],
    paletteRgb[a * 3],
    paletteRgb[a * 3 + 1],
    paletteRgb[a * 3 + 2],
    paletteRgb[b * 3],
    paletteRgb[b * 3 + 1],
    paletteRgb[b * 3 + 2],
  )
}

/**
 * Dissolve labels that are anti-aliased blends of their two dominant neighbors,
 * reassigning each of their pixels to whichever neighbor its coverage favors.
 * Mutates and returns `labels`; the palette keeps its length (a dissolved label
 * simply owns no pixels). `paletteRgb` is the RGB bytes per label
 * (`labels.count * 3`). A no-op when there are fewer than three labels.
 */
export function absorbMixtureLabels(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
): LabelMap {
  const { width: w, height: h, data } = labels
  const k = labels.count
  const n = w * h
  if (k < 3 || n === 0) return labels
  const px = image.data

  // ---- pass 1: pixel counts, interior counts, and the label-adjacency matrix ----
  const total = new Uint32Array(k)
  const interior = new Uint32Array(k)
  const adj = new Uint32Array(k * k) // adj[L*k + m] = boundary adjacencies of L to m
  for (let y = 0; y < h; y++) {
    const row = y * w
    for (let x = 0; x < w; x++) {
      const i = row + x
      const l = data[i]
      if (l < 0 || l >= k) continue
      total[l]++
      let isInterior = true
      const base = l * k
      // Left/right/up/down neighbors: census the differing labels, note interior.
      if (x > 0) {
        const m = data[i - 1]
        if (m !== l) {
          isInterior = false
          if (m >= 0 && m < k) adj[base + m]++
        }
      }
      if (x < w - 1) {
        const m = data[i + 1]
        if (m !== l) {
          isInterior = false
          if (m >= 0 && m < k) adj[base + m]++
        }
      }
      if (y > 0) {
        const m = data[i - w]
        if (m !== l) {
          isInterior = false
          if (m >= 0 && m < k) adj[base + m]++
        }
      }
      if (y < h - 1) {
        const m = data[i + w]
        if (m !== l) {
          isInterior = false
          if (m >= 0 && m < k) adj[base + m]++
        }
      }
      if (isInterior) interior[l]++
    }
  }

  // ---- decide each candidate's two dominant neighbors from the adjacency row ----
  // dom[L] = A (favored, weight-1 side), dom2[L] = B, or -1 when L is not a candidate.
  const domA = new Int32Array(k).fill(-1)
  const domB = new Int32Array(k).fill(-1)
  for (let l = 0; l < k; l++) {
    if (total[l] < MIN_CANDIDATE_PIXELS) continue
    if (interior[l] >= INTERIOR_MAX * total[l]) continue // fills area → a real ink
    const base = l * k
    let a = -1
    let b = -1
    let aC = 0
    let bC = 0
    let sum = 0
    for (let m = 0; m < k; m++) {
      const c = adj[base + m]
      if (c === 0) continue
      sum += c
      if (c > aC || (c === aC && m < a)) {
        b = a
        bC = aC
        a = m
        aC = c
      } else if (c > bC || (c === bC && m < b)) {
        b = m
        bC = c
      }
    }
    if (a < 0 || b < 0 || sum === 0) continue
    if (aC + bC < NEIGHBOR_COVERAGE * sum) continue // borders more than two regions
    domA[l] = a
    domB[l] = b
  }

  // ---- pass 2: per-pixel blend evidence for each candidate ----
  const explained = new Uint32Array(k)
  for (let i = 0; i < n; i++) {
    const l = data[i]
    if (l < 0 || l >= k || domA[l] < 0) continue
    const { t, resid2 } = blendOf(px, i, paletteRgb, domA[l], domB[l])
    if (t < 0) continue
    if (resid2 <= RESID_MAX2 && t >= T_INTERIOR && t <= 1 - T_INTERIOR) explained[l]++
  }

  // ---- which candidates pass: a low-interior band of genuine mid-chord blends ----
  const dissolve = new Uint8Array(k)
  let any = false
  for (let l = 0; l < k; l++) {
    if (domA[l] < 0) continue
    if (explained[l] < EXPLAINED_MIN * total[l]) continue
    dissolve[l] = 1
    any = true
  }
  if (!any) return labels

  // ---- pass 3: split each dissolved label's pixels to the favored neighbor ----
  for (let i = 0; i < n; i++) {
    const l = data[i]
    if (l < 0 || l >= k || dissolve[l] === 0) continue
    const { t } = blendOf(px, i, paletteRgb, domA[l], domB[l])
    data[i] = t >= 0.5 ? domA[l] : domB[l]
  }
  return labels
}

/**
 * Squared sRGB distance (byte²) a seam pixel must keep from its own label's
 * color: the A–B blend explains it at least three times as well as that label
 * does (`RESID_MAX2` is 12², this is 36²), so a real line drawn in the label's
 * color — whose pixels carry that color — is never taken for a seam.
 */
const SEAM_FAR2 = 36 * 36

/** Longest run of a third label across an edge (px) that can be its anti-aliased seam. */
const SEAM_MAX_RUN = 2

/**
 * Hand a captured seam back to the two regions it separates. A priority flood
 * (or a nearest-color assignment) can give the anti-aliased seam between two
 * contrasting fills to a third region that reaches it from one end — its color
 * sits nearer the blend than either side's does — and that region then runs
 * along the seam as a line of the wrong color a pixel wide (orange between a
 * black cape and a cream outline). A run of at most `SEAM_MAX_RUN` pixels of
 * label C, across which the labels on either side are A and B (different, and
 * neither is C), is that seam when C's own color is a third color — off the
 * A–B blend segment by `SEAM_FAR2`; a tone between the two is an intermediate
 * ink whose thin stretches may be real, and the mixture pass owns it — and every
 * pixel of the run lies on the segment (`RESID_MAX2`), well inside it
 * (`T_INTERIOR`), and far from C's own color (`SEAM_FAR2`): the run's pixels go
 * to the two sides by its summed coverage, as the blend test in
 * {@link absorbMixtureLabels} splits a dissolved label.
 *
 * Mutates `labels`; `paletteRgb` is the RGB bytes per label, `scale` the
 * working pixels per source pixel (a supersampled image's seam is that many
 * times wider). Returns the number of pixels moved. Deterministic: the runs are
 * read from the labels as they were — rows first, then columns, a pixel keeping
 * its first decision — and the moves are applied after the scan.
 */
export function returnSeamPixels(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  scale = 1,
): number {
  const { width: w, height: h, data } = labels
  const k = labels.count
  const n = w * h
  if (k < 3 || n === 0) return 0
  const px = image.data
  const maxRun = Math.max(SEAM_MAX_RUN, Math.round(SEAM_MAX_RUN * scale))
  const target = new Int32Array(n).fill(-1)
  const weight = new Float64Array(maxRun)
  /** Pixel `i`'s weight of `a` against `b` when it is a seam blend far from `c`, else −1. */
  const seamBlend = (i: number, a: number, b: number, c: number): number => {
    const p = i * 4
    const { t, resid2 } = blendOf(px, i, paletteRgb, a, b)
    if (t < T_INTERIOR || t > 1 - T_INTERIOR || resid2 > RESID_MAX2) return -1
    const dr = px[p] - paletteRgb[c * 3]
    const dg = px[p + 1] - paletteRgb[c * 3 + 1]
    const db = px[p + 2] - paletteRgb[c * 3 + 2]
    return dr * dr + dg * dg + db * db >= SEAM_FAR2 ? t : -1
  }
  /** Whether label `c`'s own color is a third color, off the A–B blend segment. */
  const third = (a: number, b: number, c: number): boolean =>
    paletteBlend(paletteRgb, c, a, b).resid2 >= SEAM_FAR2
  // Rows (step 1), then columns (step w): a run starts right after its A pixel.
  for (const [step, span, lanes] of [
    [1, w, h],
    [w, h, w],
  ] as const) {
    for (let lane = 0; lane < lanes; lane++) {
      const first = step === 1 ? lane * w : lane
      for (let s = 1; s + 1 < span; s++) {
        const i = first + s * step
        const c = data[i]
        const a = data[i - step]
        if (c < 0 || a < 0 || a === c) continue
        for (let len = 1; len <= maxRun && s + len < span; len++) {
          const last = i + (len - 1) * step
          if (data[last] !== c) break
          const b = data[last + step]
          if (b === c) continue
          if (b < 0 || b === a || !third(a, b, c)) break
          let seam = true
          for (let j = 0; j < len && seam; j++) {
            weight[j] = seamBlend(i + j * step, a, b, c)
            seam = weight[j] >= 0
          }
          if (!seam) break
          // The run splits once: its summed coverage by A, rounded, is how many
          // of its pixels (from the A side) go to A; the rest go to B.
          let cover = 0
          for (let j = 0; j < len; j++) cover += weight[j]
          const toA = Math.round(cover)
          for (let j = 0; j < len; j++) {
            const q = i + j * step
            if (target[q] < 0) target[q] = j < toA ? a : b
          }
          break
        }
      }
    }
  }
  let moved = 0
  for (let i = 0; i < n; i++) {
    if (target[i] < 0) continue
    data[i] = target[i]
    moved++
  }
  return moved
}

/** Mean width (px) — twice the area over the perimeter — up to which a region can be a blend band. */
export const BAND_MAX_WIDTH = 6

/**
 * Least share of a band's border the two regions it runs between must hold
 * together, and the least share of that the lesser of the two must hold: a band
 * runs *between* its two neighbors, so it borders both along its length — a
 * spur that meets the second one only at its tip is not one.
 */
const BAND_SIDE_SHARE = 0.25

/**
 * Loosest distance of a band pixel from the A–B blend segment, as a share of
 * the segment's length, that still reads as a blend. A compressed source keeps
 * its lightness edge sharp but smears the chroma across it (chroma subsampling),
 * so an anti-aliased pixel of a saturated edge sits off the segment by up to a
 * fifth of the contrast across it — the band's mean, where those errors cancel,
 * is held to `BAND_MEAN_RESID2` instead.
 */
const BAND_RESID_SHARE = 0.2

/**
 * Squared sRGB distance (byte²) of the band's mean color from the A–B blend
 * segment up to which the band is a blend of the two, or `BAND_MEAN_SHARE` of
 * the segment's length where that is more: the smeared chroma of a compressed
 * edge grows with the contrast across it. A stroke drawn in a color of its own
 * (a neutral gray strap between a blue and a black) sits off the segment by
 * more, on every pixel alike.
 */
const BAND_MEAN_RESID2 = 20 * 20
const BAND_MEAN_SHARE = 0.14

/** The two as one bound, `apart2` being the squared length of the segment. */
export const meanReach2Of = (apart2: number): number =>
  Math.max(BAND_MEAN_RESID2, BAND_MEAN_SHARE * BAND_MEAN_SHARE * apart2)

/** Share of a band's pixels that must lie on the A–B blend segment, its ends included (within {@link reach2Of}). */
const BAND_EXPLAINED = 0.7

/**
 * Squared sRGB distance (byte²) from the blends of two colors within which a
 * pixel of a compressed edge between them is one: `BAND_RESID_SHARE` of the
 * distance between the two (`apart2`, squared), at least `RESID_MAX2`.
 */
export const reach2Of = (apart2: number): number =>
  Math.max(RESID_MAX2, BAND_RESID_SHARE * BAND_RESID_SHARE * apart2)

/** Squared sRGB distance (byte²) between the colors of labels `a` and `b`. */
export function gap2(paletteRgb: Uint8Array, a: number, b: number): number {
  const dr = paletteRgb[a * 3] - paletteRgb[b * 3]
  const dg = paletteRgb[a * 3 + 1] - paletteRgb[b * 3 + 1]
  const db = paletteRgb[a * 3 + 2] - paletteRgb[b * 3 + 2]
  return dr * dr + dg * dg + db * db
}

/**
 * Least spread of a band's coverage (its 80th less its 20th percentile) for a
 * band thicker than a hair to read as a ramp across it: a blend band covers a
 * stretch of the ramp between its neighbors, a stroke drawn in an intermediate
 * color holds one level.
 */
const BAND_RAMP_SPREAD = 0.2

/**
 * Largest share of flat pixels (the segmenter's markers) a band thicker than a
 * hair may hold: a flat core is a stroke painted in that color, while a blend
 * band has none, or the odd pixel of it where compression flattened the ramp.
 */
export const BAND_FLAT_SHARE = 0.05

/**
 * Least slope of a band of blend colors, as a share of the usual one of the
 * image's plain edges, for it to be a soft edge between its two sides: a band
 * the drawing holds there has a width of its own to cross besides its edges.
 */
const BAND_STEEPNESS = 0.4

/** Share of either color past which a pixel lies too far from the middle of their edge to tell its slope. */
const EDGE_MIDDLE = 0.75

/** Share of either color past which it lies too far to tell what the slope is at the middle. */
const EDGE_END = 0.95

/**
 * How far (sRGB levels) a pixel may lie beyond the color of a side and still be
 * that color, as noise takes it; one further on has a color of its own.
 */
const EDGE_END_REACH = 24

/** How much brighter (sRGB levels) noise makes a channel of an ink darker than a color. */
const DARKER_NOISE = 8

/**
 * Least slope of the levelest quarter of a band that lies mostly past
 * `EDGE_MIDDLE`, each pixel's read for the middle, as a share of the usual one:
 * a line in a color near that of one side holds it over part of its width.
 */
const LEVEL_STEEPNESS = 0.6

/**
 * How much the share of `a` in the blends of labels `a` and `b` changes per pixel
 * at `p`, or null away from the middle of their edge (`EDGE_MIDDLE`).
 */
export function slopeAcross(
  px: Uint8ClampedArray,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  p: number,
  a: number,
  b: number,
): number | null {
  const { t } = blendOf(px, p, paletteRgb, a, b)
  return Math.max(t, 1 - t) > EDGE_MIDDLE ? null : changeAt(px, labels, paletteRgb, p, a, b)
}

/** The slope at `p` ({@link slopeAcross}), wherever it lies. */
function changeAt(
  px: Uint8ClampedArray,
  { width: w, height: h }: LabelMap,
  paletteRgb: Uint8Array,
  p: number,
  a: number,
  b: number,
): number {
  const share = (q: number): number => blendOf(px, q, paletteRgb, a, b).t
  const x = p % w
  /** The change along one axis, between the pixels on either side that the image holds. */
  const along = (step: number, before: boolean, after: boolean): number => {
    if (!before && !after) return 0
    const change = share(before ? p - step : p) - share(after ? p + step : p)
    return change / (Number(before) + Number(after))
  }
  return Math.hypot(along(1, x > 0, x + 1 < w), along(w, p >= w, p + w < w * h))
}

/**
 * How far past the color of label `own` pixel `p` lies, seen from that of `other`,
 * as a share of the distance between the two: negative short of it.
 */
export function pastOwn(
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
 * Whether pixel `p` has a color of its own past that of label `own` at an edge
 * with `other`: `EDGE_END_REACH` levels further on, or as far from it and darker
 * in every channel, as black is beside a dark red whatever lies across. A pixel
 * off to another side is the edge's own, its chroma smeared by compression.
 */
function liesPast(
  px: Uint8ClampedArray,
  p: number,
  paletteRgb: Uint8Array,
  own: number,
  other: number,
): boolean {
  const past = pastOwn(px, p, paletteRgb, own, other)
  if (past * Math.sqrt(gap2(paletteRgb, own, other)) > EDGE_END_REACH) return true
  let off = 0
  for (let m = 0; m < 3; m++) {
    const d = px[p * 4 + m] - paletteRgb[own * 3 + m]
    if (d > DARKER_NOISE) return false
    off += d * d
  }
  return off > EDGE_END_REACH * EDGE_END_REACH
}

/** The middle one of `values`, the higher of two. */
export const medianOf = (values: readonly number[]): number =>
  values.toSorted((a, b) => a - b)[values.length >> 1]

/**
 * Whether a band of blend colors is as steep as a soft edge, `usual` being the
 * usual slope of the image's plain edges, infinite where none shows. Each of
 * `pixels` is read between the two labels `sides` gives for it.
 *
 * The usual slope of the pixels in the middle of the edge ({@link slopeAcross})
 * reaches `BAND_STEEPNESS`. Where they are fewer than half, the band holds a color
 * near that of one side, and its rims alone lie in the middle: its other pixels
 * tell too (`LEVEL_STEEPNESS`). On an edge the slope falls with the share `t` of a
 * color as `4t(1 − t)`, the slope of a logistic curve, so each one's is divided
 * by that; past `EDGE_END` it says nothing, unless the pixel lies past that side's
 * color ({@link liesPast}), where it is level. Where the slope is unknown it is
 * steep.
 */
export function isSteep(
  px: Uint8ClampedArray,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  pixels: readonly number[] | Int32Array,
  sides: (p: number) => readonly [number, number],
  usual: number,
): boolean {
  if (usual === Infinity) return true
  const middle: number[] = []
  const all: number[] = []
  for (const p of pixels) {
    const [a, b] = sides(p)
    const { t } = blendOf(px, p, paletteRgb, a, b)
    const most = Math.max(t, 1 - t)
    if (most > EDGE_END) {
      if (t > 0.5 ? liesPast(px, p, paletteRgb, a, b) : liesPast(px, p, paletteRgb, b, a)) {
        all.push(0)
      }
      continue
    }
    const slope = changeAt(px, labels, paletteRgb, p, a, b)
    all.push(slope / (4 * t * (1 - t)))
    if (most <= EDGE_MIDDLE) middle.push(slope)
  }
  if (middle.length > 0 && medianOf(middle) < BAND_STEEPNESS * usual) return false
  if (2 * middle.length >= pixels.length || all.length === 0) return true
  return all.toSorted((s, r) => s - r)[all.length >> 2] >= LEVEL_STEEPNESS * usual
}

/**
 * Least coverage of an outline's ink, read in lightness against the field, that
 * a hair's darkest pixel must reach for the hair to be a stroke of that ink: a
 * stroke thins away from the outline it leaves, but where it joins it, it is the
 * outline's ink.
 */
const STROKE_PEAK_COVERAGE = 0.9

/**
 * Least share of a hair's extent (its bounding box's diagonal) the pixels where
 * it meets outlines must span: a stroke runs from one outline to another across
 * its field, while a glyph that touches an outline meets it at one tip.
 */
const STROKE_SPAN = 0.5

/**
 * Passes over the regions: a band's pixels can go to a neighbor that was a band
 * itself, left for the next pass to settle.
 */
const BAND_ROUNDS = 2

/**
 * Dissolve thin blend bands into the two regions they run between. A soft edge
 * between two contrasting fills — a blurred outline, a downscaled or compressed
 * one — spans several pixels, and a region seeded inside that ramp (a few of
 * its pixels flat enough to be a marker) grows along it as a band of the blend
 * color: a rosy line between an orange field and a blue outline, a salmon rim
 * around every orange shape on white. Such a band is no area of the drawing —
 * each of its pixels is a coverage-weighted blend of the two fills (inkvec's
 * ink-idea test) — so every pixel goes to the fill its coverage favors.
 *
 * A region component (4-connected) is such a band when it is thin (mean width
 * at most `BAND_MAX_WIDTH`), runs between two other regions A and B (together
 * holding `NEIGHBOR_COVERAGE` of its border, the lesser `BAND_SIDE_SHARE` of
 * that), its mean color lies well inside the A–B blend segment (`T_INTERIOR`,
 * `BAND_MEAN_RESID2`) and `BAND_EXPLAINED` of its pixels are blends too. A hair
 * — nowhere three pixels thick — goes on that alone; a thicker band must also
 * read as a ramp across it (`BAND_RAMP_SPREAD`) with no flat core
 * (`BAND_FLAT_SHARE`), so a stroke drawn in an intermediate color is kept. Both
 * are as steep as a soft edge ({@link isSteep}): grain spreads the coverage of a
 * band the drawing holds, and leaves its slope. A line within one field, or one
 * whose color is off the segment (a dark outline between two colors), is never
 * touched as a band.
 *
 * A hair within one field that runs from outline to outline is a stroke of the
 * outlines' ink too thin to reach full coverage — compression gives it the
 * field's chroma, so its mean is a color of no ink — and it goes to the outline
 * whose ink it is (see {@link strokeOfOutline}), unless its color also paints a
 * region that is no such stroke: then it is an ink of the drawing, a glyph drawn
 * in it that meets an outline.
 *
 * Mutates `labels`; `paletteRgb` is the RGB bytes per label, `gradient` the
 * segmenter's per-pixel gradient magnitude and `flatThreshold` its marker bound,
 * `scale` the working pixels per source pixel (widths and the hair test are in
 * source pixels), `slope` the usual slope of the image's plain edges
 * (`readEdges` in `settle.ts`), infinite where it is not known. Returns the
 * number of pixels moved. Deterministic: each pass decides every component on the
 * labels as they were and applies the moves after the scan.
 */
export function dissolveBlendBands(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  gradient: Float32Array,
  flatThreshold: number,
  scale = 1,
  slope = Infinity,
): number {
  let moved = 0
  for (let round = 0; round < BAND_ROUNDS; round++) {
    const m = dissolveBandsOnce(image, labels, paletteRgb, gradient, flatThreshold, scale, slope)
    if (m === 0) break
    moved += m
  }
  return moved
}

/** One pass of {@link dissolveBlendBands}. */
function dissolveBandsOnce(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  gradient: Float32Array,
  flatThreshold: number,
  scale: number,
  slope: number,
): number {
  const { width: w, height: h, data } = labels
  const k = labels.count
  const n = w * h
  if (k < 3 || n === 0) return 0
  const px = image.data
  const seen = new Uint8Array(n)
  const members = new Int32Array(n)
  const ts = new Float64Array(n)
  const target = new Int32Array(n).fill(-1)
  const sides = new Uint32Array(k)
  const touched = new Int32Array(k)
  const lightness = new Float64Array(k)
  for (let l = 0; l < k; l++) {
    lightness[l] = oklabLightness(paletteRgb[l * 3], paletteRgb[l * 3 + 1], paletteRgb[l * 3 + 2])
  }
  // Each stroke pixel's outline (or the side of the rim it lies on), applied
  // after the scan where its label paints nothing but strokes (`ownInk` unset).
  const stroke = new Int32Array(n).fill(-1)
  const ownInk = new Uint8Array(k)
  // A hair is nowhere three source pixels thick: no pixel has a full square of
  // its own label of that side around it.
  const r = Math.max(1, Math.round(scale))
  const maxWidth = BAND_MAX_WIDTH * scale
  const isBlock = (p: number, c: number): boolean => {
    const x = p % w
    const y = (p - x) / w
    for (let dy = -r; dy <= r; dy++) {
      const yy = y + dy
      if (yy < 0 || yy >= h) continue
      for (let dx = -r; dx <= r; dx++) {
        const xx = x + dx
        if (xx >= 0 && xx < w && data[yy * w + xx] !== c) return false
      }
    }
    return true
  }
  for (let s = 0; s < n; s++) {
    const c = data[s]
    if (c < 0 || seen[s] !== 0) continue
    // The component: its pixels, its border length, and the labels across that border.
    let len = 0
    let head = 0
    members[len++] = s
    seen[s] = 1
    let per = 0
    let touchedN = 0
    while (head < len) {
      const p = members[head++]
      const x = p % w
      for (let dir = 0; dir < 4; dir++) {
        let q: number
        if (dir === 0) q = x > 0 ? p - 1 : -1
        else if (dir === 1) q = x < w - 1 ? p + 1 : -1
        else if (dir === 2) q = p >= w ? p - w : -1
        else q = p < n - w ? p + w : -1
        if (q >= 0 && data[q] === c) {
          if (seen[q] === 0) {
            seen[q] = 1
            members[len++] = q
          }
          continue
        }
        per++
        const l = q >= 0 ? data[q] : -1
        if (l < 0) continue
        if (sides[l] === 0) touched[touchedN++] = l
        sides[l]++
      }
    }
    // The two regions it runs between (most border first, lower label on a tie).
    let a = -1
    let b = -1
    let total = 0
    for (let j = 0; j < touchedN; j++) {
      const l = touched[j]
      const v = sides[l]
      total += v
      if (a < 0 || v > sides[a] || (v === sides[a] && l < a)) {
        b = a
        a = l
      } else if (b < 0 || v > sides[b] || (v === sides[b] && l < b)) {
        b = l
      }
    }
    const sa = a >= 0 ? sides[a] : 0
    const sb = b >= 0 ? sides[b] : 0
    // A stroke of an outline: thin, bordered by its field (lighter) and by
    // outlines (darker), none of which runs along it.
    let outlined =
      b >= 0 && total === per && 2 * len <= maxWidth * per && lightness[a] > lightness[c]
    for (let j = 0; j < touchedN && outlined; j++) {
      const l = touched[j]
      if (l === a) continue
      outlined = lightness[l] < lightness[c] && sides[l] <= BAND_SIDE_SHARE * per
    }
    const isStroke =
      outlined &&
      strokeOfOutline(
        labels,
        px,
        paletteRgb,
        lightness,
        sides,
        touched,
        touchedN,
        members,
        len,
        c,
        a,
        isBlock,
        stroke,
      )
    if (!isStroke) ownInk[c] = 1
    for (let j = 0; j < touchedN; j++) sides[touched[j]] = 0
    if (2 * len > maxWidth * per || b < 0) continue
    if (sa + sb < NEIGHBOR_COVERAGE * total || sb < BAND_SIDE_SHARE * (sa + sb)) continue
    const ar = paletteRgb[a * 3]
    const ag = paletteRgb[a * 3 + 1]
    const ab = paletteRgb[a * 3 + 2]
    const br = paletteRgb[b * 3]
    const bg = paletteRgb[b * 3 + 1]
    const bb = paletteRgb[b * 3 + 2]
    let sumR = 0
    let sumG = 0
    let sumB = 0
    for (let j = 0; j < len; j++) {
      const o = members[j] * 4
      sumR += px[o]
      sumG += px[o + 1]
      sumB += px[o + 2]
    }
    const mean = project(sumR / len, sumG / len, sumB / len, ar, ag, ab, br, bg, bb)
    const apart2 = gap2(paletteRgb, a, b)
    if (mean.t < T_INTERIOR || mean.t > 1 - T_INTERIOR) continue
    if (mean.resid2 > meanReach2Of(apart2)) continue
    const reach2 = reach2Of(apart2)
    let explained = 0
    let flat = 0
    let hair = true
    for (let j = 0; j < len; j++) {
      const p = members[j]
      const { t, resid2 } = blendOf(px, p, paletteRgb, a, b)
      ts[j] = t
      if (resid2 <= reach2) explained++
      if (gradient[p] < flatThreshold) flat++
      if (hair && isBlock(p, c)) hair = false
    }
    if (explained < BAND_EXPLAINED * len) continue
    if (!hair) {
      if (flat > BAND_FLAT_SHARE * len) continue
      const sorted = ts.subarray(0, len).toSorted()
      const spread = sorted[Math.floor(0.8 * (len - 1))] - sorted[Math.floor(0.2 * (len - 1))]
      if (spread < BAND_RAMP_SPREAD) continue
    }
    const between = [a, b] as const
    if (!isSteep(px, labels, paletteRgb, members.subarray(0, len), () => between, slope)) continue
    for (let j = 0; j < len; j++) target[members[j]] = ts[j] >= 0.5 ? a : b
  }
  for (let i = 0; i < n; i++) {
    if (stroke[i] >= 0 && ownInk[data[i]] === 0) target[i] = stroke[i]
  }
  let moved = 0
  for (let i = 0; i < n; i++) {
    if (target[i] < 0) continue
    data[i] = target[i]
    moved++
  }
  return moved
}

/**
 * Whether a thin component of label `c` within field `f` (its other sides, in
 * `sides`/`touched`, darker outlines none of which runs along it) is a stroke of
 * an outline's ink: a hair (no pixel `isBlock`) that meets outlines at places
 * spanning `STROKE_SPAN` of its extent, whose darkest pixel reaches
 * `STROKE_PEAK_COVERAGE` of an outline's ink in lightness — the ink of the
 * outline it meets most among those it reaches. Where it is, each of its pixels'
 * destination is written to `stroke`: a pixel along another outline is that
 * outline's rim, and goes to it or to the field by its coverage; every other
 * pixel goes to the ink's outline.
 */
function strokeOfOutline(
  labels: LabelMap,
  px: Uint8ClampedArray,
  paletteRgb: Uint8Array,
  lightness: Float64Array,
  sides: Uint32Array,
  touched: Int32Array,
  touchedN: number,
  members: Int32Array,
  len: number,
  c: number,
  f: number,
  isBlock: (p: number, c: number) => boolean,
  stroke: Int32Array,
): boolean {
  const { width: w, height: h, data } = labels
  const n = w * h
  // Its extent, the extent of the pixels where it meets an outline, and its
  // darkest pixel.
  let x0 = w
  let y0 = h
  let x1 = -1
  let y1 = -1
  let mx0 = w
  let my0 = h
  let mx1 = -1
  let my1 = -1
  let darkest = Infinity
  for (let j = 0; j < len; j++) {
    const p = members[j]
    const x = p % w
    const y = (p - x) / w
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
    const meets =
      (x > 0 && data[p - 1] !== c && data[p - 1] !== f) ||
      (x < w - 1 && data[p + 1] !== c && data[p + 1] !== f) ||
      (y > 0 && data[p - w] !== c && data[p - w] !== f) ||
      (y < h - 1 && data[p + w] !== c && data[p + w] !== f)
    if (meets) {
      mx0 = Math.min(mx0, x)
      mx1 = Math.max(mx1, x)
      my0 = Math.min(my0, y)
      my1 = Math.max(my1, y)
    }
    const o = p * 4
    darkest = Math.min(darkest, oklabLightness(px[o], px[o + 1], px[o + 2]))
  }
  if (mx1 < 0 || Math.hypot(mx1 - mx0, my1 - my0) < STROKE_SPAN * Math.hypot(x1 - x0, y1 - y0)) {
    return false
  }
  const lf = lightness[f]
  let ink = -1
  for (let j = 0; j < touchedN; j++) {
    const l = touched[j]
    if (l === f || (lf - darkest) / (lf - lightness[l]) < STROKE_PEAK_COVERAGE) continue
    if (ink < 0 || sides[l] > sides[ink] || (sides[l] === sides[ink] && l < ink)) ink = l
  }
  if (ink < 0) return false
  for (let j = 0; j < len; j++) if (isBlock(members[j], c)) return false
  for (let j = 0; j < len; j++) {
    const p = members[j]
    const x = p % w
    let rim = -1
    let onInk = false
    for (let dir = 0; dir < 4; dir++) {
      let q: number
      if (dir === 0) q = x > 0 ? p - 1 : -1
      else if (dir === 1) q = x < w - 1 ? p + 1 : -1
      else if (dir === 2) q = p >= w ? p - w : -1
      else q = p < n - w ? p + w : -1
      const l = q >= 0 ? data[q] : -1
      if (l === ink) onInk = true
      else if (l >= 0 && l !== c && l !== f && rim < 0) rim = l
    }
    if (onInk || rim < 0) {
      stroke[p] = ink
      continue
    }
    const o = p * 4
    const { t } = project(
      px[o],
      px[o + 1],
      px[o + 2],
      paletteRgb[rim * 3],
      paletteRgb[rim * 3 + 1],
      paletteRgb[rim * 3 + 2],
      paletteRgb[f * 3],
      paletteRgb[f * 3 + 1],
      paletteRgb[f * 3 + 2],
    )
    stroke[p] = t >= 0.5 ? rim : f
  }
  return true
}
