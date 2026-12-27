# Package contracts

Authoritative API surface each package must export. `@trazor/core` (already
implemented — read it first) defines the shared vocabulary: `RasterImage`,
`GrayImage`, `BinaryMask`, `LabelMap`, `PathCommand`, `VectorizeSettings`,
`VectorizeResult`, `EngineContext`, color/geometry helpers, `mulberry32`.

Rules that apply to every package:

- Pure TypeScript, strict mode, ESM, no runtime dependencies beyond what the
  package.json already declares. No DOM APIs outside `@trazor/ml` (everything else must run in Node for tests and in workers).
- Determinism: identical inputs ⇒ identical outputs. Any randomness must come
  from `mulberry32` with a caller-provided or fixed seed. Never `Math.random()`.
- Performance: hot loops over pixels use typed arrays and indices, no per-pixel
  closures/objects/allocations. Images can be 4096×4096.
- Coordinates: raster pixel space, y down. Crack (boundary) coordinates are
  integers at pixel corners in `[0..w] × [0..h]`; pixel centers are at `+0.5`.
- Tests live in `packages/<name>/test/*.test.ts`, run with
  `npx vitest run packages/<name>`. Use explicit `import { describe, it, expect } from 'vitest'`.
- Literature: every citable algorithm, paper or model a package relies on must
  be recorded. `docs/REFERENCES.md` is the curated index (single writer — the
  main agent); package authors add entries to `docs/references/<package>.md`
  (created by them, merged later) in the same citation style, including what
  the reference is used for and the implementing file.

## @trazor/core — settings import/export

```ts
// settings-io.ts — portable, versioned settings snapshots (studio import/export).
// Bumped when the shape changes incompatibly; readers accept any version and
// drop unknown fields, so a newer minor-version document still imports.
export const SETTINGS_EXPORT_VERSION: number

export interface SettingsExport {
  app: 'trazor'
  kind: 'settings'
  version: number
  settings: VectorizeSettings
  activeProfileId: ProfileId | null
  profileModified: boolean
}
export interface ImportedSettings {
  settings: VectorizeSettings
  activeProfileId: ProfileId | null
  profileModified: boolean
}

export function createSettingsExport(
  settings: VectorizeSettings,
  activeProfileId?: ProfileId | null,
  profileModified?: boolean,
): SettingsExport
// Indented JSON (trailing newline) for a file or the clipboard.
export function serializeSettings(
  settings: VectorizeSettings,
  activeProfileId?: ProfileId | null,
  profileModified?: boolean,
): string
// Accepts the export wrapper or a bare settings object. Keeps only fields the
// schema defines (derived from DEFAULT_SETTINGS), clamps via normalizeSettings,
// and validates the profile id. Throws an Error with a readable message when the
// input is not usable (invalid JSON, not an object, no recognizable settings).
export function parseSettingsImport(input: string): ImportedSettings
```

## @trazor/core — pixel noise

```ts
// noise.ts — the per-channel noise σ (encoded sRGB units) of one gray channel in [0, 1]: the 10th
// percentile of the absolute 4-neighbor Laplacian over the half-normal quantile and the kernel
// gain, floored at NOISE_FLOOR (half an 8-bit step); 1/255 under 3×3 or for a short buffer.
export const NOISE_FLOOR: number
export function estimateNoise(gray: ArrayLike<number>, w: number, h: number): number
```

## @trazor/core — geometry chain

```ts
// settings.ts — VectorizeSettings.geometry: the geometry chain. 'classic' (DEFAULT_SETTINGS) traces
// each layer's rings; 'planar' is the planar-map core whose shared fitted edges every layering
// walks (see vectorize's opts below). normalizeSettings maps anything else to 'classic'.
export type GeometryChain = 'classic' | 'planar'
geometry: GeometryChain
// VectorizeSettings.frontEnd: the planar chain's front end for color images — 'classic'
// (DEFAULT_SETTINGS, the segmentation every chain shares) or 'ink' (the MDL palette and region
// passes; a transparent image runs them over two grounds). Read only with geometry 'planar' and
// mode 'color'; the classic chain ignores it. normalizeSettings maps anything else to 'classic'.
export type FrontEnd = 'classic' | 'ink'
frontEnd: FrontEnd
// Both round-trip through the settings export (parseSettingsImport / serializeSettings). The
// recommender picks geometry 'planar' for stacked color/grayscale/bw art not grouped by color (frontEnd
// 'ink' with gradients, 'classic' for cartoons, none for bw, whose ink mask has no front end); see
// @trazor/assist's recommendSettings.
```

## @trazor/core — supersampling

```ts
// settings.ts — VectorizeSettings.supersample: trace at this integer multiple of the working size
// (1 = off, the default; clamped to 1..4). The engine enlarges the preprocessed image with
// raster `upscaleImage`, segments and traces it with every pixel-size setting (minRegionArea,
// gradientMinArea ×s²; adaptiveRadius, pruneLength, fitTolerance, simplifyTolerance, strokeWidth
// ×s) and every size rule read on that grid, and scales the geometry back by 1/s, so the SVG keeps
// the working size (a cutout trap, `gapFill`, is sized there too). Made for anti-aliased art under
// region growing and for bw: global quantization sees an enlarged rim as more pixels and may keep
// it as a ring of its own. At 1 the output is byte-identical to a run without the field. The engine
// lowers the factor until the enlarged working image stays within 4096² pixels (a large source is not
// enlarged) and then reports an info warning `supersample-limited` (params requested, applied, side).
// The recommender asks 2× for cartoon-style art (region growing) when the whole enlargement fits.
supersample: number
// The working-pixel budget, shared by the engine and the recommender: the side of the square
// whose pixel count bounds a supersampled working image, and the factor a `width × height` source
// fitted to `maxDimension` (0: not fitted) is traced at for a requested one.
export const SUPERSAMPLE_BUDGET_SIDE = 4096
export function supersampleWithinBudget(
  width: number,
  height: number,
  maxDimension: number,
  requested: number,
): number
// path.ts — the same path scaled by `s` about the origin: coordinates and arc radii multiplied,
// an arc's rotation and flags kept.
export function scalePathCommands(commands: readonly PathCommand[], s: number): PathCommand[]
// The same path scaled by `s` about the origin, then moved by (dx, dy); arc radii scale.
export function placePathCommands(
  commands: readonly PathCommand[],
  s: number,
  dx: number,
  dy: number,
): PathCommand[]
```

## @trazor/core — color (CIEDE2000)

```ts
// color.ts — sRGB→CIELAB (D65) and the CIEDE2000 difference (Sharma, Wu & Dalal
// 2005), alongside the existing Oklab helpers. Components r,g,b in [0,1]; Lab
// L* in [0,100]. The palette's "same ink" floor is stated in these units.
export function rgbToLab(r: number, g: number, b: number): [number, number, number]
export function ciede2000(
  L1: number,
  a1: number,
  b1: number,
  L2: number,
  a2: number,
  b2: number,
): number
```

## @trazor/core — gradient paint model

```ts
// paint.ts — gradient fills (mesh-free: standard SVG paint servers). Coordinates
// are user space (the viewBox pixel space the paths use), so the serializer
// emits gradientUnits="userSpaceOnUse".
export interface GradientStop {
  offset: number // 0..1 along the ramp
  color: string // '#rrggbb'
  opacity?: number // 0..1; absent ⇒ 1. Serialized as stop-opacity. A source fade or a stacked overlay carries its opacity here.
}
export interface LinearGradientPaint {
  kind: 'linear'
  x1: number
  y1: number
  x2: number
  y2: number
  stops: GradientStop[]
}
export interface RadialGradientPaint {
  kind: 'radial'
  cx: number
  cy: number
  r: number
  // Elliptical: the last stop at semi-axis r along `angle` (radians, +x towards +y) and r / aspect
  // across it; serialized as gradientTransform="translate(c) rotate(angle) scale(1 1/aspect)
  // translate(−c)". Absent (or 1) ⇒ a circle.
  aspect?: number
  angle?: number
  stops: GradientStop[]
}
export type GradientPaint = LinearGradientPaint | RadialGradientPaint
```

## @trazor/raster

```ts
// resize.ts — area-averaged box downscale. Returns input object unchanged when
// maxDimension is 0 or the image already fits. Never upscales.
export function resizeToFit(image: RasterImage, maxDimension: number): RasterImage
// Integer enlargement (supersampling) by bicubic Catmull-Rom interpolation (Keys 1981, a = −½),
// pixel-center aligned and edge-clamped; colors interpolated premultiplied by alpha, un-premultiplied
// by the interpolated alpha and clamped. `bounded` (default true) holds each separable pass between
// the two samples it lies between, so a hard edge rings no new color (the engine bounds color and
// grayscale runs; bw and centerline threshold the plain cubic). Returns the input object at factor ≤ 1.
export function upscaleImage(image: RasterImage, factor: number, bounded?: boolean): RasterImage
// border.ts — art touching the canvas edge (after inkvec's border.rs). touchesBorder: some pixel is not
// fully opaque and some pixel of the outermost ring has alpha > 0. padImage: the image embedded at
// (pad, pad) in a canvas `pad` px larger on every side, the new pixels fully transparent. The planar
// chain traces such art on a BORDER_PAD (2 px) margin — unless the background is custom,
// omitBackground is set or an edge hint is given — and moves the geometry back by the margin, so the
// output keeps the source canvas and the hard edge the canvas cuts is measured as an edge.
export const BORDER_PAD: number // 2
export function touchesBorder(image: RasterImage): boolean
export function padImage(image: RasterImage, pad: number): RasterImage
// Bilinear single-channel resize (e.g. an edge hint → the working resolution).
export function resizeGray(image: GrayImage, width: number, height: number): GrayImage

// filters.ts — all return new images, alpha handled sensibly (blur blurs it,
// median/bilateral preserve it).
export function gaussianBlur(image: RasterImage, radius: number): RasterImage // separable, sigma = radius / 2
export function medianFilter(image: RasterImage, radius: number): RasterImage // radius 1 ⇒ 3×3 window, per-channel
export function bilateralFilter(
  image: RasterImage,
  radius: number, // window radius px
  sigmaSpace: number, // px
  sigmaRange: number, // 0..255 RGB euclidean
): RasterImage

// background.ts
export interface FlattenResult {
  image: RasterImage // RGB composited over white (transparent) or backgroundColor (custom)
  opaque: BinaryMask | null // null when fully opaque handling; else the pixels that produce a shape
  alpha: Uint8Array | null // source alpha per pixel (0-255) whenever `opaque` is set; else null
}
// background 'auto': behaves as 'transparent' if any pixel alpha < 250, else fully opaque.
// 'custom': composite over settings.backgroundColor, opaque = null.
// transparent/auto `opaque`: 1 where alpha >= alphaThreshold, OR — when flat-translucent pixels cover at
// least 5 % of the image — where the pixel itself is flat-translucent: partly transparent
// (TRANSLUCENT_MIN_ALPHA..TRANSLUCENT_MAX_ALPHA) with a 4-neighbor within TRANSLUCENT_FLAT_DELTA of its alpha
// on one axis while the other axis does not ramp through it (one neighbor that much above, the other that
// much below). A see-through region (shadow, glass, steam) is a partial-alpha plateau or wisp, so it
// survives a half-coverage cut at any thickness; an anti-aliased opaque rim ramps from clear to solid
// across the edge, so even a straight rim whose level runs along it stays cut.
// `scale` (default 1) is the working pixels per source pixel of an enlarged image: the neighbor compared
// is that many pixels away, so an enlarged rim still climbs too steeply to match.
export function flattenImage(
  image: RasterImage,
  settings: Pick<VectorizeSettings, 'background' | 'backgroundColor' | 'alphaThreshold'>,
  scale?: number,
): FlattenResult
// Alpha bounds for a translucent-face pixel: clear below MIN (no shape), solid at/above MAX (opaque content).
export const TRANSLUCENT_MIN_ALPHA: number // 8
export const TRANSLUCENT_MAX_ALPHA: number // 250
// Most common color among the 1px border frame (for omitBackground detection).
export function borderDominantColor(image: RasterImage): [number, number, number]
// Signed transparency coverage at the cut level, in [-0.5, 0.5]: positive where alpha ≥ alphaThreshold,
// each side normalized to ±0.5 like signedThresholdField. The exterior edge the tracer refines onto — at
// half coverage (128) the true outline of an anti-aliased edge, whose coverage a rasterizer writes to alpha.
export function alphaCoverageField(
  alpha: Uint8Array,
  width: number,
  height: number,
  alphaThreshold: number,
): GrayImage

// palette.ts
export interface InteriorPalette {
  paletteRgb: Uint8Array
  paletteHex: string[]
}
// Per-label color read from the region interiors: the per-channel median of the pixels whose four
// neighbors share the label (the median of every pixel when fewer than 16 do; the given color for an
// empty label), so an anti-aliased rim never tints a fill. Runs after the cleanup that settles the labels.
export function interiorPaletteColors(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
): InteriorPalette

// mixture.ts — dissolve labels that are anti-aliased blends of their two dominant
// neighbors (a rim color k-means gave its own centroid), splitting each pixel to
// the neighbor its sRGB coverage favors. Only a low-interior band that genuinely
// straddles both neighbors is dissolved (a chosen tint that fills area is kept).
// Mutates and returns `labels`; the palette keeps its length. `paletteRgb` is the
// RGB bytes per label (labels.count*3). No-op below three labels.
export function absorbMixtureLabels(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
): LabelMap
// A seam a third region captured, handed back: a run of at most two pixels of label C across which
// the labels are A and B (different, neither C), every pixel on the A–B blend segment and far from
// C's color, while C's own color is off that segment, goes to A and B by summed coverage (the pixels
// from the A side first). Mutates `labels`; returns the pixels moved. segmentRegions runs it after the merge.
// `scale` (default 1): working pixels per source pixel — the run allowed is two source pixels.
export function returnSeamPixels(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  scale?: number,
): number
// A thin band of blend colors (a region grown along a soft edge) handed back to the two regions it runs
// between: a 4-connected region component of mean width ≤ 6 px whose two chief neighbors A and B hold 70 %
// of its border (the lesser a quarter of that), whose mean color lies inside the A–B sRGB blend segment
// (within 20 levels, or 14 % of the A–B distance) and whose pixels are blends too, the ends of the ramp
// included (70 % within 12 levels, or a fifth of the A–B distance — a compressed edge smears its chroma
// by as much as the contrast across it). A hair (nowhere 3 px thick) goes on that; a thicker band must also
// spread its coverage like a ramp (P80 − P20 ≥ 0.2) and hold no flat core (`gradient` < `flatThreshold`
// on ≤ 5 % of it), so a stroke in an intermediate color stays. Either must be as steep as a soft edge: the
// median change of its coverage per pixel, where neither color is over ¾, ≥ 0.4 of `slope`, the usual one
// of the image's edges (default Infinity: not known, no such test). Where under half its pixels lie there, a
// line may hold a color near A's or B's between two such rims: the change per pixel over 4t(1 − t), t the
// coverage (up to 0.95 of either color), must then reach 0.6 of `slope` on three quarters of the band too;
// a pixel over 24 levels beyond a color, or as far from it and darker in every channel (within 8 levels),
// is level: ink darker than a dark fill.
// Each pixel goes to A where its coverage
// of A is ≥ ½, else to B; two passes. A thin hair bordered only by one lighter field and by darker
// outlines (each ≤ a quarter of its border) whose outline contacts span half its extent and whose
// darkest pixel reaches 0.9 of an outline's lightness against the field is a stroke of that outline's
// ink: its pixels go to the outline it meets most among those it reaches (a pixel along another
// outline to that outline or the field by its coverage), unless its label also paints a component
// that is no such stroke. Mutates `labels`; returns the pixels moved. segmentRegions runs it after
// returnSeamPixels, with its own gradient and flat threshold. `scale` (default 1): working pixels per
// source pixel — the width and the hair test are read in source pixels.
export function dissolveBlendBands(
  image: RasterImage,
  labels: LabelMap,
  paletteRgb: Uint8Array,
  gradient: Float32Array, // per-pixel gradient magnitude, w*h
  flatThreshold: number,
  scale?: number,
  slope?: number,
): number

// convert.ts
export function toOklabBuffer(image: RasterImage): Float32Array // length w*h*3
export function toGrayscale(image: RasterImage): GrayImage // Oklab L, [0,1]
// Rec. 709 luma of the gamma-encoded channels, [0,1]: linear in an anti-aliased two-tone edge's
// coverage (a rasterizer blends in the encoded values), where lightness is not.
export function toEncodedLuma(image: RasterImage): GrayImage
// The encoded value of the neutral gray at Oklab lightness `lightness` (clamped to [0,1]): the level in
// toEncodedLuma's domain that a lightness threshold stands for.
export function encodedOfLightness(lightness: number): number

// quantize.ts
export interface QuantizeOptions {
  k: number // 2..64
  colorSpace: 'oklab' | 'rgb'
  quality: number // 1..10
  seed: number
  mask?: BinaryMask | null // null ⇒ all pixels participate
  // Restricts which in-mask pixels train the centroids (1 = eligible); every
  // in-mask pixel is still labeled. Filters anti-aliased boundary pixels out of
  // clustering. Ignored on the exact/fixed paths; dropped when too few pixels
  // remain eligible. Absent ⇒ byte-identical to sampling all in-mask pixels.
  sampleMask?: BinaryMask | null
  autoK?: boolean // merge near-duplicate centroids afterwards
  /**
   * Non-empty ⇒ skip clustering: palette is exactly these '#rrggbb' colors in
   * order (invalid entries dropped; all invalid ⇒ fall back to clustering);
   * pixels labeled by nearest entry in `colorSpace`; `k`/`autoK` ignored;
   * zero-count entries keep their label slot (indices must match).
   */
  fixedPalette?: string[] | null
}
export interface QuantizeResult {
  labels: LabelMap // -1 for masked-out pixels; count = final palette size
  paletteHex: string[] // length count
  paletteRgb: Uint8Array // count*3
  counts: Uint32Array // pixels per label, length count
}
export function quantize(image: RasterImage, opts: QuantizeOptions): QuantizeResult
```

`quantize` requirements:

- First count distinct opaque colors (cap the scan at 1 << 16 distinct). If
  distinct ≤ k: exact palette, direct label assignment (pixel-art fidelity).
- Otherwise k-means++ seeded by `mulberry32(seed)` on a deterministic pixel
  sample (`min(pixels, 20000 + quality * 20000)`), iterations `8 + 3 * quality`,
  early exit when max centroid movement < 1e-4. Distances in `colorSpace`
  (oklab: convert via core; rgb: normalized [0,1] channels).
- Final pass labels every in-mask pixel by nearest centroid.
- `autoK`: after convergence, greedily merge near-duplicate centroids (weighted
  average), relabel — in two phases: first the closest pair within 0.03 in Oklab
  (unchanged), then any remaining pair within CIEDE2000 1.5 (the perceptually
  even "same ink" floor that catches near-black/near-neutral duplicates Oklab
  holds apart). The ΔE₀₀ phase only ever adds merges.
- Palette ordered by pixel count descending. Hex via core `rgbToHex`.

```ts
// segment.ts — region-growing alternative to global quantization (flat art)
export interface SegmentOptions {
  flatThreshold?: number // Oklab gradient below which a pixel is a flat-region interior (marker); default 0.02
  mergeThreshold?: number // fold regions whose mean Oklab ΔE is under this; default 0.1
  mergeSizeBias?: number // 0..1; >0 = size-aware merge (SRM): tolerance shrinks as regions grow, keeping close-but-distinct large colors apart; 0/absent = byte-identical to mergeThreshold
  minRegionArea?: number // regions below this (px) fold into their most similar neighbor; default 16
  maxRegions?: number // cap: fold pairs by least added squared color error (Ward) until met; 0 = none
  keepVisibleColors?: boolean // the cap stops at the first (cheapest) fold of a pair ≥ 10 ΔE00 apart, or of two clean fills ≥ `flatThreshold` apart, neither a speck (< 16 source px), once at most 2 × maxRegions remain, or 64 for a budget of 24 and more (never over 64); the count may stay above maxRegions. Off = hard cap (default)
  mask?: BinaryMask | null // only in-mask pixels segmented; others get -1
  scale?: number // working pixels per source pixel (supersampling, default 1): gradient read a source pixel apart; sizes/widths in source pixels
}
export interface SegmentResult {
  labels: LabelMap // compact 0..count-1; -1 masked-out (mirrors QuantizeResult)
  paletteHex: string[]
  paletteRgb: Uint8Array // count*3
  counts: Uint32Array
}
export function segmentRegions(image: RasterImage, opts?: SegmentOptions): SegmentResult

// gradient.ts — linear + radial color-ramp detection (color/grayscale).
// Adjacent quantized bands that form one ramp — or a single band whose own
// pixels ramp — are merged into a single region (mutating `labels`) and returned
// as a per-label gradient paint (linear for straight ramps, radial for
// concentric ones). Every fit is verified on the pixels: it must be a ramp,
// paint them within a residual, and explain them better than the bands' own
// flat fills (a posterized source stays flat). A semi-transparent layer stacked
// over a detected ramp (a glow, a vignette, a shadow) is returned as an overlay
// gradient of one color with opacity stops plus the label to paint beneath it;
// a fade of a transparent source (`alpha`) gets opacity stops of its own color.
// The unit of detection is a connected component of a label, so a sky band and
// a hill top that share a quantization label can join different ramps.
// Geometry is unchanged (mesh-free) so the tracer and cutout partition are
// untouched; a run with no detectable ramp returns all-null and leaves
// `labels` unchanged.
export interface GradientOptions {
  minArea?: number // min pixel area of a merged ramp to become a gradient (default 0)
  maxBacktrack?: number // max fraction of the ramp's color path that may run backwards (lower = stricter; keeps flat/reversing neighbors out)
  minColorSpan?: number // min total Oklab color change to qualify (higher = only strong ramps)
  oklab?: Float32Array // interleaved Oklab for `image` (w*h*3); computed if absent
  alpha?: Uint8Array | Uint8ClampedArray // source coverage (0-255, w*h) of an image composited over white; varying coverage ⇒ stops with opacity and un-composited colors
  overlays?: boolean // also detect semi-transparent overlays stacked over a detected ramp (default true)
}
export interface GradientResult {
  gradients: (GradientPaint | null)[] // per label of `labels`; length = labels.count
  underlays: Int32Array // per label: the label to paint beneath it with the same geometry (an overlay's base), or -1
  labels: LabelMap // the input map relabeled in place; `count` may exceed the input's (see parentLabel)
  parentLabel: Int32Array // per label: the input label it came from. Detection runs on connected components of a label; a label whose components met different fates (one joined a ramp, another did not) yields a new label past the input count for the ramp, carrying the parent's flat color.
}
export function fitRegionGradients(
  image: RasterImage,
  labels: LabelMap,
  opts?: GradientOptions,
): GradientResult
```

`segmentRegions` requirements (marker-controlled watershed; Meyer 1991):

- Oklab gradient = max ΔE to any 4-neighbor (`scale` pixels away on an enlarged
  image). Markers are 4-connected components of in-mask pixels with gradient <
  `flatThreshold`, each seeded with its mean.
- A marker that holds two fills of the drawing is split into them. Two fills
  under twice `flatThreshold` apart can meet across an anti-aliased boundary
  whose every step stays under the threshold, and seed one marker. A fill is a
  tone of the marker's exact pixels (gradient 0), of at least 64 source pixels
  and `flatThreshold` from the marker's other fills. The tones are the peaks of
  the exact colors' density (`toneModes`; ToMATo, Chazal et al. 2013): colors
  within half `flatThreshold` of each other join, two peaks staying apart where
  the valley between them holds under a tenth of the lower one, so a gradient's
  bands are one tone and the shades compression leaves around two fills do not
  bridge them. Where the fills hold at least half the marker and meet across at
  most 3 source pixels (along rows and columns, between an exact pixel of one
  fill and the next exact pixel, of another, the pixels between a quarter and
  three quarters of the way from the one color to the other; the median, the
  upper of the two middle ones of an even count; pixels no marker holds, as those
  of a hard edge, are crossed, but the way over them counts only where it is as
  narrow by that measure and meets no third color, and never over masked-out
  ones), each fill's pixels (within half
  `flatThreshold` of it) become markers by 4-connected component, a component
  with no exact pixel left out, and the marker's other pixels go to the flood —
  and to the rescue before it where they form a piece under 64 source pixels. A
  marker of more than 512 exact colors is continuous tone and is not read; 255
  fills are numbered in one marker. The evidence is exact pixels: a fill that
  holds no 64 of them stays fused — a band under 4 to 6 pixels wide or a disc
  under 12 to 14 across on a clean render, under about 8 and 26 on a JPEG of
  quality 60 to 85 (24 and 30 to 36 with an outline around it) — and so do two
  hues of a copy whose color, stored at half resolution, turns over 4 to 8
  pixels.
  With `keepVisibleColors`, the cap counts
  `maxRegions` plus the colors the split markers hold beyond one each once the
  merge is done (the regions their fills ended up in, less one per set of
  regions that markers tie together), within the same ceiling as the cap's
  (below): fills the merge joined again add nothing, and fills
  two markers share add one. Past that bound the cap folds by cost alone, as
  without a split: a split marker's extra color can then cost a small feature
  its own, and split fills, close colors, fold when theirs is the cheapest fold
  left with the count within the bound and above the budget.
- A priority flood (binary min-heap keyed by Oklab distance to the claiming
  marker's mean; ties by pixel index) grows markers over the remaining
  edge/ramp pixels — an anti-aliased ramp splits between its two neighbors, so
  no third color is ever created on a boundary.
- A region takes its color from its flat core when the core speaks for it (≥ 4
  source pixels and ≥ 5 % of the region). A thin region without one (mean width
  ≤ 6 source pixels) takes the ink its anti-aliased rim blends toward
  (`unmix.ts`; Levin et al. 2008's compositing model c = α·ink + (1 − α)·field in
  encoded sRGB, each pixel's field the nearest region of another color, the ink the
  mean of the most covered quarter of its pixels) when that two-color fit explains
  its pixels within 10 % of the ink's contrast, the ink is no mixture or overshoot of
  the regions around it (0.025 sRGB, as `represent.ts`) — by more than its standard
  error (the RMS spread of the most covered quarter's own residuals over √n) where
  the median pixel's coverage by the ink is under ½, the region mostly its field's
  rim — and it stands ≥ 0.25 Oklab from each side it runs along (0.125 within one
  field, or for an ink the image fills an area with: a region whose core speaks for
  it, ≥ 64 source pixels, within 0.06 Oklab); otherwise its mean over every pixel. A
  thin region whose pixels are blends of two sides of different colors, centered
  inside the chord between them and spread across it, is a marker seeded inside a
  ramp: its pixels are flooded again from the regions around it.
- A region-adjacency-graph merge folds adjacent pairs under `mergeThreshold` and
  regions under `minRegionArea` (closest first) — a pair judged on its means over
  every pixel, rims included, except that an unmixed ink stands for its region
  against any region that is not rim material (a coreless region with no unmixed
  ink), and a union without a speaking core is painted the size-weighted mean of
  its parts' inks. Each round ranks and judges its pairs on their distances as it
  began; a union that would repaint the larger side by ≥ 1.5 ΔE00 must also pass
  on the regions as they are when it is reached (a line never takes the color of a
  fill one of its rim fragments sat beside), while a rim folding into the region it
  borders keeps the round's distance — then consolidates non-adjacent
  near-duplicates globally (means within the merge's near-duplicate floor in Oklab,
  or rendered colors under 1.5 ΔE00 — Oklab spreads the darkest values, so a
  dithered black and a flat one are one color), each joining the nearest color it
  matches; `maxRegions` caps the count — pairs fold by least
  added squared color error (Ward 1963: |A|·|B|/(|A|+|B|)·ΔE²) until it is met,
  so a budget spends its damage on the smallest, closest regions first; with
  `keepVisibleColors` the cap stops at the first fold that would join a pair
  ≥ 10 ΔE00 apart, or two clean fills (below) at least `flatThreshold` apart,
  neither a speck (< 16 source pixels), once the count is
  within twice the budget and 64 — or within 64 for a budget of 24 and more,
  the illustration profile's `paletteSize`, which the recommender gives rich
  color whatever the drawing holds — and the count stays above the budget: its
  folds a prefix of the hard cap's (the engine sets it from `autoPaletteSize` on
  stacked layers not grouped by color; grouped, cutout and nested output keep
  the hard cap). With
  `mergeSizeBias > 0` the adjacency threshold is size-aware (SRM; Nock & Nielsen 2004) — it decays toward a near-duplicate floor as regions grow, so large
  close-but-distinct colors stay apart while small regions still fold — unless the
  smaller is a rare ink: a region the size term alone could fold whose own pixels
  (within 0.05 sRGB of its color) no mixture of the regions around them explains
  (≥ max(8, 8/16384 of the image) source pixels with a residual over 0.025 sRGB to the
  nearest two- or three-color mixture of the 4 most frequent regions within two pixels,
  those within 0.05 sRGB of its own color left out, and not their resampling
  overshoot) stays apart from a neighbor whose color is ≥ 1.5 ΔE00 from the mean of
  those voting pixels (`represent.ts`; Aksoy et al. 2017) — or, when its votes reach
  only half its own pixels (a claw on a large image), from a neighbor ≥ 10 ΔE00 from
  that mean —
  and, where no flat core speaks for it, joins a non-adjacent region of that same
  ink. A pupil or a star a few pixels across keeps its color. A union hands the
  votes of the region it drops to the one it keeps when that one has none, or
  only the weaker kind, so a region can carry the votes of a fragment it took in.
- With `mergeSizeBias > 0`, two clean fills are judged on the means of their flat
  cores alone, whatever their sizes: they merge under 0.015 Oklab (the smaller
  of that and the near-duplicate floor), are consolidated under that or 1 ΔE00,
  and neither one, nor any region with 64 source pixels of flat core, is taken in on
  the distance its round began with. A clean fill is a
  region whose flat core speaks for it and holds at least 64 source pixels and a
  quarter of itself in exact pixels, all of a split marker's fill counting as
  exact:
  compression leaves such pixels where a block of a fill holds nothing else, and
  moves the mean of that block by half a quantization step at most.
- After the merge, a seam a third region captured goes back to the two regions
  it separates (`returnSeamPixels`), and a thin band of blend colors grown along
  a soft edge dissolves into the two it runs between where it is ≥ 0.4 times as
  steep as the image's edges between two regions usually are (the median change of
  the two colors' shares per pixel, where neither is over ¾) and no line of a color
  near one side's (level on a quarter of its pixels), while a hair running
  across one field from outline to outline goes to the outline whose ink it is
  (`dissolveBlendBands`).
- Then each pixel of a soft edge, off any flat core, goes to a color that covers it
  (`settle.ts`), in six steps:
  - A line goes back to its ink from the regions that hold it: a connected set of
    pixels nearer to a color of the image than to any color within 2 source pixels
    of them, darker than each of those by ≥ 0.125 Oklab lightness, without a flat
    core and with ≥ 8 source pixels at most half as far from the ink as from any of
    them. A color around them within 40 levels of the ink counts as the ink, and a
    fill's own color taken at most twice as far past itself as the image's edges
    usually take theirs, as sharpening does, shows no ink — read at the border or
    a source pixel from it, where it goes farther, and not where the next pixel in
    holds it, as a line does. The soft pixels next to the line, up to 2 source
    pixels from it, leave the region with it where a blend of the ink and another
    color explains them twice as well as any blend of the region's own.
  - The pixels of an edge between two regions go back from a third that holds
    them: all of a thin piece without a flat core of which they are 80 % and which
    is as steep as a band that dissolves (thin: at most 15 % of
    its pixels have only their own region within a source pixel), its other pixels
    to the nearer in color of the two that the nearest of them lies between; or a
    cluster where the third is ≤ 2 source pixels wide, touching the side it goes
    to, from which the third goes on in one place at most — or in several, along
    ≥ 24 source pixels of an edge ≥ 0.8 times as steep. A pixel of the cluster is the
    third's own rim, and stays, unless a blend of the two explains it twice as well
    as one of the third and either; a third in a blend of the two, clear of both,
    has no such rim.
  - A piece without a flat core (mean width ≤ 6 source pixels) that goes on from a
    region without running beside it, 80 % of its pixels blends of that region's ink
    and the fields beside them and their mean too, goes back to it: as far as the
    ink covers half of it where it thins out along one strand, as do the pixels the
    ink covers half of, and the ink covers ¼ of it on average; whole where it is
    thin as above, the ink covers ¾ of it all along and is a line there (mean width
    ≤ 12 source pixels, three times the piece's area).
  - A pixel with three regions within a source pixel of it goes to the one that
    covers most of it, read as the nearest blend of three colors (within 40 levels).
  - A pixel on the border of two goes to the other where that covers more than half
    of it, up to 2 source pixels deep, except on a stretch under 0.25 times as steep
    as the image's edges usually are. An island in one region that had
    `minRegionArea` pixels and would be left with fewer keeps them all.
  - The border of two fills ≤ 40 levels apart runs where the mean color within 3
    source pixels crosses halfway between them, moving only pixels whose color the
    noise of the fills' flat pixels can have taken that far: a drawing without
    noise keeps its borders, and a thin line near the color of a fill.

  A pixel is a blend of two colors within 12 levels of the segment between them,
  or within a fifth of their distance where compression smeared the image's edges:
  where more than half of the soft pixels between two regions ≥ 40 levels apart lie
  off their blends by over 1 % of that distance.

- A region those steps empty is dropped and the labels renumbered in order, so they
  stay compact. Last, the colors. A region without a speaking flat core is painted
  the mean of its inside, the pixels over a source pixel from any other region, free
  of the blends along its border (`paintInsideColors`): where the inside is as large
  as a speaking flat core (4 source pixels, a twentieth of the region) and no nearer
  to the colors around the region than its own color is — that of small text or
  hatching is the ground between the strokes. Over an unmixed ink it takes a third
  of the region, and may be up to 0.03 Oklab nearer. A region more than half of
  whose flat pixels carry one color, 64 source pixels of it or more, is painted that
  color where it is under 1.5 ΔE00 from its own (`paintLeadColors`; Boyer & Moore
  1981): a mean takes in the slight shades of a fill. Regions painted one color end
  up one label.
- On an image enlarged `scale` times (supersampling), every size and width is
  read in source pixels — a flat core's minimum, the size-aware merge bound,
  the rescue's reach and rim allowance, a seam run, a blend band — so an
  enlarged image segments as its source would, on a finer grid. At `scale` 1
  (the default) the result is unchanged.
- Fully deterministic (fixed scan/neighbor order, index tie-break, sorted merge
  candidates). Result mirrors `QuantizeResult` so the engine consumes it
  identically. Selected by `VectorizeSettings.segmentation === 'regions'`.

```ts
// threshold.ts
export function otsuThreshold(gray: GrayImage, mask?: BinaryMask | null): number // in [0,1], 256-bin
export function binarize(
  gray: GrayImage,
  threshold01: number,
  invert: boolean,
  mask?: BinaryMask | null, // out-of-mask pixels ⇒ 0
): BinaryMask // ink = 1 where gray < threshold (dark on light), XOR invert
export function adaptiveBinarize(
  gray: GrayImage,
  radius: number,
  bias01: number, // subtracted from local mean (settings.adaptiveBias / 255)
  invert: boolean,
  mask?: BinaryMask | null,
): BinaryMask // integral-image local mean, clamped windows at edges
export function signedThresholdField(
  gray: GrayImage,
  threshold01: number,
  invert: boolean,
): GrayImage // centered coverage in [-0.5, 0.5]: +inside/−outside, 0 at the crossing; feeds trace `coverage`
export function signedAdaptiveField(
  gray: GrayImage,
  radius: number,
  bias01: number,
  invert: boolean,
): GrayImage // signedThresholdField with the per-pixel adaptive level (local mean − bias); feeds trace `coverage` in adaptive bw mode

// regions.ts
// 4-connected components of equal label; components smaller than minArea are
// absorbed into the most frequent 4-neighbor label (repeat until stable, max 8
// rounds). -1 stays -1. Mutates and returns `labels`.
export interface MergeOptions {
  oklab?: Float32Array // palette colors in Oklab, length count*3, indexed by label
  keepContrast?: number // keep a small region when its Oklab ΔE to the target ≥ this (needs oklab)
  protect?: BinaryMask // 1 = keep this pixel's small region even below minArea (edge hint)
}
// With opts, small regions are kept instead of absorbed when high-contrast
// (keepContrast+oklab) or on a protected edge pixel (protect).
export function mergeSmallRegions(labels: LabelMap, minArea: number, opts?: MergeOptions): LabelMap
// Dissolve 1px mislabeled boundary bands (an anti-aliased/JPEG rim quantized to a
// third color) into the dominant neighbor region over `rounds` simultaneous
// passes. Ties resolve to the smallest label id; `protect` pixels and -1 are
// never moved; rounds <= 0 is a no-op. Opt-in via the `dissolveBands` setting
// (default 0). Mutates and returns `labels`.
export function dissolveThinBands(labels: LabelMap, rounds: number, protect?: BinaryMask): LabelMap
// Spatially-coherent label relaxation (ICM over a Potts MRF): re-assign each pixel
// to the label minimizing squared-Oklab color cost + `lambda` * disagreeing
// 8-neighbors, over `rounds` simultaneous passes. Candidates are the pixel's own
// label plus its neighbors', so the palette is untouched and rim mixtures join a
// real neighboring region instead of a third color. `imageOklab` is n*3,
// `paletteOklab` count*3; `protect` pixels and -1 never move; `lambda`<=0 or
// `rounds`<=0 is a no-op. Opt-in via the `colorCoherence` setting. Mutates `labels`.
export function smoothLabelsSpatial(
  labels: LabelMap,
  imageOklab: Float32Array,
  paletteOklab: Float32Array,
  lambda: number,
  rounds: number,
  protect?: BinaryMask,
): LabelMap
// Set to -1 the components of `label` connected (4-connected) to the image
// border; interior same-color regions survive. Mutates labels, returns the
// count cleared. Used by omitBackground so enclosed same-color shapes are kept.
export function clearBorderLabel(labels: LabelMap, label: number): number
export function extractLabelMask(labels: LabelMap, label: number): BinaryMask
export function maskArea(mask: BinaryMask): number
export interface EnclosedComponent {
  label: number // the component's own label
  surround: number // the single label that fully surrounds it
  pixels: Int32Array // pixel indices, row-major
}
// 4-connected components fully enclosed by a single other label — every outside
// neighbor is that one label, and the component touches neither the image border
// nor a -1 pixel (an eye's pupil, a dot in a field). A connective outline is not
// enclosed, so never returned. Deterministic (row-major discovery order).
export function findEnclosedComponents(labels: LabelMap): EnclosedComponent[]

// edges.ts — 1 where the L1 RGB difference to any 4-neighbor is ≥ threshold
// (0..765). Brackets both sides of an anti-aliased boundary; feeds quantize's
// sampleMask so rim mixtures stay out of the palette (not in pixel curve mode,
// whose pixels are nearly all edges and none of them a rim). Deterministic.
export function detectEdges(image: RasterImage, threshold: number, step?: number): BinaryMask // neighbors `step` px apart (default 1; a source pixel of an enlarged image)

// morphology.ts — remove 8-connected foreground specks < minArea AND fill 4-connected
// background holes < minArea (holes = background components not touching the border);
// a component overlapping `protect` (1 = protected; null for none) is kept even below minArea.
export function despeckleMaskGuided(
  mask: BinaryMask,
  minArea: number,
  protect: BinaryMask | null,
): BinaryMask

// thin.ts
export function zhangSuenThin(mask: BinaryMask): BinaryMask // classic two-pass thinning
export function chamferDistance(mask: BinaryMask): Float32Array // 3-4 chamfer / 3 ⇒ ~px to background, 0 outside
// Median of 2 × chamferDistance over skeleton pixels; 1 if skeleton empty.
export function estimateStrokeWidth(mask: BinaryMask, skeleton: BinaryMask): number
```

Test expectations (non-exhaustive): quantize on a two-color image returns the
exact two colors; salt-and-pepper noise is removed by `medianFilter`; Otsu on a
bimodal histogram lands between the modes; `zhangSuenThin` reduces a 5px-thick
line to a connected 1px path; `mergeSmallRegions` removes single-pixel speckles;
`resizeToFit` halves cleanly and preserves mean color within 1/255.

### The ink front end (`ink` namespace)

```ts
// inkvec's front end, ported (packages/raster/src/ink): the MDL palette and its labels, the region
// passes and the residual noise. rgb: Float32Array, 3 per pixel, encoded sRGB over white.
export namespace ink {
  function extractPaletteMdl(
    rgb,
    w,
    h,
    mergeDistance?,
    maxColors?,
    ev?: PaletteEvidence,
    ids?,
  ): Palette
  function labelImage(rgb, palette: Palette, ids?): Int32Array // nearest ink per pixel
  // scale: working pixels per source pixel of an enlarged raster; λ priced over the source's pixels.
  function paletteEvidence(
    sigmaNoise: number,
    pixels: number,
    soft: boolean,
    scale?: number,
  ): PaletteEvidence
  function isSoftIntake(
    edgeWidth: number,
    ringing: number,
    lossy: boolean,
    w: number,
    h: number,
  ): boolean
  // Folds components under minSize into a touching label: by most shared edges (inkvec's rule), or with
  // colors by a contrast-sensitive Potts energy, Σ|c − μ_l|² − 0.5·Σ exp(−|c_p − c_q|²) in encoded sRGB.
  function despeckle(
    labels: Int32Array,
    w,
    h,
    minSize,
    colors?: { px: ArrayLike<number>; inks: Float64Array; channels: number } | null,
  ): void
  function absorbBlendSlivers(
    labels,
    rgb,
    alpha: Float32Array | null,
    w,
    h,
    inkRgb: Float64Array,
    sigma,
    scale?: number, // thinness read at the source's pixel size on an enlarged raster
  ): number
  function reassignBlendPixels(labels, rgb, alpha, w, h, inkRgb, sigma): number
  function residualSigma(rgb, labels, w, h, inkRgb): number // the noise against the labels
  // Its boundary population alone: median distance off the two-ink blend segments, uncapped.
  function boundaryResidual(rgb, labels, w, h, inkRgb): { level: number; samples: number }
  function splitComponents(
    labels,
    w,
    h,
  ): { faces: Int32Array; faceLabel: Int32Array; count: number }
  // The intake: pixels over white and the evidence (edge width, ringing, `soft`) read off them.
  function intakePixels(image: RasterImage): IntakePixels
  function intakeEvidence(rgb, w, h, lossy: boolean): IntakeEvidence
  // Fills (packages/raster/src/fill). The band merge rewrites `labels` in place (a gradient region,
  // or a flat region with an interior of its own, gets a fresh label past the palette) and returns
  // one fill per label and the palette entry each came from; the carve cuts swallowed features out
  // as further labels (pushing onto `fills`/`ink`, refitting their parents) and returns how many.
  function mergeGradientBands(
    labels: Int32Array,
    rgb,
    w,
    h,
    inkRgb,
    sigmaNoise,
    lambda,
    // gradients: false fits every region flat on its own evidence and merges nothing.
    options?: {
      regionRecovery?: boolean
      sameClass?: (a, b) => boolean
      // The work cap: by default max(MERGE_WORK_FLOOR = 2^24, 32·w·h) units (mergeWorkCap);
      // inkvec's floor is INKVEC_MERGE_WORK_FLOOR = 2^28.
      budget?: MergeBudget
      gradients?: boolean
      scale?: number // pixel counts (gradient size, shared seam) in source pixels
      // How far each fit searches for ramps: RAMP_SEARCH (default; a second interior stop on the
      // three geometries cheapest with one, the radial centers searched once, in linear light)
      // or INKVEC_SEARCH (inkvec's exhaustive search: every geometry's stops, the centers per space).
      search?: RampSearch // { stopGeometries: number; radialsPerSpace: boolean }
    },
  ): BandMerge // { fills: FillFit[]; ink: number[]; budget }
  // The same merge as fit steps: it yields each batch of independent fits it needs (every
  // component on its own, then each wave of unions and each stale refit) and goes on with their
  // fits, in unit order; fitHere fits every batch on this thread (mergeGradientBands is
  // fitHere(mergeGradientBandSteps(…))). Unit i of a batch is component a[i] alone (b[i] === a[i])
  // or the union of a[i] and b[i]; batch.fit(i) fits it on the merge's own state. A BandFits
  // built from batch.source that applies every batch's `merges` (into, from pairs) in turn fits
  // any unit identically on another thread — what the engine's helpers do.
  function mergeGradientBandSteps(/* as mergeGradientBands */): FitSteps<BandMerge>
  type FitSteps<T> = Generator<FitBatch, T, FillFit[]>
  interface FitBatch {
    source: BandFitSource // the merge's fixed inputs, one object per merge
    merges: Int32Array // since the previous batch
    a: Int32Array
    b: Int32Array
    inner: Uint8Array // blends whose partners all lie in the union testify too
    work: Float64Array // each unit's unionWork, for balancing
    fit(unit: number): FillFit
  }
  function fitHere<T>(steps: FitSteps<T>): T
  // { labels (as the merge received them), rgb, w, h, inkRgb: Float64Array, sigmaNoise, lambda,
  //   regionRecovery, gradients, scale, search }
  interface BandFitSource {}
  class BandFits {
    constructor(source: BandFitSource)
    apply(merges: Int32Array): void
    fit(a: number, b: number, inner: boolean): FillFit
  }
  function carveResidualFeatures(
    labels,
    rgb,
    w,
    h,
    inkRgb,
    fills: FillFit[],
    ink: number[],
    sigmaNoise,
    lambda,
    minSize,
    detailSigma?: number | null,
    gradients?: boolean, // false: parents refitted flat
    scale?: number, // a parent's gradient needs MIN_GRADIENT_PIXELS · scale² samples
  ): number
  // Flat faces of one ink within sight (CIEDE2000 0.5) of its best-evidenced face take its color.
  function snapFlatFills(faces, w, h, fills: FillFit[], faceInk, palette: Palette, skip?): number
  // ½·ln n, the price of one parameter; on a raster enlarged `scale` times, scale²·½·ln(n/scale²)
  function bicLambda(n: number, scale?: number): number
  const RAMP_SEARCH: RampSearch // the band merge's default ramp search (see `search` above)
  const INKVEC_SEARCH: RampSearch // inkvec's exhaustive ramp search
  function representative(model: FillModel): Rgb // a flat color, or a gradient's mid color
  function fillToPaint(model: FillModel, tolerance?): GradientPaint | null // null for a flat fill
  // A fade (opacity and color profiles on one geometry) as one gradient whose stops carry opacities;
  // null for a flat opacity.
  function fadeToPaint(alpha: FillModel, color: FillModel, tolerance?): GradientPaint | null
  function toHex(c: Rgb): string
  // Transparency carried natively (an ink is a color and an opacity; the clear ground is an ink).
  // rgb is over white, alpha per pixel in [0,1]; Palette.alpha holds each ink's opacity.
  function needsNativeAlpha(alpha: Float32Array | null, n: number): boolean // some pixel below OPAQUE
  function nativeFrontEnd(
    rgb,
    alpha: Float32Array,
    w,
    h,
    // edgeNoise: on an intake its edges made soft, the noise they measured against the clean labels.
    intake: { sigmaNoise: number; soft: boolean; edgeNoise?: number },
    options?: { mergeDistance?; maxColors?; minRegion?; absorbBlends?; colorFold?; scale? },
  ): NativeFrontEnd // { palette, labels, sigmaNoise, lambda, sameClass, absorbed, moved }
  function extractPaletteNative(rgb, alpha, w, h, merge?, maxColors?, ev?, ids?): Palette
  function labelImageNative(rgb, alpha, palette: Palette, ids?): Int32Array
  function sameOpacity(palette: Palette): (a: number, b: number) => boolean // the merge's veto
  // After the carve: a minted feature named by the clear ink whose pixels are mostly paint is renamed
  // to the nearest visible ink (labelInk edited in place, `from` = label count before the carve).
  function nameCarvedPaint(labels, rgb, alpha, palette, labelInk: number[], from: number): void
  // Fades: per label a color and an opacity profile (null: none); relabels each accepted fade and
  // rewrites its fill as seen over white.
  function mergeFades(
    labels,
    fills,
    labelInk,
    rgb,
    alpha,
    w,
    h,
    palette,
    sigma,
    lambda,
  ): (Fade | null)[]
  function faceOpacity(fade: Fade | null, palette: Palette, ink: number): number
  function fadeOverWhite(fade: Fade): FillModel
}
```

## @trazor/trace (for reference — implemented by the main agent)

Labels/masks in, `PathCommand[]` out: the tracer never reads pixel colors and never emits SVG text. The complete export
list is `packages/trace/src/index.ts` and the stage map is
[`../packages/trace/ARCHITECTURE.md`](../packages/trace/ARCHITECTURE.md); the closed-shape surface the engine's bw and
stacked paths call is:

```ts
export interface TraceCurveOptions {
  curveMode: CurveMode // 'spline' (full chain) | 'polygon' (stop after vertex adjustment) | 'pixel' (exact lattice)
  smoothing: number // 0..1, mapped to alphamax = smoothing × 4/3
  curveOptimize: boolean
  optTolerance: number
  cornerThreshold?: number // interior angle (deg) below which a vertex is pinned as a corner
  coverage?: GrayImage // signed boundary field; refines ring vertices onto its zero level (ignored in pixel mode)
  scale?: number // working pixels per source pixel (supersampling, default 1): the run fit reads its tolerances in source pixels, so a ring is fitted scaled down by this and its curves scaled back up
}
export interface TraceMaskOptions extends TraceCurveOptions {
  turnPolicy: TurnPolicy
  minArea: number // boundaries enclosing fewer pixels than this are dropped (specks & pinholes)
}
export interface TracedShape {
  commands: PathCommand[] // outer ring followed by its hole rings, evenodd semantics
  area: number // enclosed pixel area of the outer ring
  holeCount: number
}
// Binary mask → filled shapes: decomposition followed by the curve chain per ring.
export function traceMask(mask: BinaryMask, opts: TraceMaskOptions): TracedShape[]
// Closed lattice boundary rings, signed (positive = filled region, negative = hole). Each path also
// carries `parent`, the index of the smallest kept ring enclosing it.
export function decomposeMask(
  mask: BinaryMask,
  turnPolicy: TurnPolicy,
  minArea: number,
): CrackPath[]
// The second half of traceMask: decomposed rings → shapes, holes grouped under their enclosing outer
// ring, ordered by descending area. Rings depend only on the mask, the turn policy and the area
// floor, so a caller that keeps them (the engine's StageCache does) re-runs this alone when the curve
// settings change. traceMask(mask, opts) === shapesFromPaths(decomposeMask(mask, opts.turnPolicy,
// Math.max(1, opts.minArea)), opts). `polygons` (optional, parallel to `paths`, built against the
// same field as opts.coverage) skips the polygon stages per ring — see ringPolygon.
export function shapesFromPaths(
  paths: CrackPath[],
  opts: TraceCurveOptions,
  polygons?: readonly (RingFit | null)[],
): TracedShape[]

// The curve chain for one ring, split at the point where the curve settings first matter.
// closedPathToCommands(ring, opts, field) === polygonToCommands(ring, ringPolygon(ring, field ??
// opts.coverage), opts). FlatPoints is `number[]`: interleaved [x0, y0, x1, y1, …].
export function closedPathToCommands(
  ring: FlatPoints,
  opts: TraceCurveOptions,
  field?: SignedField, // per-chain color field (cutout); takes precedence over opts.coverage
): PathCommand[]
// The polygon half of the chain, held so the curve half re-fits without re-running the straightness
// DP. `polygon` is the adjusted optimal polygon (Selinger §2.2, §2.3.1, first vertex repeated as
// last) that `polygon` curveMode emits and that decides the corners; `geom` is the refined ring
// geometry the multi-model run fitter samples; `vertices` are the optimal polygon's ascending sample
// indices into `geom`; `sigma` is the per-point positional uncertainty (px, parallel to `geom`) the
// fitter weights χ² by — 0.1 for a point refined off the lattice, 0.06 for a lattice point on an
// axis-aligned stretch of a refined ring's polygon (a hard edge on the grid), 0.5 elsewhere on the
// lattice; against a field that measures its uncertainty (SignedField.uncertainty) a refined point is
// held to its own measured σ where that is looser (up to 2 px; a staircase corner read across the
// diagonal takes the looser of its neighbours'), and a point the field refused to move stays on the
// lattice at its own σ, from 0.5 to 1; `refined` is whether `geom` was snapped to a sub-pixel field;
// `extent` is the field's longer side (px, 0 when unknown) for the fitter's description-length weight
// λ; `coverage` is the observed coverage around a refined ring at most 64 px across, which a
// whole-ring circle or ellipse must render no worse than the fitted outline it replaces; `tips` is the
// observed coverage of a refined ring of any size over a window around each stub a sharp tip may have
// left between two neighboring polygon vertices (at most 3.5 source px apart, turning 45° as one), by
// the stub's first vertex: such a stub collapses into one tip unless its two corners render that window
// closer by 0.05 px² (absolute difference, by source pixel) — past the geometric smoothing range, on a
// ring with only two corners, only where the tip renders it closer by as much; `hidden` is 1 for each ring point a
// `setback` moved, 0 for the others: a stub collapses into a tip only between two edges that show and
// that meet near it, and only where the way to the tip crosses no other part of the ring.
export interface RingFit {
  polygon: FlatPoints
  geom: FlatPoints
  vertices: number[]
  sigma: number[]
  refined: boolean
  extent: number
  coverage?: CoveragePatch
  tips?: TipCoverage[]
  hidden?: Uint8Array
}
export interface TipCoverage {
  vertex: number // the stub runs from this polygon vertex to the next
  notch: boolean // whether it cuts off a notch in what the ring encloses, not a tip of it
  patch: CoveragePatch
}
// The field read as the coverage of what a ring encloses (its sign taken from the ring's own edges, so a
// hole's patch is the hole's coverage), over the ring's lattice box plus 2 px: `data[(y − y0)·w + x − x0]`
// in [0, 1]; `weight` is 1 within 1.5 px of a sample the field moved off the lattice (a measured edge) and
// 0 elsewhere. A pixel the field fills in (`uncertainty` NaN) up to 3 px from one it measured is read
// `along` that one's two colors, where it `blends` them and lies no further from the filled-in value than
// the pixel before it on the way out.
export interface CoveragePatch {
  x0: number
  y0: number
  w: number
  h: number
  data: Float32Array
  weight: Uint8Array
  unit?: number // patch pixels per unit of the paths compared with it (a supersampled ring's scale); 1 when absent
}
// Optimal polygon + least-squares vertex adjustment + the refined ring geometry (Selinger §2.2,
// §2.3.1); null when the ring is too short to carry a polygon, or a pixel wide, so that its adjusted
// polygon would enclose under three quarters of the ring's area, read on the lattice or on the
// refined ring whichever is less (the caller then emits the exact lattice ring). Depends on the
// ring, the field and the set-back only — never on smoothing, curve optimization or the corner
// threshold — so a caller may compute it once and re-fit it many times.
// With a field, whose size is the image's, an edge of the polygon that runs along a side of the image
// beside pixels covered whole (coverage 0.95 or more, or as much as the pixel inside where that is less)
// lies on that side, and a vertex on it stays on it. A side of the shape that meets such an edge runs
// straight to it: a last short edge from its line to the lattice point there is left out where the ring's
// points along it lie on that line (0.25 px, or half a pixel's width across the line for one still on the
// lattice) and the line meets the border within 1 px of that point — unless it starts at the ring's first
// vertex or only three vertices would be left with it. `geom` meets the border where the polygon does.
// `setback` (per ring point, with a field; see refineRingToField) sets an edge hidden under a sheet
// painted above it back beneath the sheet; such a point is fitted no tighter than a lattice point and
// stays out of the coverage patches. `scale` (working pixels per source pixel the ring will be fitted
// at, 1 when absent) sizes the tip windows.
export function ringPolygon(
  ring: FlatPoints,
  field?: GrayImage | SignedField,
  setback?: ArrayLike<number>,
  scale?: number,
): RingFit | null
// Move each lattice boundary point onto the field's coverage = ½ level set by a search along the local
// normal (inkvec `refine_subpixel`), a clean step inverted through the exact half-plane coverage of a
// pixel. The normal is the optimal-polygon edge's (`vertices`: ascending indices into `ring`), turning
// towards each end vertex's own direction; without `vertices` it is read from the point's two
// neighbours. A point stays put on the image border, with no partial probe (a hard edge), or where the
// profile never crosses ½; against a field with `uncertainty`, also where the two pixels nearest it
// across the boundary are both measured, both partial and on the same side of ½ (a ramp the label
// boundary cut away from its ½ level) and neither a measured probe past them nor the pixel past the
// nearer one (`along`) crosses ½. `setback`, per ring point, is a signed distance then added along
// the same normal (positive towards the pixel on the right of the walk, y down). `sigma`, filled per
// ring point with such a field, is the point's positional uncertainty from those two pixels (their
// coverage noise over the coverage step between them, in quadrature with a 0.05 px model error,
// ≤ 2 px; a refused point's adds its distance to the ½ level the ramp extrapolates to, ≤ 1 px, the
// search's reach), `NaN` where they are not both measured; a point left in place whose probes read
// partial coverage but none across ½ (or cross it only through filled-in values that `along` reads on
// the same side) is given at least ½ px, and the reach, 1 px, inside an edge of the optimal polygon in a
// run of up to three such points between two neighbours moved at σ < ½ px, or of up to seven where the
// next such point beyond each neighbour lies within ½ px of the line through the two; a neighbour moved
// with a `NaN` σ counts where it lies within ½ px of the line through the nearest points moved at
// σ < ½ px on either side, and is then given their larger σ (or its distance from their line, if
// larger). Those two wider runs are not held where the field's `underlaid` reports the pixel outside the
// point. Returns a new array, parallel to `ring`.
export function refineRingToField(
  ring: FlatPoints,
  field: GrayImage | SignedField,
  vertices?: readonly number[],
  setback?: ArrayLike<number>,
  sigma?: number[],
): FlatPoints
// A signed field over the pixel grid in [-0.5, 0.5] (positive on one side, 0 at the edge, ±0.5
// saturated); `at` reads integer pixels (callers clamp). `uncertainty`, where present, is the
// coverage noise of a value (image noise over the contrast of the colors it was unmixed between),
// `NaN` for a value the field fills in rather than reads from the image; `along(x, y, rx, ry)`, where
// present, reads pixel (x, y) between the two colors the field reads pixel (rx, ry) between (`NaN`
// where (rx, ry) is not read from the image); `blends(x, y, rx, ry)`, where present, tells whether pixel
// (x, y) is a blend of those two colors; `underlaid(x, y)`, where present, tells whether pixel
// (x, y), outside the boundary, holds a label painted more than one stacked layer below the one inside,
// so a layer painted between them may run its own edge beneath this one, set back from the lattice.
export interface SignedField {
  width: number
  height: number
  at(x: number, y: number): number
  uncertainty?(x: number, y: number): number
  along?(x: number, y: number, rx: number, ry: number): number
  blends?(x: number, y: number, rx: number, ry: number): boolean
  underlaid?(x: number, y: number): boolean
}
// Sub-pixel boundary field of one stacked layer, in [-0.5, 0.5] (positive inside `mask`): a color edge
// reads the pixel's coverage by the label across the mask (`coverageOf`, the pair taken from its first
// 4-neighbor on the other side: left, right, up, down) — a translucent paint included, whose alpha is
// its opacity, not an edge; an edge against a pixel cut away as transparent reads the transparency
// coverage (`alpha`) where the source is not solid; ±0.5 deep inside/outside; identical palette colors
// read as a hard edge. `label` is the color painted inside the mask (a lifted island's label; −1 for a
// base layer: each inside pixel's own). Its `uncertainty` is the image noise (Immerkær's Laplacian
// estimate of the working image's luma) over the contrast of the projected pair, the noise alone for
// an alpha reading, and `NaN` for a pixel with no neighbour across the mask or two coincident colors;
// its `along` reads any pixel between the pair a rim pixel is read between, and its `blends` takes a pixel
// for their blend within 12 sRGB levels, or a fifth of the pair's distance, of the line between the two.
// With `position` (each
// label's paint position among the stacked base layers, −1 none) and `layer` (this base layer's), its
// `underlaid` is true at a pixel outside the mask whose label paints below `layer − 1`; without them
// (an island) it is false.
export interface LayerFieldSource {
  width: number
  height: number
  mask: Uint8Array // 1 inside the layer
  labels: Int32Array // −1 = unlabeled (transparent)
  pixels: Uint8ClampedArray // working image RGBA
  paletteRgb: Uint8Array // per-label RGB
  label: number
  alpha?: GrayImage // alphaCoverageField
  position?: Int32Array // paint position per label among the base layers (−1 = none)
  layer?: number // this base layer's paint position
}
export function layerField(src: LayerFieldSource): SignedField
// Coverage of pixel `pi` (byte offset into RGBA) by palette color `ai` against `bi` (byte offsets):
// the least-squares blend weight (P − b)·(a − b)/|a − b|² in the encoded sRGB values a rasterizer
// blends in, clamped to [0, 1]; −1 when the two colors coincide.
export function coverageOf(
  pixels: Uint8ClampedArray,
  pi: number,
  palette: Uint8Array,
  ai: number,
  bi: number,
): number
// Signed color-boundary field between two region colors (cutout chain refinement), in [-0.5, 0.5]:
// −0.5 deep in `left`, +0.5 deep in `right`, 0 at the 50% mix, inverted in encoded sRGB with
// `coverageOf`. `pixels` is the working image RGBA; `palette` the per-label RGB; `left`/`right` are
// label ids. A hard edge (no intermediate sample) reads ±0.5, so it stays on the lattice.
export function pairwiseField(
  pixels: Uint8ClampedArray,
  palette: Uint8Array,
  width: number,
  height: number,
  left: number,
  right: number,
): SignedField
export function signedFieldOf(field: GrayImage | SignedField): SignedField // a gray field as a SignedField
export function negatedField(field: GrayImage | SignedField): SignedField // the same edge, sign flipped
// The curve half of the chain from a RingFit. In `spline` mode each smooth run (the refined ring
// points between two corners) is fitted directly to those points — line / circular arc / G1 cubic,
// merged by description length (Selinger 2003 §2.2 for the segmentation, inkvec's multi-model fit for
// the per-run curve) — carrying none of Selinger's chord-adjustment bias. `polygon` curveMode emits
// the adjusted polygon; `pixel` curveMode and a null fit emit the exact rectilinear ring.
export function polygonToCommands(
  ring: FlatPoints,
  fit: RingFit | null,
  opts: TraceCurveOptions,
): PathCommand[]
```

The seam-free cutout partition, in three steps a caller can drive separately — walk the boundary network, fit each
chain (the parallel unit; a chain is fitted ONCE and both neighbours reuse it, which is what makes the partition
seam-free), then assemble the regions from the collected fits.
`traceLabelMap(labels, opts) === assembleRegions(network, fitChains(network, opts))` for
`network = extractChains(labels)`:

```ts
export interface BoundaryChain {
  points: FlatPoints // integer pixel corners, junction → junction or closing on its own start
  left: number // label left of forward travel (-1 outside the image / unlabeled)
  right: number
  loop: boolean // returns to its own start corner
  firstDir: number // first/last step direction: 0 = +x, 1 = +y, 2 = −x, 3 = −y
  lastDir: number
  shoelace: number // open shoelace sum Σ (x_i·y_{i+1} − x_{i+1}·y_i) along forward travel
}
export interface ChainNetwork {
  width: number
  height: number
  chains: BoundaryChain[]
  areas: Map<number, number> // pixel count per label, for RegionShape.area
}
// One chain's fitted geometry. `open` is the forward run WITHOUT a leading M (and without a Z) — the
// form a ring splices in as it passes through. A chain that returns to its own start corner also
// carries `closed`, the complete closed ring (M…Z) a region uses when the chain IS the whole ring;
// reached instead as a continuation of a larger ring, that same chain contributes its `open` run.
export interface ChainFit {
  open: PathCommand[]
  closed?: PathCommand[]
}
// Walk the label map's crack network once. Depends on the label map alone, so a caller may extract
// once and re-fit many times.
export function extractChains(labels: LabelMap): ChainNetwork
// Fit chain `index`. Every chain is independent, so a caller may fit them in any order or in
// parallel (the engine's helper pool does) and place the results by index.
// `opts.colorField.alpha` (an alphaCoverageField) refines a chain with an unlabeled side onto the
// transparency coverage's zero contour; without it such a chain stays on the lattice.
export function fitChain(network: ChainNetwork, index: number, opts: TraceCutoutOptions): ChainFit
export function fitChains(network: ChainNetwork, opts: TraceCutoutOptions): ChainFit[]
// Regions from the fitted chains: each ring walks the chain instances around it, reusing the
// identical fit (reversed for the left-hand instance). `fits` is parallel to `network.chains`.
export function assembleRegions(network: ChainNetwork, fits: readonly ChainFit[]): RegionShape[]
// Planar faces from the same fitted chains, for `nested` layering. Each connected region contributes
// one face per outer ring, carrying that ring plus only the holes that border transparency (a labeled
// hole is dropped — the child face painted over it in containment order repaints its area); `parent`
// indexes the containing face (−1 for a root). Painted parents-first with children on top, the faces
// tile exactly, and a boundary between nested faces is drawn once (as the child's outline).
export interface FaceShape {
  label: number
  commands: PathCommand[] // the face's outer ring (+ transparent holes), one or more M…Z subpaths
  area: number // enclosed area of the outer ring, px²
  parent: number // index of the containing face, or −1
}
export function assembleFaces(network: ChainNetwork, fits: readonly ChainFit[]): FaceShape[]
```

## @trazor/trace — planar-map core

The geometry chain every color mode will share (`packages/trace/src/planar`, `solve`, `fit`):
faces → planar map → sub-pixel → junctions → boundary solve → fit → repair → rings. Its data
model is `planar/types.ts`. Coordinates are y down with lattice corners on integers; colors are
premultiplied encoded sRGB in [0, 1]. Exported so far:

```ts
export const OUTSIDE: -1 // the virtual face beyond the image frame
export const CLEAR: -1 // the label of a transparent face
// A face is one 4-connected component of one label (transparency included, as CLEAR).
export interface Faces { width; height; ids: Int32Array; count; label: Int32Array; area: Uint32Array }
// A boundary between exactly two faces, stored once: interleaved points, per-point sigma (px) and
// fixed (1 on the frame and at an open edge's ends, which move only with their node), the faces on
// its left/right (screen view, stored direction), its start/end nodes (-1 for a closed loop).
export interface PlanarEdge { points; sigma; fixed: Uint8Array; left; right; start; end; closed }
// A lattice corner where three or more faces meet; `ends` = 2·edge (start) / 2·edge+1 (end),
// counter-clockwise on screen.
export interface PlanarNode { x; y; ends: number[] }
export interface PlanarMap { width; height; faces: Faces; edges: PlanarEdge[]; nodes: PlanarNode[] }
// The core's image: premultiplied encoded sRGB RGBA in [0, 1], four floats per pixel.
export interface PremultipliedImage { width; height; data: Float32Array }
// A face's paint: premultiplied r, g, b and alpha; `at` evaluates a gradient at a point.
export interface FaceFill { r; g; b; a; at?: (x, y, out: Float64Array) => void }
// The fit's objective 0.5·χ² + λ·params, λ = ln(max(e, extent / precision)).
export interface FitConfig { tau; lambda }
export function fitConfig(extent: number, precision?: number, tau?: number): FitConfig
// One edge's description: absolute L/C/A segments from (x0, y0), its params and χ².
export interface FittedEdge { x0; y0; segments: PathCommand[]; closed; params; chi2; primitive? }
export type EdgePrimitive = circle | ellipse | rect (with corner radius and rotation, radians)
// A closed walk over edges with the face on its left on every ring (outer anticlockwise on
// screen, holes clockwise); a face lists its outer ring first.
export interface FaceRing { edges: number[]; reversed: boolean[]; outer: boolean }
export function syncNodes(map: PlanarMap): void // open edges' end points from their nodes
export function splitFaces(labels: LabelMap): Faces
export function buildPlanarMap(faces: Faces): PlanarMap
export function faceRings(map: PlanarMap): FaceRing[][] // per face
// parent: smallest containing face (-1 for a root); ringDepth: 2·depth outer, 2·depth+1 hole.
export function faceNesting(map: PlanarMap, rings: FaceRing[][]): FaceNesting
export function faceRingPolygon(map: PlanarMap, ring: FaceRing): Float64Array
// The rings of the union of the faces with inRegion[face] = 1, the union on their left.
export function regionRings(map: PlanarMap, inRegion: Uint8Array): FaceRing[]
export function innerFaces(map: PlanarMap, ring: FaceRing): number[]
// Sub-pixel: each non-fixed point moved ≤ 1 px along its normal to the ½ level of its two faces'
// coverage (unmixed over premultiplied RGBA against fills[face]), with its σ; an edge against
// OUTSIDE or a face without a fill is left as is. sigmaNoise defaults to imageNoise(image).
export interface SubpixelOptions { sigmaNoise?; simplifyFaint? }
export function measureSubpixel(map, image: PremultipliedImage, fills: readonly FaceFill[], opts?): SubpixelMeasurement
export function applySubpixel(map: PlanarMap, measured: SubpixelMeasurement): void
export function refineSubpixel(map, image, fills, opts?): void // measure, then apply
export function imageNoise(image: PremultipliedImage): number // per-channel σ, encoded sRGB units
// Each node to where its edges' end tangents meet (or a taper vanishes), within 1.5 px and the
// image; every incident edge end takes that one position and σ.
export function refineJunctions(map: PlanarMap): void
// Every point and node moved at once (≤ 1 px, frame points along the frame) so the map's exact
// box coverage of fills matches image, by L-BFGS over independent parts; folds it made are
// backed off. On 'solved' points and nodes are overwritten (sigmas kept); otherwise untouched.
// source: a map built on a copy enlarged `scale` times is solved against the source's own pixels
// (each one's exact coverage), the steps, the 1 px reach and the anchor in the map's pixels.
// kernel: run the descent in the WebAssembly kernel instead of TypeScript; the same positions,
// bit for bit (the band, the parts and the fold guard stay in TypeScript). A descent the kernel
// cannot run (its memory refused, a trap) runs in TypeScript.
export interface SolveOptions { maxIterations?; iterationBudget?; tableBudget?; onStep?; source?: { image: PremultipliedImage; scale: number }; kernel?: BandKernel }
export interface SolveReport { outcome: 'solved' | 'degenerate' | 'over-budget' | 'no-residual' | 'no-gain'; before; after; iters; moved; scale; parts; evals }
export function solveBoundaries(map, image: PremultipliedImage, fills: readonly FaceFill[], opts?): SolveReport
// The boundary solve's descent compiled to WebAssembly (crates/solve, built by `npm run build:wasm`
// into packages/trace/wasm/solve.wasm, exported as `@trazor/trace/solve.wasm`): the module's bytes or
// a compiled WebAssembly.Module in, a kernel for SolveOptions.kernel out. It imports only its memory;
// each solve runs in a fresh instance over a memory sized for it (solveBytes), which never grows (a
// grown memory detaches a buffer, which in V8 slows the thread's typed arrays). Node and Web Workers
// alike; one solve at a time. `measure` records `timings` of the last solve (ms; bytes copied in;
// bytes the memory had to grow by, 0 when sized right).
export class BandKernel { measure: boolean; readonly timings: KernelTimings /* descend(…): solveBoundaries' own call */ }
export interface KernelDescentOptions { maxStep?; maxTotal?; maxIters?; iterationBudget?; fixedEnergy?; onStep? }
export interface KernelTimings { instantiate: number; copyIn: number; solve: number; copyOut: number; bytes: number; grown: number }
export function loadBandKernel(source: BufferSource | WebAssembly.Module): Promise<BandKernel>
// One boundary (interleaved points, per-point σ, px) fitted by the multimodel DP: absolute L/C/A
// segments, an open run ending exactly at its last point, a closed one back at (x0, y0); forced
// point indices are vertices, maxSpan caps a segment's points, postFit runs the post-fit passes.
export function fitPolyline(points: Float64Array, sigma: Float64Array, closed: boolean, cfg: FitConfig, opts?: FitPolylineOptions): FittedEdge
// The post-fit passes on one fitted edge (free-cubic merge, corner sharpening; research snaps
// on request): the same object back when nothing changes; an open edge's ends never move.
export function postFitPasses(edge: FittedEdge, points, sigma, cfg: FitConfig, opts?: PostFitOptions): FittedEdge
// One planar edge described: the program's curve (post-fit passes included) or a whole primitive
// when strictly cheaper; an open edge ends exactly on its nodes; forced point indices pin
// vertices (no primitive then); lambdaScale prices this edge's parameters. The map is not written.
export function fitEdge(map: PlanarMap, edgeIndex: number, cfg: FitConfig, opts?: { forced?: readonly number[]; lambdaScale?: number }): FittedEdge
export function fitEdges(map: PlanarMap, cfg: FitConfig, opts?: { lambdaScales?: readonly number[] }): FittedEdge[]
// fitEdge split at the map: an edge's fit reads only its points (an open edge's ends at its
// nodes), their σ and its closed flag, plus the frame's size and cfg — so a fit made from copies
// of these elsewhere (a helper worker) equals fitEdge's. fitEdge(map, k, cfg, opts) is
// fitEdgeInput(edgeFitInput(map, k), map, cfg, opts). The inputs are not written.
export interface EdgeFitInput { points: Float64Array; sigma: Float64Array; closed: boolean }
export function edgeFitInput(map: PlanarMap, edgeIndex: number): EdgeFitInput
export function fitEdgeInput(input: EdgeFitInput, frame: { width: number; height: number }, cfg: FitConfig, opts?: { forced?: readonly number[]; lambdaScale?: number }): FittedEdge
// An open run (interleaved points, per-point σ) fitted with both ends pinned, no primitive.
export function fitRun(points: Float64Array, sigma: Float64Array, cfg: FitConfig): FittedEdge
// Ring crossings between independent edge fits repaired by refitting only the guilty edges
// (pinned at the crossing or span-capped, by cost), up to 10 rounds; an untouched edge keeps its
// fit object. rings: faceRings(map); same cfg as fitEdges. Neither map nor fits is modified.
export function repairCrossings(map: PlanarMap, rings: readonly FaceRing[][], fits: readonly FittedEdge[], cfg: FitConfig): { fits: FittedEdge[]; report: RepairReport }
```

## @trazor/svg

```ts
export interface SvgShape {
  commands: PathCommand[] // may contain several M…Z subpaths
  // The exact whole-shape primitive the commands draw (one closed loop, no holes), when the
  // tracer knows it: written as <circle>/<ellipse>/<rect> when optimizing, even with
  // roundPrimitives off (nothing is approximated).
  primitive?: Primitive
  // The one stroked primitive that paints exactly the ring the commands draw (an outline and
  // its one hole, of one width; annulusStroke): written as that element, unfilled and stroked
  // in the fill color, when optimizing and the fill is one opaque color.
  strokedPrimitive?: StrokedPrimitive
  fill?: string // '#rrggbb' | 'none' | 'url(#id)' (a doc.defs gradient)
  fillRule?: 'nonzero' | 'evenodd'
  fillOpacity?: number // [0,1]; emitted as fill-opacity when < 1 (a translucent face's ink at its alpha)
  stroke?: string
  strokeWidth?: number
  strokeLinecap?: 'butt' | 'round' | 'square'
  strokeLinejoin?: 'miter' | 'round' | 'bevel'
  id?: string
  layerId?: number // stacking layer (paint order); groups a cut layer under groupByLayer
  unfoldable?: boolean // may overlap a same-paint neighbor (an overlay's underlay): emitted as its own <path>, never folded into one even-odd path
}
// A gradient paint server plus the id a shape references it by (fill: 'url(#id)').
export type SvgGradient = GradientPaint & { id: string }
// A native <text> run, emitted after the shapes (drawn on top). App-produced
// only — the engine never creates one; this lets a document carry & serialize
// text a consumer recovered (the studio's OCR text layer). x/y/fontSize are user units.
export interface SvgText {
  content: string
  x: number
  y: number
  fontSize: number
  fontFamily: string
  fontWeight: number // 100..900
  fontStyle?: 'normal' | 'italic' // 'italic' ⇒ font-style="italic"; absent/normal ⇒ upright
  fill: string // #rrggbb
  anchor?: 'start' | 'middle' | 'end' // start when absent
  angle?: number // degrees about (x,y) ⇒ rotate transform; absent ⇒ upright
}
export interface SvgDocument {
  width: number // px viewBox size
  height: number
  unit: 'px' | 'mm'
  widthMm?: number // when unit 'mm'; 0/undefined ⇒ derive at 96 dpi (px / 96 * 25.4)
  title?: string
  desc?: string
  defs?: SvgGradient[] // gradient paint servers referenced by shape fills (emitted in <defs>)
  shapes: SvgShape[]
  // Native text runs, emitted after the shapes. Absent or empty ⇒ no <text>, so a
  // text-free document serializes byte-identically (the engine's own docs never set it).
  texts?: SvgText[]
}
export interface SerializeOptions {
  precision: number // decimals 0..4
  pretty?: boolean // newline per path when true; default compact
  // relative/H/V `d`, collinear-point removal, exact <rect> detection, and
  // merging consecutive same-paint paths (never larger, same geometry); default false
  optimizePaths?: boolean
  // when optimizing, write `d` in the compact spelling: no space around command letters, a
  // repeated letter dropped (never after M/m), fractions without their leading zero (`.5`), no
  // separator before a fraction that follows a number holding a decimal point (`.5.5`); arc flags
  // stay set off by spaces. Same geometry; the engine sets it for px documents. Default false.
  compactPaths?: boolean
  // also emit <circle>/<ellipse> for near-round loops and collapse near-circular
  // Bézier runs to `A` arcs (both sub-pixel); keep off for cutout mode, where a
  // neighbor still traces the Bézier edge; default false
  roundPrimitives?: boolean
  // wrap each paint color's shapes in its own <g id="layer-N"><title>#hex</title>
  // (first-appearance order) so cut/print tools read one layer per color; default false
  groupByColor?: boolean
  // wrap each stacking layer (a run of shapes sharing layerId) in its own <g>, in
  // paint order — keeps a color that recurs at two heights (a base outline and a
  // pupil island above it) as separate layers. Takes precedence over groupByColor.
  groupByLayer?: boolean
}
// `parts` (optional) supplies already-serialized shapes by shape index — see shapeOut. Any index it
// does not cover is serialized here, so serializeSvg(doc, opts) and
// serializeSvg(doc, opts, doc.shapes.map((s) => shapeOut(s, opts.precision, optimize, round, compact)))
// are byte-identical.
export function serializeSvg(
  doc: SvgDocument,
  opts: SerializeOptions,
  parts?: readonly (ShapeOut | null)[],
): string
// A shape as either a finished element (primitive, or an un-optimized path) or, when optimizing, a
// path split into its `d` and its paint attributes so consecutive shapes sharing the exact paint
// fold into one <path>.
export type ShapeOut = { kind: 'element'; svg: string } | { kind: 'path'; d: string; paint: string }
// One shape's serialized form, independent of every other shape in the document; null for a shape
// that contributes nothing (no geometry, or no paint). The document assembler (serializeSvg) folds,
// groups and orders these, so a caller may compute them elsewhere — in parallel, in a worker — and
// hand them back by shape index.
export function shapeOut(
  shape: SvgShape,
  precision: number,
  optimize: boolean,
  roundPrimitives: boolean,
  compact?: boolean, // the compact spelling (SerializeOptions.compactPaths); default false
): ShapeOut | null
export function buildPathData(commands: readonly PathCommand[], precision: number): string
// Shortest `d` for the same geometry as buildPathData: per-command absolute vs
// relative vs H/V selection, quantized on the output grid (drift-free deltas); `compact` selects the
// compact spelling (see SerializeOptions.compactPaths).
export function optimizePathData(
  commands: readonly PathCommand[],
  precision: number,
  compact?: boolean,
): string
// Lossless geometry cleanup: exact collinear-vertex removal on the output grid.
export function cleanCommands(commands: readonly PathCommand[], precision: number): PathCommand[]
// Collapse every run of ≥2 consecutive cubics that lie on one circle or ellipse
// into a single `A` arc (radii/rotation/endpoint snapped to the precision grid);
// non-arc runs pass through. serializeSvg applies this when roundPrimitives is set.
export function fitArcs(commands: readonly PathCommand[], precision: number): PathCommand[]
export type Primitive =
  | { kind: 'rect'; x: number; y: number; width: number; height: number }
  | { kind: 'rrect'; x: number; y: number; width: number; height: number; r: number } // circular corners → <rect rx>
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; angle?: number } // angle (deg) ⇒ rotated, emitted as <ellipse> + rotate transform
  | { kind: 'polygon'; points: { x: number; y: number }[] } // regularized regular polygon / star → <polygon>
export interface StrokedPrimitive {
  primitive: Primitive
  width: number
} // midline + stroke width (px)
// Displacement (px) within which a ring of one width is one stroke of its two outlines.
export const STROKE_TOL = 0.1
// The one stroked primitive painting exactly the ring between `outer` and `inner` (concentric
// circles, or a rectangle — square or rounded — and its offset hole), or null: circles and
// rounded rectangles are offsets of their own kind, an ellipse's offset is not an ellipse.
export function annulusStroke(
  outer: Primitive,
  inner: Primitive,
  tol?: number,
): StrokedPrimitive | null
// The primitive a single closed subpath represents, or null. `allowRound` gates
// the sub-pixel circle/ellipse and regular-polygon/star matches; rectangles are always exact.
export function detectPrimitive(
  commands: readonly PathCommand[],
  precision: number,
  allowRound: boolean,
): Primitive | null
export interface SvgAnalysis {
  pathCount: number
  nodeCount: number // draw-command letters [MLHVQCTSAmlhvqctsa] excluding Z/z
  colorCount: number
  palette: string[] // distinct fills+strokes, hex-normalized, no 'none'
  byteLength: number // UTF-8
  width: number | null
  height: number | null // from viewBox
}
export function analyzeSvg(svg: string): SvgAnalysis
export type SvgElementKind =
  'path' | 'rect' | 'circle' | 'ellipse' | 'line' | 'polyline' | 'polygon'
export interface SvgGeometryShape {
  kind: SvgElementKind // source element, so an overlay can tint primitives apart
  commands: PathCommand[] // absolute M/L/Q/C/Z for this element
  fill: string | null // authored fill ('#rrggbb' | 'none' | …); null if absent
  stroke: string | null // authored stroke; null if absent
  id: string | null // id attribute; null if absent
}
export interface SvgGeometry {
  width: number | null // viewBox size (overlay coordinate space)
  height: number | null
  shapes: SvgGeometryShape[] // one per drawable element, in document order
}
// Decode SVG text back into the absolute path model for inspection overlays
// (anchor points, Bézier handles, outlines). Regex-based, no DOM; exact on our
// serializer output, best-effort on foreign SVGs. Paths resolve relative/H/V/S/T
// shorthands to absolute M/L/Q/C/Z (arcs `A` expand to cubics); rect/circle/
// ellipse/line/polyline/polygon convert to equivalent commands (round primitives
// via the 4-Bézier kappa arc); a `rotate(a [cx cy])` transform (what the
// serializer emits) is applied.
export function extractGeometry(svg: string): SvgGeometry
```

Serializer requirements:

- Root: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H" width=… height=…>`.
  px unit ⇒ unitless width/height equal to viewBox. mm ⇒ `width="120mm"` style,
  height keeps aspect. Include `<title>` when non-empty (XML-escaped).
- Numbers: `toFixed(precision)` then strip trailing zeros and trailing dot;
  `-0` becomes `0`. Path data uses single spaces, omits the space before a
  negative number, repeats no command letter for runs (`L 1 2 3 4` style is NOT
  required — emitting the letter each time is fine, but no redundant
  whitespace).
- Skip empty-command shapes. Escape title/desc. Output must parse as XML.
- `analyzeSvg` is regex-based (no DOM) and must work on our own serializer
  output; treat both `fill="…"` attributes and `fill:#…` style declarations.

Tests: golden small document; precision edge cases (0.5 → ".5"? No: "0.5" is
fine, just no trailing zeros); mm height keeps aspect ratio; analyzeSvg
round-trips path/node/color counts of a serialized document.

## @trazor/ml

Browser-only package (the app imports it lazily). `onnxruntime-web` must be
loaded via dynamic `import()` inside the factory functions so the main bundle
stays lean. Public surface:

```ts
export type MlBackend = 'webgpu' | 'wasm'
export interface MlAvailability {
  available: boolean
  backend: MlBackend | null
  reason?: string
}
export function detectBackend(): Promise<MlAvailability>

export interface ModelSpec {
  id: 'u2netp' | 'slimsam-encoder' | 'slimsam-decoder' | 'edge-prepass' | 'cleanup'
  url: string // absolute https for third-party models; project-relative for edge-prepass/cleanup (same-origin)
  approxBytes: number
  license: string
}
export const MODEL_REGISTRY: Record<ModelSpec['id'], ModelSpec>
export function overrideModelUrl(id: ModelSpec['id'], url: string): void

export type MlProgress =
  | { phase: 'download'; id: string; loaded: number; total: number }
  | { phase: 'compile' }
  | { phase: 'run' }
export type MlProgressFn = (p: MlProgress) => void

export class ModelStore {
  // Cache Storage 'trazor-models-v1'
  fetch(spec: ModelSpec, onProgress?: MlProgressFn): Promise<ArrayBuffer>
  usage(): Promise<{ models: number; bytes: number }>
  clear(): Promise<void>
}

export class BackgroundRemover {
  static create(onProgress?: MlProgressFn): Promise<BackgroundRemover>
  run(
    image: RasterImage,
    opts?: { threshold?: number; feather?: number; onProgress?: MlProgressFn },
  ): Promise<{ image: RasterImage; matte: GrayImage }>
  dispose(): void
}

export class MagicSegmenter {
  static create(onProgress?: MlProgressFn): Promise<MagicSegmenter>
  setImage(image: RasterImage, onProgress?: MlProgressFn): Promise<void>
  segment(points: ReadonlyArray<{ x: number; y: number; label: 0 | 1 }>): Promise<{
    mask: BinaryMask
    score: number
  }>
  dispose(): void
}

export class EdgeEnhancer {
  // Optional Tier-2 edge/boundary pre-pass (docs/EDGE_PREPASS.md).
  // preferBackend 'wasm' pins the deterministic backend (reproducible mode).
  static create(opts?: {
    preferBackend?: MlBackend
    onProgress?: MlProgressFn
  }): Promise<EdgeEnhancer>
  // Boundary probability map ([0,1]) at the input resolution; large images are tiled.
  run(image: RasterImage, opts?: { onProgress?: MlProgressFn }): Promise<{ edges: GrayImage }>
  dispose(): void
}

export class CleanupEnhancer {
  // Optional Tier-2 image→image cleanup pre-pass (docs/CLEANUP_PREPASS.md).
  // preferBackend 'wasm' pins the deterministic backend (reproducible mode).
  static create(opts?: {
    preferBackend?: MlBackend
    onProgress?: MlProgressFn
  }): Promise<CleanupEnhancer>
  // Cleaned RGB at the input resolution (source alpha preserved); large images are tiled.
  run(image: RasterImage, opts?: { onProgress?: MlProgressFn }): Promise<{ image: RasterImage }>
  dispose(): void
}
```

Implementation notes:

- Models: u2netp from
  `https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx`
  (~4.6 MB, Apache-2.0); SlimSAM quantized encoder/decoder from
  `https://huggingface.co/Xenova/slimsam-77-uniform/resolve/main/onnx/vision_encoder_quantized.onnx`
  and `…/onnx/prompt_encoder_mask_decoder_quantized.onnx` (Apache-2.0).
- ORT env: import `onnxruntime-web`; set `env.wasm.wasmPaths` from
  `import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.jsep.wasm?url'`
  and the matching `.mjs?url` (shape `{ wasm: …, mjs: … }` — note the package's
  export map exposes these WITHOUT a `dist/` prefix);
  `env.wasm.numThreads = 1` unless `crossOriginIsolated`. Execution providers:
  try `['webgpu']`, fall back to `['wasm']`; report the chosen backend.
- u2netp: bilinear resize to 320×320, `x = (c/255 / max) − mean) / std` with
  ImageNet mean/std (match rembg preprocessing: divide by the max channel value
  first), NCHW float32. Output `d0` → min-max normalize → bilinear upsample to
  source size → matte. Alpha = smoothstep around `threshold` (default 0.5) with
  `feather` (default 0.05) half-width; output image keeps RGB, alpha ×= matte.
- SlimSAM: SAM preprocessing (longest side → 1024 bilinear, ImageNet-style SAM
  mean `[123.675, 116.28, 103.53]` / std `[58.395, 57.12, 57.375]`, pad
  bottom/right to 1024×1024). Introspect `session.inputNames`/`outputNames` at
  runtime and wire by name, so encoder outputs (`image_embeddings`, possibly
  `image_positional_embeddings`) flow into the decoder along with
  `input_points` `[1,1,N,2]` float32 in 1024-space and `input_labels` `[1,1,N]`
  (try int64 BigInt64Array, fall back to float32 if the model rejects it).
  Decoder output `pred_masks` `[1,1,3,256,256]` + `iou_scores`: pick the best
  channel, bilinear upsample to 1024, crop the padded region, resize to source
  size, threshold at 0 → BinaryMask.
- Everything must fail soft with a typed error message (offline, blocked CDN,
  no WebAssembly) — the app shows `reason` and continues without ML.
- Unit-test the pure helpers (resize/normalize/smoothstep/argmax and the
  letterbox coordinate mapping) in Node with fabricated tensors; do NOT try to
  run ORT in tests.

## @trazor/engine (for reference — implemented by the main agent)

Each `VectorizeResult.warning` (`@trazor/core`) carries a stable `code`, an English `message`, and an
optional `params: Record<string, string | number>` — the values interpolated into `message`, so a UI can
localize it from `code` + `params` (the studio does; `message` stays the fallback).

Worker protocol used by the app:

```ts
export type WorkerInMessage =
  | {
      type: 'vectorize'
      id: number
      width: number
      height: number
      buffer: ArrayBuffer
      settings: VectorizeSettings
      edgeHint?: ArrayBuffer // optional Float32 plane, width×height, transferred
      imageId?: number // stable per working-image identity; lets the worker reuse cached preprocess/palette work
      trace?: boolean // opt into per-stage tracing, streamed back as `trace-step`
    }
  | { type: 'cancel'; id: number }
  // Hand the worker its helper workers, one transferred MessagePort each (the other end runs
  // installHelperHandler). The worker builds a HelperPool from them and traces in parallel from the
  // next run on; an empty list returns it to the sequential path.
  | { type: 'helpers'; ports: HelperEndpoint[] }
  // Hand the worker the boundary solve's WebAssembly kernel, compiled (WebAssembly.compile of
  // @trazor/trace/solve.wasm); later runs solve the planar chain's boundary in it (same output).
  // null returns to the TypeScript descent; a module that fails to instantiate is ignored.
  | { type: 'solve-kernel'; module: WebAssembly.Module | null }
export type WorkerOutMessage =
  | { type: 'progress'; id: number; stage: StageId; overall: number }
  | { type: 'trace-step'; id: number; step: TraceStep } // one recorded pipeline step (raster snapshots transferred)
  | { type: 'result'; id: number; result: VectorizeResult }
  | { type: 'error'; id: number; message: string; cancelled: boolean }

export function installWorkerHandler(scope: {
  addEventListener(type: 'message', fn: (ev: { data: unknown }) => void): void
  postMessage(msg: unknown, transfer?: Transferable[]): void
}): void

export class TrazorClient {
  constructor(createWorker: () => Worker)
  /** Latest-wins: starting a new run cancels the pending one (rejects CancelledError). */
  vectorize(
    image: RasterImage,
    settings: VectorizeSettings,
    onProgress?: (stage: StageId, overall: number) => void,
    edgeHint?: GrayImage, // optional boundary hint, same dimensions as `image`
    onTrace?: (step: TraceStep) => void, // opt-in step tracer; presence requests tracing from the worker
  ): Promise<VectorizeResult>
  dispose(): void
}
export function vectorize(
  image: RasterImage,
  settings: VectorizeSettings,
  // ctx.edgeHint (GrayImage, optional) is an on-device boundary hint honored in
  // bw/color modes to protect detail. Absent, tracing is byte-identical to the
  // classical path.
  ctx?: EngineContext,
  // Optional worker-side reuse of preprocess/palette intermediates across runs.
  // The worker owns a single StageCache and passes a stable imageId; reuse is
  // byte-identical to recomputation (deterministic stages, complete keys) and is
  // disabled while an edge hint is present. Omit for a stateless run.
  // withDocument attaches the raw pre-serialization geometry to the result as
  // `document` (a VectorDocument), so a consumer can emit alternate formats
  // (PDF/DXF/…) from full-precision paths without re-parsing the SVG. Off by
  // default; the interactive TrazorClient requests it, the batch pool does not.
  // helpers (optional) farms the trace and the per-shape serialization out to a HelperPool. Absent or
  // empty, the whole pipeline runs on this thread — the default. Results are placed by unit index,
  // so the SVG text, the shapes and `document` are byte-identical to a sequential run.
  // geometry overrides settings.geometry for this run when set (a probe's choice; unset, the
  // settings choose): 'classic' or 'planar', the planar-map core whose shared fitted edges every
  // layering walks — cutout as one compound path per label, nested as faces over their parents,
  // stacked as unions of faces (packages/engine/src/planar.ts). The stage cache keys the chain and
  // its front end.
  opts?: {
    imageId?: number
    cache?: StageCache
    withDocument?: boolean
    helpers?: HelperPool
    geometry?: 'classic' | 'planar'
    // Overrides settings.frontEnd when set (read only on the planar chain). The planar chain's
    // front end for color images: 'classic' or 'ink', inkvec's MDL
    // palette and region passes (packages/engine/src/ink.ts, @trazor/raster's `ink`), then each
    // region's fill from its own pixels (with `settings.gradients` a gradient where one pays, and
    // a ramp's bands merged), the carve and the flat-fill snap, each label one paint (a flat color
    // or a gradient). A transparent image runs it over two grounds: the clear ink is transparent,
    // a wash paints its straight color at a fill opacity, a fade is a gradient whose stops carry
    // opacities; the stacked sheets beneath a translucent face end at its edge. In development.
    frontEnd?: 'classic' | 'ink'
    // Called with the planar map after each geometry stage of the planar chain (`lattice`,
    // `subpixel`, `junctions`, `solve`) and with the fitted edges after the fit (`fit`) and the crossing repair (`repair`) — a hook for
    // stage-by-stage inspection tools. The map is live; copy what you keep.
    onPlanarStage?: (stage: string, map: PlanarMap, fits?: readonly FittedEdge[]) => void
    // Runs the planar chain's boundary solve descent in this WebAssembly kernel (loadBandKernel of
    // @trazor/trace); the same SVG. Absent, the TypeScript descent runs — the default.
    solveKernel?: BandKernel
  },
): Promise<VectorizeResult>
// StageCache is an opaque worker-owned holder: one preprocessed-image entry, a
// small LRU of palette/label entries (keyed internally by imageId + settings
// slices) so alternating palettes on one worker stay warm, one ink entry (the
// bw/centerline mask + coverage field), and the decomposed boundary rings with
// their adjusted polygons — so a curve-only change (smoothing, curve
// optimization, corner threshold) skips decomposition and the polygon stages and
// replays only the smoothing/optimization tail. Rings are the bulk of the
// footprint, so only the newest palette entry keeps a set. Instantiate as `{}`.
// `stats` exposes hit/miss counters for measuring cache/affinity effectiveness.
export interface StageCache {
  /* engine-internal fields */ stats?: StageCacheStats
}
export interface StageCacheStats {
  preHits: number
  preMisses: number
  palHits: number
  palMisses: number
  stackHits: number // the stacked layering plan reused (order, lifted islands, base label map)
  stackMisses: number
  // Decomposed rings reused: the stacked layers' rings and the bw mask's. With a helper pool the
  // per-layer rings and polygons live in the helper that owns each unit, so these then cover only
  // the coordinator's own share (the bw ring decomposition) and polyHits/polyMisses stay 0.
  ringHits: number
  ringMisses: number
  polyHits: number // adjusted polygons reused (never counted in pixel curveMode, which has none)
  polyMisses: number
  inkHits: number // bw/centerline mask + coverage field reused
  inkMisses: number
}

// Raw pre-serialization geometry (@trazor/core), attached to VectorizeResult as
// `document` when `withDocument` is set. Full-precision absolute PathCommands per
// shape with exact paint/units — the SVG serializer is one consumer, alternate
// exporters are others. `fill` is verbatim ('#rrggbb' | 'none' | 'url(#id)').
export interface VectorDocument {
  width: number
  height: number
  unit: 'px' | 'mm'
  widthMm?: number
  shapes: VectorShape[]
  gradients?: VectorGradient[] // referenced by a shape's fill: 'url(#id)'
  texts?: VectorText[] // optional recovered text runs, drawn after the shapes; App-produced, never set by the engine
}
// A recovered text run, serialized as a native <text> (see SvgText). App-produced
// only — the deterministic engine never creates one; this type lets a document
// carry text a consumer recovered. x/y/fontSize are in the document's user units.
export interface VectorText {
  content: string
  x: number
  y: number
  fontSize: number
  fontFamily: string
  fontWeight: number // 100..900
  fontStyle?: 'normal' | 'italic' // 'italic' ⇒ slanted; absent/normal ⇒ upright
  fill: string // #rrggbb
  anchor?: 'start' | 'middle' | 'end'
  angle?: number // degrees about (x,y); absent ⇒ upright
}
export interface VectorShape {
  commands: PathCommand[]
  fill?: string
  fillRule?: 'nonzero' | 'evenodd'
  fillOpacity?: number // [0,1], present only on a translucent face (absent ⇒ 1)
  stroke?: string
  strokeWidth?: number
  layerId?: number
}
export interface VectorGradient {
  id: string
  kind: 'linear' | 'radial'
  stops: { offset: number; color: string; opacity?: number }[]
}

// Opt-in step tracer (@trazor/core). Attach EngineContext.onTrace (or pass the
// TrazorClient onTrace callback) to receive one TraceStep per stage as it
// completes — intermediate rasters, small distributions and metrics for a
// step-by-step inspector. Recording is side-effect-free: a traced run returns
// byte-identical SVG to an untraced one, and costs nothing when omitted.
export type EngineTracer = (step: TraceStep) => void
export interface TraceStep {
  index: number // emission order, 0-based
  code: 'preprocess' | 'palette' | 'segment' | 'threshold' | 'thin' | 'trace' | 'serialize'
  stage: StageId
  label: string
  startMs: number
  endMs: number // endMs - startMs = the step's cost on the worker clock
  notes?: string[]
  metrics?: Record<string, number>
  rasters?: TraceRaster[] // downscaled snapshots to draw (buffers transferred across the worker)
  charts?: TraceChart[] // histograms / bar readings (the fallback when there is no image)
}
export interface TraceRaster {
  kind: 'rgba' | 'gray' | 'mask' | 'labels'
  width: number
  height: number
  data: Uint8ClampedArray | Uint8Array | Uint16Array // rgba: 4·w·h; gray/mask: w·h; labels: w·h + `palette`
  palette?: string[] // for 'labels': #rrggbb per index (65535 ⇒ unlabeled)
  caption?: string
}
export interface TraceChart {
  kind: 'histogram' | 'bars'
  label: string
  values: number[] // histogram: bin counts over [min,max]; bars: one per bar
  barLabels?: string[]
  colors?: string[] // per-bar #rrggbb
  min?: number
  max?: number
  xLabel?: string
  yLabel?: string
  log?: boolean
}

// helper.ts / helper-pool.ts — parallel tracing across helper workers.
//
// A helper is a stateful engine instance: it is sent the working image, the stacked layering plan,
// the bw shapes' rings or its share of the cutout chain network ONCE per key, keeps its own
// ring/polygon caches (so a warm curve tweak re-fits in the helper without shipping or recomputing
// geometry), and answers job messages one unit at a time. The parallel unit is:
//   trace-layers — one stacked layer: fill its sheet from the shared plan, decompose, curve-fit and
//                  serialize its shapes. A layer whose color sits over an underlay
//                  carries two paints, and its geometry is serialized once per paint (the base's
//                  copy first), so a unit can return more serialized shapes than command runs.
//   trace-rings  — one ring of the bw mask: its polygon and curve stages. A bw shape is an outer ring
//                  plus the holes under it, and one ink silhouette routinely carries most of the
//                  rings in an image, so the ring is the unit that balances; the coordinator
//                  concatenates each shape from its rings' fits and serializes it.
//   fit-chains   — one cutout boundary chain: fit it once, with the junction endpoints both
//                  neighbours reuse. No serialization — the coordinator assembles the regions from
//                  the shared fits, which is what keeps the partition seam-free.
//   fit-edges    — one edge of the planar chain's map: its fit (fitEdgeInput), curve or whole
//                  primitive, from the points, σ and objective the coordinator ships once per run
//                  (each helper only its own edges). The coordinator fits a share of the edges
//                  itself while the helpers fit theirs, then repairs the crossings and emits every
//                  layering from the fits, placed by edge index.
//   fit-bands    — one fit of the ink front end's band merge (ink.mergeGradientBandSteps): a
//                  component, or the union of two. Each helper is sent the merge's fixed inputs
//                  once and every batch's merges, and rebuilds the merge's components
//                  (ink.BandFits); the coordinator fits a share of each batch itself (the heaviest
//                  unit first) and the merge goes on from the fits, placed by unit index.
// Centerline stays on the coordinator: the skeleton graph walk is one indivisible pass.
//
// Units are partitioned round-robin by unit index — deterministic, so a re-run hands each unit to
// the helper that already holds its cache — except planar edges, whose fits cost from microseconds
// to a second: they go by estimated cost (heaviest first to the least-loaded owner) to the helpers
// and the coordinator, which takes a share like one more helper — a function of the map alone. Results are handed back strictly in unit order whatever order the
// helpers finish in. A helper answers in batches of `batch` units and yields its
// event loop once per batch, so a cancel interleaves with a running job.
//
// MEMORY: each helper holds its own copy of what it is sent — the working image (4·w·h bytes, 45 MB
// at 4096×2731), plus for stacked the label map and its pieces (about 17·w·h), for bw its share of
// the rings and the coverage field (4·w·h), for cutout the Oklab buffer it derives (12·w·h), and
// for the ink front end the band merge's image, labels, components and evidence (about 37·w·h) —
// on top of its ring and polygon caches. Size the pool for the image, not only for the core count.
export interface HelperEndpoint {
  // A DOM Worker, a MessagePort, and a Node worker_threads MessagePort all satisfy this (a Node
  // worker_threads Worker is an EventEmitter, not an EventTarget — wrap it, or hand over a
  // MessagePort from a MessageChannel).
  postMessage(message: unknown, transfer?: Transferable[]): void
  addEventListener(type: 'message', listener: (ev: { data: unknown }) => void): void
  // A transferred browser MessagePort delivers nothing until started; the pool calls this
  // right after attaching its listener. Absent on a Worker and on Node ports.
  start?(): void
}
// Run in a helper worker: wires the handler to the port/scope the consumer supplied.
export function installHelperHandler(scope: WorkerScope): void
export class HelperPool {
  constructor(endpoints: readonly HelperEndpoint[])
  readonly size: number // 0 ⇒ the caller runs everything itself
  helperOf(unit: number): number // round-robin owner of a unit
  cancel(): void // every dispatch in flight rejects with CancelledError
}

// pool.ts — a fixed worker pool for throughput work (the settings search).
// Unlike TrazorClient (latest-wins), every run() is queued and resolved
// independently; a freed worker prefers the next queued job matching its last
// affinityKey (its StageCache stays warm), else FIFO. Each worker keeps its own
// cache; jobs for the same image object carry a stable imageId internally.
export interface PoolJobOptions {
  /** Preprocess+palette settings slice — the pool routes matching jobs to a warm worker. */
  affinityKey?: string
  onProgress?: (stage: StageId, overall: number) => void
  edgeHint?: GrayImage
}
export class TrazorPool {
  constructor(createWorker: () => Worker, size: number)
  readonly size: number
  /** Queue a candidate; resolves with its result, independent of other jobs. */
  run(
    image: RasterImage,
    settings: VectorizeSettings,
    opts?: PoolJobOptions,
  ): Promise<VectorizeResult>
  /** Reject every queued and in-flight job with CancelledError. */
  cancelAll(): void
  dispose(): void
}
```

## @trazor/tune

The automatic settings search (the "Auto-optimize" studio tool). Pure
TypeScript, depends only on `@trazor/core`, no DOM — the caller (the app) traces
candidates in a worker pool and feeds metrics back, so the strategy is
deterministic and unit-testable in Node. Determinism is two-tier, like the ML
stages: the trace of any settings is byte-identical everywhere, but the fidelity
_scores_ depend on the browser's SVG rasterizer, so the chosen winner can differ
across browsers (the same standing as the fidelity score in the stats bar).

The search runs round-based: round 0 seeds (baseline + assist/profile seeds +
each suggested palette + a Latin-hypercube fill), then adaptive coordinate
descent over the incumbent — probe one parameter at a time, expand the step on
success and shrink on failure, with a palette swap, recombination, and (on
stagnation) a seeded restart. Descent order is seeded from per-parameter
sensitivity measured across the seed round. Candidates far below the best
fidelity the pool proved attainable are barred from winning (`fidelityFloor`,
applied retroactively as the floor rises); while everything is barred (a high
explicit `minFidelity`), descent climbs fidelity toward the admissible region
instead of going blind below it.

```ts
// score.ts — objectives mapped to 0..1 utilities.
export type ObjectiveId = 'fidelity' | 'simplicity' | 'fileSize' | 'colorEconomy' | 'cleanliness'
export const OBJECTIVE_IDS: readonly ObjectiveId[]
export type TuneWeights = Record<ObjectiveId, number> // 0 = don't care; normalized internally
export interface CandidateMetrics {
  meanDeltaE: number // mean Oklab ΔE of the rendered SVG vs the source
  p95DeltaE?: number // 95th-percentile Oklab ΔE over the same sampled pixels; absent ⇒ mean-only fidelity
  nodeCount: number
  pathCount: number
  byteLength: number
  colorCount: number
  warnings: readonly VectorizeWarning[]
  durationMs: number
}
// clamp(1 − 4·ΔE, 0, 1); with a p95 the judged ΔE is 0.65·mean + 0.35·p95, so
// damage confined to a small region (which a whole-image mean dilutes) counts.
export function fidelityUtility(meanDeltaE: number, p95DeltaE?: number): number
// Max fidelity-utility drop below a pool's best before a candidate is barred from winning.
export const FIDELITY_DROP: number
// The pool's fidelity floor: max(minFidelity, bestFidelity − FIDELITY_DROP). Never
// rejects the pool's best-fidelity candidate.
export function fidelityFloor(bestFidelity: number, minFidelity?: number): number
export function cleanlinessUtility(warnings: readonly VectorizeWarning[]): number
export function isEmptyResult(metrics: CandidateMetrics): boolean
export function utilitiesOf(m: CandidateMetrics, baseline: CandidateMetrics): Record<ObjectiveId, number>
// The weighted geometric mean of the utilities (weighted product model), so the
// axes don't compensate: a candidate near zero on any weighted objective scores
// near zero overall. Fidelity is absolute; the "fewer is better" axes anchor at
// 0.5 for the baseline candidate.
export function scoreCandidate(
  metrics: CandidateMetrics,
  baseline: CandidateMetrics,
  weights: TuneWeights,
): { score: number; utilities: Record<ObjectiveId, number> }

// params.ts — the tunable parameter space (metadata, not hardcoded loops).
export interface ParamSpec {
  key: TunableKey
  kind: 'number' | 'int' | 'bool' | 'enum'
  min?: number
  max?: number
  scale?: 'linear' | 'log' // step arithmetic domain; log needs min > 0
  values?: readonly string[] // enum choices
  modes?: readonly VectorizeMode[] // absent ⇒ every mode
  group: 'preprocess' | 'palette' | 'binarize' | 'curve' | 'output' // cost tier a change invalidates
  when?: (s: VectorizeSettings) => boolean // only meaningful under these settings
  optIn?: boolean // held unless listed in TuneOptions.free
}
export type TunableKey = /* keyof VectorizeSettings minus identity/cosmetic fields */
export const TUNABLE_PARAMS: readonly ParamSpec[]
export const DEFAULT_FREE: readonly TunableKey[] // the non-opt-in keys
export function applicableParams(keys: readonly TunableKey[], mode: VectorizeMode, s: VectorizeSettings): ParamSpec[]
export function toUnit(spec: ParamSpec, value: number): number // value → [0,1] search coord
export function fromUnit(spec: ParamSpec, unit: number): number // [0,1] → valid value
export function settingsKey(s: VectorizeSettings): string // canonical dedup key (normalized)

// resolution.ts — px-scaling for the draft pre-screen (large-image search).
// Scale a settings object's resolution-dependent fields for a trace whose long
// side changes by `factor`: pixel lengths (blur/radius/prune/tolerances) ×factor,
// the area threshold minRegionArea ×factor²; angles, levels, counts, ratios,
// enums and booleans untouched. Re-normalized. Lets a search run at a cheap draft
// resolution and re-trace the winners at full size with equivalent parameters.
export function scaleSettingsForResolution(settings: VectorizeSettings, factor: number): VectorizeSettings

// search.ts — the deterministic, round-based state machine.
export type CandidateOrigin =
  'baseline' | 'assist' | 'profile' | 'sample' | 'step' | 'recombine' | 'restart' | 'palette'
export interface TuneCandidate { id: number; settings: VectorizeSettings; origin: CandidateOrigin; tweaked?: TunableKey }
export interface ScoredCandidate extends TuneCandidate {
  metrics: CandidateMetrics
  utilities: Record<ObjectiveId, number>
  score: number
  // Barred from winning: empty output, under the explicit minFidelity, or under
  // the adaptive floor trailing the pool's best fidelity (fidelityFloor).
  // Retroactive: a later, higher-fidelity discovery re-marks earlier candidates.
  rejected?: 'empty' | 'fidelity-floor' | 'fidelity-drop'
  svg?: string // the traced SVG, carried through for the results wall (opaque to the search)
}
export interface CandidateResult { id: number; metrics: CandidateMetrics; svg?: string }
export interface SeedPatch { patch: Partial<VectorizeSettings>; origin?: CandidateOrigin }
export interface TuneOptions {
  weights: TuneWeights
  iterations: number // budget: novel candidates to evaluate
  seed: number // whole search is deterministic in it
  roundSize: number // candidates per round (≈ 2 × workers)
  free?: readonly TunableKey[] // defaults to DEFAULT_FREE
  minFidelity?: number // reject candidates below this fidelity utility
  seeds?: readonly SeedPatch[] // extra round-0 starts (assist / profiles)
  palettes?: readonly (readonly string[])[] // suggested fixed palettes as a categorical choice (color mode)
}
export class TuneSearch {
  constructor(base: VectorizeSettings, opts: TuneOptions)
  nextRound(): TuneCandidate[] // next novel batch; [] when spent or converged
  report(results: readonly CandidateResult[]): void // barrier: the full emitted round
  best(): ScoredCandidate | null
  results(): readonly ScoredCandidate[] // every scored candidate (the comparison wall)
  paretoFront(): readonly ScoredCandidate[] // non-dominated over fidelity/simplicity/colorEconomy
  progress(): { evaluated: number; total: number; converged: boolean }
}
export function latinHypercube(n: number, dims: number, rand: () => number): number[][]
```

## @trazor/assist (reference — implemented by the main agent)

```ts
export interface ImageAnalysis {
  /* see packages/assist/src */
}
export function analyzeImage(image: RasterImage): ImageAnalysis
// A machine-readable reason: a stable `code` plus any numeric values it
// interpolates, so a UI can localize it (the app translates `code` + `params`).
export interface RationaleKey {
  code: string
  params?: Record<string, number>
}
export function recommendSettings(
  a: ImageAnalysis,
  goal?: ProfileId | 'auto',
): {
  profileId: ProfileId
  patch: Partial<VectorizeSettings>
  rationale: string[] // English sentences (non-UI callers, tests)
  rationaleKeys: RationaleKey[] // same reasons as codes+params, for localization
}
// Pixel art traces with the pixel-art profile, on exact pixel boundaries. Two rules pick it. A
// small canvas (128 × 128 at its own scale, before a nearest-neighbor enlargement of up to 8×:
// `pixelScale`) in a hard palette: `pixelArtScore` ≥ 0.7, `pickPixelArt`. Or a canvas of any
// size drawn on the pixel grid (`pixelGrid`): 3 to 192 colors, rims that are details rather
// than anti-aliased blends (`gridRimColors`, `blendRimShare`), edges a pixel sharp
// (`edgeWidth` ≤ 0.8, or ≤ 0.86 under paint shaded pixel by pixel: `meanRegionArea` ≤ 8,
// `fineRegionShare` ≥ 0.3 and at most a quarter of the grid colors rim colors), color changes
// between distinct shades (`softStepShare`) and paint in regions of a few pixels
// (`meanRegionArea`, `fineRegionShare`): `pickPixelGrid`. The profile traces at full size,
// every corner of a same-color region a point of a path, so both rules hold up to 400 000
// corners (`pixelCorners`: the 2 × 2 windows of the whole canvas where an edge between two
// colors turns or meets another, as many at any enlargement) and 4096² pixels; past either
// the canvas takes the route it would otherwise, with the reason `pixelGridLarge`. The palette
// is the canvas's own count (`pixelColors`, every pixel read): kept exactly up to 64
// (`pixelExact`); past that a palette of 64 trained on every pixel, the closest shades sharing
// an entry (`pixelPalette`). An aliased image in few colors with speckle that is not pixel art
// (posterized to a few levels, dithered between the far entries of a small fixed palette) is
// not told apart, and is traced as its pixels.
// Scan routes, each with its reason codes. A drawing on toned paper (the analyzer's ground* and
// mark* fields: one narrow tinted paper peak and a clearly darker mark; toneAxisResidual: every
// color on the paper–ink line; midToneArea: mid-tones that stay thin) traces as illustration in
// color: quantize to 8 entries, bilateral denoise with no blur, speck floor 4, smoothing 0.6, and
// the palette folded (autoPaletteSize) when midToneShare reads it near two-tone (`pickTonedInk`,
// `tonedInk`, `tonedTwoTone`). An achromatic line-art scan carrying gray tone on bright paper, or
// an ink print whose solid blacks darken it while white paper and black ink still cover most of it,
// traces as illustration in grayscale: 4 tones, speck floor 4 (`pickInkGrayscale`,
// `inkGrayscale`). A printed color page scan on the photo route (busy edges, no exactly-flat pixel,
// no smooth ramp) keeps the photo settings with speck floor 4 (`printScan`).
// The geometry chain: color, grayscale or bw art on stacked layers not grouped by color, from an
// undenoised intake (not the photo or pixel-art profile, not a tonal line-art scan or a drawing on
// toned paper), gets geometry 'planar' — bw with no front end chosen (reason `planarBw`), a
// cartoon (segmentation 'regions') whose longest side is at most 512 px with frontEnd 'ink' and
// gradients on (reason `planarCartoon`; a larger cartoon stays classic), other art the same
// (reason `planarInk`; past 640 × 640 traced pixels with `maxDimension` lowered to stay within
// them).
// Black & white art traced at more than 640 × 640 pixels, centerline, cutout, nested and grouped
// output keep the classic chain.
export interface PaletteSuggestion {
  id: string
  label: string
  colors: string[]
  description: string
}
/** Candidate palettes derived from image statistics (adaptive sizes, vivid,
 *  muted, mono ramp, exact colors when few). Synchronous, ~100-300ms. */
export function suggestPalettes(image: RasterImage, analysis?: ImageAnalysis): PaletteSuggestion[]
```
