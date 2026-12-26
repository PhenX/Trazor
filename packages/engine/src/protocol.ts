import type {
  CurveMode,
  StageId,
  TraceStep,
  TurnPolicy,
  VectorizeResult,
  VectorizeSettings,
} from '@trazor/core'
import type { ink } from '@trazor/raster'
import type { ShapeOut, SvgShape } from '@trazor/svg'
import type { FlatRuns } from './flat'

/** Messages accepted by the vectorizer worker. */
export type WorkerInMessage =
  | {
      type: 'vectorize'
      id: number
      width: number
      height: number
      /** RGBA bytes, transferred. */
      buffer: ArrayBuffer
      settings: VectorizeSettings
      /** Optional edge-hint plane: Float32, `width`×`height`, transferred. */
      edgeHint?: ArrayBuffer
      /**
       * Stable per-image identity: the same working image keeps the same id
       * across setting tweaks, a new image gets a new one. Lets the worker reuse
       * cached preprocess/palette intermediates; absent disables that reuse.
       */
      imageId?: number
      /** Opt into recording every pipeline step, streamed back as `trace-step`. */
      trace?: boolean
      /** Attach the raw pre-serialization geometry to the result as `document`. */
      withDocument?: boolean
    }
  | { type: 'cancel'; id: number }
  /**
   * Hand the worker its helper workers, as one `MessagePort` per helper
   * (transferred). The worker builds a {@link HelperPool} from them and traces
   * in parallel from the next run on; sending an empty list returns it to the
   * sequential path. The other end of each port must run
   * {@link installHelperHandler}.
   */
  | { type: 'helpers'; ports: HelperEndpoint[] }
  /**
   * Hand the worker the boundary solve's WebAssembly kernel as a compiled
   * module (`WebAssembly.compile` of `@trazor/trace/solve.wasm`; a module is
   * structured-cloneable): the worker instantiates it and runs the planar
   * chain's solve descent in it from the next run on, with the same output.
   * `null` returns it to the TypeScript descent.
   */
  | { type: 'solve-kernel'; module: WebAssembly.Module | null }

/** Messages emitted by the vectorizer worker. */
export type WorkerOutMessage =
  | { type: 'progress'; id: number; stage: StageId; overall: number }
  | { type: 'trace-step'; id: number; step: TraceStep }
  | { type: 'result'; id: number; result: VectorizeResult }
  | { type: 'error'; id: number; message: string; cancelled: boolean }

/** Minimal worker-global surface — keeps this package free of lib.webworker. */
export interface WorkerScope {
  addEventListener(type: 'message', listener: (ev: { data: unknown }) => void): void
  postMessage(message: unknown, transfer?: Transferable[]): void
}

/**
 * One end of the channel to a helper worker. A DOM `Worker`, a `MessagePort`
 * and a Node `worker_threads` `MessagePort` all satisfy it, so the same pool
 * drives helpers in a browser and in Node (a Node `worker_threads` `Worker` is
 * an `EventEmitter`, not an `EventTarget` — wrap it, or hand over a
 * `MessagePort` from a `MessageChannel`).
 */
export interface HelperEndpoint {
  postMessage(message: unknown, transfer?: Transferable[]): void
  addEventListener(type: 'message', listener: (ev: { data: unknown }) => void): void
  /**
   * A transferred browser `MessagePort` delivers nothing to `addEventListener`
   * until it is started; the pool calls this after attaching its listener.
   * Absent on a Worker and on Node ports, which deliver as soon as a listener exists.
   */
  start?(): void
}

// ---------------------------- helper protocol ----------------------------

/**
 * Curve settings a helper needs to fit geometry — {@link VectorizeSettings}'
 * curve slice, which is all that a re-fit depends on. The sub-pixel field is
 * not here: it travels with the cached state a job reads (the bw coverage
 * field, or the color field built from the cached working image).
 */
export interface HelperCurveOptions {
  curveMode: CurveMode
  smoothing: number
  curveOptimize: boolean
  optTolerance: number
  cornerThreshold: number
  /** Working pixels per source pixel (`VectorizeSettings.supersample`). */
  scale: number
}

/** Serialization settings for the per-shape half of the SVG a helper produces. */
export interface HelperSerializeOptions {
  precision: number
  optimize: boolean
  roundPrimitives: boolean
  /** Compact path spelling (`SerializeOptions.compactPaths`). */
  compact: boolean
  /** Source pixels per working pixel: a supersampled run's shapes are scaled by it first. */
  scale: number
  /** Then moved by this on both axes (source px): back from a padded canvas. */
  offset: number
}

/** An `SvgShape` without its geometry: the paint the coordinator assigns a unit. */
export type HelperShapeMeta = Omit<SvgShape, 'commands'>

/**
 * The paints one unit's shapes carry. A layer whose color sits over an underlay
 * emits its geometry twice — the base's paint first, then the layer's own on
 * top — so the helper serializes each shape once per paint and returns the
 * underlay copies of every shape ahead of the layer's own.
 */
export interface HelperUnitPaint {
  own: HelperShapeMeta
  under?: HelperShapeMeta
  /**
   * The layer is a translucent face, so its exterior takes no alpha coverage
   * field — its interior sits below the cut level and refining onto that contour
   * would fold the face away. The paint itself stays opaque (a stacked face keeps
   * its flat composited fill); this only steers the boundary field, so the
   * helper's refined polygons match the coordinator's.
   */
  translucent?: boolean
}

/**
 * The working image, cached in the helper under `key` (the coordinator's image
 * id + preprocess settings slice). Cutout chain fitting derives its Oklab
 * buffer from it and caches that too.
 */
export interface HelperImageMessage {
  type: 'helper-image'
  key: string
  width: number
  height: number
  /** RGBA bytes, transferred. */
  buffer: ArrayBuffer
  /**
   * Source alpha per pixel (Uint8, `width`×`height`), transferred; present under
   * transparent handling. Exterior edges are refined onto its coverage.
   */
  alpha?: ArrayBuffer
}

/**
 * The stacked-layering plan, cached under `key` (image id + palette slice +
 * ring slice). `stackLabels` is the label map painted for the base layers —
 * lifted island pixels already folded into their surround — and `order` is the
 * base layers' paint order (layer index ⇒ label). The island layers follow the
 * base layers, one per entry of `islandLabels`, each covering exactly the pixel
 * indices in its run of `islandPixels`. A helper rebuilds any layer's union
 * flood mask from this alone, so layers are independent units.
 */
export interface HelperStackMessage {
  type: 'helper-stack'
  key: string
  width: number
  height: number
  /** Label count of the map (the palette length). */
  labelCount: number
  /** Int32 label per pixel (-1 unlabeled), transferred. */
  stackLabels: ArrayBuffer
  /** Int32 base-layer paint order, transferred. */
  order: ArrayBuffer
  /** Int32 label of each island layer, transferred. */
  islandLabels: ArrayBuffer
  /** Int32 pixel indices of every island layer, concatenated, transferred. */
  islandPixels: ArrayBuffer
  /** Int32 run boundaries into `islandPixels` (`islandLabels` length + 1), transferred. */
  islandOffsets: ArrayBuffer
  /** How far the sheets run on beneath each other (`SheetReach`). */
  scale: number
  whole: boolean
  turnPolicy: TurnPolicy
  /** Speck floor: boundaries enclosing fewer pixels are dropped. */
  minArea: number
}

/**
 * The bw mask's decomposed rings for one helper, cached under `key` (image id +
 * threshold slice + ring slice). Ring `units[k]` of the coordinator's
 * decomposition is the local ring `k`, its lattice points the run `k` of
 * `rings`.
 */
export interface HelperRingsMessage {
  type: 'helper-rings'
  key: string
  width: number
  height: number
  /** Int32 global ring index per local ring, ascending, transferred. */
  units: ArrayBuffer
  /** Lattice ring points (x, y interleaved), one run per local ring. */
  rings: FlatRuns
  /** Signed coverage field, Float32 `width`×`height`, transferred; absent in pixel mode. */
  coverage?: ArrayBuffer
}

/**
 * Boundary chains for one helper, cached under `key` (image id + palette
 * slice). Chain `units[k]` of the coordinator's network is the local chain `k`:
 * its lattice points, the labels on either side of forward travel, and whether
 * it closes on itself.
 */
export interface HelperChainsMessage {
  type: 'helper-chains'
  key: string
  width: number
  height: number
  /** Int32 global chain index per local chain, ascending, transferred. */
  units: ArrayBuffer
  /** Int32 label left of forward travel per local chain, transferred. */
  left: ArrayBuffer
  /** Int32 label right of forward travel per local chain, transferred. */
  right: ArrayBuffer
  /** Uint8 loop flag per local chain, transferred. */
  loop: ArrayBuffer
  /** Lattice chain points (x, y interleaved), one run per local chain. */
  points: FlatRuns
}

/**
 * The planar map's edges for one helper, as their fits read them, cached under
 * `key` (the run's serial: the map is built afresh every run). Edge `units[k]`
 * of the coordinator's map is the local edge `k`: its points (an open edge's
 * ends at its nodes), their σ and its closed flag — `EdgeFitInput`.
 */
export interface HelperEdgesMessage {
  type: 'helper-edges'
  key: string
  /** The image frame's size: a closed edge on it tries the frame's rectangle. */
  width: number
  height: number
  /** The fit's objective (`FitConfig`), in the units the σ are in. */
  tau: number
  lambda: number
  /** Int32 global edge index per local edge, ascending, transferred. */
  units: ArrayBuffer
  /** Uint8 closed flag per local edge, transferred. */
  closed: ArrayBuffer
  /** Edge points (x, y interleaved), one run per local edge. */
  points: FlatRuns
  /** Each point's σ, one run per local edge. */
  sigma: FlatRuns
}

/**
 * A band merge's fixed inputs for a helper, cached under `key` (the run's serial
 * and the merge's index in it): the label map as the merge received it, the
 * image over white and the pricing, from which the helper builds the merge's
 * components and their evidence (`ink.BandFits`), as the coordinator did.
 */
export interface HelperBandsMessage {
  type: 'helper-bands'
  key: string
  width: number
  height: number
  /** Int32 label per pixel, transferred. */
  labels: ArrayBuffer
  /** Float32 encoded sRGB over white, three per pixel, transferred. */
  rgb: ArrayBuffer
  /** Float64 palette, three encoded sRGB values per ink, transferred. */
  inkRgb: ArrayBuffer
  sigmaNoise: number
  lambda: number
  regionRecovery: boolean
  gradients: boolean
  scale: number
  /** The ramp search (`ink.RampSearch`). */
  stopGeometries: number
  radialsPerSpace: boolean
}

/**
 * One batch of a band merge's fits, sent to every helper under `key`: each
 * applies the batch's merges to its components, whichever of its units it is
 * then given, so its components stay the coordinator's.
 */
export interface HelperBandBatchMessage {
  type: 'helper-band-batch'
  /** The merge's key ({@link HelperBandsMessage}). */
  bands: string
  key: string
  /** Int32 `into, from` component pairs merged since the previous batch, transferred. */
  merges: ArrayBuffer
  /** Int32 first component of each unit, transferred. */
  a: ArrayBuffer
  /** Int32 second component of each unit (the first again for a component on its own), transferred. */
  b: ArrayBuffer
  /** Uint8 per unit: blends whose partners all lie in the union testify too, transferred. */
  inner: ArrayBuffer
}

/**
 * A unit of parallel work:
 *
 * - `trace-layers` — stacked layering: fill the layer's sheet from the cached
 *   plan, decompose it, curve-fit and serialize its shapes.
 * - `trace-rings` — one ring of the bw mask: run its polygon and curve stages.
 *   No serialization — a bw shape is an outer ring plus the holes under it, and
 *   one ink silhouette routinely holds most of the rings in the image, so the
 *   ring is the unit that balances; the coordinator concatenates each shape from
 *   its rings' fits.
 * - `fit-chains` — one boundary chain (cutout): fit it once, with the pinned
 *   junction endpoints both neighbors reuse. No serialization — the coordinator
 *   assembles the regions from the shared fits.
 * - `fit-edges` — one edge of the planar map: its fit (`fitEdgeInput`), curve
 *   or whole primitive. The coordinator repairs crossings and emits from the
 *   fits, placed by edge index.
 * - `fit-bands` — one fit of a band merge's batch: a component, or the union of
 *   two, fitted on the helper's copy of the merge's components
 *   (`ink.BandFits.fit`). The coordinator's merge goes on from the fits, placed
 *   by unit index.
 */
export type HelperJobKind =
  | 'trace-layers'
  | 'trace-rings'
  | 'fit-chains'
  | 'fit-edges'
  | 'fit-bands'

/** Dispatch a list of units to one helper. */
export interface HelperJobMessage {
  type: 'helper-job'
  id: number
  kind: HelperJobKind
  /** Global unit indices to process, ascending. */
  units: number[]
  /**
   * Key of the cached payload the units index into. A helper holds one payload
   * of each kind, so a second run's dispatch replaces what a still-running first
   * run reads; checking the key turns that into a clean error for the superseded
   * run instead of geometry traced from the wrong image.
   */
  stateKey: string
  /** Curve settings; absent for `fit-edges` and `fit-bands`, whose objective travels with their payload. */
  curve?: HelperCurveOptions
  /**
   * Units per reply. The helper answers in `helper-batch` messages of this many
   * units and yields its event loop once per batch, so a job of many small units
   * (bw shapes, cutout chains) is not one message and one event-loop turn each.
   */
  batch: number
  /** Paint per unit, index-parallel to `units`; only `trace-layers` serializes. */
  meta?: HelperUnitPaint[]
  /** Serialization settings; only `trace-layers` serializes. */
  serialize?: HelperSerializeOptions
  /**
   * `fit-chains` and `trace-layers`: per-label palette RGB (interleaved bytes),
   * transferred. Present ⇒ refine each chain, or each layer's rings, onto the
   * sub-pixel color edge between the two regions that meet there, read from the
   * cached working image's RGBA bytes (the sRGB blend inverted by `coverageOf`).
   */
  paletteRgb?: ArrayBuffer
  /**
   * The transparency cut level whose coverage field (`alphaCoverageField` of the
   * cached source alpha) refines exterior edges; absent ⇒ exterior edges stay on
   * the lattice.
   */
  alphaThreshold?: number
  /** `fit-chains`: collapse circular Bézier runs to `A` arcs at this precision. */
  arcPrecision?: number
}

/** Abandon a running job; the helper stops at its next unit boundary. */
export interface HelperCancelMessage {
  type: 'helper-cancel'
  id: number
}

/** Messages accepted by a helper worker. */
export type HelperInMessage =
  | HelperImageMessage
  | HelperStackMessage
  | HelperRingsMessage
  | HelperChainsMessage
  | HelperEdgesMessage
  | HelperBandsMessage
  | HelperBandBatchMessage
  | HelperJobMessage
  | HelperCancelMessage

/** Messages emitted by a helper worker. */
export type HelperOutMessage =
  | {
      type: 'helper-batch'
      id: number
      /** Global unit indices in this reply, ascending. */
      units: number[]
      /** Command runs each unit contributed, index-parallel to `units`. */
      counts: number[]
      /**
       * Serialized shapes each unit contributed, index-parallel to `units`; a
       * unit with an underlay emits its geometry once per paint, so this is a
       * whole multiple of `counts`. Absent when the job does not serialize.
       */
      svgCounts?: number[]
      /**
       * Encoded commands: one run per shape for `trace-layers`, one per ring for
       * `trace-rings`, per chain fit for `fit-chains` (the open run, then the
       * closed ring when the chain closes on its own start corner), and one per
       * edge for `fit-edges` (its segments). Runs are in `units` order.
       */
      commands: FlatRuns
      /**
       * `fit-edges`: each edge's fit apart from its segments, one Float64 record
       * per unit in `units` order (`packFits`), transferred.
       */
      fits?: ArrayBuffer
      /** `fit-bands`: each unit's fill, in `units` order (no command runs). */
      fills?: ink.FillFit[]
      /**
       * Serialized shapes in emission order; only `trace-layers`. One per
       * command run, or — for a unit with an underlay — the underlay copy of
       * every run followed by the run's own copy.
       */
      svg?: (ShapeOut | null)[]
    }
  | { type: 'helper-done'; id: number }
  | { type: 'helper-error'; id: number; message: string }
