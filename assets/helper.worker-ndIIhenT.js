function t(t) {
	return t <= .04045 ? t / 12.92 : Math.pow((t + .055) / 1.055, 2.4);
}
function n(t) {
	const n = t.length;
	if (n < 6) return 0;
	let e = 0, r = t[n - 2], o = t[n - 1];
	for (let s = 0; s < n; s += 2) {
		const n = t[s], i = t[s + 1];
		e += r * i - n * o, r = n, o = i;
	}
	return e / 2;
}
function e(t, n) {
	return t.map((t) => {
		switch (t.type) {
			case "M":
			case "L": return {
				type: t.type,
				x: t.x * n,
				y: t.y * n
			};
			case "Q": return {
				type: "Q",
				x1: t.x1 * n,
				y1: t.y1 * n,
				x: t.x * n,
				y: t.y * n
			};
			case "C": return {
				type: "C",
				x1: t.x1 * n,
				y1: t.y1 * n,
				x2: t.x2 * n,
				y2: t.y2 * n,
				x: t.x * n,
				y: t.y * n
			};
			case "A": return {
				...t,
				rx: t.rx * n,
				ry: t.ry * n,
				x: t.x * n,
				y: t.y * n
			};
			case "Z": return t;
		}
	});
}
function r(t, n, e, r) {
	const o = t * e + n * r, s = Math.hypot(t, n) * Math.hypot(e, r);
	let i = Math.acos(Math.min(1, Math.max(-1, 0 === s ? 1 : o / s)));
	return t * r - n * e < 0 && (i = -i), i;
}
function o(t, n, e) {
	let o = Math.abs(e.rx), s = Math.abs(e.ry);
	if (0 === o || 0 === s) return null;
	const i = e.rotation * Math.PI / 180, c = Math.cos(i), a = Math.sin(i), l = (t - e.x) / 2, h = (n - e.y) / 2, u = c * l + a * h, f = -a * l + c * h, y = u * u / (o * o) + f * f / (s * s);
	if (y > 1) {
		const t = Math.sqrt(y);
		o *= t, s *= t;
	}
	const p = o * o * s * s - o * o * f * f - s * s * u * u, x = o * o * f * f + s * s * u * u;
	let M = x <= 0 ? 0 : Math.sqrt(Math.max(0, p) / x);
	e.largeArc === e.sweep && (M = -M);
	const d = M * (o * f) / s, g = s * u * -M / o, m = c * d - a * g + (t + e.x) / 2, b = a * d + c * g + (n + e.y) / 2, w = r(1, 0, (u - d) / o, (f - g) / s);
	let A = r((u - d) / o, (f - g) / s, (-u - d) / o, (-f - g) / s) % (2 * Math.PI);
	return !e.sweep && A > 0 && (A -= 2 * Math.PI), e.sweep && A < 0 && (A += 2 * Math.PI), {
		cx: m,
		cy: b,
		rx: o,
		ry: s,
		phi: i,
		theta1: w,
		dTheta: A
	};
}
const s = [
	{
		id: "illustration",
		label: "Illustration",
		tagline: "Faithful multi-color art with smooth stacked layers",
		notes: ["Stacked layers: shapes extend under the ones above, so edges never crack.", "Raise the palette size if subtle shades disappear."],
		patch: {
			mode: "color",
			paletteSize: 24,
			quantizeQuality: 7,
			layering: "stacked",
			smoothing: .8,
			minRegionArea: 4,
			colorCoherence: .5,
			precision: 2
		}
	},
	{
		id: "photo",
		label: "Photo / Poster art",
		tagline: "Posterized photographic look",
		notes: ["Bilateral denoise keeps edges while flattening sensor noise.", "Expect a stylized result: photographs cannot stay photographic as vectors."],
		patch: {
			mode: "color",
			paletteSize: 32,
			quantizeQuality: 8,
			denoise: "bilateral",
			layering: "stacked",
			smoothing: .85,
			minRegionArea: 10,
			colorCoherence: .5,
			maxDimension: 1200
		}
	},
	{
		id: "logo",
		label: "Logo / Flat design",
		tagline: "Few colors, clean geometry, minimal nodes",
		notes: ["Seam-free nested faces: shapes share exact boundaries and each is drawn once, so the file stays small and edits cleanly.", "Increase smoothing if corners look nicked; lower it for technical marks."],
		patch: {
			mode: "color",
			paletteSize: 8,
			autoPaletteSize: !0,
			layering: "nested",
			smoothing: .8,
			minRegionArea: 12,
			curveOptimize: !0,
			optTolerance: .4,
			precision: 2
		}
	},
	{
		id: "poster",
		label: "Screen print",
		tagline: "Bold spot-color separation",
		notes: [
			"Each color is its own <g> layer — one screen or riso pass per color.",
			"A 0.2 mm trap overlaps neighbouring colors at their shared seams, so slight screen misregistration never leaves a gap of bare substrate. Dial it to your press.",
			"Omit-background leaves the substrate color unprinted."
		],
		patch: {
			mode: "color",
			paletteSize: 6,
			layering: "cutout",
			groupByColor: !0,
			smoothing: .85,
			minRegionArea: 24,
			omitBackground: !0,
			gapFill: .2,
			unit: "mm",
			precision: 3
		}
	},
	{
		id: "pixel-art",
		label: "Pixel art",
		tagline: "Exact pixel boundaries, exact colors",
		notes: ["No smoothing and no resampling: every pixel edge is preserved.", "Colors are kept exact when the sprite has 64 or fewer."],
		patch: {
			mode: "color",
			paletteSize: 64,
			autoPaletteSize: !0,
			maxDimension: 0,
			curveMode: "pixel",
			layering: "cutout",
			minRegionArea: 0,
			denoise: "none",
			blurRadius: 0,
			precision: 0
		}
	},
	{
		id: "bw-sketch",
		label: "Ink sketch",
		tagline: "Black & white with automatic threshold",
		notes: ["Otsu picks the threshold; switch to adaptive for uneven lighting."],
		patch: {
			mode: "bw",
			thresholdMode: "auto",
			smoothing: .75,
			minRegionArea: 8
		}
	},
	{
		id: "vinyl-cut",
		label: "Vinyl cutter",
		tagline: "Layered spot-color cut file, one sheet per color",
		notes: [
			"Multi-color: each stacked layer becomes its own <g> — cut it on that color of vinyl and stack the sheets.",
			"The most-outlining color is the full base sheet; the rest stack on it and extend underneath, so overlaps stay gap-free once weeded and layered.",
			"Enclosed details buried under several sheets (an eye pupil) lift onto their own top layer, so the sheets beneath stay whole instead of each carrying a hole to line up.",
			"Auto-reduce keeps the sheet count low; raise Colors if a shade you need is missing.",
			"The backdrop color is dropped (no full backing sheet) — turn off Omit background to keep it.",
			"Millimeter units at 100% scale; raise Min region to drop specks a blade cannot weed."
		],
		patch: {
			mode: "color",
			paletteSize: 6,
			autoPaletteSize: !0,
			layering: "stacked",
			groupByColor: !0,
			minRegionArea: 16,
			preserveDetails: !0,
			omitBackground: !0,
			smoothing: .7,
			curveOptimize: !0,
			unit: "mm",
			precision: 3,
			detectIslands: !1
		}
	},
	{
		id: "laser-engrave",
		label: "Laser engrave",
		tagline: "Filled engraving areas with crisp edges",
		notes: ["Solid fills engrave; add a separate hairline pass in your laser software to cut.", "Adaptive threshold rescues unevenly lit photos."],
		patch: {
			mode: "bw",
			thresholdMode: "auto",
			minRegionArea: 4,
			smoothing: .6,
			unit: "mm",
			precision: 3
		}
	},
	{
		id: "pen-plotter",
		label: "Pen plotter",
		tagline: "Single-stroke centerlines instead of outlines",
		notes: [
			"Strokes follow the middle of each drawn line — one pen pass per line.",
			"Stroke width 0 estimates the pen width from the source line thickness.",
			"Best input: line drawings, handwriting, technical sketches."
		],
		patch: {
			mode: "centerline",
			thresholdMode: "auto",
			pruneLength: 12,
			smoothing: .8,
			fitTolerance: 1.6,
			unit: "mm",
			precision: 3
		}
	},
	{
		id: "stencil",
		label: "Stencil",
		tagline: "Cuttable single-color stencil with island warnings",
		notes: ["Enclosed islands (like the middle of an \"O\") fall out of a physical stencil — the checker flags them.", "Add bridges in a vector editor where islands are reported."],
		patch: {
			mode: "bw",
			thresholdMode: "auto",
			minRegionArea: 64,
			smoothing: .8,
			layering: "cutout",
			detectIslands: !0,
			unit: "mm",
			precision: 3
		}
	}
];
Object.freeze({
	mode: "color",
	maxDimension: 1600,
	supersample: 1,
	denoise: "none",
	blurRadius: 0,
	background: "auto",
	backgroundColor: "#ffffff",
	alphaThreshold: 8,
	segmentation: "quantize",
	paletteSize: 16,
	autoPaletteSize: !1,
	colorSpace: "oklab",
	quantizeQuality: 5,
	palette: null,
	layering: "stacked",
	geometry: "classic",
	frontEnd: "classic",
	minRegionArea: 6,
	preserveDetails: !1,
	dissolveBands: 0,
	colorCoherence: 0,
	gapFill: 0,
	omitBackground: !1,
	gradients: !1,
	gradientStrength: .5,
	gradientMinArea: 0,
	gradientMaxDimension: 384,
	threshold: 128,
	thresholdMode: "auto",
	adaptiveRadius: 16,
	adaptiveBias: 4,
	invert: !1,
	curveMode: "spline",
	turnPolicy: "minority",
	smoothing: .75,
	curveOptimize: !0,
	optTolerance: .2,
	cornerThreshold: 100,
	fitTolerance: 1.2,
	simplifyTolerance: .5,
	strokeWidth: 0,
	pruneLength: 8,
	fillColor: "#000000",
	precision: 1,
	optimizeSvg: !0,
	groupByColor: !1,
	unit: "px",
	widthMm: 0,
	svgTitle: "",
	detectIslands: !1
});
const i = .5 / 255, c = [
	4,
	-1,
	-1,
	-1,
	-1
];
(() => {
	const n = /* @__PURE__ */ new Float64Array(256);
	for (let e = 0; e < 256; e++) n[e] = t(e / 255);
})(), (() => {
	const t = [];
	for (let n = -2; n <= 2; n++) for (let e = -2; e <= 2; e++) (e || n) && t.push([e, n]);
})(), function(t) {
	const n = s.find((n) => n.id === t);
	if (!n) throw new Error(`unknown profile: ${t}`);
	return n;
}("illustration").patch.paletteSize;
const a = Math.fround, l = /* @__PURE__ */ new Float32Array(1), h = new Uint32Array(l.buffer);
var u = class {
	a;
	base;
	size;
	start;
	inv;
	at;
	c1;
	c2;
	c3;
	c4;
	c5;
	constructor(t, n, e) {
		this.a = t, this.base = 256 * (127 + n), this.size = 256 * (e - n), this.start = new Float64Array(this.size), this.inv = new Float64Array(this.size), this.at = new Float64Array(this.size);
		for (let r = 0; r < this.size; r++) {
			h[0] = this.base + r << 15;
			const n = l[0];
			this.start[r] = n, this.inv[r] = 1 / n, this.at[r] = Math.pow(n, t);
		}
		this.c1 = t, this.c2 = this.c1 * (t - 1) / 2, this.c3 = this.c2 * (t - 2) / 3, this.c4 = this.c3 * (t - 3) / 4, this.c5 = this.c4 * (t - 4) / 5;
	}
	of(t) {
		l[0] = t;
		const n = (h[0] >>> 15) - this.base;
		if (n >= 0 && n < this.size) {
			const e = (t - this.start[n]) * this.inv[n], r = this.at[n] * (1 + e * (this.c1 + e * (this.c2 + e * (this.c3 + e * (this.c4 + e * this.c5))))), o = a(.9999999999999 * r);
			if (o === a(1.0000000000001 * r)) return o;
		}
		return a(Math.pow(t, this.a));
	}
};
const f = ["linearRgb", "srgb"], y = Math.fround, p = y(.04045), x = y(.0031308), M = y(12.92), d = y(.055), g = y(1.055), m = y(2.4), b = y(1 / m), w = new u(m, -4, 1), A = new u(b, -9, 1);
function k(t) {
	const n = Math.round(255 * t);
	return n > 0 && n <= 255 && v[n] === t ? N[n] : F(t);
}
function F(t) {
	return t <= p ? y(t / M) : w.of(y(y(t + d) / g));
}
const v = Float64Array.from({ length: 256 }, (t, n) => y(n / 255)), N = v.map(F);
function I(t, n, e) {
	return t < n ? n : t > e ? e : t;
}
function P(t) {
	return n = y(I(t, 0, 1)), y(n <= x ? n * M : y(g * A.of(n)) - d);
	var n;
}
function q(t, n) {
	return "linearRgb" === n ? function(t) {
		return [
			P(t[0]),
			P(t[1]),
			P(t[2])
		];
	}(t) : [
		y(I(t[0], 0, 1)),
		y(I(t[1], 0, 1)),
		y(I(t[2], 0, 1))
	];
}
function L(t, n, e, r) {
	const o = r[0] - e[0], s = r[1] - e[1], i = o * o + s * s;
	return i <= 0 ? 0 : I(((t - e[0]) * o + (n - e[1]) * s) / i, 0, 1);
}
function S(t, n, e, r, o, s, i) {
	if (r <= 0) return 0;
	const c = t - e[0], a = n - e[1];
	let l;
	if (1 === o) l = Math.sqrt(c * c + a * a);
	else {
		const t = c * i + a * s, n = (-c * s + a * i) * o;
		l = Math.sqrt(t * t + n * n);
	}
	return I(l / r, 0, 1);
}
var C = class {
	model;
	offsets;
	stops;
	lin;
	sn;
	cs;
	constructor(t) {
		this.model = t;
		let n = 0, e = 1;
		if ("flat" === t.kind) this.offsets = /* @__PURE__ */ new Float64Array(0), this.stops = Float64Array.from(t.color), this.lin = /* @__PURE__ */ new Float64Array(0);
		else {
			const r = t.mids.length;
			this.offsets = new Float64Array(r), this.stops = new Float64Array(3 * (r + 2)), this.stops.set(t.c0, 0);
			for (let n = 0; n < r; n++) this.offsets[n] = t.mids[n].offset, this.stops.set(t.mids[n].color, 3 * (n + 1));
			if (this.stops.set(t.c1, 3 * (r + 1)), "linearRgb" === t.interp) {
				this.lin = new Float64Array(this.stops.length);
				for (let t = 0; t < this.stops.length; t++) this.lin[t] = k(this.stops[t]);
			} else this.lin = /* @__PURE__ */ new Float64Array(0);
			"radial" === t.kind && 1 !== t.aspect && (n = Math.sin(t.angle), e = Math.cos(t.angle));
		}
		this.sn = n, this.cs = e;
	}
	tAt(t, n) {
		const e = this.model;
		return "flat" === e.kind ? 0 : "linear" === e.kind ? L(t, n, e.p0, e.p1) : S(t, n, e.c, e.r, e.aspect, this.sn, this.cs);
	}
	colorAt(t, n, e, r) {
		const o = this.model;
		if ("flat" === o.kind) return e[r] = this.stops[0], e[r + 1] = this.stops[1], void (e[r + 2] = this.stops[2]);
		const s = "linear" === o.kind ? L(t, n, o.p0, o.p1) : S(t, n, o.c, o.r, o.aspect, this.sn, this.cs);
		this.colorAtT(s, e, r);
	}
	colorAtT(t, n, e) {
		const r = this.stops;
		if ("flat" === this.model.kind) return n[e] = r[0], n[e + 1] = r[1], void (n[e + 2] = r[2]);
		const o = this.offsets;
		let s = o.length, i = t;
		if (s > 0) {
			let n = 0;
			for (let e = 0; e < o.length; e++) {
				const r = o[e];
				if (t <= r) {
					s = e, i = r > n ? (t - n) / (r - n) : 0;
					break;
				}
				n = r;
			}
			s === o.length && (i = n < 1 ? (t - n) / (1 - n) : 1);
		}
		const c = 3 * s;
		if ("linearRgb" === this.model.interp) {
			const t = this.lin;
			n[e] = P(t[c] + (t[c + 3] - t[c]) * i), n[e + 1] = P(t[c + 1] + (t[c + 4] - t[c + 1]) * i), n[e + 2] = P(t[c + 2] + (t[c + 5] - t[c + 2]) * i);
		} else {
			const t = y(i);
			n[e] = y(r[c] + y(y(r[c + 3] - r[c]) * t)), n[e + 1] = y(r[c + 1] + y(y(r[c + 4] - r[c + 1]) * t)), n[e + 2] = y(r[c + 2] + y(y(r[c + 5] - r[c + 2]) * t));
		}
	}
};
function E(t, n) {
	return {
		model: {
			kind: "flat",
			color: [
				y(t[0]),
				y(t[1]),
				y(t[2])
			]
		},
		chi2: 0,
		params: 3,
		cost: 3 * n
	};
}
function $(t) {
	return Math.max(Math.floor(t / 4096), 1);
}
function z(t, n, e, r) {
	const o = t % n, s = (t - o) / n;
	return o > 0 && o + 1 < n && s > 0 && s + 1 < e && r(t - 1) && r(t + 1) && r(t - n) && r(t + n);
}
function U(t, n, e, r, o, s, i) {
	const c = new Int32Array(r.length);
	let a = 0;
	for (let y = 0; y < r.length; y++) {
		const t = r[y];
		(null === s || s(t)) && (i && !z(t, n, e, o) || (c[a++] = t));
	}
	const l = function(t) {
		const n = t.length;
		let e = [0];
		for (let s = 1; s < n; s++) if (t[s] < t[s - 1] && (e.push(s), e.length > O)) return t.toSorted();
		let r = t.slice();
		if (1 === e.length) return r;
		let o = new Int32Array(n);
		for (; e.length > 1;) {
			const t = [];
			for (let i = 0; i < e.length; i += 2) {
				const s = e[i], c = i + 1 < e.length ? e[i + 1] : n, a = i + 2 < e.length ? e[i + 2] : n;
				let l = s, h = c, u = s;
				for (; l < c && h < a;) o[u++] = r[l] <= r[h] ? r[l++] : r[h++];
				for (; l < c;) o[u++] = r[l++];
				for (; h < a;) o[u++] = r[h++];
				t.push(s);
			}
			e = t;
			const s = r;
			r = o, o = s;
		}
		return r;
	}(c.subarray(0, a)), h = new Float64Array(a), u = new Float64Array(a), f = new Float32Array(3 * a);
	for (let y = 0; y < a; y++) {
		const e = l[y], r = e % n;
		h[y] = r, u[y] = (e - r) / n, f[3 * y] = t[3 * e], f[3 * y + 1] = t[3 * e + 1], f[3 * y + 2] = t[3 * e + 2];
	}
	return new R(l, h, u, f);
}
const O = 64;
var R = class {
	px;
	x;
	y;
	srgb;
	n;
	linear = null;
	wide = null;
	constructor(t, n, e, r) {
		this.px = t, this.x = n, this.y = e, this.srgb = r, this.n = t.length;
	}
	get lin() {
		if (null === this.linear) {
			const t = new Float64Array(this.srgb.length);
			for (let n = 0; n < t.length; n++) t[n] = k(this.srgb[n]);
			this.linear = t;
		}
		return this.linear;
	}
	get srgbWide() {
		return this.wide ??= Float64Array.from(this.srgb), this.wide;
	}
};
function T(t, n) {
	let e = 0, r = t.n - 1;
	const o = t.px;
	for (; e <= r;) {
		const t = e + r >>> 1, s = o[t];
		if (s === n) return t;
		s < n ? e = t + 1 : r = t - 1;
	}
	return -1;
}
function X(t) {
	const n = Math.max(t.n, 1);
	let e = 0, r = 0;
	for (let o = 0; o < t.n; o++) e += t.x[o];
	for (let o = 0; o < t.n; o++) r += t.y[o];
	return [e / n, r / n];
}
function j(t, n) {
	return "linearRgb" === n ? t.lin : t.srgbWide;
}
function B(t, n) {
	const e = Math.max(n, 1);
	let r = 0, o = 0, s = 0;
	for (let i = 0; i < n; i++) r += t[3 * i], o += t[3 * i + 1], s += t[3 * i + 2];
	return [
		r / e,
		o / e,
		s / e
	];
}
const Z = Math.PI / 180;
function D(t, n) {
	return t > n || Number.isNaN(n) ? t : n;
}
function V(t, n) {
	return t < n || Number.isNaN(n) ? t : n;
}
function Y(t, n, e) {
	let r = 0;
	for (let w = 0; w < e; w++) r += n[w];
	const o = r / e, s = B(t, e), [i, c, a] = s;
	let l = 0, h = 0, u = 0, f = 0, y = 0, p = 0, x = 0;
	for (let w = 0; w < e; w++) {
		const e = n[w] - o;
		l += e * e;
		const r = t[3 * w] - i, s = t[3 * w + 1] - c, M = t[3 * w + 2] - a;
		h += e * r, y += r * r, u += e * s, p += s * s, f += e * M, x += M * M;
	}
	const M = [
		h,
		u,
		f
	], d = [
		y,
		p,
		x
	], g = [
		0,
		0,
		0
	], m = [
		0,
		0,
		0
	];
	let b = 0;
	for (let w = 0; w < 3; w++) m[w] = l > 1e-12 ? M[w] / l : 0, g[w] = s[w] - m[w] * o, b += D(d[w] - m[w] * m[w] * l, 0);
	return {
		resid: b,
		a: g,
		g: m
	};
}
var Q = class {
	xs;
	ys;
	cols;
	cbar;
	scc;
	t;
	constructor(t, n, e) {
		const r = n.length;
		this.cols = e, this.cbar = B(e, r);
		const o = [
			0,
			0,
			0
		];
		for (let s = 0; s < r; s++) for (let t = 0; t < 3; t++) {
			const n = e[3 * s + t] - this.cbar[t];
			o[t] += n * n;
		}
		this.scc = o, this.xs = new Float64Array(r), this.ys = new Float64Array(r);
		for (let s = 0; s < r; s++) this.xs[s] = t.x[n[s]], this.ys[s] = t.y[n[s]];
		this.t = new Float64Array(r);
	}
	radial(t, n) {
		const e = this.t;
		let r = 0;
		for (let o = 0; o < e.length; o++) {
			const s = this.xs[o] - t, i = this.ys[o] - n;
			e[o] = Math.sqrt(s * s + i * i), r += e[o];
		}
		return this.finish(r);
	}
	elliptic(t, n, e, r, o) {
		const s = this.t;
		let i = 0;
		for (let c = 0; c < s.length; c++) {
			const a = this.xs[c] - t, l = this.ys[c] - n, h = a * r + l * e, u = (-a * e + l * r) * o;
			s[c] = Math.sqrt(h * h + u * u), i += s[c];
		}
		return this.finish(i);
	}
	ellipticT(t, n, e, r, o) {
		const s = this.t;
		for (let i = 0; i < s.length; i++) {
			const c = this.xs[i] - t, a = this.ys[i] - n, l = c * r + a * e, h = (-c * e + a * r) * o;
			s[i] = Math.sqrt(l * l + h * h);
		}
	}
	finish(t) {
		const n = this.t, e = n.length, r = t / e;
		let o = 0, s = 0, i = 0, c = 0;
		const a = this.cols, [l, h, u] = this.cbar;
		for (let p = 0; p < e; p++) {
			const t = n[p] - r;
			o += t * t, s += t * (a[3 * p] - l), i += t * (a[3 * p + 1] - h), c += t * (a[3 * p + 2] - u);
		}
		const f = [
			s,
			i,
			c
		];
		let y = 0;
		for (let p = 0; p < 3; p++) {
			const t = o > 1e-12 ? f[p] / o : 0;
			y += D(this.scc[p] - t * t * o, 0);
		}
		return y;
	}
	finishSpline() {
		const t = this.scc[0] + this.scc[1] + this.scc[2], n = this.t;
		let e = Number.MAX_VALUE, r = -Number.MAX_VALUE;
		for (let x = 0; x < n.length; x++) e = V(e, n[x]), r = D(r, n[x]);
		if (r - e <= 1e-9) return t;
		const o = (r - e) / 7, s = 7 - 1e-12, i = /* @__PURE__ */ new Float64Array(8), c = /* @__PURE__ */ new Float64Array(8), a = /* @__PURE__ */ new Float64Array(24), l = this.cols;
		for (let x = 0; x < n.length; x++) {
			const t = V((n[x] - e) / o, s), r = t > 0 ? Math.floor(t) : 0, h = t - r, u = 1 - h, f = h;
			i[r] += u * u, i[r + 1] += f * f, c[r] += u * f;
			for (let n = 0; n < 3; n++) {
				const t = l[3 * x + n] - this.cbar[n];
				a[3 * r + n] += u * t, a[3 * (r + 1) + n] += f * t;
			}
		}
		for (let x = 0; x < 8; x++) i[x] += 1e-9;
		const h = /* @__PURE__ */ new Float64Array(8), u = /* @__PURE__ */ new Float64Array(8);
		u[0] = i[0], h[0] = c[0] / u[0];
		for (let x = 1; x < 8; x++) u[x] = i[x] - c[x - 1] * h[x - 1], h[x] = x + 1 < 8 ? c[x] / u[x] : 0;
		let f = 0;
		const y = /* @__PURE__ */ new Float64Array(8), p = /* @__PURE__ */ new Float64Array(8);
		for (let x = 0; x < 3; x++) {
			y[0] = a[x] / u[0];
			for (let t = 1; t < 8; t++) y[t] = (a[3 * t + x] - c[t - 1] * y[t - 1]) / u[t];
			p[7] = y[7];
			for (let t = 6; t >= 0; t--) p[t] = y[t] - h[t] * p[t + 1];
			for (let t = 0; t < 8; t++) f += p[t] * a[3 * t + x];
		}
		return D(t - f, 0);
	}
};
function _(t, n) {
	const [e, r, o] = B(t, n);
	let s = 0, i = 0, c = 0, a = 0, l = 0, h = 0;
	for (let p = 0; p < n; p++) {
		const n = t[3 * p] - e, u = t[3 * p + 1] - r, f = t[3 * p + 2] - o;
		s += n * n, i += n * u, c += n * f, a += u * u, l += u * f, h += f * f;
	}
	const u = [
		[
			s,
			i,
			c
		],
		[
			i,
			a,
			l
		],
		[
			c,
			l,
			h
		]
	];
	if (u[0][0] + u[1][1] + u[2][2] <= 1e-12) return null;
	const f = 1 / Math.sqrt(3);
	let y = [
		f,
		f,
		f
	];
	for (let p = 0; p < 30; p++) {
		const t = [
			0,
			0,
			0
		];
		for (let e = 0; e < 3; e++) for (let n = 0; n < 3; n++) t[e] += u[e][n] * y[n];
		const n = Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]);
		if (n <= 1e-15) return null;
		y = [
			t[0] / n,
			t[1] / n,
			t[2] / n
		];
	}
	return y;
}
function W(t, n, e) {
	const r = t.n;
	let o = 0, s = 0, i = 0, c = 0, a = 0;
	const l = $(r);
	for (let f = 0; f < r; f += l) {
		const r = t.px[f];
		if (r % e === 0 || r < e) continue;
		const l = T(t, r - 1), h = T(t, r + 1), u = T(t, r - e), y = T(t, r + e);
		if (l < 0 || h < 0 || u < 0 || y < 0) continue;
		const p = .5 * (n[h] - n[l]), x = .5 * (n[y] - n[u]), M = Math.sqrt(p * p + x * x);
		if (M <= 1e-9) continue;
		const d = -x / M, g = p / M, m = d * t.x[f] + g * t.y[f];
		o += M * d * d, s += M * d * g, i += M * g * g, c += M * d * m, a += M * g * m;
	}
	const h = o * i - s * s, u = o + i;
	return h > u * u * 1e-9 ? [(i * c - s * a) / h, (o * a - s * c) / h] : null;
}
function G(t) {
	let n = Number.MAX_VALUE, e = -Number.MAX_VALUE, r = Number.MAX_VALUE, o = -Number.MAX_VALUE;
	for (let s = 0; s < t.n; s++) n = V(n, t.x[s]);
	for (let s = 0; s < t.n; s++) e = D(e, t.x[s]);
	for (let s = 0; s < t.n; s++) r = V(r, t.y[s]);
	for (let s = 0; s < t.n; s++) o = D(o, t.y[s]);
	return {
		xmin: n,
		xmax: e,
		ymin: r,
		ymax: o,
		bw: D(e - n, 4),
		bh: D(o - r, 4)
	};
}
function K(t, n, e) {
	return t < n ? n : t > e ? e : t;
}
function H(t, n, e) {
	return [K(n, t.xmin - t.bw, t.xmax + t.bw), K(e, t.ymin - t.bh, t.ymax + t.bh)];
}
function J(t, n) {
	const e = Math.max(Math.floor(t / 1024), 1), r = t > 0 ? Math.ceil(t / e) : 0, o = new Int32Array(r), s = new Float64Array(3 * r);
	for (let i = 0; i < r; i++) {
		const t = i * e;
		o[i] = t, s[3 * i] = n[3 * t], s[3 * i + 1] = n[3 * t + 1], s[3 * i + 2] = n[3 * t + 2];
	}
	return {
		idx: o,
		cols: s
	};
}
function tt(t, n, e) {
	const r = new Float64Array(n);
	for (let o = 0; o < n; o++) r[o] = t[3 * o] * e[0] + t[3 * o + 1] * e[1] + t[3 * o + 2] * e[2];
	return r;
}
const nt = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1],
	[1, 1],
	[1, -1],
	[-1, 1],
	[-1, -1]
];
function et(t, n, e, r, o, s) {
	const i = new Float64Array(t.n);
	let c = -Number.MAX_VALUE;
	for (let a = 0; a < t.n; a++) {
		const l = t.x[a] - n, h = t.y[a] - e;
		if (1 === r) i[a] = Math.sqrt(l * l + h * h);
		else {
			const t = l * s + h * o, n = (-l * o + h * s) * r;
			i[a] = Math.sqrt(t * t + n * n);
		}
		c = D(c, i[a]);
	}
	return {
		rho: i,
		r: c
	};
}
function rt(t, n, e, r, o, s, i, c) {
	const { a, g: l } = Y(t, o, n);
	return {
		kind: "radial",
		c: [r[0], r[1]],
		r: s,
		c0: q(a, e),
		c1: q([
			a[0] + l[0] * s,
			a[1] + l[1] * s,
			a[2] + l[2] * s
		], e),
		interp: e,
		aspect: i,
		angle: c,
		mids: []
	};
}
function ot(t, n, e, r) {
	if ("radial" !== r.kind) return null;
	const { c: o, aspect: s, angle: i } = r, c = 1 === s ? 0 : Math.sin(i), a = 1 === s ? 1 : Math.cos(i), { rho: l, r: h } = et(t, o[0], o[1], s, c, a);
	return h < .5 ? null : rt(n, t.n, e, o, l, h, s, i);
}
const st = [
	.01,
	.01,
	.001,
	.001
];
function it(t) {
	return {
		kind: "radial",
		c: [t[0], t[1]],
		r: 1,
		c0: [
			0,
			0,
			0
		],
		c1: [
			0,
			0,
			0
		],
		interp: "srgb",
		aspect: Math.exp(t[3]),
		angle: t[2],
		mids: []
	};
}
function ct(t, n, e) {
	const r = 7 - 1e-12, o = (t - n) / e;
	return o < r ? o : r;
}
function at(t) {
	return t > 0 ? Math.floor(t) : 0;
}
function lt(t, n) {
	const e = /* @__PURE__ */ new Float64Array(8);
	e[0] = n[0] / t.m[0];
	for (let o = 1; o < 8; o++) e[o] = (n[o] - t.e[o - 1] * e[o - 1]) / t.m[o];
	const r = /* @__PURE__ */ new Float64Array(8);
	r[7] = e[7];
	for (let o = 6; o >= 0; o--) r[o] = e[o] - t.cp[o] * r[o + 1];
	return r;
}
function ht(t, n) {
	return !!Number.isNaN(t) || !Number.isNaN(n) && t >= n;
}
function ut(t, n, e) {
	const r = t.map((t) => t.slice()), o = n.slice();
	let s = 0;
	for (let c = 0; c < e; c++) s = D(s, Math.abs(r[c][c]));
	if (s <= 0 || !Number.isFinite(s)) return null;
	for (let c = 0; c < e; c++) {
		let t = c;
		for (let o = c + 1; o < e; o++) ht(Math.abs(r[o][c]), Math.abs(r[t][c])) && (t = o);
		if (Math.abs(r[t][c]) <= 1e-14 * s) return null;
		const n = r[c];
		r[c] = r[t], r[t] = n;
		const i = o[c];
		o[c] = o[t], o[t] = i;
		for (let s = c + 1; s < e; s++) {
			const t = r[s][c] / r[c][c];
			for (let n = c; n < e; n++) r[s][n] -= t * r[c][n];
			o[s] -= t * o[c];
		}
	}
	const i = [
		0,
		0,
		0,
		0
	];
	for (let c = e - 1; c >= 0; c--) {
		let t = o[c];
		for (let n = c + 1; n < e; n++) t -= r[c][n] * i[n];
		i[c] = t / r[c][c];
	}
	for (let c = 0; c < e; c++) if (!Number.isFinite(i[c])) return null;
	return i;
}
function ft(t, n) {
	return t.ellipticT(n[0], n[1], Math.sin(n[2]), Math.cos(n[2]), Math.exp(n[3])), t.finishSpline();
}
function yt(t, n, e, r, o, s, i, c) {
	const a = t.xs[n] - e[0], l = t.ys[n] - e[1], h = a * o + l * r, u = (-a * r + l * o) * s, f = Math.sqrt(h * h + u * u);
	f <= 1e-12 ? c.fill(0) : (c[0] = i > 0 ? (-h * o + u * s * r) / f : 0, c[1] = i > 1 ? (-h * r - u * s * o) / f : 0, c[2] = i > 2 ? h * u * (1 / s - s) / f : 0, c[3] = i > 3 ? u * u / f : 0);
}
function pt(t, n, e) {
	const r = function(t) {
		const n = t.t;
		let e = Number.MAX_VALUE, r = 0, o = -Number.MAX_VALUE, s = 0;
		for (let x = 0; x < n.length; x++) n[x] < e && (e = n[x], r = x), n[x] > o && (o = n[x], s = x);
		if (o - e <= 1e-9) return null;
		const i = (o - e) / 7, c = /* @__PURE__ */ new Float64Array(8), a = /* @__PURE__ */ new Float64Array(8), l = /* @__PURE__ */ new Float64Array(24), h = t.cols;
		for (let x = 0; x < n.length; x++) {
			const r = ct(n[x], e, i), o = at(r), s = r - o, u = 1 - s, f = s;
			c[o] += u * u, c[o + 1] += f * f, a[o] += u * f;
			for (let n = 0; n < 3; n++) {
				const e = h[3 * x + n] - t.cbar[n];
				l[3 * o + n] += u * e, l[3 * (o + 1) + n] += f * e;
			}
		}
		const u = /* @__PURE__ */ new Float64Array(8), f = /* @__PURE__ */ new Float64Array(8);
		u[0] = c[0] + 1e-9, f[0] = a[0] / u[0];
		for (let x = 1; x < 8; x++) u[x] = c[x] + 1e-9 - a[x - 1] * f[x - 1], f[x] = x + 1 < 8 ? a[x] / u[x] : 0;
		const y = {
			lo: e,
			loAt: r,
			hi: o,
			hiAt: s,
			h: i,
			x: /* @__PURE__ */ new Float64Array(24),
			m: u,
			cp: f,
			e: a
		}, p = /* @__PURE__ */ new Float64Array(8);
		for (let x = 0; x < 3; x++) {
			for (let n = 0; n < 8; n++) p[n] = l[3 * n + x];
			const t = lt(y, p);
			for (let n = 0; n < 8; n++) y.x[3 * n + x] = t[n];
		}
		return y;
	}(t);
	if (null === r) return null;
	const o = Math.sin(n[2]), s = Math.cos(n[2]), i = Math.exp(n[3]), c = [
		0,
		0,
		0,
		0
	], a = [
		0,
		0,
		0,
		0
	], l = [
		0,
		0,
		0,
		0
	];
	yt(t, r.loAt, n, o, s, i, e, c), yt(t, r.hiAt, n, o, s, i, e, a);
	const h = [
		[
			0,
			0,
			0,
			0
		],
		[
			0,
			0,
			0,
			0
		],
		[
			0,
			0,
			0,
			0
		],
		[
			0,
			0,
			0,
			0
		]
	], u = [
		0,
		0,
		0,
		0
	], f = /* @__PURE__ */ new Float64Array(96), y = [
		0,
		0,
		0,
		0
	], p = t.t, x = t.cols, M = r.x;
	for (let d = 0; d < p.length; d++) {
		const g = ct(p[d], r.lo, r.h), m = at(g), b = g - m;
		yt(t, d, n, o, s, i, e, l);
		for (let t = 0; t < 4; t++) y[t] = (l[t] - c[t] - g * (a[t] - c[t]) / 7) / r.h;
		for (let n = 0; n < 3; n++) {
			const r = M[3 * m + n], o = M[3 * (m + 1) + n], s = o - r, i = (1 - b) * r + b * o, c = x[3 * d + n] - t.cbar[n] - i;
			for (let t = 0; t < e; t++) {
				const e = s * y[t];
				u[t] += e * c;
				const r = 8 * (4 * n + t);
				f[r + m] += (1 - b) * e, f[r + m + 1] += b * e;
				for (let n = 0; n <= t; n++) h[t][n] += e * s * y[n];
			}
		}
	}
	for (let d = 0; d < 3; d++) {
		const t = [];
		for (let n = 0; n < e; n++) t.push(lt(r, f.subarray(8 * (4 * d + n), 8 * (4 * d + n + 1))));
		for (let n = 0; n < e; n++) for (let e = 0; e <= n; e++) {
			let r = 0;
			const o = 8 * (4 * d + n);
			for (let n = 0; n < 8; n++) r += f[o + n] * t[e][n];
			h[n][e] -= r;
		}
	}
	for (let d = 0; d < e; d++) for (let t = d + 1; t < e; t++) h[d][t] = h[t][d];
	return {
		a: h,
		b: u
	};
}
function xt(t, n, e, r) {
	let o = r(n), s = ft(t, o), i = 1, c = .001;
	for (; i < 60;) {
		const n = pt(t, o, e);
		if (null === n) break;
		const { a, b: l } = n;
		let h = 0;
		for (let t = 0; t < e; t++) h = D(h, a[t][t]);
		const u = 1e-12 * h;
		let f = !1;
		for (; i < 60 && c <= 1e10;) {
			const n = a.map((t) => t.slice());
			for (let t = 0; t < e; t++) n[t][t] += c * (a[t][t] + u);
			const h = ut(n, l, e);
			if (null === h) {
				c *= 4;
				continue;
			}
			const y = o.slice();
			for (let t = 0; t < e; t++) y[t] += h[t];
			const p = r(y), x = ft(t, p);
			if (i++, x < s) {
				const t = s - x;
				let n = 0;
				for (let r = 0; r < e; r++) n = D(n, Math.abs(p[r] - o[r]) / st[r]);
				if (o = p, s = x, c = Math.max(.3 * c, 1e-12), f = !0, t <= 1e-9 * Math.max(s, 22250738585072014e-324) || n < 1) return {
					g: o,
					score: s
				};
				break;
			}
			c *= 4;
		}
		if (!f) break;
	}
	return {
		g: o,
		score: s
	};
}
const Mt = .5 / 255, dt = Math.fround, gt = 34028234663852886e22;
var mt = class {
	p;
	m;
	stride;
	constructor(t, n) {
		const e = $(n.n), r = n.n > 0 ? Math.ceil(n.n / e) : 0, o = new Float32Array(3 * r), s = new C(t);
		for (let i = 0; i < r; i++) s.colorAt(n.x[i * e], n.y[i * e], o, 3 * i);
		this.p = o, this.m = r, this.stride = e;
	}
	chi2(t, n) {
		const e = 1 / (n * n), r = this.p;
		let o = 0;
		for (let s = 0; s < this.m; s++) {
			const n = 3 * s * this.stride;
			for (let e = 0; e < 3; e++) {
				const i = Math.max(Math.abs(dt(t.srgb[n + e] - r[3 * s + e])) - Mt, 0);
				o += i * i;
			}
		}
		return 0 === this.m ? 0 : o * e * (t.n / this.m);
	}
	support(t, n) {
		const e = dt(.25 * n), r = dt(e * e), o = this.p;
		let s = 0;
		for (let i = 0; i < this.m; i++) {
			const n = dt(o[3 * i] - t[0]), e = dt(o[3 * i + 1] - t[1]), c = dt(o[3 * i + 2] - t[2]);
			dt(dt(dt(n * n) + dt(e * e)) + dt(c * c)) > r && s++;
		}
		return 0 === this.m ? 0 : s / this.m;
	}
	contrast() {
		const t = [
			gt,
			gt,
			gt
		], n = [
			-34028234663852886e22,
			-34028234663852886e22,
			-34028234663852886e22
		], e = this.p;
		for (let o = 0; o < this.m; o++) for (let r = 0; r < 3; r++) {
			const s = e[3 * o + r];
			s < t[r] && (t[r] = s), s > n[r] && (n[r] = s);
		}
		let r = 0;
		for (let o = 0; o < 3; o++) {
			const e = dt(n[o] - t[o]);
			e > r && (r = e);
		}
		return r;
	}
};
const bt = 1e3;
function wt(t, n) {
	return !!Number.isNaN(t) || !Number.isNaN(n) && t >= n;
}
function At(t, n, e) {
	const r = t.map((t) => t.slice()), o = n.map((t) => t.slice());
	for (let i = 0; i < e; i++) {
		let t = i;
		for (let o = i + 1; o < e; o++) wt(Math.abs(r[o][i]), Math.abs(r[t][i])) && (t = o);
		if (Math.abs(r[t][i]) < 1e-12) return null;
		const n = r[i];
		r[i] = r[t], r[t] = n;
		const s = o[i];
		o[i] = o[t], o[t] = s;
		const c = r[i], a = o[i];
		for (let l = i + 1; l < e; l++) {
			const t = r[l][i] / c[i];
			if (0 !== t) {
				for (let n = i; n < e; n++) r[l][n] -= t * c[n];
				for (let n = 0; n < 3; n++) o[l][n] -= t * a[n];
			}
		}
	}
	const s = [];
	for (let i = 0; i < e; i++) s.push([
		0,
		0,
		0
	]);
	for (let i = e - 1; i >= 0; i--) for (let t = 0; t < 3; t++) {
		let n = o[i][t];
		for (let o = i + 1; o < e; o++) n -= r[i][o] * s[o][t];
		s[i][t] = n / r[i][i];
	}
	return s;
}
function kt(t) {
	const n = t * bt, e = n > 0 ? Math.floor(n) : 0;
	return e < 1e3 ? e : bt;
}
function Ft(t) {
	return Math.min(t, bt) / bt;
}
const vt = Float64Array.from({ length: 1002 }, (t, n) => Ft(n));
var Nt = class {
	prefix;
	mean;
	sysA = /* @__PURE__ */ new Float64Array(16);
	sysB = /* @__PURE__ */ new Float64Array(12);
	elimA = /* @__PURE__ */ new Float64Array(16);
	elimB = /* @__PURE__ */ new Float64Array(12);
	sol = /* @__PURE__ */ new Float64Array(12);
	nodeBuf = [
		0,
		0,
		0,
		0
	];
	coarse = new Float64Array(Math.ceil(62.5) + 2);
	priced = 0;
	constructor(t, n, e) {
		const r = t.length;
		let o = 0;
		const s = [
			0,
			0,
			0
		];
		for (let c = 0; c < r; c++) {
			const t = e[c];
			o += t;
			for (let e = 0; e < 3; e++) s[e] += t * n[3 * c + e];
		}
		this.mean = o > 0 ? [
			s[0] / o,
			s[1] / o,
			s[2] / o
		] : [
			0,
			0,
			0
		];
		const i = /* @__PURE__ */ new Float64Array(10020);
		for (let c = 0; c < r; c++) {
			const r = t[c], o = e[c], s = 10 * (kt(r) + 1), a = n[3 * c] - this.mean[0], l = n[3 * c + 1] - this.mean[1], h = n[3 * c + 2] - this.mean[2];
			i[s] += o, i[s + 1] += o * r, i[s + 2] += o * r * r, i[s + 3] += o * a, i[s + 4] += o * l, i[s + 5] += o * h, i[s + 6] += o * r * a, i[s + 7] += o * r * l, i[s + 8] += o * r * h, i[s + 9] += o * (a * a + l * l + h * h);
		}
		for (let c = 10; c < i.length; c++) i[c] = i[c - 10] + i[c];
		this.prefix = i;
	}
	solve(t) {
		const n = t.length, e = this.fit(t, n);
		if (!Number.isFinite(e)) return null;
		const r = [];
		for (let o = 0; o < n; o++) r.push([
			this.sol[3 * o] + this.mean[0],
			this.sol[3 * o + 1] + this.mean[1],
			this.sol[3 * o + 2] + this.mean[2]
		]);
		return {
			sse: e,
			x: r
		};
	}
	fit(t, n) {
		const e = this.sysA, r = this.sysB, o = this.prefix;
		for (let l = 0; l < n; l++) {
			for (let t = 0; t < n; t++) e[4 * l + t] = 0;
			r[3 * l] = 0, r[3 * l + 1] = 0, r[3 * l + 2] = 0;
		}
		for (let l = 0; l < n - 1; l++) {
			const n = 10 * t[l], s = 10 * t[l + 1], i = o[s] - o[n], c = o[s + 1] - o[n + 1], a = o[s + 2] - o[n + 2], h = vt[t[l]], u = vt[t[l + 1]], f = u - h, y = f * f;
			e[4 * l + l] += (u * u * i - 2 * u * c + a) / y;
			const p = ((h + u) * c - h * u * i - a) / y;
			e[4 * l + l + 1] += p, e[4 * (l + 1) + l] += p, e[4 * (l + 1) + l + 1] += (h * h * i - 2 * h * c + a) / y;
			for (let t = 0; t < 3; t++) {
				const e = o[s + 3 + t] - o[n + 3 + t], i = o[s + 6 + t] - o[n + 6 + t];
				r[3 * l + t] += (u * e - i) / f, r[3 * (l + 1) + t] += (i - h * e) / f;
			}
		}
		for (let l = 0; l < n; l++) e[4 * l + l] += 1e-9;
		const s = this.elimA, i = this.elimB;
		for (let l = 0; l < n; l++) {
			for (let t = 0; t < n; t++) s[4 * l + t] = e[4 * l + t];
			i[3 * l] = r[3 * l], i[3 * l + 1] = r[3 * l + 1], i[3 * l + 2] = r[3 * l + 2];
		}
		for (let l = 0; l < n; l++) {
			let t = l;
			for (let e = l + 1; e < n; e++) wt(Math.abs(s[4 * e + l]), Math.abs(s[4 * t + l])) && (t = e);
			if (Math.abs(s[4 * t + l]) < 1e-12) return NaN;
			if (t !== l) {
				for (let e = 0; e < n; e++) {
					const n = s[4 * l + e];
					s[4 * l + e] = s[4 * t + e], s[4 * t + e] = n;
				}
				for (let n = 0; n < 3; n++) {
					const e = i[3 * l + n];
					i[3 * l + n] = i[3 * t + n], i[3 * t + n] = e;
				}
			}
			for (let e = l + 1; e < n; e++) {
				const t = s[4 * e + l] / s[4 * l + l];
				if (0 !== t) {
					for (let r = l; r < n; r++) s[4 * e + r] -= t * s[4 * l + r];
					for (let n = 0; n < 3; n++) i[3 * e + n] -= t * i[3 * l + n];
				}
			}
		}
		const c = this.sol;
		for (let l = n - 1; l >= 0; l--) for (let t = 0; t < 3; t++) {
			let e = i[3 * l + t];
			for (let r = l + 1; r < n; r++) e -= s[4 * l + r] * c[3 * r + t];
			c[3 * l + t] = e / s[4 * l + l];
		}
		let a = 0;
		for (let l = 0; l < n; l++) a += c[3 * l] * r[3 * l] + c[3 * l + 1] * r[3 * l + 1] + c[3 * l + 2] * r[3 * l + 2];
		return o[10019] - a;
	}
	scan(t, n, e) {
		const r = t.toSorted((t, n) => t - n), o = this.coarse;
		let s = 0;
		for (let h = n;; h += 16) {
			const t = Math.min(h, e);
			if (o[s++] = this.price(r, t), t === e) break;
		}
		const i = (t) => t + 1 < s ? n + 16 * t : e, c = [];
		for (let h = 0; h < s; h++) {
			const t = o[h];
			t !== 1 / 0 && (h > 0 && o[h - 1] < t || h + 1 < s && o[h + 1] < t || c.push(h));
		}
		if (0 === c.length) return this.best(r, n, e, -1, 0);
		c.sort((t, n) => o[t] - o[n] || t - n);
		let a = -1, l = 0;
		for (let h = 0; h < s; h++) o[h] !== 1 / 0 && (a < 0 || o[h] < l) && (a = i(h), l = o[h]);
		for (let h = 0; h < Math.min(c.length, 3); h++) {
			const t = c[h], o = t > 0 ? i(t - 1) + 1 : n, u = t + 1 < s ? i(t + 1) - 1 : e;
			for (let n = o; n <= u; n++) {
				const t = this.price(r, n);
				(t < l || t === l && n < a) && (a = n, l = t);
			}
		}
		return this.answer(r, a);
	}
	best(t, n, e, r, o) {
		for (let s = n; s <= e; s++) {
			const n = this.price(t, s);
			n !== 1 / 0 && (r < 0 || n < o) && (r = s, o = n);
		}
		return this.answer(t, r);
	}
	answer(t, n) {
		if (n < 0) return null;
		const e = [
			0,
			...t,
			n,
			1001
		].toSorted((t, n) => t - n), r = this.solve(e);
		return null === r ? null : {
			j: n,
			nodes: e,
			x: r.x
		};
	}
	price(t, n) {
		if (t.includes(n)) return 1 / 0;
		const e = this.nodeBuf;
		let r = 0;
		e[r++] = 0;
		let o = !1;
		for (const i of t) !o && n < i && (e[r++] = n, o = !0), e[r++] = i;
		o || (e[r++] = n), e[r++] = 1001, this.priced++;
		const s = this.fit(e, t.length + 3);
		return Number.isFinite(s) ? s : 1 / 0;
	}
};
function It(t, n, e, r, o) {
	const s = e.map(Ft), i = s.length, c = new Float64Array(t.length);
	for (let a = 0; a < t.length; a++) {
		const e = t[a];
		let l = 0;
		for (; l < i && s[l] < e;) l++;
		l = Math.min(Math.max(l, 1), i - 1);
		const h = s[l - 1], u = s[l], f = u > h ? Math.min(Math.max((e - h) / (u - h), 0), 1) : 1;
		let y = 0;
		for (let t = 0; t < 3; t++) {
			const e = n[3 * a + t] - (r[l - 1][t] + (r[l][t] - r[l - 1][t]) * f);
			y += e * e;
		}
		const p = Math.sqrt(y);
		c[a] = p > o ? o / p : 1;
	}
	return c;
}
function Pt(t, n) {
	if (t.length !== n.length) return !1;
	for (let e = 0; e < t.length; e++) if (!Object.is(t[e], n[e])) return !1;
	return !0;
}
const qt = Math.fround;
function Lt(t, n, e, r) {
	const o = [
		0,
		0,
		0,
		0
	], s = [
		0,
		0,
		0,
		0
	], i = function() {
		const t = [];
		for (let n = 0; n < 4; n++) t.push([
			0,
			0,
			0
		]);
		return t;
	}();
	for (let a = 0; a < e.length; a++) {
		const r = n.j[a], c = n.u[a], l = e[a], h = 1 - c, u = c;
		o[r - 1] += l * h * h, s[r] += l * h * u, o[r] += l * u * u;
		for (let n = 0; n < 3; n++) i[r - 1][n] += l * h * t[3 * a + n], i[r][n] += l * u * t[3 * a + n];
	}
	const c = function() {
		const t = [];
		for (let n = 0; n < 4; n++) t.push([
			0,
			0,
			0,
			0
		]);
		return t;
	}();
	for (let a = 0; a < r; a++) c[a][a] = o[a] + 1e-9, a > 0 && (c[a][a - 1] = s[a]), a + 1 < r && (c[a][a + 1] = s[a + 1]);
	return {
		a: c,
		b: i
	};
}
function St(t, n, e, r, o) {
	let s = 0;
	for (let i = 0; i < 3; i++) {
		const c = t[3 * n + i] - (e[i] + (r[i] - e[i]) * o);
		s += c * c;
	}
	return Math.sqrt(s);
}
var Ct = class t {
	s;
	idx;
	t;
	c;
	weight;
	delta;
	span;
	kLo;
	kHi;
	scanned = /* @__PURE__ */ new Map();
	constructor(t, n, e, r, o, s, i, c, a) {
		this.s = t, this.idx = n, this.t = e, this.c = r, this.weight = o, this.delta = s, this.span = i, this.kLo = c, this.kHi = a;
	}
	static of(n, e, r, o, s) {
		const i = e.n, c = $(i), a = i > 0 ? Math.ceil(i / c) : 0;
		if (a < 64) return null;
		const l = new Int32Array(a);
		for (let t = 0; t < a; t++) l[t] = t * c;
		const h = new C(n), u = new Float64Array(a), f = new Float64Array(3 * a), y = new Float64Array(a), p = [
			0,
			0,
			0
		];
		for (let t = 0; t < a; t++) {
			const n = l[t];
			u[t] = h.tAt(e.x[n], e.y[n]), f[3 * t] = r[3 * n], f[3 * t + 1] = r[3 * n + 1], f[3 * t + 2] = r[3 * n + 2], void 0 !== s ? (p[0] = s.p[3 * t], p[1] = s.p[3 * t + 1], p[2] = s.p[3 * t + 2]) : h.colorAt(e.x[n], e.y[n], p, 0);
			let i = 0;
			for (let t = 0; t < 3; t++) {
				const e = "linearRgb" === o ? k(p[t]) : p[t], s = r[3 * n + t] - e;
				i += s * s;
			}
			y[t] = Math.sqrt(i);
		}
		const x = Math.max(4.4478 * $t(y.slice(), a >> 1), 1 / 255), M = new Float64Array(a);
		for (let t = 0; t < a; t++) M[t] = y[t] > x ? x / y[t] : 1;
		const d = u.slice(), g = (t) => $t(d, Math.round((a - 1) * t)), m = g(.02), b = g(.98), w = b - m;
		return w < .1 ? null : new t(e, l, u, f, M, x, w, m + .05 * w, b - .05 * w);
	}
	bestKnot(t) {
		const n = t.join(","), e = this.scanned.get(n);
		if (void 0 !== e) return e;
		const r = this.scanKnot(t);
		return this.scanned.set(n, r), r;
	}
	scanKnot(t) {
		const n = bt, e = t.map((t) => zt(Math.round(t * n))), r = zt(Math.max(Math.ceil(this.kLo * n - 1e-9), 1)), o = Math.min(zt(Math.floor(this.kHi * n + 1e-9)), 999);
		if (r > o) return null;
		const s = function(t, n, e, r, o, s, i) {
			let c = e, a = null;
			for (let l = 0; l < 3; l++) {
				const e = new Nt(t, n, c).scan(o, s, i);
				if (null === e) break;
				if (a = e.j, l + 1 < 3) {
					const o = It(t, n, e.nodes, e.x, r);
					if (Pt(o, c)) break;
					c = o;
				}
			}
			return a;
		}(this.t, this.c, this.weight, this.delta, e, r, o);
		return null === s ? null : s / n;
	}
	cutsAMisfitSliver(t, n, e, r) {
		const o = this.s, s = n.indexOf(e), i = 0 === s ? -1 / 0 : n[s - 1], c = s + 1 < n.length ? n[s + 1] : 1 / 0, a = [[], []], l = new C(t), h = [
			0,
			0,
			0
		];
		for (let x = 0; x < this.idx.length; x++) {
			const t = this.t[x];
			if (t < i || t > c) continue;
			const n = this.idx[x];
			void 0 !== r ? (h[0] = r.p[3 * x], h[1] = r.p[3 * x + 1], h[2] = r.p[3 * x + 2]) : l.colorAt(o.x[n], o.y[n], h, 0);
			const s = qt(h[0] - o.srgb[3 * n]), u = qt(h[1] - o.srgb[3 * n + 1]), f = qt(h[2] - o.srgb[3 * n + 2]);
			a[t >= e ? 1 : 0].push(qt(Math.sqrt(qt(qt(qt(s * s) + qt(u * u)) + qt(f * f)))));
		}
		const u = a[1].length < a[0].length ? 1 : 0, f = a[u].length < Math.floor(this.t.length / 10), y = Et(a[u]), p = Et(a[1 - u]);
		return f && y > 4 * Math.max(p, 1 / 255);
	}
};
function Et(t) {
	return 0 === t.length ? 0 : $t(Float64Array.from(t), t.length >> 1);
}
function $t(t, n) {
	for (let o = 0; o < t.length; o++) if (Number.isNaN(t[o])) return t.toSorted()[n];
	let e = 0, r = t.length - 1;
	for (; e < r;) {
		const o = t[e + r >> 1];
		let s = e, i = r;
		for (; s <= i;) {
			for (; t[s] < o;) s++;
			for (; t[i] > o;) i--;
			if (s <= i) {
				const n = t[s];
				t[s] = t[i], t[i] = n, s++, i--;
			}
		}
		if (n <= i) r = i;
		else {
			if (!(n >= s)) break;
			e = s;
		}
	}
	return t[n];
}
function zt(t) {
	return t > 0 ? t : 0;
}
var Ut = class {
	model;
	space;
	p;
	knots = [];
	ended;
	constructor(t, n, e, r, o) {
		this.model = t, this.space = r, this.p = Ct.of(t, n, e, r, o), this.ended = null === this.p;
	}
	get open() {
		return !this.ended && this.knots.length < 2;
	}
	next() {
		const t = this.p;
		if (!this.open || null === t) return null;
		const n = this.knots, e = t.bestKnot(n);
		if (null === e || n.some((n) => Math.abs(n - e) < .05 * t.span)) return this.end();
		n.push(e), n.sort((t, n) => t - n), 2 === n.length && function(t, n) {
			for (let e = 0; e < 1; e++) for (let r = 0; r < 2; r++) {
				const e = n[1 - r], o = t.bestKnot([e]);
				null !== o && (Math.abs(o - e) < .05 * t.span || (n[r] = o, n.sort((t, n) => t - n)));
			}
		}(t, n);
		const r = function(t, n, e, r, o, s) {
			const i = [
				0,
				...e,
				1
			], c = i.length, a = function(t, n) {
				const e = n.length, r = new Int32Array(t.length), o = new Float64Array(t.length);
				for (let s = 0; s < t.length; s++) {
					const i = t[s];
					let c = 0;
					for (; c < e && n[c] < i;) c++;
					c = Math.min(Math.max(c, 1), e - 1);
					const a = n[c - 1], l = n[c];
					r[s] = c, o[s] = l > a ? Math.min(Math.max((i - a) / (l - a), 0), 1) : 1;
				}
				return {
					j: r,
					u: o
				};
			}(n, i);
			let l = r, h = [];
			for (let f = 0; f <= s; f++) {
				if (f > 0) {
					l === r && (l = new Float64Array(r.length));
					for (let e = 0; e < n.length; e++) {
						const n = a.j[e], r = St(t, e, h[n - 1], h[n], a.u[e]);
						l[e] = r > o ? o / r : 1;
					}
				}
				const { a: e, b: s } = Lt(t, a, l, c), i = At(e, s, c);
				if (null === i) return null;
				h = i;
			}
			let u = 0;
			for (let f = 0; f < n.length; f++) {
				const n = a.j[f], e = St(t, f, h[n - 1], h[n], a.u[f]);
				u += e > o ? o * (2 * e - o) : e * e;
			}
			return {
				objective: u,
				x: h
			};
		}(t.c, t.t, n, t.weight, t.delta, 2);
		if (null === r) return this.end();
		const o = r.x, s = o.length, i = this.space, c = n.map((t, n) => ({
			offset: t,
			color: q(o[n + 1], i)
		})), a = function(t, n, e, r) {
			return "flat" === t.kind ? t : {
				...t,
				c0: n,
				mids: e,
				c1: r
			};
		}(this.model, q(o[0], i), c, q(o[s - 1], i)), l = 2 === n.length ? n.slice() : [e], h = new mt(a, t.s);
		return l.some((e) => t.cutsAMisfitSliver(a, n, e, h)) ? this.end() : {
			model: a,
			preds: h
		};
	}
	end() {
		return this.ended = !0, null;
	}
};
const Ot = {
	stopGeometries: 3,
	radialsPerSpace: !1
}, Rt = 1.5 / 255;
function Tt(n, e, r, o, s, i = 16, c = Ot) {
	const a = o > 0 ? o : .5 / 255, l = (t, e) => {
		const r = e.chi2(n, a), o = function(t) {
			switch (t.kind) {
				case "flat": return 3;
				case "linear": return 10 + 4 * t.mids.length;
				case "radial": return (1 === t.aspect ? 9 : 11) + 4 * t.mids.length;
			}
		}(t);
		return {
			model: t,
			chi2: r,
			params: o,
			cost: .5 * r + s * o
		};
	}, h = function(t) {
		const n = t.n;
		if (0 === n) return {
			kind: "flat",
			color: [
				0,
				0,
				0
			]
		};
		const e = $(n), r = Math.ceil(n / e), o = new Float32Array(r), s = [
			0,
			0,
			0
		];
		for (let i = 0; i < 3; i++) {
			for (let n = 0; n < r; n++) o[n] = t.srgb[3 * n * e + i];
			o.sort(), s[i] = o[r >> 1];
		}
		return {
			kind: "flat",
			color: s
		};
	}(n), u = "flat" === h.kind ? h.color : [
		0,
		0,
		0
	], y = [l(h, new mt(h, n))];
	if (!r || n.n < i) return y;
	if (y[0].cost <= 9 * s) return y;
	const p = Math.max(3 * a, Rt), x = (n, e) => {
		const r = e.contrast();
		return r >= p && e.support(u, r) >= .1 && !function(n) {
			if ("flat" === n.kind) return !1;
			const e = [
				n.c0,
				n.c1,
				...n.mids.map((t) => t.color)
			].map((n) => function(n, e, r) {
				const o = t(n), s = t(e), i = t(r), c = Math.cbrt(.4122214708 * o + .5363325363 * s + .0514459929 * i), a = Math.cbrt(.2119034982 * o + .6806995451 * s + .1073969566 * i), l = Math.cbrt(.0883024619 * o + .2817188376 * s + .6299787005 * i);
				return [
					.2104542553 * c + .793617785 * a - .0040720468 * l,
					1.9779984951 * c - 2.428592205 * a + .4505937099 * l,
					.0259040371 * c + .7827717662 * a - .808675766 * l
				];
			}(n[0], n[1], n[2]));
			for (let t = 0; t < e.length; t++) for (let n = t + 1; n < e.length; n++) {
				const r = e[t][0] - e[n][0], o = e[t][1] - e[n][1], s = e[t][2] - e[n][2];
				if (Math.sqrt(r * r + o * o + s * s) >= .02) return !1;
			}
			return !0;
		}(n);
	}, M = [];
	for (const { space: t, cols: k, cands: F } of function(t, n, e) {
		const r = (e, r) => {
			const o = function(t, n, e, r) {
				const o = t.n;
				if (o < 16) return null;
				const s = _(n, o);
				if (null === s) return null;
				const i = tt(n, o, s), c = G(t);
				let a = W(t, i, r) ?? X(t);
				a = H(c, a[0], a[1]);
				const l = J(o, n), h = new Q(t, l.idx, l.cols);
				let u = h.radial(a[0], a[1]), f = 4, y = 0;
				for (; f > .03 && y < 600;) {
					let t = !1;
					for (const [n, e] of nt) {
						const r = H(c, a[0] + n * f, a[1] + e * f), o = h.radial(r[0], r[1]);
						if (y++, o < u - 1e-12) {
							u = o, a = r, t = !0;
							break;
						}
					}
					t || (f *= .5);
				}
				const { rho: p, r: x } = et(t, a[0], a[1], 1, 0, 1);
				return x < .5 ? null : rt(n, o, e, a, p, x, 1, 0);
			}(t, e, r, n), s = null === o ? null : function(t, n, e, r) {
				if ("radial" !== r.kind) return null;
				const o = t.n;
				if (o < 32) return null;
				const s = J(o, n), i = new Q(t, s.idx, s.cols), c = G(t), a = Math.log(8), l = (t) => {
					const [n, e] = H(c, t[0], t[1]);
					return [
						n,
						e,
						t[2],
						K(t[3], 0, a)
					];
				}, h = (t) => i.elliptic(t[0], t[1], Math.sin(t[2]), Math.cos(t[2]), Math.exp(t[3]));
				let u = [
					r.c[0],
					r.c[1],
					0,
					0
				], f = h(u);
				for (let m = 0; m < 180; m += 15) for (const t of [Math.log(2), Math.log(3)]) {
					const n = l([
						u[0],
						u[1],
						m * Z,
						t
					]), e = h(n);
					e < f - 1e-12 && (f = e, u = n);
				}
				const y = [
					1,
					1,
					10 * Z,
					.25
				];
				let p = 4, x = 0;
				for (; p > .03 && x < 800;) {
					let t = !1;
					t: for (let n = 0; n < 4; n++) for (const e of [1, -1]) {
						const r = u.slice();
						r[n] += e * p * y[n];
						const o = l(r), s = h(o);
						if (x++, s < f - 1e-12) {
							f = s, u = o, t = !0;
							break t;
						}
					}
					t || (p *= .5);
				}
				const M = Math.exp(u[3]);
				if (M < 1.02) return null;
				const { rho: d, r: g } = et(t, u[0], u[1], M, Math.sin(u[2]), Math.cos(u[2]));
				return g < .5 ? null : rt(n, o, e, [u[0], u[1]], d, g, M, u[2]);
			}(t, e, r, o), i = [];
			for (const t of [o, s]) null !== t && i.push(t);
			return i;
		}, o = e ? [] : r(j(t, "linearRgb"), "linearRgb"), s = function(t, n, e) {
			const r = t.n;
			if (r < 16) return [];
			const o = _(n, r);
			if (null === o) return [];
			const s = W(t, tt(n, r, o), e) ?? X(t), i = G(t), c = Math.log(8), a = (t) => {
				const [n, e] = H(i, t[0], t[1]);
				return [
					n,
					e,
					t[2],
					t[3] < 0 ? 0 : t[3] > c ? c : t[3]
				];
			}, l = J(r, n), h = new Q(t, l.idx, l.cols), u = (n) => {
				const e = Math.sin(n[2]), o = Math.cos(n[2]), s = Math.exp(n[3]);
				let i = -Number.MAX_VALUE;
				for (let c = 0; c < r; c++) {
					const r = t.x[c] - n[0], a = t.y[c] - n[1], l = r * o + a * e, h = (-r * e + a * o) * s;
					i = D(i, Math.sqrt(l * l + h * h));
				}
				return i;
			}, f = xt(h, a([
				s[0],
				s[1],
				0,
				0
			]), 2, (t) => {
				const n = a(t);
				return [
					n[0],
					n[1],
					0,
					0
				];
			}).g;
			if (u(f) < .5) return [];
			const y = [it(f)];
			if (r < 32) return y;
			let p = a(f), x = ft(h, p);
			for (let d = 0; d < 180; d += 15) for (const t of [Math.log(2), Math.log(3)]) {
				const n = a([
					p[0],
					p[1],
					d * Z,
					t
				]), e = ft(h, n);
				e < x - 1e-12 && (x = e, p = n);
			}
			const M = xt(h, p, 4, a).g;
			return Math.exp(M[3]) >= 1.02 && u(M) >= .5 && y.push(it(M)), y;
		}(t, j(t, "srgb"), n);
		return f.map((n) => {
			const i = j(t, n), c = [], a = function(t, n, e) {
				const r = t.n;
				if (r < 16) return null;
				const [o, s] = X(t), [i, c, a] = B(n, r);
				let l = 0, h = 0, u = 0, f = 0, y = 0, p = 0, x = 0, M = 0, d = 0, g = 0, m = 0, b = 0;
				for (let q = 0; q < r; q++) {
					const e = t.x[q] - o, r = t.y[q] - s;
					l += e * e, h += e * r, u += r * r;
					const w = n[3 * q] - i, A = n[3 * q + 1] - c, k = n[3 * q + 2] - a;
					f += e * w, x += r * w, g += w * w, y += e * A, M += r * A, m += A * A, p += e * k, d += r * k, b += k * k;
				}
				const w = [
					f,
					y,
					p
				], A = [
					x,
					M,
					d
				], k = [
					g,
					m,
					b
				], F = l * u - h * h, v = l + u;
				if (F <= v * v * 1e-9) return null;
				let N = 0, I = 0, P = 0;
				for (let q = 0; q < 3; q++) {
					const t = (u * w[q] - h * A[q]) / F, n = (l * A[q] - h * w[q]) / F;
					N += t * t, I += t * n, P += n * n;
				}
				const L = .5 * Math.atan2(2 * I, N - P), S = k[0] + k[1] + k[2], C = (t) => {
					const n = Math.cos(t), e = Math.sin(t), r = n * n * l + 2 * n * e * h + e * e * u;
					if (r <= 1e-12) return Number.MAX_VALUE;
					let o = 0;
					for (let s = 0; s < 3; s++) {
						const t = n * w[s] + e * A[s];
						o += t * t / r;
					}
					return S - o;
				}, E = Z;
				let $ = L, z = C(L);
				for (let q = -45; q <= 45; q++) {
					const t = L + q * E, n = C(t);
					n < z && ($ = t, z = n);
				}
				let U = $ - E, O = $ + E;
				const R = .5 * (Math.sqrt(5) - 1);
				let T = O - R * (O - U), j = U + R * (O - U), Q = C(T), _ = C(j);
				for (let q = 0; q < 40; q++) Q < _ ? (O = j, j = T, _ = Q, T = O - R * (O - U), Q = C(T)) : (U = T, T = j, Q = _, j = U + R * (O - U), _ = C(j));
				const W = .5 * (U + O), G = Math.cos(W), K = Math.sin(W), H = new Float64Array(r);
				let J = Number.MAX_VALUE, tt = -Number.MAX_VALUE;
				for (let q = 0; q < r; q++) H[q] = (t.x[q] - o) * G + (t.y[q] - s) * K, J = V(J, H[q]), tt = D(tt, H[q]);
				if (tt - J < 1e-6) return null;
				const nt = Y(n, H, r), et = (t) => [
					nt.a[0] + nt.g[0] * t,
					nt.a[1] + nt.g[1] * t,
					nt.a[2] + nt.g[2] * t
				];
				return {
					kind: "linear",
					p0: [o + J * G, s + J * K],
					p1: [o + tt * G, s + tt * K],
					c0: q(et(J), e),
					c1: q(et(tt), e),
					interp: e,
					mids: []
				};
			}(t, i, n);
			null !== a && c.push(a), e && c.push(...r(i, n));
			for (const e of [...o, ...s]) {
				const r = "linearRgb" === n && o.includes(e) ? e : ot(t, i, n, e);
				null !== r && c.push(r);
			}
			return {
				space: n,
				cols: i,
				cands: c
			};
		});
	}(n, e, c.radialsPerSpace)) for (const e of F) {
		const r = new mt(e, n);
		if (!x(e, r)) continue;
		const o = new Ut(e, n, k, t, r), s = [l(e, r)], i = o.next();
		null !== i && x(i.model, i.preds) && s.push(l(i.model, i.preds));
		let c = s[0].cost;
		for (const t of s) c = V(c, t.cost);
		M.push({
			i: M.length,
			fits: s,
			stops: o,
			best: c
		});
	}
	if (0 === M.length) return y;
	const d = (t) => {
		for (let n = t.stops.next(); null !== n; n = t.stops.next()) x(n.model, n.preds) && t.fits.push(l(n.model, n.preds));
	}, g = () => {
		let t = 1 / 0;
		for (const n of M) for (const e of n.fits) t = V(t, e.chi2);
		return t;
	}, m = function(t, n) {
		const e = t.n;
		if (e < 2) return 1 / 0;
		const r = $(e), o = Math.ceil(e / r);
		if (o < 4) return 1 / 0;
		const s = new Int32Array(o);
		for (let d = 0; d < o; d++) s[d] = d * r;
		const i = t.srgb, c = [
			0,
			0,
			0
		];
		for (let d = 0; d < o; d++) for (let t = 0; t < 3; t++) c[t] += i[3 * s[d] + t];
		for (let d = 0; d < 3; d++) c[d] /= o;
		const a = function(t, n, e) {
			let r = [
				1,
				1,
				1
			];
			const o = t.srgb;
			for (let s = 0; s < 8; s++) {
				let t = 0, s = 0, i = 0;
				for (let a = 0; a < n.length; a++) {
					const c = n[a], l = o[3 * c] - e[0], h = o[3 * c + 1] - e[1], u = o[3 * c + 2] - e[2], f = l * r[0] + h * r[1] + u * r[2];
					t += f * l, s += f * h, i += f * u;
				}
				const c = Math.sqrt(t * t + s * s + i * i);
				if (c < 1e-12) return null;
				r = [
					t / c,
					s / c,
					i / c
				];
			}
			return r;
		}(t, s, c);
		if (null === a) return 1 / 0;
		const l = new Float64Array(o);
		let h = Number.MAX_VALUE, u = -Number.MAX_VALUE;
		for (let d = 0; d < o; d++) {
			const t = s[d];
			l[d] = (i[3 * t] - c[0]) * a[0] + (i[3 * t + 1] - c[1]) * a[1] + (i[3 * t + 2] - c[2]) * a[2], h = V(h, l[d]), u = D(u, l[d]);
		}
		if (u - h < 1e-12) return 1 / 0;
		let f = .5 * (h + u);
		for (let d = 0; d < 24; d++) {
			let t = 0, n = 0, e = 0, r = 0;
			for (let s = 0; s < o; s++) l[s] < f ? (t += l[s], n++) : (e += l[s], r++);
			if (0 === n || 0 === r) return 1 / 0;
			f = .5 * (t / n + e / r);
		}
		const y = [[
			0,
			0,
			0
		], [
			0,
			0,
			0
		]], p = [0, 0];
		for (let d = 0; d < o; d++) {
			const t = l[d] < f ? 0 : 1;
			p[t]++;
			for (let n = 0; n < 3; n++) y[t][n] += i[3 * s[d] + n];
		}
		if (0 === p[0] || 0 === p[1]) return 1 / 0;
		const x = [[
			y[0][0] / p[0],
			y[0][1] / p[0],
			y[0][2] / p[0]
		], [
			y[1][0] / p[1],
			y[1][1] / p[1],
			y[1][2] / p[1]
		]];
		let M = 0;
		for (let d = 0; d < o; d++) {
			const t = l[d] < f ? 0 : 1;
			for (let n = 0; n < 3; n++) {
				const e = Math.max(Math.abs(i[3 * s[d] + n] - x[t][n]) - Mt, 0);
				M += e * e;
			}
		}
		return M / (n * n) * (e / o);
	}(n, a), b = (t) => Number.isFinite(m) && Number.isFinite(t) && m < .85 * t, w = M.filter((t) => t.stops.open);
	w.sort((t, n) => t.best - n.best || t.i - n.i);
	const A = c.stopGeometries;
	for (const t of w.slice(0, A)) d(t);
	if (w.length > A && b(g())) for (const t of w.slice(A)) d(t);
	if (b(g())) return y;
	for (const t of M) y.push(...t.fits);
	return y;
}
Object.freeze({
	sigmaNoise: 0,
	lambda: 0,
	noiseSigmas: 0,
	sameInkDe00: 0
});
const Xt = Math.fround, Bt = (Xt(1 / (Xt(.04045), Xt(.0031308), Xt(12.92), Xt(.055), Xt(1.055), Xt(2.4))), [
	.41222147,
	.53633255,
	.051445995,
	.2119035,
	.6806995,
	.10739696,
	.08830246,
	.28171885,
	.6299787
].map(Xt), [
	.21045426,
	.7936178,
	-.004072047,
	1.9779985,
	-2.4285922,
	.4505937,
	.025904037,
	.78277177,
	-.80867577
].map(Xt), [
	.39633778,
	.21580376,
	-.105561346,
	-.06385417,
	-.08948418,
	-1.2914855
].map(Xt), [
	4.0767417,
	-3.3077116,
	.23096994,
	-1.268438,
	2.6097574,
	-.34131938,
	-.004196086,
	-.7034186,
	1.7076147
].map(Xt), Xt(.05), Xt(.15), Xt(.06), Xt(.02), Math.fround), Zt = (Bt(.4), Bt(.8), (0, Math.fround)(1e-12), Math.fround), Dt = (Float32Array.from({ length: 256 }, (t, n) => n / 255), Zt(.2126), Zt(.7152), Zt(.0722), Zt(2 / 255), Zt(1e-6), Zt(24 / 255), Object.freeze({
	edges: 0,
	softFraction: 0,
	width: 1,
	featureP10: 1 / 0,
	cores: 0,
	sharpFraction: 0
}), 4294967295), Vt = Math.fround, Yt = Vt(1e-9);
function Qt(t, n, e) {
	return Vt(Vt(Vt(t * t) + Vt(n * n)) + Vt(e * e));
}
const _t = Math.fround;
[
	.41222147,
	.53633255,
	.051445995,
	.2119035,
	.6806995,
	.10739696,
	.08830246,
	.28171885,
	.6299787
].map(_t), [
	.21045426,
	.7936178,
	-.004072047,
	1.9779985,
	-2.4285922,
	.4505937,
	.025904037,
	.78277177,
	-.80867577
].map(_t);
const Wt = /* @__PURE__ */ new Int32Array(0);
var Gt = class {
	source;
	group;
	compLabel;
	ink;
	nInk;
	nPal;
	size;
	fitter;
	buf;
	constructor(t) {
		this.source = t;
		const { labels: n, rgb: e, w: r, h: o, inkRgb: s, sigmaNoise: i, lambda: c, regionRecovery: a } = t;
		this.nInk = Math.floor(s.length / 3);
		let l = this.nInk;
		for (let M = 0; M < n.length; M++) n[M] + 1 > l && (l = n[M] + 1);
		this.nPal = l;
		const { comp: h, members: u, compLabel: f } = function(t, n, e) {
			const r = n * e, o = new Int32Array(r).fill(-1), s = new Int32Array(r), i = new Int32Array(r), c = [], a = [];
			for (let l = 0; l < r; l++) {
				if (-1 !== o[l]) continue;
				const e = c.length, h = t[l];
				let u = 0, f = 0;
				for (s[u++] = l, o[l] = e; u > 0;) {
					const c = s[--u];
					i[f++] = c;
					const a = c % n;
					a > 0 && -1 === o[c - 1] && t[c - 1] === h && (o[c - 1] = e, s[u++] = c - 1), a + 1 < n && -1 === o[c + 1] && t[c + 1] === h && (o[c + 1] = e, s[u++] = c + 1), c >= n && -1 === o[c - n] && t[c - n] === h && (o[c - n] = e, s[u++] = c - n), c + n < r && -1 === o[c + n] && t[c + n] === h && (o[c + n] = e, s[u++] = c + n);
				}
				c.push(i.slice(0, f)), a.push(h);
			}
			return {
				comp: o,
				members: c,
				compLabel: a
			};
		}(n, r, o);
		this.group = h, this.buf = u, this.size = Int32Array.from(u, (t) => t.length), this.compLabel = f, this.ink = new Float32Array(3 * l);
		for (let M = 0; M < 3 * this.nInk; M++) this.ink[M] = s[M];
		const y = function(t, n, e, r, o, s, i) {
			const c = n * e, a = Math.floor(o.length / 3), l = Float32Array.from(o), h = Vt(Math.max(3 * s * Math.sqrt(3), 2 / 255)), u = Vt(h * h), f = new Uint32Array(3 * c).fill(Dt), y = /* @__PURE__ */ new Int32Array(8), p = /* @__PURE__ */ new Uint32Array(3);
			for (let x = 0; x < c; x++) {
				const o = r[x];
				if (o < 0 || o >= a) continue;
				const s = l[3 * o], c = l[3 * o + 1], h = l[3 * o + 2], M = Vt(t[3 * x] - s), d = Vt(t[3 * x + 1] - c), g = Vt(t[3 * x + 2] - h);
				if (Qt(M, d, g) <= u) continue;
				const m = x % n, b = (x - m) / n, w = Math.max(m - 2, 0), A = Math.min(m + 2, n - 1), k = Math.max(b - 2, 0), F = Math.min(b + 2, e - 1);
				let v = 0;
				p.fill(Dt);
				let N = 0;
				t: for (let t = k; t <= F; t++) for (let e = w; e <= A; e++) {
					const f = r[t * n + e];
					if (f === o || f < 0 || f >= a) continue;
					let x = !1;
					for (let t = 0; t < v; t++) if (y[t] === f) {
						x = !0;
						break;
					}
					if (x) continue;
					v < y.length && (y[v++] = f);
					const m = Vt(l[3 * f] - s), b = Vt(l[3 * f + 1] - c), w = Vt(l[3 * f + 2] - h), A = Qt(m, b, w);
					if (A <= Yt) continue;
					const k = Vt(Vt(Vt(Vt(M * m) + Vt(d * b)) + Vt(g * w)) / A);
					if (!(k <= 0 || k >= 1) && Qt(Vt(M - Vt(k * m)), Vt(d - Vt(k * b)), Vt(g - Vt(k * w))) <= u) {
						if (3 === N) {
							p.fill(4294967294);
							break t;
						}
						if (p[N++] = t * n + e, !i) break t;
					}
				}
				f[3 * x] = p[0], f[3 * x + 1] = p[1], f[3 * x + 2] = p[2];
			}
			return f;
		}(e, r, o, n, this.ink, i, a), p = new Uint8Array(r * o);
		for (let M = 0; M < p.length; M++) p[M] = 4294967295 === y[3 * M] ? 1 : 0;
		const x = t.scale;
		this.fitter = {
			rgb: e,
			w: r,
			h: o,
			sigmaNoise: i,
			lambda: c,
			pure: p,
			partner: y,
			gradients: t.gradients,
			minPixels: 16 * x * x,
			search: t.search
		};
	}
	get count() {
		return this.buf.length;
	}
	members(t) {
		return this.buf[t].subarray(0, this.size[t]);
	}
	absorb(t, n) {
		const e = this.members(n);
		for (let o = 0; o < e.length; o++) this.group[e[o]] = t;
		const r = this.size[t] + e.length;
		if (r > this.buf[t].length) {
			const n = new Int32Array(Math.max(r, 2 * this.buf[t].length));
			n.set(this.members(t), 0), this.buf[t] = n;
		}
		this.buf[t].set(e, this.size[t]), this.size[t] = r, this.buf[n] = Wt, this.size[n] = 0;
	}
	apply(t) {
		for (let n = 0; n + 1 < t.length; n += 2) this.absorb(t[n], t[n + 1]);
	}
	fit(t, n, e) {
		const { rgb: r, w: o, h: s, sigmaNoise: i, lambda: c, pure: a, partner: l, gradients: h, minPixels: u } = this.fitter, f = this.group, y = (e) => f[e] === t || f[e] === n;
		return function(t, n, e, r, o, s, i, c, a, l = !0, h = 16, u = Ot) {
			const f = r.length + o.length, y = function(t, n) {
				const e = t.length, r = e + n.length, o = r <= 65536 ? 1 : Math.floor(r / 65536), s = new Int32Array(Math.ceil(r / o));
				let i = 0;
				for (let c = 0; c < r; c += o) s[i++] = c < e ? t[c] : n[c - e];
				return s;
			}(r, o), p = function(t) {
				let n = 0;
				for (let e = 1; e < t.length; e++) t[e].cost < t[n].cost && (n = e);
				return t[n];
			}(function(t, n, e, r, o, s, i, c, a = !0, l = 16, h = Ot) {
				if (0 === r.length) return [E([
					0,
					0,
					0
				], c)];
				let u;
				const f = U(t, n, e, r, o, s, !0);
				if (f.n > 0) u = Tt(f, n, a, i, c, l, h);
				else {
					const a = U(t, n, e, r, o, s, !1);
					u = a.n > 0 ? Tt(a, n, !1, i, c) : Tt(U(t, n, e, r, o, null, !1), n, !1, i, c);
				}
				return u.map((t) => {
					return {
						model: (n = t.model, function(t, n) {
							return "flat" === t.kind ? t : "linear" === t.kind ? {
								...t,
								p0: [t.p0[0] + n, t.p0[1] + n],
								p1: [t.p1[0] + n, t.p1[1] + n]
							} : {
								...t,
								c: [t.c[0] + n, t.c[1] + n]
							};
						}(n, .5)),
						chi2: t.chi2,
						params: t.params,
						cost: t.cost
					};
					var n;
				});
			}(t, n, e, y, s, i, c, a, l, h, u));
			if (y.length >= f) return p;
			const x = f / y.length, M = p.cost - .5 * p.chi2, d = p.chi2 * x;
			return {
				model: p.model,
				params: p.params,
				chi2: d,
				cost: M + .5 * d
			};
		}(r, o, s, this.members(t), t === n ? Wt : this.members(n), y, (t) => 1 === a[t] || e && function(t, n, e) {
			if (4294967294 === t[3 * n]) return !1;
			for (let r = 0; r < 3; r++) {
				const o = t[3 * n + r];
				if (4294967295 === o) break;
				if (!e(o)) return !1;
			}
			return !0;
		}(l, t, y), i, c, h, u, this.fitter.search);
	}
};
const Kt = Math.fround, Ht = (Kt(.999), Kt(.02), Kt(.5), Kt(.05), Kt(.995), Kt(.005), Kt(.5), Kt(.4), Kt(.8), Math.fround), tn = (Ht(1 + (Ht(.02), Ht(.004), Ht(.012), Ht(1.6), Ht(.04), Ht(.12), Ht(.02), Ht(1e-9), Ht(1e-12), Ht(.15))), Math.fround), nn = (tn(.98), tn(.05), [
	[1, 0],
	[0, 1],
	[-1, 0],
	[0, -1]
]);
function en(t) {
	const n = t.length >> 1, e = t[0], r = t[1], o = new Float64Array(n + 1), s = new Float64Array(n + 1), i = new Float64Array(n + 1), c = new Float64Array(n + 1), a = new Float64Array(n + 1);
	for (let l = 0; l < n; l++) {
		const n = t[2 * l] - e, h = t[2 * l + 1] - r;
		o[l + 1] = o[l] + n, s[l + 1] = s[l] + h, i[l + 1] = i[l] + n * n, c[l + 1] = c[l] + n * h, a[l + 1] = a[l] + h * h;
	}
	return {
		x: o,
		y: s,
		x2: i,
		xy: c,
		y2: a,
		ox: e,
		oy: r
	};
}
function rn(t, n, e, r) {
	const { x: o, y: s, x2: i, xy: c, y2: a, ox: l, oy: h } = n, u = r + 1 - e, f = o[r + 1] - o[e], y = s[r + 1] - s[e], p = i[r + 1] - i[e], x = c[r + 1] - c[e], M = a[r + 1] - a[e], d = (t[2 * e] + t[2 * r]) / 2 - l, g = (t[2 * e + 1] + t[2 * r + 1]) / 2 - h, m = t[2 * r] - t[2 * e], b = t[2 * r + 1] - t[2 * e + 1], w = b * b * ((p - 2 * f * d) / u + d * d) - 2 * m * b * ((x - f * g - y * d) / u + d * g) + m * m * ((M - 2 * y * g) / u + g * g);
	return Math.sqrt(Math.max(0, w));
}
function on(t, n, e, r) {
	const { x: o, y: s, x2: i, xy: c, y2: a, ox: l, oy: h } = n, u = r + 1 - e, f = (o[r + 1] - o[e]) / u, y = (s[r + 1] - s[e]) / u, p = (i[r + 1] - i[e]) / u - f * f, x = (c[r + 1] - c[e]) / u - f * y, M = (a[r + 1] - a[e]) / u - y * y, d = (p + M + Math.sqrt((p - M) * (p - M) + 4 * x * x)) / 2;
	let g = 0, m = 0;
	Math.abs(p - d) >= Math.abs(M - d) ? (g = -x, m = p - d) : (g = M - d, m = -x);
	const b = Math.hypot(g, m);
	if (b < 1e-12) {
		g = t[2 * r] - t[2 * e], m = t[2 * r + 1] - t[2 * e + 1];
		const n = Math.hypot(g, m);
		return n < 1e-12 ? {
			cx: f + l,
			cy: y + h,
			dx: 1,
			dy: 0
		} : {
			cx: f + l,
			cy: y + h,
			dx: g / n,
			dy: m / n
		};
	}
	return {
		cx: f + l,
		cy: y + h,
		dx: g / b,
		dy: m / b
	};
}
function sn(t, n, e, r) {
	const o = -e, s = -(r * t + o * n);
	return [
		r * r,
		r * o,
		r * s,
		r * o,
		o * o,
		o * s,
		r * s,
		o * s,
		s * s
	];
}
function cn(t, n) {
	const e = new Array(9);
	for (let r = 0; r < 9; r++) e[r] = t[r] + n[r];
	return e;
}
function an(t, n, e) {
	return t[0] * n * n + (t[1] + t[3]) * n * e + t[4] * e * e + (t[2] + t[6]) * n + (t[5] + t[7]) * e + t[8];
}
function ln(t, n, e, r, o) {
	const s = e.length, i = new Array(2 * s), c = s - 1, a = new Array(c);
	for (let h = 0; h < c; h++) {
		const { cx: r, cy: o, dx: s, dy: i } = on(t, n, e[h], e[h + 1]);
		a[h] = sn(r, o, s, i);
	}
	const l = (t, n = 1 / 0) => void 0 !== o && (t <= 0 || t >= n);
	for (let h = 0; h < s; h++) {
		const n = t[2 * e[h]], s = t[2 * e[h] + 1];
		let u = null, f = null;
		if (h > 0 ? u = a[h - 1] : r && (u = a[c - 1]), h < c ? f = a[h] : r && (f = a[0]), !u || !f) {
			i[2 * h] = n, i[2 * h + 1] = s;
			continue;
		}
		const y = cn(u, f), p = l(n, o?.width), x = l(s, o?.height), M = p || x ? 1 : .5, [d, g] = hn(y, n, s, p ? 0 : M, x ? 0 : M);
		i[2 * h] = d, i[2 * h + 1] = g;
	}
	return r && (i[2 * (s - 1)] = i[0], i[2 * (s - 1) + 1] = i[1]), i;
}
function hn(t, n, e, r, o) {
	const s = 2 * t[0], i = t[1] + t[3], c = t[2] + t[6], a = i, l = 2 * t[4], h = t[5] + t[7], u = s * l - i * a;
	if (Math.abs(u) > 1e-9) {
		const t = (-c * l + h * i) / u, f = (-s * h + c * a) / u;
		if (Math.abs(t - n) <= r && Math.abs(f - e) <= o) return [t, f];
	}
	let f = n, y = e, p = an(t, n, e);
	const x = (n, e) => {
		const r = an(t, n, e);
		r < p && (p = r, f = n, y = e);
	};
	for (const M of [n - r, n + r]) Math.abs(l) > 1e-12 && x(M, un((-i * M - h) / l, e - o, e + o)), x(M, e - o), x(M, e + o);
	for (const M of [e - o, e + o]) Math.abs(s) > 1e-12 && x(un((-a * M - c) / s, n - r, n + r), M), x(n - r, M), x(n + r, M);
	return [f, y];
}
function un(t, n, e) {
	return t < n ? n : t > e ? e : t;
}
function fn(t, n) {
	const e = t.length >> 1;
	if (e <= 2) return 2 === e ? [0, 1] : [0];
	const r = function(t) {
		const n = t.length >> 1, e = (n) => t[2 * n], r = (n) => t[2 * n + 1], o = new Int8Array(Math.max(0, n - 1));
		for (let u = 0; u < n - 1; u++) o[u] = yn(e(u + 1) - e(u), r(u + 1) - r(u));
		const s = new Int32Array(Math.max(0, n - 1));
		if (n >= 2) {
			s[n - 2] = n - 1;
			for (let t = n - 3; t >= 0; t--) s[t] = o[t + 1] !== o[t] ? t + 1 : s[t + 1];
		}
		const i = new Int32Array(n);
		i[n - 1] = n - 1;
		const c = /* @__PURE__ */ new Int32Array(4);
		for (let u = n - 2; u >= 0; u--) {
			c[0] = c[1] = c[2] = c[3] = 0, c[o[u]]++;
			let t = 0, a = 0, l = 0, h = 0, f = u, y = s[u], p = !1, x = !1;
			for (;;) {
				if (c[yn(Math.sign(e(y) - e(f)), Math.sign(r(y) - r(f)))]++, 0 !== c[0] && 0 !== c[1] && 0 !== c[2] && 0 !== c[3]) {
					i[u] = f, p = !0;
					break;
				}
				const o = e(y) - e(u), M = r(y) - r(u);
				if (t * M - a * o < 0 || l * M - h * o > 0) {
					x = !0;
					break;
				}
				if (Math.abs(o) > 1 || Math.abs(M) > 1) {
					const n = o + (M >= 0 && (M > 0 || o < 0) ? 1 : -1), e = M + (o <= 0 && (o < 0 || M < 0) ? 1 : -1);
					t * e - a * n >= 0 && (t = n, a = e);
					const r = o + (M <= 0 && (M < 0 || o < 0) ? 1 : -1), s = M + (o >= 0 && (o > 0 || M < 0) ? 1 : -1);
					l * s - h * r <= 0 && (l = r, h = s);
				}
				if (f = y, f === n - 1) {
					i[u] = n - 1, p = !0;
					break;
				}
				y = s[f];
			}
			if (!p && x) {
				const o = Math.sign(e(y) - e(f)), s = Math.sign(r(y) - r(f)), c = e(f) - e(u), p = r(f) - r(u), x = t * p - a * c, M = t * s - a * o, d = l * p - h * c, g = l * s - h * o;
				let m = 1e7;
				M < 0 && (m = Math.floor(x / -M)), g > 0 && (m = Math.min(m, Math.floor(-d / g))), i[u] = Math.min(n - 1, Math.max(f, f + m));
			}
		}
		const a = new Int32Array(n);
		a[n - 1] = n - 1;
		let l = i[n - 1];
		for (let u = n - 2; u >= 0; u--) i[u] >= u + 1 && i[u] <= l && (l = i[u]), a[u] = l;
		const h = new Int32Array(n);
		for (let u = 0; u < n; u++) {
			const t = 0 === u ? a[0] : a[u - 1];
			h[u] = t >= n - 1 ? n - 1 : Math.min(n - 1, Math.max(u + 1, t - 1));
		}
		return h[n - 1] = n - 1, h;
	}(t);
	if (n) for (let p = 0; p < e; p++) r[p] = Math.min(r[p], n[p]);
	const o = en(t);
	let s = 0;
	{
		let t = 0;
		for (; t < e - 1;) t = r[t], s++;
	}
	const i = new Int32Array(s + 1);
	{
		let t = 0;
		for (let n = 1; n <= s; n++) t = r[t], i[n] = t;
	}
	const c = new Int32Array(e);
	{
		let t = 0;
		for (let n = 1; n < e; n++) {
			for (; r[t] < n;) t++;
			c[n] = t;
		}
	}
	const a = new Int32Array(s + 1);
	a[s] = e - 1;
	for (let p = s - 1; p >= 0; p--) a[p] = c[a[p + 1]];
	let l = new Float64Array(e).fill(1 / 0), h = new Float64Array(e).fill(1 / 0);
	l[0] = 0;
	const u = [];
	for (let p = 1; p <= s; p++) {
		const n = a[p], c = p === s ? e - 1 : i[p], f = a[p - 1], y = i[p - 1], x = new Int32Array(c - n + 1).fill(-1);
		h.fill(1 / 0, n, c + 1);
		for (let i = Math.max(n, p === s ? e - 1 : n); i <= c; i++) {
			let e = 1 / 0, s = -1;
			const c = Math.min(y, i - 1);
			for (let n = f; n <= c; n++) {
				if (r[n] < i) continue;
				const c = l[n];
				if (c === 1 / 0) continue;
				const a = c + rn(t, o, n, i);
				a < e && (e = a, s = n);
			}
			h[i] = e, x[i - n] = s;
		}
		u.push(x);
		const M = l;
		l = h, h = M;
	}
	const f = [e - 1];
	let y = e - 1;
	for (let p = s; p >= 1; p--) {
		const t = a[p], n = u[p - 1][y - t];
		if (n < 0) {
			f.push(0);
			break;
		}
		f.push(n), y = n;
	}
	return f.reverse(), 0 !== f[0] && f.unshift(0), f;
}
function yn(t, n) {
	return (3 + 3 * Math.sign(t) + Math.sign(n)) / 2;
}
function pn(t) {
	let n = 0;
	for (let e = 2; e + 1 < t.length; e += 2) {
		const r = Math.hypot(t[e] - t[e - 2], t[e + 1] - t[e - 1]);
		r > n && (n = r);
	}
	return n;
}
const xn = .4999, Mn = .03, dn = .97, gn = Math.cos(Math.PI / 4), mn = 1e-6;
function bn(t, n, e, r, o) {
	const s = n.width, i = n.height, c = "data" in n ? n.data : null, a = null === c ? n : void 0, l = a?.uncertainty?.bind(a), h = a?.along?.bind(a), u = a?.underlaid?.bind(a), f = l ? {
		uncertainty: l,
		along: h,
		sigma: NaN,
		refused: !1,
		beyond: !1
	} : void 0, y = (t, e) => {
		const r = t < 0 ? 0 : t >= s ? s - 1 : t, o = e < 0 ? 0 : e >= i ? i - 1 : e;
		return null !== c ? c[o * s + r] : n.at(r, o);
	}, p = (t, n) => {
		const e = t - .5, r = n - .5, o = Math.floor(e), s = Math.floor(r), i = e - o, c = r - s, a = y(o, s) * (1 - i) * (1 - c) + y(o + 1, s) * i * (1 - c) + y(o, s + 1) * (1 - i) * c + y(o + 1, s + 1) * i * c + .5;
		return a < 0 ? 0 : a > 1 ? 1 : a;
	}, x = t.length >> 1, M = x > 2 && t[0] === t[2 * (x - 1)] && t[1] === t[2 * (x - 1) + 1], d = M ? x - 1 : x, g = (t) => M ? (t % d + d) % d : t < 0 ? 0 : t >= x ? x - 1 : t, m = e && e.length >= 2 ? new Int32Array(x) : null, b = [];
	if (null !== m && e) {
		const n = e.length - 1;
		for (let r = 0; r < n; r++) {
			const n = e[r], o = e[r + 1], s = t[2 * o] - t[2 * n], i = t[2 * o + 1] - t[2 * n + 1], c = Math.hypot(s, i) || 1;
			b.push(s / c, i / c);
			for (let t = n; t < o && t < x; t++) m[t] = r;
		}
		for (let t = e[n]; t < x; t++) m[t] = n - 1;
	}
	const w = b.length >> 1, A = (t) => {
		const n = 0 === t ? M ? w - 1 : -1 : t - 1, e = t === w ? M ? 0 : -1 : t;
		if (n < 0 || e < 0) return null;
		const r = b[2 * n], o = b[2 * n + 1], s = b[2 * e], i = b[2 * e + 1];
		if (r * s + o * i < gn) return null;
		const c = r + s, a = o + i, l = Math.hypot(c, a);
		return l < 1e-12 ? null : [c / l, a / l];
	}, k = (t, n, e) => {
		const r = e[t], o = b[2 * r], s = b[2 * r + 1];
		if (w < 2) return [o, s];
		const i = n[r], c = n[r + 1], a = c > i ? (t - i) / (c - i) : 0, l = A(r) ?? [o, s], h = A(r + 1) ?? [o, s], u = Math.atan2(l[1], l[0]);
		let f = Math.atan2(h[1], h[0]) - u;
		for (; f > Math.PI;) f -= 2 * Math.PI;
		for (; f < -Math.PI;) f += 2 * Math.PI;
		const y = u + f * a;
		return [Math.cos(y), Math.sin(y)];
	}, F = new Array(t.length);
	o && (o.length = x);
	const v = new Uint8Array(x), N = new Uint8Array(x), I = new Uint8Array(x);
	let P = !1;
	for (let q = 0; q < x; q++) {
		const n = t[2 * q], c = t[2 * q + 1];
		if (F[2 * q] = n, F[2 * q + 1] = c, o && (o[q] = NaN), n <= 0 || c <= 0 || n >= s || c >= i) continue;
		let a, l;
		if (null !== m && e) [a, l] = k(q, e, m);
		else {
			const n = g(q - 1), e = g(q + 1);
			a = t[2 * e] - t[2 * n], l = t[2 * e + 1] - t[2 * n + 1];
		}
		const h = Math.hypot(a, l);
		if (h < 1e-9) continue;
		const y = -l / h, x = a / h;
		f && (f.sigma = NaN, f.refused = !1, f.beyond = !1);
		const M = kn(p, n, c, y, x, s, i, f);
		if (o && f && (null !== M && 0 !== M || f.refused) && (o[q] = f.sigma), f?.beyond && (v[q] = 1, P = !0), f?.refused && (N[q] = 1), u) {
			const t = Math.round(n - .5 * y - .5), e = Math.round(c - .5 * x - .5);
			t >= 0 && e >= 0 && t < s && e < i && u(t, e) && (I[q] = 1);
		}
		const b = r ? r[q % d] : 0;
		if (null === M && 0 === b) continue;
		const w = (M ?? 0) + b;
		F[2 * q] = n + y * w, F[2 * q + 1] = c + x * w;
	}
	if (o && e && P) {
		const n = new Uint8Array(x);
		for (const t of e) t < x && (n[t] = 1);
		const r = (n) => F[2 * n] !== t[2 * n] || F[2 * n + 1] !== t[2 * n + 1], s = (t) => r(t) && o[t] < .5, i = new Float64Array(x).fill(NaN);
		for (let t = 0; t < x; t++) {
			if (!r(t) || !Number.isNaN(o[t])) continue;
			let n = -1;
			for (let r = 1; r <= 4 && n < 0; r++) s(g(t - r)) && (n = g(t - r));
			let e = -1;
			for (let r = 1; r <= 4 && e < 0; r++) s(g(t + r)) && (e = g(t + r));
			if (n < 0 || e < 0 || n === e) continue;
			const c = F[2 * e] - F[2 * n], a = F[2 * e + 1] - F[2 * n + 1], l = Math.hypot(c, a);
			if (l < 1e-9) continue;
			const h = ((F[2 * t] - F[2 * n]) * a - (F[2 * t + 1] - F[2 * n + 1]) * c) / l;
			Math.abs(h) <= .5 && (i[t] = Math.max(o[n], o[e], Math.abs(h)));
		}
		const c = (t) => s(t) || !Number.isNaN(i[t]), a = (t) => 0 === n[t] && !r(t) && (1 === v[t] || 1 === N[t]), l = (t, n) => {
			for (let e = 1; e <= 4; e++) {
				const r = g(t + n * e);
				if (c(r)) return r;
			}
			return -1;
		}, h = (t, n) => {
			const e = l(t, -1), r = l(n, 1);
			if (e < 0 || r < 0) return !1;
			const o = F[2 * n] - F[2 * t], s = F[2 * n + 1] - F[2 * t + 1], i = Math.hypot(o, s);
			if (i < 1e-9) return !1;
			const c = (n) => Math.abs((F[2 * n] - F[2 * t]) * s - (F[2 * n + 1] - F[2 * t + 1]) * o) / i;
			return c(e) <= .5 && c(r) <= .5;
		}, u = [], f = /* @__PURE__ */ new Set();
		for (let t = 0; t < x; t++) {
			if (0 === v[t] || 1 === n[t]) continue;
			let e = 0;
			for (; e < 7 && a(g(t - e - 1));) e++;
			let r = 0;
			for (; r < 7 && a(g(t + r + 1));) r++;
			const o = g(t - e - 1), i = g(t + r + 1);
			if (!(e + r >= 7)) {
				if (e + r >= 3 || !s(o) || !s(i)) {
					if (1 === I[t] || !c(o) || !c(i)) continue;
					if (e + r >= 3 && !h(o, i)) continue;
				}
				u.push(t), f.add(o), f.add(i);
			}
		}
		for (const t of f) Number.isNaN(i[t]) || (o[t] = i[t]);
		for (const t of u) o[t] = 1;
		for (let t = 0; t < x; t++) 1 !== v[t] || o[t] >= .5 || (o[t] = .5);
	}
	return F;
}
function wn(t) {
	let n = !1, e = !1;
	for (const r of t) r < .5 ? n = !0 : r > .5 && (e = !0);
	return n && e;
}
function An(t, n, e) {
	const r = t >= .5 ? t : 1 - t;
	return (t >= .5 ? 1 : -1) * (r - .5 <= .5 * (n - e) / n ? (r - .5) * n : .5 * (n + e) - Math.sqrt(Math.max(0, 2 * n * e * (1 - r))));
}
function kn(t, n, e, r, o, s, i, c) {
	const a = Math.abs(r), l = Math.abs(o), h = a >= l ? a : l, u = a >= l ? l : a, f = [], y = [], p = [];
	for (const I of [
		-1,
		-.5,
		0,
		.5,
		1
	]) {
		const c = Math.round(n + r * I + mn * r * Math.sign(I) - .5), a = Math.round(e + o * I + mn * o * Math.sign(I) - .5);
		if (c < 0 || a < 0 || c >= s || a >= i) continue;
		const l = c + .5, h = a + .5, u = (l - n) * r + (h - e) * o;
		let x = !1;
		for (let t = 0; t < f.length; t++) Math.abs(f[t] - u) < 1e-9 && (x = !0);
		x || (f.push(u), y.push(t(l, h)), p.push(c, a));
	}
	const x = f.map((t, n) => n).toSorted((t, n) => f[t] - f[n]), M = x.map((t) => f[t]), d = x.map((t) => y[t]), g = M.length;
	if (g < 2) return null;
	let m = !1;
	for (const I of d) I > Mn && I < dn && (m = !0);
	if (!m) return null;
	let b = 0;
	if (M[g - 1] > M[0] && Math.abs(d[g - 1] - d[0]) > .05 && (b = Math.sign(d[g - 1] - d[0])), c && !function(t, n, e, r, o, s) {
		t.sigma = NaN;
		let i = -1, c = -1;
		for (let M = 0; M < r.length; M++) r[M] < 0 ? i = M : r[M] > 0 && c < 0 && (c = M);
		if (i < 0 || c < 0) return !0;
		const a = t.uncertainty(o[2 * s[i]], o[2 * s[i] + 1]), l = t.uncertainty(o[2 * s[c]], o[2 * s[c] + 1]);
		if (Number.isNaN(a) || Number.isNaN(l)) return !0;
		const h = Math.abs(e[c] - e[i]) / (r[c] - r[i]);
		t.sigma = Math.min(function(t, n, e = .05) {
			const r = n <= 1e-6 ? 4 : t / n;
			return Math.min(Math.max(Math.hypot(r, e), .001), 4);
		}(Math.max(a, l), h), 2);
		const u = e[i] > Mn && e[i] < dn, f = e[c] > Mn && e[c] < dn;
		if (!u || !f || (e[i] - .5) * (e[c] - .5) <= 0) return !0;
		const y = e[i] < .5 ? e[c] >= e[i] : e[c] <= e[i], p = y ? c : i;
		for (let M = y ? c + 1 : i - 1; M >= 0 && M < r.length; M += y ? 1 : -1) if (!Number.isNaN(t.uncertainty(o[2 * s[M]], o[2 * s[M] + 1])) && (e[M] - .5) * (e[p] - .5) <= 0) return !0;
		if (t.along) {
			const i = o[2 * s[p]], c = o[2 * s[p] + 1], a = r[p] + (y ? 1 : -1), l = Math.round(n.px + n.nx * a - .5), h = Math.round(n.py + n.ny * a - .5);
			if ((l !== i || h !== c) && l >= 0 && h >= 0 && l < n.w && h < n.h && (t.along(l, h, i, c) + .5 - .5) * (e[p] - .5) <= 0) return !0;
		}
		const x = Math.abs(.5 - .5 * (e[i] + e[c])) / Math.max(h, 1e-6);
		return t.sigma = Math.min(Math.hypot(x, t.sigma), 1), t.refused = !0, !1;
	}(c, {
		px: n,
		py: e,
		nx: r,
		ny: o,
		w: s,
		h: i
	}, d, M, p, x)) return null;
	if (c?.along && wn(d)) {
		const t = function(t, n, e, r) {
			const o = t.along;
			if (!o) return null;
			const s = (t) => [e[2 * r[t]], e[2 * r[t] + 1]], i = (n) => !Number.isNaN(t.uncertainty(...s(n))), c = n.slice();
			let a = !1;
			for (let l = 0; l < n.length; l++) {
				if (i(l)) continue;
				const t = l > 0 && i(l - 1) ? l - 1 : l + 1 < n.length && i(l + 1) ? l + 1 : -1;
				if (t < 0) continue;
				const e = o(...s(l), ...s(t));
				if (Number.isNaN(e)) continue;
				const r = e + .5;
				c[l] = r < 0 ? 0 : r > 1 ? 1 : r, a = !0;
			}
			return a ? c : null;
		}(c, d, p, x);
		if (t && !wn(t)) return c.beyond = !0, null;
	}
	const w = (t) => t > Mn && t < dn;
	let A = null;
	if (0 !== b) for (let I = 0; I < g - 1; I++) {
		const t = d[I], n = d[I + 1];
		if ((t - .5) * (n - .5) <= 0 && Math.abs(n - t) > 1e-9) {
			A = w(t) && w(n) ? M[I] + (M[I + 1] - M[I]) * (.5 - t) / (n - t) : w(t) ? M[I] - b * An(t, h, u) : w(n) ? M[I + 1] - b * An(n, h, u) : .5 * (M[I] + M[I + 1]);
			break;
		}
	}
	let k = !0, F = !0;
	for (let I = 1; I < g; I++) d[I] < d[I - 1] - .05 && (k = !1), d[I] > d[I - 1] + .05 && (F = !1);
	let v = 1, N = 0;
	for (const I of d) I < v && (v = I), I > N && (N = I);
	if (!(g >= 3 && (k || F) && v < .12 && N > .88)) {
		A = null;
		let s = -1, i = -1;
		for (let t = 0; t < g; t++) M[t] < 0 ? s = t : i < 0 && (i = t);
		const c = s >= 0 && i >= 0 && Math.abs(d[i] - d[s]) > .05 ? Math.sign(d[i] - d[s]) : 0, a = 9;
		let l = 0, h = 0, u = !1;
		for (let f = 0; f <= a; f++) {
			const s = 2 * f / a - 1, i = t(n + r * s, e + o * s);
			if (u && (h - .5) * (i - .5) <= 0 && Math.abs(i - h) > 1e-9 && (0 === c || Math.sign(i - h) === c)) {
				const t = l + (s - l) * (.5 - h) / (i - h);
				(null === A || Math.abs(t) < Math.abs(A)) && (A = t);
			}
			l = s, h = i, u = !0;
		}
	}
	return null === A ? (c && (c.beyond = d.every((t) => t < .5) || d.every((t) => t > .5)), null) : A > 1 ? 1 : A < -1 ? -1 : A;
}
const Fn = /* @__PURE__ */ new WeakMap();
function vn(t, n, e, r, o) {
	const s = e[r] - e[o], i = e[r + 1] - e[o + 1], c = e[r + 2] - e[o + 2], a = s * s + i * i + c * c;
	if (a < 1) return -1;
	const l = ((t[n] - e[o]) * s + (t[n + 1] - e[o + 1]) * i + (t[n + 2] - e[o + 2]) * c) / a;
	return l < 0 ? 0 : l > 1 ? 1 : l;
}
function Nn(t) {
	if (!("data" in t)) return t;
	const { width: n, height: e, data: r } = t;
	return {
		width: n,
		height: e,
		at: (t, e) => r[e * n + t]
	};
}
const In = 1.5;
function Pn(t, n) {
	const e = t.length >> 1;
	let r = 0;
	for (let c = 0; c < e; c++) {
		const n = (c + 1) % e;
		r += t[2 * c] * t[2 * n + 1] - t[2 * n] * t[2 * c + 1];
	}
	const o = (t, e) => n.at(t < 0 ? 0 : t >= n.width ? n.width - 1 : t, e < 0 ? 0 : e >= n.height ? n.height - 1 : e), s = r > 0;
	let i = 0;
	for (let c = 0; c < e; c++) {
		const n = t[2 * c], r = t[2 * c + 1], a = (c + 1) % e, l = Math.sign(t[2 * a] - n), h = Math.sign(t[2 * a + 1] - r), u = Math.abs(t[2 * a] - n) + Math.abs(t[2 * a + 1] - r);
		for (let t = 0; t < u; t++) {
			const e = n + l * t, c = r + h * t;
			let a, u, f, y;
			[a, u, f, y] = l > 0 ? [
				e,
				c,
				e,
				c - 1
			] : l < 0 ? [
				e - 1,
				c - 1,
				e - 1,
				c
			] : h > 0 ? [
				e - 1,
				c,
				e,
				c
			] : [
				e,
				c - 1,
				e - 1,
				c - 1
			];
			const p = o(a, u) - o(f, y);
			i += s ? p : -p;
		}
	}
	return i < 0 ? -1 : 1;
}
function qn(t, n, e, r, o) {
	const s = new Float32Array(r * o), i = new Int32Array(r * o);
	let c = new Int32Array(r * o), a = 0;
	for (let u = 0; u < r * o; u++) {
		const o = n + u % r, l = e + Math.floor(u / r);
		s[u] = t.at(o, l);
		const h = !Number.isNaN(t.uncertainty?.(o, l) ?? 0);
		i[u] = h ? u : -1, h && (c[a++] = u);
	}
	if (!t.along) return s;
	const l = new Int32Array(r * o).fill(-1);
	let h = new Int32Array(r * o);
	for (let u = 1; u <= 3 && a > 0; u++) {
		let u = 0;
		for (let t = 0; t < a; t++) {
			const n = c[t], e = n % r, a = (n - e) / r;
			for (let t = Math.max(0, a - 1); t <= Math.min(o - 1, a + 1); t++) for (let o = Math.max(0, e - 1); o <= Math.min(r - 1, e + 1); o++) {
				const e = t * r + o;
				if (!(i[e] >= 0)) {
					if (l[e] < 0) h[u++] = e;
					else if (Math.abs(s[n] - s[e]) <= Math.abs(s[l[e]] - s[e])) continue;
					l[e] = n;
				}
			}
		}
		a = 0;
		for (let o = 0; o < u; o++) {
			const c = h[o], u = i[l[c]], f = Math.abs(s[l[c]] - s[c]);
			l[c] = -1;
			const y = n + c % r, p = e + Math.floor(c / r), x = n + u % r, M = e + Math.floor(u / r);
			if (t.blends && !t.blends(y, p, x, M)) continue;
			const d = t.along(y, p, x, M);
			Number.isNaN(d) || Math.abs(d - s[c]) > f || (i[c] = u, s[c] = d, h[a++] = c);
		}
		[c, h] = [h, c];
	}
	return s;
}
function Ln(t, n, e, r, o, s, i, c, a) {
	const l = c - s, h = a - i, u = new Uint8Array(l * h);
	let f = !1;
	const y = Math.min(t.length >> 1, n.length >> 1);
	for (let p = 0; p < y; p++) {
		const r = n[2 * p], o = n[2 * p + 1], y = Math.max(s - r, r - c, i - o, o - a) - In;
		if (y > e) {
			p += Math.floor(y / e) - 1;
			continue;
		}
		if (r === t[2 * p] && o === t[2 * p + 1]) continue;
		const x = Math.max(0, Math.ceil(r - In - .5) - s), M = Math.min(l - 1, Math.floor(r + In - .5) - s), d = Math.max(0, Math.ceil(o - In - .5) - i), g = Math.min(h - 1, Math.floor(o + In - .5) - i);
		for (let t = d; t <= g; t++) for (let n = x; n <= M; n++) Math.hypot(s + n + .5 - r, i + t + .5 - o) <= In && (u[t * l + n] = 1, f = !0);
	}
	if (f) return {
		x0: s,
		y0: i,
		w: l,
		h,
		data: qn(r, s, i, l, h).map((t) => {
			return (n = .5 + o * t) < 0 ? 0 : n > 1 ? 1 : n;
			var n;
		}),
		weight: u
	};
}
function Sn(t, n) {
	const { w: e, h: r, data: o, weight: s } = n, i = Cn(t, n);
	let c = 0;
	for (let a = 0; a < e * r; a++) {
		if (0 === s[a]) continue;
		const t = i[a] - o[a];
		c += t * t;
	}
	return c;
}
function Cn(t, n) {
	const { x0: e, y0: r, w: o, h: s } = n, i = n.unit ?? 1, c = [], a = r / i, l = (r + s) / i;
	let h = 0, u = 0, f = 0, y = 0;
	const p = (t, n) => {
		n !== u && Math.max(n, u) >= a && Math.min(n, u) <= l && c.push(h * i - e, u * i - r, t * i - e, n * i - r), h = t, u = n;
	};
	for (const d of t) if ("M" === d.type) p(f, y), h = f = d.x, u = y = d.y;
	else if ("L" === d.type || "A" === d.type) p(d.x, d.y);
	else if ("C" === d.type) {
		const t = h, n = u;
		for (let e = 1; e <= 16; e++) {
			const r = e / 16, o = 1 - r, s = o * o * o, i = 3 * o * o * r, c = 3 * o * r * r, a = r * r * r;
			p(s * t + i * d.x1 + c * d.x2 + a * d.x, s * n + i * d.y1 + c * d.y2 + a * d.y);
		}
	} else if ("Q" === d.type) {
		const t = h, n = u;
		for (let e = 1; e <= 16; e++) {
			const r = e / 16, o = 1 - r;
			p(o * o * t + 2 * o * r * d.x1 + r * r * d.x, o * o * n + 2 * o * r * d.y1 + r * r * d.y);
		}
	} else p(f, y);
	p(f, y);
	const x = new Float64Array(o * s), M = [];
	for (let d = 0; d < 16 * s; d++) {
		const t = (d + .5) / 16;
		M.length = 0;
		for (let e = 0; e < c.length; e += 4) {
			const n = c[e + 1], r = c[e + 3];
			if (n <= t != r <= t) {
				const o = c[e];
				M.push(o + (t - n) * (c[e + 2] - o) / (r - n));
			}
		}
		if (M.length < 2) continue;
		M.sort((t, n) => t - n);
		const n = Math.floor(t) * o;
		for (let e = 0; e + 1 < M.length; e += 2) {
			const t = Math.max(0, M[e]), r = Math.min(o, M[e + 1]);
			for (let e = Math.floor(t); e < r; e++) {
				const o = Math.min(r, e + 1) - Math.max(t, e);
				o > 0 && (x[n + e] += o / 16);
			}
		}
	}
	return x;
}
function En(t) {
	const n = 1 - t;
	return n * n * n;
}
function $n(t) {
	const n = 1 - t;
	return 3 * t * n * n;
}
function zn(t) {
	return 3 * t * t * (1 - t);
}
function Un(t) {
	return t * t * t;
}
function On(t, n, e, r, o, s, i, c) {
	const a = t[2 * n], l = t[2 * n + 1], h = t[2 * e], u = t[2 * e + 1];
	let f = 0, y = 0, p = 0, x = 0, M = 0;
	for (let A = n; A <= e; A++) {
		const e = r[A - n], d = o * $n(e), g = s * $n(e), m = i * zn(e), b = c * zn(e);
		f += d * d + g * g, y += d * m + g * b, p += m * m + b * b;
		const w = t[2 * A] - (En(e) + $n(e)) * a - (zn(e) + Un(e)) * h, k = t[2 * A + 1] - (En(e) + $n(e)) * l - (zn(e) + Un(e)) * u;
		x += d * w + g * k, M += m * w + b * k;
	}
	const d = f * p - y * y;
	let g = 0, m = 0;
	Math.abs(d) > 1e-12 && (g = (x * p - M * y) / d, m = (f * M - y * x) / d);
	const b = Math.hypot(h - a, u - l), w = 1e-6 * b;
	return (g < w || m < w) && (g = m = b / 3), {
		p0x: a,
		p0y: l,
		c1x: a + g * o,
		c1y: l + g * s,
		c2x: h + m * i,
		c2y: u + m * c,
		p3x: h,
		p3y: u
	};
}
function Rn(t, n, e, r) {
	const [o, s] = function(t, n) {
		return function(t, n, e, r, o, s, i, c, a) {
			const l = 1 - a, h = l * l * l, u = 3 * l * l * a, f = 3 * l * a * a, y = a * a * a;
			return [h * t + u * e + f * o + y * i, h * n + u * r + f * s + y * c];
		}(t.p0x, t.p0y, t.c1x, t.c1y, t.c2x, t.c2y, t.p3x, t.p3y, n);
	}(t, r), [i, c] = function(t, n) {
		const e = 1 - n, r = 3 * (t.c1x - t.p0x), o = 3 * (t.c1y - t.p0y), s = 3 * (t.c2x - t.c1x), i = 3 * (t.c2y - t.c1y);
		return [e * e * r + 2 * e * n * s + n * n * (3 * (t.p3x - t.c2x)), e * e * o + 2 * e * n * i + n * n * (3 * (t.p3y - t.c2y))];
	}(t, r), [a, l] = function(t, n) {
		const e = 6 * (t.c2x - 2 * t.c1x + t.p0x), r = 6 * (t.c2y - 2 * t.c1y + t.p0y);
		return [(1 - n) * e + n * (6 * (t.p3x - 2 * t.c2x + t.c1x)), (1 - n) * r + n * (6 * (t.p3y - 2 * t.c2y + t.c1y))];
	}(t, r), h = o - n, u = s - e, f = h * i + u * c, y = i * i + c * c + h * a + u * l;
	if (Math.abs(y) < 1e-12) return r;
	const p = r - f / y;
	return p < 0 ? 0 : p > 1 ? 1 : p;
}
function Tn(t, n, e, r, o, s, i, c) {
	const a = Math.abs(o - t) + Math.abs(s - n);
	let l;
	if (0 !== a) {
		const i = Math.abs((e - t) * (s - n) - (o - t) * (r - n)) / a;
		l = i > 1 ? 1 - 1 / i : 0, l /= .75;
	} else l = 4 / 3;
	return function(t, n, e, r, o, s, i, c, a) {
		return void 0 === a ? t >= n : !(Math.min(Math.hypot(e - o, r - s), Math.hypot(i - o, c - s)) < 1.5) && (function(t, n, e, r, o, s) {
			const i = t - e, c = n - r, a = o - e, l = s - r, h = Math.hypot(i, c), u = Math.hypot(a, l);
			if (0 === h || 0 === u) return 180;
			let f = (i * a + c * l) / (h * u);
			return f = f < -1 ? -1 : f > 1 ? 1 : f, 180 * Math.acos(f) / Math.PI;
		}(e, r, o, s, i, c) < a || t >= n);
	}(l, i, t, n, e, r, o, s, c);
}
const Xn = Object.freeze({
	cubicParams: 6,
	g1BreakDegrees: 10,
	arcParams: 5,
	cubicMaxTurnDegrees: 1 / 0
}), jn = Math.PI / 180;
let Bn = Xn;
function Zn() {
	return Bn.cubicParams;
}
function Dn() {
	return Bn.g1BreakDegrees * jn;
}
function Vn() {
	return Bn.arcParams;
}
function Yn() {
	return Bn.cubicMaxTurnDegrees * jn;
}
function Qn(t, n) {
	return n < 0 || Object.is(n, -0) ? -Math.abs(t) : Math.abs(t);
}
function _n(t) {
	return Number.isNaN(t) ? NaN : t < 0 || Object.is(t, -0) ? -1 : 1;
}
function Wn(t, n) {
	return Number.isNaN(t) ? n : Number.isNaN(n) || t >= n ? t : n;
}
function Gn(t, n) {
	return Number.isNaN(t) ? n : Number.isNaN(n) || t <= n ? t : n;
}
function Kn(t, n, e) {
	const r = t * (1 / e), o = n * (1 / e);
	if (!Number.isFinite(r) || !Number.isFinite(o)) {
		const e = -t / n;
		return Number.isFinite(e) ? [e] : 0 === t && 0 === n ? [0] : [];
	}
	const s = o * o - 4 * r;
	let i;
	if (Number.isFinite(s)) {
		if (s < 0) return [];
		if (0 === s) return [-.5 * o];
		i = -.5 * (o + Qn(Math.sqrt(s), o));
	} else i = -o;
	const c = r / i;
	return Number.isFinite(c) ? c > i ? [i, c] : [c, i] : [i];
}
function Hn(t, n) {
	return 0 === n ? Math.abs(t) : Math.abs((t - n) / n);
}
function Jn(t, n, e, r, o, s, i) {
	return Hn(t + e, o) + Hn(n + t * e + r, s) + Hn(n * e + t * r, i);
}
function te(t, n, e, r, o, s, i, c) {
	return Jn(t, n, e, r, o, s, i) + Hn(n * r, c);
}
function ne(t, n, e, r, o, s, i, c, a) {
	return t * (o * a - s * c) - n * (r * a - s * i) + e * (r * c - o * i);
}
function ee(t, n, e) {
	const r = ne(t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8]);
	return !(Math.abs(r) < 1e-18 || (e[0] = ne(n[0], t[1], t[2], n[1], t[4], t[5], n[2], t[7], t[8]) / r, e[1] = ne(t[0], n[0], t[2], t[3], n[1], t[5], t[6], n[2], t[8]) / r, e[2] = ne(t[0], t[1], n[0], t[3], t[4], n[1], t[6], t[7], n[2]) / r, 0));
}
const re = 2 ** -600, oe = 2 ** 511, se = 2 ** -511, ie = 2 ** -54;
function ce(t, n) {
	let e, r, o = Math.sqrt(t * t + n * n);
	if (o <= 2 * n) {
		const s = o - n;
		e = t * (2 * s - t), r = (s - 2 * (t - n)) * s;
	} else {
		const s = o - t;
		e = 2 * s * (t - 2 * n), r = (4 * s - n) * n + s * s;
	}
	return o -= (e + r) / (2 * o), o;
}
function ae(t, n) {
	if (!Number.isFinite(t) || !Number.isFinite(n)) return Math.abs(t) === 1 / 0 || Math.abs(n) === 1 / 0 ? 1 / 0 : t + n;
	const e = Math.abs(t), r = Math.abs(n), o = e < r ? r : e, s = e < r ? e : r;
	return o > oe ? s <= o * ie ? o + s : ce(o * re, s * re) / re : s < se ? o >= s / ie ? o + s : ce(o / re, s / re) * re : s <= o * ie ? o + s : ce(o, s);
}
var le = class {
	u = /* @__PURE__ */ new Float64Array(33);
	x = /* @__PURE__ */ new Float64Array(33);
	y = /* @__PURE__ */ new Float64Array(33);
	w = /* @__PURE__ */ new Float64Array(33);
	back = /* @__PURE__ */ new Float64Array(16);
	len = 0;
	m = /* @__PURE__ */ new Float64Array(9);
	tx = /* @__PURE__ */ new Float64Array(3);
	ty = /* @__PURE__ */ new Float64Array(3);
	cx = /* @__PURE__ */ new Float64Array(3);
	cy = /* @__PURE__ */ new Float64Array(3);
	dirX = 0;
	dirY = 0;
	resid = 0;
	push(t, n, e, r) {
		this.u[this.len] = t, this.x[this.len] = n, this.y[this.len] = e, this.w[this.len] = r, this.len++;
	}
};
function he(t, n) {
	let e = 0, r = 0, o = 0, s = 0, i = 0, c = 0, a = 0, l = 0, h = 0, u = 0, f = 0;
	for (let g = 0; g < n; g++) {
		const n = t.u[g], y = t.w[g], p = t.x[g], x = t.y[g], M = n * n, d = M * n;
		e += y, c += y * p, h += y * x, r += y * n, a += y * n * p, u += y * n * x, o += y * M, l += y * M * p, f += y * M * x, s += y * d, i += y * (d * n);
	}
	const y = t.m;
	if (y[0] = e, y[1] = r, y[2] = o, y[3] = r, y[4] = o, y[5] = s, y[6] = o, y[7] = s, y[8] = i, t.tx[0] = c, t.tx[1] = a, t.tx[2] = l, t.ty[0] = h, t.ty[1] = u, t.ty[2] = f, !ee(y, t.tx, t.cx)) return !1;
	if (!ee(y, t.ty, t.cy)) return !1;
	const p = t.cx, x = t.cy;
	let M = 0;
	for (let g = 0; g < n; g++) {
		const n = t.u[g], e = t.x[g] - (p[0] + p[1] * n + p[2] * n * n), r = t.y[g] - (x[0] + x[1] * n + x[2] * n * n);
		M += t.w[g] * (e * e + r * r);
	}
	const d = Math.hypot(p[1], x[1]);
	return !(d < 1e-12 || !Number.isFinite(d) || (t.dirX = p[1] / d, t.dirY = x[1] / d, t.resid = M, 0));
}
function ue(t, n) {
	if (t.edges) return t.edges[n];
	const e = t.poly.points, r = (n + 1) % t.n;
	return Math.hypot(e[2 * n] - e[2 * r], e[2 * n + 1] - e[2 * r + 1]);
}
function fe(t, n) {
	return 1 / (t.sigma[n] * t.sigma[n]);
}
function ye(t, n, e, r, o) {
	const { poly: s, n: i } = t, c = s.points, a = s.closed ? i - 1 : e ? i - 1 - n : n, l = Math.min(16, a);
	if (l < 1) return null;
	const h = (t) => e ? (n + t) % i : (n + i - t % i) % i;
	o.len = 0;
	let u = 0;
	for (let g = 0; g <= l; g++) {
		const n = h(g);
		if (g > 0) {
			const r = ue(t, e ? h(g - 1) : n);
			u += e ? r : -r;
		}
		o.push(u, c[2 * n], c[2 * n + 1], fe(s, n));
	}
	const f = r.tau * r.tau;
	for (let g = l; g >= 2; g--) {
		if (!he(o, g + 1)) continue;
		const t = Math.max(2 * (g + 1) - 6, 0);
		if (t <= 0 || o.resid <= f * t) return {
			x: o.dirX,
			y: o.dirY
		};
	}
	const y = h(1), p = c[2 * y] - c[2 * n], x = c[2 * y + 1] - c[2 * n + 1], M = Math.hypot(p, x);
	if (M < 1e-12) return null;
	const d = e ? 1 : -1;
	return {
		x: d * p / M,
		y: d * x / M
	};
}
function pe(t, n, e, r, o) {
	const { poly: s, n: i } = t, c = s.points, a = s.closed ? Math.floor((i - 1) / 2) : Math.min(n, i - 1 - n), l = Math.min(e, 16, a);
	if (l < 2) return null;
	const h = (t) => ((n + t) % i + i) % i, u = r.tau * r.tau, f = o.back;
	for (let y = l; y >= 2; y--) {
		o.len = 0;
		let e = 0;
		for (let n = 1; n <= y; n++) e -= ue(t, h(-n)), f[n - 1] = e;
		for (let t = y; t >= 1; t--) {
			const n = h(-t);
			o.push(f[t - 1], c[2 * n], c[2 * n + 1], fe(s, n));
		}
		o.push(0, c[2 * n], c[2 * n + 1], fe(s, n)), e = 0;
		for (let n = 1; n <= y; n++) {
			const r = h(n);
			e += ue(t, h(n - 1)), o.push(e, c[2 * r], c[2 * r + 1], fe(s, r));
		}
		if (!he(o, o.len)) continue;
		const r = 2 * (2 * y + 1) - 6;
		if (o.resid <= u * r) return {
			x: o.dirX,
			y: o.dirY
		};
	}
	return null;
}
function xe(t, n) {
	const e = t.points.length >> 1, r = t.points, o = new Float64Array(e);
	for (let l = 0; l < e; l++) {
		const t = (l + 1) % e;
		o[l] = Math.hypot(r[2 * l] - r[2 * t], r[2 * l + 1] - r[2 * t + 1]);
	}
	const s = {
		poly: t,
		n: e,
		edges: o
	}, i = new le(), c = [], a = [];
	for (let l = 0; l < e; l++) {
		const t = pe(s, l, 16, n, i);
		if (t) {
			c.push(t), a.push({
				x: t.x,
				y: t.y
			});
			continue;
		}
		const e = ye(s, l, !0, n, i), r = ye(s, l, !1, n, i), o = e ?? r ?? {
			x: 1,
			y: 0
		}, h = r ?? e ?? {
			x: 1,
			y: 0
		};
		a.push(o), c.push(h === o ? {
			x: h.x,
			y: h.y
		} : h);
	}
	return {
		incoming: c,
		outgoing: a
	};
}
function Me(t, n) {
	const e = Math.hypot(t.x, t.y), r = Math.hypot(n.x, n.y);
	return e < 1e-12 || r < 1e-12 ? 0 : Math.acos(Math.min(Math.max((t.x * n.x + t.y * n.y) / (e * r), -1), 1));
}
function de(t, n, e) {
	const r = Me(t, n) / Dn();
	return e * Gn(r * r, 1);
}
function ge(t, n, e) {
	return de(t.incoming[n], t.outgoing[n], e.lambda);
}
function me(t, n) {
	const e = n < t.length ? t[n] : .5, r = e > .001 ? e : .001;
	return 1 / (r * r);
}
function be(t, n) {
	const e = new Float64Array(n);
	for (let r = 0; r < n; r++) e[r] = me(t, r);
	return e;
}
function we(t, n, e, r) {
	for (let o = 0; o < e; o++) {
		let r = o, s = Math.abs(t[o * e + o]);
		for (let n = o + 1; n < e; n++) {
			const i = Math.abs(t[n * e + o]);
			i >= s && (s = i, r = n);
		}
		if (s < 1e-300) return !1;
		if (r !== o) {
			for (let n = 0; n < e; n++) {
				const s = t[o * e + n];
				t[o * e + n] = t[r * e + n], t[r * e + n] = s;
			}
			const s = n[o];
			n[o] = n[r], n[r] = s;
		}
		const i = t[o * e + o];
		for (let c = o + 1; c < e; c++) {
			const r = t[c * e + o] / i;
			if (0 !== r) {
				for (let n = o; n < e; n++) t[c * e + n] -= r * t[o * e + n];
				n[c] -= r * n[o];
			}
		}
	}
	for (let o = e - 1; o >= 0; o--) {
		let s = n[o];
		for (let n = o + 1; n < e; n++) s -= t[o * e + n] * r[n];
		if (r[o] = s / t[o * e + o], !Number.isFinite(r[o])) return !1;
	}
	return !0;
}
function Ae(t, n, e) {
	const r = new Float64Array(e);
	for (let o = e - 1; o >= 0; o--) {
		let s = n[o];
		for (let n = o + 1; n < e; n++) s -= t[n * e + o] * r[n];
		r[o] = s / t[o * e + o];
	}
	return r;
}
function ke(t, n, e, r, o, s) {
	for (let i = 0; i < r; i++) {
		let c = n[e + i];
		for (let n = 0; n < i; n++) c -= t[i * r + n] * o[s + n];
		o[s + i] = c / t[i * r + i];
	}
}
const Fe = /* @__PURE__ */ new Float64Array(25), ve = /* @__PURE__ */ new Float64Array(25), Ne = /* @__PURE__ */ new Float64Array(25), Ie = /* @__PURE__ */ new Float64Array(25), Pe = /* @__PURE__ */ new Float64Array(10);
function qe(t, n, e, r, o) {
	const s = t.length;
	let i = Float64Array.from(t);
	r(i);
	let c = new Float64Array(s * s), a = new Float64Array(s), l = new Float64Array(s * s), h = new Float64Array(s);
	const u = e(i, c, a);
	if (null === u) return null;
	let f = u, y = .001;
	const p = new Float64Array(s * s), x = new Float64Array(s), M = new Float64Array(s);
	let d = new Float64Array(s);
	for (let g = 0; g < n; g++) {
		p.set(c);
		for (let e = 0; e < s; e++) {
			const t = Math.abs(c[e * s + e]);
			p[e * s + e] += y * (t > 1e-12 ? t : 1e-12), x[e] = -a[e];
		}
		if (!we(p, x, s, M)) {
			if (y *= 10, y > 0xe8d4a51000) break;
			continue;
		}
		for (let e = 0; e < s; e++) d[e] = i[e] + M[e];
		r(d);
		const t = o?.(d), n = void 0 === t || null !== t && t <= f && Number.isFinite(t) ? e(d, l, h) : null;
		if (null !== n && n <= f && Number.isFinite(n)) {
			const t = f - n;
			if ([i, d] = [d, i], [c, l] = [l, c], [a, h] = [h, a], f = n, y = Math.max(y / 3, 1e-15), t <= 1e-10 * Math.max(f, 1e-12)) break;
		} else if (y *= 4, y > 0xe8d4a51000) break;
	}
	return {
		p: i,
		chi2: f
	};
}
function Le(t, n, e) {
	const r = Math.sin(t.angle), o = Math.cos(t.angle), s = t.rx * Math.cos(n), i = t.ry * Math.sin(n);
	e[0] = t.cx + o * s - r * i, e[1] = t.cy + r * s + o * i;
}
function Se(t, n, e, r) {
	const o = Math.sin(t.angle), s = Math.cos(t.angle), i = n - t.cx, c = e - t.cy, a = s * i + o * c, l = -o * i + s * c, h = t.rx, u = t.ry;
	let f = Math.atan2(h * l, u * a);
	const y = h * h - u * u;
	for (let b = 0; b < 12; b++) {
		const t = Math.sin(f), n = Math.cos(f), e = -h * a * t + u * l * n + y * t * n, r = -h * a * n - u * l * t + y * (n * n - t * t);
		if (Math.abs(r) < 1e-300) break;
		const o = Math.min(Math.max(e / r, -.5), .5);
		if (f -= o, Math.abs(o) < 1e-13) break;
	}
	const p = Math.sin(f), x = Math.cos(f);
	let M = u * x, d = h * p;
	const g = Math.hypot(M, d);
	g < 1e-300 ? (M = 1, d = 0) : (M /= g, d /= g);
	const m = (a - h * x) * M + (l - u * p) * d;
	return r[0] = m, r[1] = f, r[2] = M, r[3] = d, m;
}
function Ce(t) {
	let n = t;
	for (; n > Math.PI / 2;) n -= Math.PI;
	for (; n <= -Math.PI / 2;) n += Math.PI;
	return n;
}
let Ee = /* @__PURE__ */ new Float64Array(0);
function $e(t, n) {
	const e = t.length >> 1;
	if (e < 6) return null;
	Ee.length < 6 * e && (Ee = new Float64Array(6 * e));
	const r = Ee, o = Ee.subarray(e, 6 * e);
	let s = 0, i = 0, c = 0;
	for (let E = 0; E < e; E++) {
		const e = me(n, E);
		r[E] = e, s += e, i += t[2 * E] * e, c += t[2 * E + 1] * e;
	}
	if (!(s > 0)) return null;
	i /= s, c /= s;
	let a = 0;
	for (let E = 0; E < e; E++) {
		const n = t[2 * E] - i, e = t[2 * E + 1] - c;
		a += r[E] * (n * n + e * e);
	}
	const l = Math.sqrt(a / s);
	if (!(l > 1e-12)) return null;
	let h = 0, u = 0, f = 0, y = 0, p = 0;
	for (let E = 0; E < e; E++) {
		const n = (t[2 * E] - i) / l, e = (t[2 * E + 1] - c) / l, s = 5 * E, a = r[E], x = n * n, M = n * e, d = e * e;
		o[s] = x, o[s + 1] = M, o[s + 2] = d, o[s + 3] = n, o[s + 4] = e, h += a * x, u += a * M, f += a * d, y += a * n, p += a * e;
	}
	h /= s, u /= s, f /= s, y /= s, p /= s;
	const x = new Float64Array([
		h,
		u,
		f,
		y,
		p
	]), M = /* @__PURE__ */ new Float64Array(25);
	let d = 0, g = 0, m = 0, b = 0, w = 0, A = 0, k = 0, F = 0, v = 0, N = 0, I = 0;
	for (let E = 0; E < e; E++) {
		const t = 5 * E, n = o[t + 3], e = o[t + 4], s = o[t] - h, i = o[t + 1] - u, c = o[t + 2] - f, a = n - y, l = e - p, x = r[E], P = x * s, q = x * i, L = x * c, S = x * a, C = x * l;
		M[0] += P * s, M[1] += P * i, M[2] += P * c, M[3] += P * a, M[4] += P * l, M[5] += q * s, M[6] += q * i, M[7] += q * c, M[8] += q * a, M[9] += q * l, M[10] += L * s, M[11] += L * i, M[12] += L * c, M[13] += L * a, M[14] += L * l, M[15] += S * s, M[16] += S * i, M[17] += S * c, M[18] += S * a, M[19] += S * l, M[20] += C * s, M[21] += C * i, M[22] += C * c, M[23] += C * a, M[24] += C * l;
		const $ = 2 * n, z = 2 * e;
		d += x * ($ * $), g += x * ($ * e), m += x * $, b += x * (e * e + n * n), w += x * (n * z), A += x * e, k += x * n, F += x * (z * z), v += x * z, N += x, I += x;
	}
	const P = function(t, n) {
		const e = Fe;
		if (!function(t, n, e) {
			for (let r = 0; r < 5; r++) for (let n = 0; n <= r; n++) {
				let o = 0;
				for (let t = 0; t < n; t++) o += e[5 * r + t] * e[5 * n + t];
				const s = t[5 * r + n] - o;
				if (r === n) {
					if (!(s > 0)) return !1;
					e[5 * r + n] = Math.sqrt(s);
				} else e[5 * r + n] = s / e[5 * n + n];
			}
			return !0;
		}(n, 0, e)) return null;
		const r = ve, o = Pe;
		for (let a = 0; a < 5; a++) {
			for (let n = 0; n < 5; n++) o[n] = t[5 * n + a];
			ke(e, o, 0, 5, o, 5);
			for (let t = 0; t < 5; t++) r[5 * t + a] = o[5 + t];
		}
		const s = Ne;
		for (let a = 0; a < 5; a++) ke(e, r, 5 * a, 5, s, 5 * a);
		for (let a = 0; a < 5; a++) for (let t = a + 1; t < 5; t++) {
			const n = .5 * (s[5 * a + t] + s[5 * t + a]);
			s[5 * a + t] = n, s[5 * t + a] = n;
		}
		const i = Ie;
		(function(t, n, e) {
			e.fill(0);
			for (let r = 0; r < 5; r++) e[5 * r + r] = 1;
			for (let r = 0; r < 100; r++) {
				let n = 0;
				for (let e = 0; e < 5; e++) for (let r = e + 1; r < 5; r++) n += t[5 * e + r] * t[5 * e + r];
				if (n < 1e-30) break;
				for (let r = 0; r < 5; r++) for (let n = r + 1; n < 5; n++) {
					const o = t[5 * r + n];
					if (Math.abs(o) < 1e-300) continue;
					const s = (t[5 * n + n] - t[5 * r + r]) / (2 * o), i = 0 === s ? 1 : (s > 0 ? 1 : -1) / (Math.abs(s) + Math.sqrt(s * s + 1)), c = 1 / Math.sqrt(i * i + 1), a = i * c;
					for (let e = 0; e < 5; e++) {
						const o = t[5 * e + r], s = t[5 * e + n];
						t[5 * e + r] = c * o - a * s, t[5 * e + n] = a * o + c * s;
					}
					for (let e = 0; e < 5; e++) {
						const o = t[5 * r + e], s = t[5 * n + e];
						t[5 * r + e] = c * o - a * s, t[5 * n + e] = a * o + c * s;
					}
					for (let t = 0; t < 5; t++) {
						const o = e[5 * t + r], s = e[5 * t + n];
						e[5 * t + r] = c * o - a * s, e[5 * t + n] = a * o + c * s;
					}
				}
			}
		})(s, 0, i);
		let c = 0;
		for (let a = 1; a < 5; a++) s[5 * a + a] < s[5 * c + c] && (c = a);
		for (let a = 0; a < 5; a++) o[a] = i[5 * a + c];
		return {
			theta: Ae(e, o.subarray(0, 5), 5),
			mu: s[5 * c + c]
		};
	}(M, new Float64Array([
		d,
		g,
		0,
		m,
		0,
		g,
		b,
		w,
		A,
		k,
		0,
		w,
		F,
		0,
		v,
		m,
		A,
		0,
		N,
		0,
		0,
		k,
		v,
		0,
		I
	]));
	if (null === P) return null;
	const q = P.theta;
	let L = 0;
	for (let E = 0; E < 5; E++) L += x[E] * q[E];
	const S = function(t) {
		const [n, e, r, o, s, i] = [
			t[0],
			t[1],
			t[2],
			t[3],
			t[4],
			t[5]
		];
		if (!(e * e - 4 * n * r < 0)) return null;
		const c = 4 * n * r - e * e, a = (e * s - 2 * r * o) / c, l = (e * o - 2 * n * s) / c, h = i + .5 * (o * a + s * l);
		if (0 === h) return null;
		const u = .5 * Math.atan2(e, n - r), f = Math.sin(u), y = Math.cos(u), p = -h / (n * y * y + e * y * f + r * f * f), x = -h / (n * f * f - e * y * f + r * y * y);
		return p > 0 && x > 0 ? {
			cx: a,
			cy: l,
			r1: Math.sqrt(p),
			r2: Math.sqrt(x),
			angle: u
		} : null;
	}([
		q[0],
		q[1],
		q[2],
		q[3],
		q[4],
		-L
	]);
	if (null === S) return null;
	const C = S.r1 < S.r2;
	return {
		fit: {
			cx: i + l * S.cx,
			cy: c + l * S.cy,
			rx: (C ? S.r2 : S.r1) * l,
			ry: (C ? S.r1 : S.r2) * l,
			angle: Ce(C ? S.angle + Math.PI / 2 : S.angle),
			chi2: 1 / 0
		},
		residual: P.mu * l * l * s
	};
}
function ze(t, n) {
	return $e(t, n)?.fit ?? null;
}
function Ue(t) {
	t[2] = Math.max(Math.abs(t[2]), .001), t[3] = Math.max(Math.abs(t[3]), .001);
}
function Oe(t, n, e) {
	const r = t.length >> 1, o = be(n, r), s = /* @__PURE__ */ new Float64Array(4), i = /* @__PURE__ */ new Float64Array(5), c = {
		cx: 0,
		cy: 0,
		rx: 0,
		ry: 0,
		angle: 0,
		chi2: 0
	}, a = qe([
		e.cx,
		e.cy,
		e.rx,
		e.ry,
		e.angle
	], 200, (n, e, a) => {
		c.cx = n[0], c.cy = n[1], c.rx = n[2], c.ry = n[3], c.angle = n[4];
		const l = Math.sin(c.angle), h = Math.cos(c.angle);
		e.fill(0), a.fill(0);
		let u = 0;
		for (let f = 0; f < r; f++) {
			const n = Se(c, t[2 * f], t[2 * f + 1], s);
			if (!Number.isFinite(n)) return null;
			const r = s[1], y = s[2], p = s[3], x = Math.sin(r), M = Math.cos(r), d = c.rx * M, g = c.ry * x;
			i[0] = -(h * y - l * p), i[1] = -(l * y + h * p), i[2] = -y * M, i[3] = -p * x, i[4] = y * g - p * d;
			const m = o[f];
			u += m * n * n;
			for (let t = 0; t < 5; t++) {
				a[t] += m * i[t] * n;
				for (let n = 0; n < 5; n++) e[5 * t + n] += m * i[t] * i[n];
			}
		}
		return u;
	}, Ue);
	if (null === a) return null;
	const [l, h, u, f, y] = a.p, p = u < f;
	return {
		cx: l,
		cy: h,
		rx: p ? f : u,
		ry: p ? u : f,
		angle: Ce(p ? y + Math.PI / 2 : y),
		chi2: a.chi2
	};
}
function Re(t, n, e) {
	return t.length >> 1 < 6 ? null : function(t, n, e, r) {
		if (t.length >> 1 < 6) return null;
		const o = [];
		if (null !== e && o.push(e), null !== r) for (let i = 0; i < 4; i++) o.push({
			cx: r.cx,
			cy: r.cy,
			rx: 1.02 * r.r,
			ry: .98 * r.r,
			angle: i * Math.PI / 4,
			chi2: 1 / 0
		});
		let s = null;
		for (const i of o) {
			const e = Oe(t, n, i);
			null !== e && (null === s || e.chi2 < s.chi2) && (s = e);
		}
		return s;
	}(t, n, ze(t, n), e);
}
function Te(t, n, e, r, o, s, i, c = 1, a = 0) {
	const l = t - e, h = n - r, u = Math.abs(c * l + a * h) - (o - i), f = Math.abs(c * h - a * l) - (s - i), y = u > 0 ? u : 0, p = f > 0 ? f : 0;
	return Math.sqrt(y * y + p * p) + Math.min(Math.max(u, f), 0) - i;
}
function Xe(t, n, e) {
	const r = t.length >> 1, o = Math.cos(e.rotation), s = Math.sin(e.rotation);
	let i = 0;
	for (let c = 0; c < r; c++) {
		const r = Te(t[2 * c], t[2 * c + 1], e.cx, e.cy, e.hw, e.hh, e.r, o, s);
		i += me(n, c) * r * r;
	}
	return i;
}
function je(t, n, e, r = 0, o = !1) {
	const s = t.length >> 1;
	if (s < 8) return null;
	const i = be(n, s), c = Math.cos(r), a = Math.sin(r), l = new Float64Array(s), h = new Float64Array(s);
	let u = 1 / 0, f = -1 / 0, y = 1 / 0, p = -1 / 0;
	for (let T = 0; T < s; T++) {
		const n = t[2 * T], e = t[2 * T + 1];
		l[T] = c * n + a * e, h[T] = c * e - a * n, u = Math.min(u, l[T]), f = Math.max(f, l[T]), y = Math.min(y, h[T]), p = Math.max(p, h[T]);
	}
	const x = .5 * (f - u), M = .5 * (p - y);
	if (!(x >= 1e-6 && M >= 1e-6)) return null;
	const d = .5 * (u + f), g = .5 * (y + p), m = c * d - a * g, b = a * d + c * g, w = Math.min(x, M), A = function(t, n, e, r, o, s) {
		if (null !== s) return [Math.min(Math.max(s, 0), o)];
		const [i, c, a, l] = r;
		let h = 0;
		for (let x = 0; x < e.length; x++) e[x] > h && (h = e[x]);
		const u = 3 * Math.max(h, .05), f = [
			0,
			.1 * o,
			.25 * o,
			.5 * o,
			.8 * o,
			o
		], y = [], p = (t, n, e, r, o) => {
			let s = 0, i = 1 / 0, c = -1 / 0;
			for (let a = 0; a < t.length; a++) Math.abs(t[a] - n) > u || (s++, e[a] < i && (i = e[a]), e[a] > c && (c = e[a]));
			s >= 2 && y.push(i - r, o - c);
		};
		return p(n, a, t, i, c), p(n, l, t, i, c), p(t, i, n, a, l), p(t, c, n, a, l), y.length > 0 && (y.sort((t, n) => t - n), f.push(Math.min(Math.max(y[y.length >> 1], 0), o))), f;
	}(l, h, n, [
		u,
		f,
		y,
		p
	], w, e), k = null === e, F = k ? 4 : -1, v = o ? k ? 5 : 4 : -1, N = 4 + (k ? 1 : 0) + (o ? 1 : 0), I = 1e-6 * Math.max(w, 1), P = new Float64Array(7 * (2 * N + 1)), q = new Float64Array(N), L = new Float64Array(N), S = (t, n) => {
		const s = 7 * t;
		P[s] = n[0], P[s + 1] = n[1], P[s + 2] = n[2], P[s + 3] = n[3], P[s + 4] = k ? n[F] : e;
		const i = o ? n[v] : r;
		P[s + 5] = Math.cos(i), P[s + 6] = Math.sin(i);
	}, C = new Float64Array(N), E = (n, e, r) => {
		S(0, n);
		for (let t = 0; t < N; t++) q[t] = t === v ? 1e-6 : I, C.set(n), C[t] = n[t] + q[t], S(1 + 2 * t, C), C[t] = n[t] - q[t], S(2 + 2 * t, C);
		e.fill(0), r.fill(0);
		let o = 0;
		for (let c = 0; c < s; c++) {
			const s = t[2 * c], a = t[2 * c + 1], l = Te(s, a, n[0], n[1], n[2], n[3], P[4], P[5], P[6]);
			for (let t = 0; t < N; t++) {
				const n = 7 * (1 + 2 * t), e = n + 7, r = Te(s, a, P[n], P[n + 1], P[n + 2], P[n + 3], P[n + 4], P[n + 5], P[n + 6]), o = Te(s, a, P[e], P[e + 1], P[e + 2], P[e + 3], P[e + 4], P[e + 5], P[e + 6]);
				L[t] = (r - o) / (2 * q[t]);
			}
			const h = i[c];
			o += h * l * l;
			for (let t = 0; t < N; t++) {
				r[t] += h * L[t] * l;
				for (let n = 0; n < N; n++) e[t * N + n] += h * L[t] * L[n];
			}
		}
		return o;
	}, $ = (n) => {
		S(0, n);
		let e = 0;
		for (let r = 0; r < s; r++) {
			const o = Te(t[2 * r], t[2 * r + 1], n[0], n[1], n[2], n[3], P[4], P[5], P[6]);
			e += i[r] * o * o;
		}
		return e;
	}, z = (t) => {
		t[2] = Math.max(Math.abs(t[2]), .001), t[3] = Math.max(Math.abs(t[3]), .001), k && (t[F] = Math.min(Math.max(t[F], 0), Math.min(t[2], t[3])));
	};
	let U = null;
	for (const T of A) {
		const t = [
			m,
			b,
			x,
			M
		];
		k && t.push(T), o && t.push(r);
		const n = qe(t, 100, E, z, $);
		null !== n && (null === U || n.chi2 < U.chi2) && (U = n);
	}
	if (null === U) return null;
	const O = U.p, R = {
		cx: O[0],
		cy: O[1],
		hw: O[2],
		hh: O[3],
		r: k ? O[F] : e,
		rotation: o ? O[v] : r
	};
	if (o) {
		for (; R.rotation > Math.PI / 4;) R.rotation -= Math.PI / 2, [R.hw, R.hh] = [R.hh, R.hw];
		for (; R.rotation <= -Math.PI / 4;) R.rotation += Math.PI / 2, [R.hw, R.hh] = [R.hh, R.hw];
	}
	return {
		...R,
		chi2: Xe(t, n, R)
	};
}
function Be(t) {
	const n = Math.cos(t.rotation), e = Math.sin(t.rotation), { r } = t, o = -t.w / 2, s = t.w / 2, i = -t.h / 2, c = t.h / 2, a = (r, o) => t.cx + n * r - e * o, l = (r, o) => t.cy + e * r + n * o, h = (t, n, e, r) => ({
		line: !0,
		ax: a(t, n),
		ay: l(t, n),
		bx: a(e, r),
		by: l(e, r)
	}), u = (n, e, o) => ({
		line: !1,
		cx: a(n, e),
		cy: l(n, e),
		r,
		a: o + t.rotation
	});
	return [
		h(s, i + r, s, c - r),
		u(s - r, c - r, 0),
		h(s - r, c, o + r, c),
		u(o + r, c - r, Math.PI / 2),
		h(o, c - r, o, i + r),
		u(o + r, i + r, Math.PI),
		h(o + r, i, s - r, i),
		u(s - r, i + r, 3 * Math.PI / 2)
	].filter((t) => t.line ? Math.hypot(t.bx - t.ax, t.by - t.ay) > 1e-9 : t.r * Math.PI / 2 > 1e-9);
}
function Ze(t, n, e) {
	if (t.line) e[0] = t.ax + (t.bx - t.ax) * n, e[1] = t.ay + (t.by - t.ay) * n;
	else {
		const r = t.a + n * Math.PI / 2;
		e[0] = t.cx + t.r * Math.cos(r), e[1] = t.cy + t.r * Math.sin(r);
	}
}
function De(t, n, e) {
	if (t.line) {
		const r = t.bx - t.ax, o = t.by - t.ay, s = r * r + o * o;
		return s > 0 ? Math.min(Math.max(((n - t.ax) * r + (e - t.ay) * o) / s, 0), 1) : 0;
	}
	let r = Math.atan2(e - t.cy, n - t.cx) - t.a;
	for (; r < 0;) r += 2 * Math.PI;
	for (; r >= 2 * Math.PI;) r -= 2 * Math.PI;
	return r <= Math.PI / 2 ? r / (Math.PI / 2) : r < Math.PI / 2 + 3 * Math.PI / 4 ? 1 : 0;
}
function Ve(t, n, e, r, o) {
	return t.line ? {
		type: "L",
		x: r,
		y: o
	} : {
		type: "A",
		rx: t.r,
		ry: t.r,
		rotation: 0,
		largeArc: !1,
		sweep: e > n,
		x: r,
		y: o
	};
}
function Ye(t, n, e) {
	const r = /* @__PURE__ */ new Float64Array(2);
	let o = 1 / 0, s = 0, i = 0;
	for (let c = 0; c < t.length; c++) {
		const a = De(t[c], n, e);
		Ze(t[c], a, r);
		const l = Math.hypot(n - r[0], e - r[1]);
		l < o && (o = l, s = c, i = a);
	}
	return [s, i];
}
const Qe = Math.PI / 180 * 120, _e = 2 * Math.PI;
function We(t, n, e, r, o) {
	const s = t.length >> 1;
	let i = 0;
	for (let c = 0; c < s; c++) {
		const s = Math.hypot(t[2 * c] - e, t[2 * c + 1] - r) - o;
		i += me(n, c) * s * s;
	}
	return i;
}
function Ge(t) {
	t[2] = Math.max(Math.abs(t[2]), 1e-6);
}
function Ke(t, n) {
	const e = function(t, n) {
		const e = t.length >> 1;
		if (e < 3) return null;
		const r = be(n, e), [o, s, i] = function(t, n) {
			let e = 0, r = 0, o = 0;
			for (let s = 0; s < n.length; s++) e += n[s], r += t[2 * s] * n[s], o += t[2 * s + 1] * n[s];
			return [
				r / e,
				o / e,
				e
			];
		}(t, r);
		let c = 0, a = 0, l = 0, h = 0, u = 0, f = 0;
		for (let q = 0; q < e; q++) {
			const n = t[2 * q] - o, e = t[2 * q + 1] - s, i = n * n + e * e;
			c += r[q] * n * n, a += r[q] * e * e, l += r[q] * n * e, h += r[q] * n * i, u += r[q] * e * i, f += r[q] * i * i;
		}
		c /= i, a /= i, l /= i, h /= i, u /= i, f /= i;
		const y = c + a, p = c * a - l * l, x = f - y * y, M = 4 * y, d = -3 * y * y - f, g = x * y + 4 * p * y - h * h - u * u, m = h * (h * a - u * l) + u * (u * c - h * l) - x * p, b = d + d, w = M + M + M;
		let A = 0, k = m;
		for (let q = 0; q < 40; q++) {
			const t = g + A * (b + A * w);
			if (Math.abs(t) < 1e-300) break;
			const n = A - k / t;
			if (n === A || !Number.isFinite(n)) break;
			const e = m + n * (g + n * (d + n * M));
			if (Math.abs(e) >= Math.abs(k)) break;
			A = n, k = e;
		}
		const F = Math.max(A, 0), v = F * F - F * y + p;
		if (Math.abs(v) < 1e-300) return null;
		const N = (h * (a - F) - u * l) / v / 2, I = (u * (c - F) - h * l) / v / 2, P = Math.sqrt(N * N + I * I + y);
		return Number.isFinite(P) && P > 0 ? {
			cx: N + o,
			cy: I + s,
			r: P,
			chi2: We(t, n, N + o, I + s, P)
		} : null;
	}(t, n);
	if (null === e) return null;
	const r = t.length >> 1, o = be(n, r), s = qe([
		e.cx,
		e.cy,
		e.r
	], 100, (n, e, s) => {
		e.fill(0), s.fill(0);
		let i = 0;
		for (let c = 0; c < r; c++) {
			const r = t[2 * c] - n[0], a = t[2 * c + 1] - n[1], l = Math.hypot(r, a);
			if (l < 1e-12) continue;
			const h = l - n[2], u = -r / l, f = -a / l, y = o[c];
			i += y * h * h, s[0] += y * u * h, s[1] += y * f * h, s[2] -= y * h, e[0] += y * u * u, e[1] += y * u * f, e[2] -= y * u, e[3] += y * f * u, e[4] += y * f * f, e[5] -= y * f, e[6] -= y * u, e[7] -= y * f, e[8] += y;
		}
		return i;
	}, Ge);
	if (null === s) return null;
	const i = {
		cx: s.p[0],
		cy: s.p[1],
		r: s.p[2],
		chi2: s.chi2
	};
	return i.chi2 <= e.chi2 ? i : e;
}
function He(t, n, e, r) {
	const o = t.length >> 1;
	let s = 0, i = Math.atan2(t[1] - e, t[0] - n);
	const c = r ? o : o - 1;
	for (let a = 1; a <= c; a++) {
		const r = a % o, c = Math.atan2(t[2 * r + 1] - e, t[2 * r] - n);
		let l = c - i;
		l > Math.PI ? l -= _e : l < -Math.PI && (l += _e), s += l, i = c;
	}
	return s;
}
function Je(t, n, e, r, o, s, i) {
	const c = Math.ceil(Math.abs(o) / Qe - 1e-9), a = c >= 1 ? c : 1, l = o > 0, h = Math.abs(o) / a > Math.PI, u = [];
	for (let f = 1; f <= a; f++) {
		const c = r + o * f / a, y = f === a ? s : t + e * Math.cos(c), p = f === a ? i : n + e * Math.sin(c);
		u.push({
			type: "A",
			rx: e,
			ry: e,
			rotation: 0,
			largeArc: h,
			sweep: l,
			x: y,
			y: p
		});
	}
	return u;
}
function tr(t) {
	let n = 0;
	for (let e = 1; e < t.length >> 1; e++) n = Math.max(n, Math.hypot(t[2 * e] - t[0], t[2 * e + 1] - t[1]));
	return n;
}
function nr(t) {
	return {
		cx: t.cx,
		cy: t.cy,
		rx: t.rx,
		ry: t.ry,
		angle: t.rotation,
		chi2: 0
	};
}
function er(t, n, e, r) {
	switch (t.kind) {
		case "circle": {
			const o = Math.atan2(e - t.cy, n - t.cx);
			return Je(t.cx, t.cy, t.r, o, r ? _e : -_e, n, e);
		}
		case "ellipse": return function(t, n, e, r) {
			const o = nr(t), s = /* @__PURE__ */ new Float64Array(4);
			Se(o, n, e, s);
			const i = s[1], c = r ? _e : -_e, a = Math.ceil(_e / Qe - 1e-9), l = 180 * t.rotation / Math.PI, h = [];
			for (let u = 1; u <= a; u++) {
				let f = n, y = e;
				u < a && (Le(o, i + c * u / a, s), f = s[0], y = s[1]), h.push({
					type: "A",
					rx: t.rx,
					ry: t.ry,
					rotation: l,
					largeArc: !1,
					sweep: r,
					x: f,
					y
				});
			}
			return h;
		}(t, n, e, r);
		case "rect": return function(t, n, e, r) {
			const o = Be(t), s = o.length;
			if (0 === s) return [];
			const [i, c] = Ye(o, n, e), a = /* @__PURE__ */ new Float64Array(2), l = [], h = r ? 1 : 0, u = r ? 0 : 1;
			Math.abs(c - h) > 1e-9 && (Ze(o[i], h, a), l.push(Ve(o[i], c, h, a[0], a[1])));
			for (let x = 1; x < s; x++) {
				const t = r ? (i + x) % s : (i + s - x) % s;
				Ze(o[t], r ? 1 : 0, a), l.push(Ve(o[t], r ? 0 : 1, r ? 1 : 0, a[0], a[1]));
			}
			var f, y, p;
			return l.push(Ve(o[i], u, c, n, e)), Math.abs(c - u) <= 1e-9 && l.length > 1 && (l.pop(), l[l.length - 1] = (y = n, p = e, "Z" === (f = l[l.length - 1]).type ? f : {
				...f,
				x: y,
				y: p
			})), l;
		}(t, n, e, r);
	}
}
function rr(t, n, e, r, o, s, i, c, a) {
	let l = Math.abs(e), h = Math.abs(r);
	const u = .5 * (t - c), f = .5 * (n - a);
	if (u * u + f * f <= 1e-24 || l <= 1e-12 || h <= 1e-12) return {
		cx: t - l,
		cy: n,
		rx: l,
		ry: h,
		phi: o,
		theta1: 0,
		delta: 0
	};
	const y = Math.sin(o), p = Math.cos(o), x = p * u + y * f, M = -y * u + p * f, d = x * x / (l * l) + M * M / (h * h);
	if (d > 1) {
		const t = Math.sqrt(d);
		l *= t, h *= t;
	}
	const g = Math.max(l * l * h * h - l * l * M * M - h * h * x * x, 0), m = l * l * M * M + h * h * x * x;
	let b = m > 0 ? Math.sqrt(g / m) : 0;
	s === i && (b = -b);
	const w = b * l * M / h, A = -b * h * x / l, k = p * w - y * A + .5 * (t + c), F = y * w + p * A + .5 * (n + a), v = Math.atan2((M - A) / h, (x - w) / l);
	let N = Math.atan2((-M - A) / h, (-x - w) / l) - v;
	return !i && N > 0 ? N -= _e : i && N < 0 && (N += _e), {
		cx: k,
		cy: F,
		rx: l,
		ry: h,
		phi: o,
		theta1: v,
		delta: N
	};
}
function or(t, n, e) {
	const r = Math.ceil(t);
	return r >= n ? Math.min(r, e) : n;
}
function sr(t, n, e, r, o, s) {
	const i = o - e, c = s - r, a = i * i + c * c;
	if (a <= 1e-24) return Math.hypot(t - e, n - r);
	const l = Math.min(Math.max(((t - e) * i + (n - r) * c) / a, 0), 1);
	return Math.hypot(t - e - i * l, n - r - c * l);
}
function ir(t, n, e) {
	const r = n.length;
	if (r < 2) return 0;
	const o = new Float64Array(r + 1), s = new Float64Array(r + 1), i = new Float64Array(r + 1), c = new Float64Array(r + 1), a = new Float64Array(r + 1), l = new Float64Array(r + 1);
	for (let f = 0; f < r; f++) {
		const e = t[2 * f] - t[0], r = t[2 * f + 1] - t[1], h = n[f];
		o[f + 1] = o[f] + h, s[f + 1] = s[f] + e * h, i[f + 1] = i[f] + r * h, c[f + 1] = c[f] + e * e * h, a[f + 1] = a[f] + r * r * h, l[f + 1] = l[f] + e * r * h;
	}
	const h = (t, n) => {
		const e = n + 1, r = o[e] - o[t];
		if (!(r > 0)) return 0;
		const h = s[e] - s[t], u = i[e] - i[t], f = c[e] - c[t] - h * h / r, y = a[e] - a[t] - u * u / r, p = l[e] - l[t] - h * u / r, x = f - y, M = Math.sqrt(Math.max(x * x + 4 * p * p, 0));
		return Math.max(.5 * (f + y - M), 0);
	}, u = new Float64Array(r).fill(1 / 0);
	u[0] = 0;
	for (let f = 0; f < r - 1; f++) if (Number.isFinite(u[f])) for (let t = f + 1; t < r; t++) {
		const n = h(f, t), r = u[f] + .5 * n + 2 * e;
		if (r < u[t] && (u[t] = r), .5 * n > 4 * e * 2 * (t - f)) break;
	}
	return u[r - 1];
}
var cr = class {
	loX;
	loY;
	hiX;
	hiY;
	slack;
	best = null;
	constructor(t) {
		let n = 1 / 0, e = 1 / 0, r = -1 / 0, o = -1 / 0;
		for (let s = 0; s < t.length; s += 2) n = Math.min(n, t[s]), e = Math.min(e, t[s + 1]), r = Math.max(r, t[s]), o = Math.max(o, t[s + 1]);
		this.loX = n, this.loY = e, this.hiX = r, this.hiY = o, this.slack = 8 * Math.max(r - n, o - e, 1);
	}
	inBounds(t, n) {
		return Number.isFinite(t) && Number.isFinite(n) && t >= this.loX - this.slack && t <= this.hiX + this.slack && n >= this.loY - this.slack && n <= this.hiY + this.slack;
	}
	consider(t) {
		if (0 !== t.segments.length && Number.isFinite(t.cost) && this.inBounds(t.x0, t.y0)) {
			for (const n of t.segments) if ("Z" !== n.type) {
				if (!this.inBounds(n.x, n.y)) return;
				if (("C" === n.type || "Q" === n.type) && !this.inBounds(n.x1, n.y1)) return;
				if ("C" === n.type && !this.inBounds(n.x2, n.y2)) return;
				if ("A" === n.type && !(Math.max(n.rx, n.ry) <= this.slack && Number.isFinite(n.rx + n.ry))) return;
			}
			(null === this.best || t.cost < this.best.cost) && (this.best = t);
		}
	}
};
function ar(t, n, e) {
	const r = Math.abs(He(t, n, e, !0));
	return r > 1.9 * Math.PI && r < 3 * Math.PI;
}
function lr(t, n, e, r, o) {
	const [s, i] = function(t, n, e) {
		switch (t.kind) {
			case "circle": {
				const r = Math.hypot(n - t.cx, e - t.cy);
				return r > 0 ? [t.cx + t.r * (n - t.cx) / r, t.cy + t.r * (e - t.cy) / r] : [t.cx + t.r, t.cy];
			}
			case "ellipse": {
				const r = nr(t), o = /* @__PURE__ */ new Float64Array(4);
				return Se(r, n, e, o), Le(r, o[1], o), [o[0], o[1]];
			}
			case "rect": return function(t, n, e) {
				const r = Be(t);
				if (0 === r.length) return [t.cx, t.cy];
				const [o, s] = Ye(r, n, e), i = /* @__PURE__ */ new Float64Array(2);
				return Ze(r[o], s, i), [i[0], i[1]];
			}(t, n, e);
		}
	}(n, t.pts[0], t.pts[1]);
	return {
		x0: s,
		y0: i,
		segments: er(n, s, i, o),
		closed: !0,
		params: r,
		chi2: e,
		primitive: n,
		cost: .5 * e + t.lambda * r
	};
}
function hr(t, n, e) {
	if (null === n) return;
	const { pts: r } = t, o = function(t, n, e) {
		const r = t.length >> 1;
		if (e.chi2 > 4 * r) return null;
		if (!(Number.isFinite(e.r) && e.r <= 1e3 * Math.max(tr(t), 1))) return null;
		const o = He(t, e.cx, e.cy, n);
		if (Math.abs(o) < .001) return null;
		const s = Math.atan2(t[1] - e.cy, t[0] - e.cx), i = n ? t[0] : t[2 * r - 2], c = n ? t[1] : t[2 * r - 1];
		return Je(e.cx, e.cy, e.r, s, o, i, c);
	}(r, t.closed, n);
	if (null === o) return;
	if (!t.closed) {
		const n = function(t, n, e, r, o) {
			if (0 === o.length) return 1 / 0;
			const s = function(t, n) {
				const e = t.length >> 1, r = n.length >> 1, o = new Float64Array(e);
				if (0 === r) return o.fill(1 / 0);
				const s = Math.min(Math.max(Math.floor(r / 8), 16), 512);
				let i = 0;
				for (let c = 0; c < e; c++) {
					const a = t[2 * c], l = t[2 * c + 1], h = e > 1 ? Math.floor(c * (r - 1) / (e - 1)) : 0, u = Math.max(h, Math.max(i - Math.floor(s / 2), 0)), f = Math.max(u - s, 0), y = Math.min(u + s, r - 1);
					let p = 1 / 0, x = i;
					for (let t = f; t <= y; t++) {
						const e = Math.hypot(a - n[2 * t], l - n[2 * t + 1]);
						e < p && (p = e, x = t);
					}
					i = x;
					let M = p;
					const d = n[2 * x], g = n[2 * x + 1];
					x > 0 && (M = Math.min(M, sr(a, l, n[2 * x - 2], n[2 * x - 1], d, g))), x + 1 < r && (M = Math.min(M, sr(a, l, d, g, n[2 * x + 2], n[2 * x + 3]))), o[c] = M;
				}
				return o;
			}(t, function(t, n, e, r) {
				const o = [t, n];
				let s = t, i = n;
				for (const c of e) {
					if ("L" === c.type) {
						const t = or(Math.hypot(c.x - s, c.y - i) / r, 1, 4096);
						for (let n = 1; n <= t; n++) o.push(s + (c.x - s) * n / t, i + (c.y - i) * n / t);
					} else if ("C" === c.type || "Q" === c.type) {
						const t = "C" === c.type ? c.x1 : s + 2 / 3 * (c.x1 - s), n = "C" === c.type ? c.y1 : i + 2 / 3 * (c.y1 - i), e = "C" === c.type ? c.x2 : c.x + 2 / 3 * (c.x1 - c.x), a = "C" === c.type ? c.y2 : c.y + 2 / 3 * (c.y1 - c.y), l = or((Math.hypot(t - s, n - i) + Math.hypot(e - t, a - n) + Math.hypot(c.x - e, c.y - a)) / r, 4, 4096);
						for (let r = 1; r <= l; r++) {
							const h = r / l, u = 1 - h, f = u * u * u, y = 3 * u * u * h, p = 3 * u * h * h, x = h * h * h;
							o.push(f * s + y * t + p * e + x * c.x, f * i + y * n + p * a + x * c.y);
						}
					} else {
						if ("A" !== c.type) continue;
						{
							const t = rr(s, i, c.rx, c.ry, c.rotation * Math.PI / 180, c.largeArc, c.sweep, c.x, c.y), n = or(Math.abs(Math.max(t.rx, t.ry) * t.delta) / r, 2, 4096), e = Math.sin(t.phi), a = Math.cos(t.phi);
							for (let r = 1; r < n; r++) {
								const s = t.theta1 + t.delta * r / n, i = t.rx * Math.cos(s), c = t.ry * Math.sin(s);
								o.push(t.cx + a * i - e * c, t.cy + e * i + a * c);
							}
							o.push(c.x, c.y);
						}
					}
					s = c.x, i = c.y;
				}
				return o;
			}(e, r, o, .25));
			let i = 0;
			for (let c = 0; c < s.length; c++) i += s[c] * s[c] * me(n, c);
			return i;
		}(r, t.sigma, r[0], r[1], o), s = 5 * o.length;
		e.consider({
			x0: r[0],
			y0: r[1],
			segments: o,
			closed: !1,
			params: s,
			chi2: n,
			cost: .5 * n + t.lambda * s
		});
		return;
	}
	if (n.chi2 > t.gate || !ar(r, n.cx, n.cy)) return;
	const s = He(r, n.cx, n.cy, !0), i = {
		kind: "circle",
		cx: n.cx,
		cy: n.cy,
		r: n.r
	};
	e.consider(lr(t, i, n.chi2, 3, s > 0));
}
function ur(t, n, e, r) {
	const o = t.length >> 1;
	if (o < 4 || n.length < o) return null;
	const s = {
		pts: t.length === 2 * o ? t : t.subarray(0, 2 * o),
		sigma: n.length === o ? n : n.subarray(0, o),
		closed: e,
		lambda: r.lambda,
		gate: r.tau * r.tau * o
	}, i = Ke(s.pts, s.sigma), c = new cr(s.pts);
	if (hr(s, i, c), e) {
		const t = function(t) {
			const n = t.length >> 1;
			let e = 0;
			for (let r = 0; r < n; r++) {
				const o = (r + 1) % n;
				e += t[2 * r] * t[2 * o + 1] - t[2 * o] * t[2 * r + 1];
			}
			return .5 * e;
		}(s.pts) >= 0;
		(function(t, n, e, r) {
			const { pts: o } = t, s = Math.max(tr(o), 1), i = function(t, n, e, r) {
				if (t.length >> 1 < 6) return null;
				const o = $e(t, n);
				return null === o ? Re(t, n, e) : .25 * o.residual > r ? null : Oe(t, n, o.fit) ?? Re(t, n, e);
			}(o, t.sigma, n, t.gate);
			if (null === i) return;
			if (!(Number.isFinite(i.rx) && Number.isFinite(i.ry) && Number.isFinite(i.cx) && Number.isFinite(i.cy) && Math.max(i.rx, i.ry) <= 1e3 * s && i.chi2 <= t.gate && ar(o, i.cx, i.cy))) return;
			const c = {
				kind: "ellipse",
				cx: i.cx,
				cy: i.cy,
				rx: i.rx,
				ry: i.ry,
				rotation: i.angle
			};
			r.consider(lr(t, c, i.chi2, 5, e));
		})(s, i, t, c), function(t, n, e) {
			const { pts: r, sigma: o } = t, s = [[je(r, o, null), 6], [je(r, o, 0), 4]], i = function(t) {
				const n = function(t) {
					const n = t.length >> 1, e = Array.from({ length: n }, (t, n) => n);
					e.sort((n, e) => t[2 * n] - t[2 * e] || t[2 * n + 1] - t[2 * e + 1]);
					const r = new Int32Array(2 * n + 1);
					let o = 0;
					const s = (n, e, r) => (t[2 * e] - t[2 * n]) * (t[2 * r + 1] - t[2 * n + 1]) - (t[2 * e + 1] - t[2 * n + 1]) * (t[2 * r] - t[2 * n]);
					for (let l = 0; l < n; l++) {
						for (; o >= 2 && s(r[o - 2], r[o - 1], e[l]) <= 0;) o--;
						r[o++] = e[l];
					}
					const i = o + 1;
					for (let l = n - 2; l >= 0; l--) {
						for (; o >= i && s(r[o - 2], r[o - 1], e[l]) <= 0;) o--;
						r[o++] = e[l];
					}
					const c = Math.max(o - 1, 0), a = new Float64Array(2 * c);
					for (let l = 0; l < c; l++) a[2 * l] = t[2 * r[l]], a[2 * l + 1] = t[2 * r[l] + 1];
					return a;
				}(t), e = n.length >> 1;
				if (e < 3) return 0;
				const r = (t, r, o) => n[t % e * 2] * r + n[t % e * 2 + 1] * o;
				let o = 0, s = 0, i = 0, c = 1 / 0, a = 0;
				for (let l = 0; l < e; l++) {
					const t = n[(l + 1) % e * 2] - n[2 * l], h = n[(l + 1) % e * 2 + 1] - n[2 * l + 1], u = Math.hypot(t, h), f = t / u, y = h / u;
					if (0 === l) for (let n = 1; n < e; n++) r(n, f, y) > r(o, f, y) && (o = n), r(n, f, y) < r(s, f, y) && (s = n), r(n, -y, f) > r(i, -y, f) && (i = n);
					else {
						for (let t = 0; t < e && r(o + 1, f, y) > r(o, f, y); t++) o++;
						for (let t = 0; t < e && r(s + 1, f, y) < r(s, f, y); t++) s++;
						for (let t = 0; t < e && r(i + 1, -y, f) > r(i, -y, f); t++) i++;
					}
					const p = (r(o, f, y) - r(s, f, y)) * (r(i, -y, f) - r(l, -y, f));
					p < c && (c = p, a = Math.atan2(h, t));
				}
				for (; a > Math.PI / 4;) a -= Math.PI / 2;
				for (; a <= -Math.PI / 4;) a += Math.PI / 2;
				return a;
			}(r);
			0 !== i && s.push([je(r, o, null, i, !0), 6], [je(r, o, 0, i, !0), 4]);
			for (const [c, a] of s) {
				if (!(null !== c && c.chi2 <= t.gate && c.hw > 0 && c.hh > 0)) continue;
				const r = {
					kind: "rect",
					cx: c.cx,
					cy: c.cy,
					w: 2 * c.hw,
					h: 2 * c.hh,
					r: c.r,
					rotation: c.rotation
				}, o = a + (0 === c.rotation ? 0 : 1);
				e.consider(lr(t, r, c.chi2, o, n));
			}
		}(s, t, c);
	}
	if (null === c.best) return null;
	const a = function(t, n, e, r) {
		const o = t.length >> 1;
		if (!e || o < 2) return ir(t, be(n, o), r);
		let s = 0, i = 0;
		for (let u = 0; u < o; u++) s += t[2 * u], i += t[2 * u + 1];
		s /= o, i /= o;
		let c = 0, a = -1 / 0;
		for (let u = 0; u < o; u++) {
			const n = Math.hypot(t[2 * u] - s, t[2 * u + 1] - i);
			n >= a && (a = n, c = u);
		}
		const l = new Float64Array(2 * (o + 1)), h = new Float64Array(o + 1);
		for (let u = 0; u <= o; u++) {
			const e = (c + u) % o;
			l[2 * u] = t[2 * e], l[2 * u + 1] = t[2 * e + 1], h[u] = me(n, e);
		}
		return ir(l, h, r);
	}(s.pts, s.sigma, e, r.lambda);
	return c.best.cost < a ? c.best : null;
}
const fr = .5;
function yr(t) {
	return t.alphamax <= .6666666676666666;
}
function pr(t, n) {
	return yr(n) ? t : t.map((t) => t < .2 ? .2 : t);
}
function xr(t) {
	return t > 0 ? Math.max(1, Math.log(t / .1)) : 8.5;
}
function Mr(t, n, e, r, o, s) {
	const i = n.length >> 1, c = new Uint8Array(i);
	if (e && r) for (let h = 0; h + 1 < r.length; h++) {
		const n = r[h], e = r[h + 1];
		if (t[2 * n] === t[2 * e] || t[2 * n + 1] === t[2 * e + 1]) for (let t = n; t <= e && t < i; t++) c[t] = 1;
	}
	const a = new Array(i), l = i > 2 && n[0] === n[2 * (i - 1)] && n[1] === n[2 * (i - 1) + 1] ? i - 1 : i;
	for (let h = 0; h < i; h++) {
		const r = e && (n[2 * h] !== t[2 * h] || n[2 * h + 1] !== t[2 * h + 1]);
		let i = s ? s[h] : NaN;
		if (r && s && Number.isNaN(i)) {
			const t = s[(h - 1 + l) % l], n = s[(h + 1) % l];
			i = Math.max(t >= 0 ? t : 0, n >= 0 ? n : 0);
		}
		a[h] = r ? i > .1 ? i : .1 : i >= 0 ? i > fr ? i : fr : c[h] ? .06 : fr, o && 0 !== o[h % o.length] && (a[h] = fr);
	}
	return a;
}
function dr(t) {
	return t ? 32 : 4;
}
function gr(t) {
	const n = t.extent ?? 0;
	if (n <= 700) return t;
	const e = 700 / n, r = Math.round(t.reach * e * e), o = r < 6 ? 6 : r > t.reach ? t.reach : r;
	return o === t.reach ? t : {
		...t,
		reach: o
	};
}
function mr(t) {
	return t ? 8 : 3;
}
function br(t) {
	return Math.max(0, t);
}
function wr(t, n, e, r, o) {
	let s = -1;
	for (const { prim: i } of po(n, e, r, o)) {
		const e = [];
		if (Ar(e, i, n), e.push({ type: "Z" }), !r.coverage) return e;
		if (s < 0 && (s = Sn(t, r.coverage)), Sn(e, r.coverage) <= s) return e;
	}
	return t;
}
function Ar(t, n, e) {
	if ("ellipse" === n.kind) return void function(t, n, e) {
		const r = (e.length >> 1) - 1, o = Math.cos(n.angle), s = Math.sin(n.angle), i = ((t) => {
			const r = e[2 * t] - n.cx, i = e[2 * t + 1] - n.cy;
			return Math.atan2((-r * s + i * o) / n.ry, (r * o + i * s) / n.rx);
		})(0), c = (Mo(n, e, r) >= 0 ? 1 : -1) * Math.PI / 2, a = 4 / 3 * Math.tan(c / 4), [l, h] = go(n, i);
		t.push({
			type: "M",
			x: l,
			y: h
		});
		for (let u = 0; u < 4; u++) {
			const [e, r, o, s] = go(n, i + u * c), [f, y, p, x] = go(n, i + (u + 1) * c), M = 3 === u;
			t.push({
				type: "C",
				x1: e + a * o,
				y1: r + a * s,
				x2: f - a * p,
				y2: y - a * x,
				x: M ? l : f,
				y: M ? h : y
			});
		}
	}(t, n.ellipse, e);
	const [r, o] = wo(n.circle, e[0], e[1]);
	t.push({
		type: "M",
		x: r,
		y: o
	}), function(t, n, e, r, o) {
		const s = Math.atan2(e - r.cy, n - r.cx), i = o.length >> 1 >> 2;
		let c = Math.atan2(o[2 * i + 1] - r.cy, o[2 * i] - r.cx) - s;
		for (; c <= -Math.PI;) c += 2 * Math.PI;
		for (; c > Math.PI;) c -= 2 * Math.PI;
		io(t, r, s, c >= 0 ? 2 * Math.PI : -2 * Math.PI, n, e, n, e);
	}(t, r, o, n.circle, e);
}
const kr = 45;
function Fr(t, n, e, r, o, s, i) {
	const c = (o - r + e) % e + 1;
	if (c < 4) return null;
	const a = new Float64Array(2 * c), l = new Float64Array(c);
	for (let x = 0; x < c; x++) {
		const o = (r + x) % e;
		a[2 * x] = t[2 * o], a[2 * x + 1] = t[2 * o + 1], l[x] = n[o];
	}
	const h = Ke(a, l);
	if (null === h || h.chi2 > i * i * (c - 3)) return null;
	let u = h.cy - t[2 * s + 1], f = t[2 * s] - h.cx;
	const y = Math.hypot(u, f);
	if (y < 1e-12) return null;
	const p = u * (a[2 * c - 2] - a[0]) + f * (a[2 * c - 1] - a[1]) < 0 ? -1 : 1;
	return u *= p / y, f *= p / y, {
		x: u,
		y: f
	};
}
function vr(t, n, e, r, o, s) {
	const i = e - t, c = r - n, a = o - e, l = s - r;
	return 180 * Math.atan2(Math.abs(i * l - c * a), i * a + c * l) / Math.PI;
}
const Nr = 1, Ir = Math.PI / 6, Pr = 3;
function qr(t, n, e, r, o) {
	const s = t[2 * n], i = t[2 * n + 1], c = t[2 * e], a = t[2 * e + 1], l = (e - n + r) % r, h = [];
	for (let u = 0; u <= l; u++) {
		const e = (n + u) % r, l = t[2 * e], f = t[2 * e + 1];
		o && (Math.hypot(l - s, f - i) <= Nr || Math.hypot(l - c, f - a) <= Nr) || h.push(e);
	}
	return h;
}
function Lr(t, n, e, r, o) {
	const s = t[2 * e], i = t[2 * e + 1], c = t[2 * r], a = t[2 * r + 1];
	let l = qr(t, e, r, o, !0);
	if (l.length < Pr && (l = qr(t, e, r, o, !1)), l.length < 2) return null;
	let h = 0, u = 0, f = 0;
	for (const m of l) {
		const e = 1 / (n[m] * n[m]);
		h += e, u += e * t[2 * m], f += e * t[2 * m + 1];
	}
	u /= h, f /= h;
	let y = 0, p = 0, x = 0;
	for (const m of l) {
		const e = 1 / (n[m] * n[m]), r = t[2 * m] - u, o = t[2 * m + 1] - f;
		y += e * r * r, p += e * r * o, x += e * o * o;
	}
	const M = .5 * Math.atan2(2 * p, y - x);
	let d = Math.cos(M), g = Math.sin(M);
	return d * (c - s) + g * (a - i) < 0 && (d = -d, g = -g), {
		cx: u,
		cy: f,
		dx: d,
		dy: g
	};
}
function Sr(t, n, e, r, o) {
	return !(n && !qr(t, e, r, o, !1).every((t) => !n[t])) || qr(t, e, r, o, !0).filter((t) => !n[t]).length >= Pr;
}
const Cr = .1, Er = 12;
function $r({ patch: t, notch: n }, [e, r, o, s], i) {
	const c = t.unit ?? 1, a = ([t, n]) => {
		const e = Er / (Math.hypot(t - i[0], n - i[1]) || 1);
		return [i[0] + (t - i[0]) * e, i[1] + (n - i[1]) * e];
	}, l = (n) => Cn(n.map(([t, n], e) => ({
		type: 0 === e ? "M" : "L",
		x: t,
		y: n
	})), t), h = l([
		a(e),
		i,
		a(s)
	]), u = l([
		a(e),
		r,
		o,
		a(s)
	]), f = [
		r,
		i,
		o
	], y = t.x0 + t.w, p = t.y0 + t.h;
	let x = 0;
	for (let M = Math.floor(t.y0 / c); M * c < p; M++) for (let e = Math.floor(t.x0 / c); e * c < y; e++) {
		if (Ur(f, e + .5, M + .5) > zr) continue;
		let r = 0, o = 0;
		for (let s = Math.max(M * c, t.y0); s < Math.min((M + 1) * c, p); s++) for (let i = Math.max(e * c, t.x0); i < Math.min((e + 1) * c, y); i++) {
			const e = (s - t.y0) * t.w + i - t.x0, c = n ? 1 - t.data[e] : t.data[e];
			r += h[e] - c, o += u[e] - c;
		}
		x += Math.abs(r) - Math.abs(o);
	}
	return x / (c * c);
}
const zr = 1.5;
function Ur(t, n, e) {
	let r = 1 / 0, o = 0, s = !0;
	for (let i = 0; i < 3; i++) {
		const [c, a] = t[i], [l, h] = t[(i + 1) % 3], u = l - c, f = h - a, y = u * u + f * f, p = y > 0 ? Math.max(0, Math.min(1, ((n - c) * u + (e - a) * f) / y)) : 0;
		r = Math.min(r, Math.hypot(n - c - p * u, e - a - p * f));
		const x = Math.sign(u * (e - a) - f * (n - c));
		0 !== x && (0 === o ? o = x : x !== o && (s = !1));
	}
	return s ? 0 : r;
}
function Or(t, n, e, r, o, s, i, c) {
	const a = e[s], l = e[(s - 1 + o) % o], h = e[(s + 1) % o], u = Lr(t, n, l, a, r), f = Lr(t, n, a, h, r);
	if (!u || !f) return c;
	const y = u.dx * f.dy - u.dy * f.dx;
	if (Math.abs(y) < 1e-6) return c;
	const p = ((f.cx - u.cx) * f.dy - (f.cy - u.cy) * f.dx) / y, x = u.cx + u.dx * p, M = u.cy + u.dy * p, d = Math.atan2(Math.abs(y), u.dx * f.dx + u.dy * f.dy), g = d >= Ir ? .5 + Math.min(3, Nr / Math.max(.2, Math.sin(.5 * (Math.PI - d)))) : .5, m = [t[2 * a], t[2 * a + 1]];
	return Math.hypot(x - m[0], M - m[1]) > g || i(h, l, m, [x, M]) ? c : [x, M];
}
function Rr(t, n, e, r, o, s, i) {
	const { pts: c, sig: a } = Do(t, n, e[s], e[i], r), l = [];
	for (let h = (s + 1) % o; h !== i; h = (h + 1) % o) l.push((e[h] - e[s] + r) % r);
	return {
		pts: c,
		sig: a,
		splits: l
	};
}
function Tr(t, n, e, r, o, s, i, c) {
	const a = (n.length >> 1) - 1;
	if (a <= 0) return;
	if (1 === a) return t.push({
		type: "L",
		x: n[2],
		y: n[3]
	}), void (c && (c[0] += 2 * i.lambda));
	const l = [0];
	for (const h of Xr(n, e, r, o, s, i, l)) Hr(t, n, h);
	c && (c[0] += l[0]);
}
function Xr(t, n, e, r, o, s, i, c = !1) {
	const a = (t.length >> 1) - 1;
	if (a <= 1) return 1 === a ? [{
		a: 0,
		b: 1,
		kind: "line"
	}] : [];
	const l = function(t, n, e, r) {
		const o = new Uint8Array(e + 1);
		o[0] = 1, o[e] = 1;
		for (const p of n) p > 0 && p < e && (o[p] = 1);
		const s = [];
		for (let p = 0; p <= e; p++) o[p] && s.push(p);
		const i = function(t, n) {
			const e = [];
			if (n < 3) return e;
			let r = 0;
			for (let o = 1; o < n; o++) {
				const n = t[2 * o] - t[2 * (o - 1)], s = t[2 * o + 1] - t[2 * (o - 1) + 1], i = t[2 * (o + 1)] - t[2 * o], c = n * (t[2 * (o + 1) + 1] - t[2 * o + 1]) - s * i, a = c > 1e-9 ? 1 : c < -1e-9 ? -1 : 0;
				0 !== a && 0 !== r && a !== r && e.push(o), 0 !== a && (r = a);
			}
			return e;
		}(t, e), c = new Uint8Array(e + 1);
		let a = 0, l = 0;
		for (let p = 0; p + 1 < s.length; p++) {
			const t = s[p], n = s[p + 1];
			for (; l < i.length && i[l] <= t;) l++;
			if (!(n - t < r)) {
				for (; l < i.length && i[l] < n;) c[i[l++]] = 1;
				for (let e = t + r; e < n; e += r) c[e] = 1;
			}
		}
		for (let p = 0; p <= e; p++) a += c[p];
		const h = Math.min(1, Math.max(0, Br - s.length) / a);
		let u = 0, f = 0;
		for (let p = 0; p <= e; p++) c[p] && (f++, (Math.floor(f * h) > Math.floor((f - 1) * h) || p - u >= Zr * r) && (o[p] = 1)), o[p] && (u = p);
		const y = [];
		for (let p = 0; p <= e; p++) o[p] && y.push(p);
		return y;
	}(t, e, a, s.stride), h = l.length - 1, u = new Array(h + 1);
	u[0] = r, u[h] = o;
	for (let M = 1; M < h; M++) u[M] = Xo(t, l[M]);
	const f = new Float64Array(h + 1).fill(1 / 0);
	f[0] = 0;
	const y = new Int32Array(h + 1).fill(-1), p = new Array(h + 1).fill(null);
	for (let M = 0; M < h; M++) {
		if (f[M] === 1 / 0) continue;
		const e = u[M];
		let r = 0;
		const o = Math.min(h, M + s.reach);
		for (let i = M + 1; i <= o; i++) {
			const o = _r(t, n, l[M], l[i], e, u[i], s, i === M + 1);
			if (o < Dr) {
				const t = f[M] + o;
				t < f[i] && (f[i] = t, y[i] = M, p[i] = "arc" === Qr ? {
					a: l[M],
					b: l[i],
					kind: "arc",
					circle: Vr
				} : "cubic" === Qr ? {
					a: l[M],
					b: l[i],
					kind: "cubic",
					cubic: Yr
				} : {
					a: l[M],
					b: l[i],
					kind: "line"
				}), r = 0;
			} else if (++r >= jr) break;
		}
	}
	const x = [];
	for (let M = h; M > 0; M = y[M]) {
		const t = p[M];
		if (null === t || y[M] < 0) break;
		x.push(t);
	}
	if (x.reverse(), i && (i[0] = f[h]), function(t, n, e, r) {
		for (let o = 0; o < Wr; o++) {
			let o = !1, s = 0;
			for (; s < e.length - 1;) {
				const i = e[s], c = e[s + 1];
				if ("line" !== i.kind && "line" !== c.kind) {
					const a = jo(t, i.a), l = Bo(t, c.b), h = ro(t, i.a, c.b, a, l), u = eo(t, n, i.a, c.b, h, r), f = (i.kind, 6 + (c.kind, 6)), y = Gr(t, n, i, r) + Gr(t, n, c, r), p = .5 * u.chi2 + 6 * r.lambda, x = .5 * y + r.lambda * f;
					if (u.worst <= 1 && p < x) {
						e.splice(s, 2, {
							a: i.a,
							b: c.b,
							kind: "cubic",
							cubic: h
						}), o = !0;
						continue;
					}
				} else if ("line" === i.kind && "line" === c.kind) {
					const a = to(t, n, i.a, c.b, r), l = Gr(t, n, i, r) + Gr(t, n, c, r);
					if (a.worst <= 1 && .5 * a.chi2 + 2 * r.lambda < .5 * l + 2 * r.lambda * 2) {
						e.splice(s, 2, {
							a: i.a,
							b: c.b,
							kind: "line"
						}), o = !0;
						continue;
					}
				}
				s++;
			}
			if (!o) break;
		}
	}(t, n, x, s), !yr(s) && x.length > 1) {
		const e = function(t, n, e, r) {
			const o = n.map((t) => t >= fr ? 1 / 0 : t);
			let s = 0, i = 0;
			for (const h of e) {
				s += Gr(t, o, h, r);
				for (let t = h.a + 1; t < h.b; t++) n[t] < fr && i++;
			}
			if (i < ts) return r.tau;
			const c = r.tau * Math.max(Jo, Math.min(1, Ho * Math.sqrt(s / i))), a = n.map((t) => t >= fr ? t : 1 / 0);
			let l = 0;
			for (const h of e) {
				const n = Kr(t, a, h, r).worst * r.tau;
				n > l && (l = n);
			}
			return Math.max(c, Math.min(l, r.tau));
		}(t, n, x, s), r = function(t, n, e, r, o, s) {
			const i = e.length;
			if (i < 2) return null;
			const c = o.lambda, a = function(t) {
				const n = t.length >> 1, e = new Float64Array(n);
				for (let r = 1; r < n; r++) {
					const n = t[2 * r] - t[2 * (r - 1)], o = t[2 * r + 1] - t[2 * (r - 1) + 1];
					e[r] = e[r - 1] + Math.sqrt(n * n + o * o);
				}
				return e;
			}(t), l = [e[0].a];
			for (const B of e) l.push(B.b);
			const h = l.slice(), u = [], f = [];
			for (let B = 0; B <= i; B++) {
				const n = B > 0 ? ys(t, e[B - 1]) : r ? ys(t, e[i - 1]) : null, o = (B < i ? fs(t, e[B]) : r ? fs(t, e[0]) : null) ?? n, s = n ?? o, c = r || B > 0 && B < i, a = us(o[0] + s[0], o[1] + s[1]) ?? o;
				u.push(c ? a : s), f.push(c ? a : o);
			}
			const y = new Array(l.length).fill(0);
			r || (y[0] = 1, y[i] = 1);
			const p = (t) => {
				y[t] = 1, !r || 0 !== t && t !== l.length - 1 || (y[0] = 1, y[l.length - 1] = 1);
			}, x = (n, e) => {
				const r = Math.hypot(t[2 * e] - t[2 * n], t[2 * e + 1] - t[2 * n + 1]);
				return {
					kind: "cubic",
					cubic: Ms(t, n, e),
					u: gs(a, n, e),
					armS: r / 3,
					armE: r / 3,
					chi2: 1 / 0,
					worst: 1 / 0,
					touched: !0
				};
			};
			let M = [];
			for (let B = 0; B < i; B++) M.push(x(l[B], l[B + 1]));
			const d = (n) => us(t[2 * n.b] - t[2 * n.a], t[2 * n.b + 1] - t[2 * n.a + 1]), g = Math.cos(rs * Math.PI / 180), m = (e, r) => {
				if (!e) return !1;
				if ("arc" === e.kind && e.circle) return no(t, n, r.a, r.b, e.circle, o).worst <= 1;
				if ("line" !== e.kind || 3 * (e.b - e.a) < r.b - r.a) return !1;
				const s = d(e), i = d(r);
				return !s || !i || s[0] * i[0] + s[1] * i[1] < g;
			};
			for (let B = 0; B < i; B++) {
				const c = e[B];
				if (Kr(t, n, c, s).worst > 1) {
					M[B].kind = "fixed", M[B].seg = c;
					continue;
				}
				if ("arc" === c.kind && c.circle) {
					if (no(t, n, c.a, c.b, c.circle, o).worst > 1) continue;
					M[B].kind = "arc", M[B].seg = c;
					continue;
				}
				if ("line" !== c.kind || c.b - c.a < 2) continue;
				if (to(t, n, c.a, c.b, o).worst > 1) continue;
				const a = B > 0 ? e[B - 1] : r ? e[i - 1] : void 0, l = B + 1 < i ? e[B + 1] : r ? e[0] : void 0;
				if (m(a, c) || m(l, c)) continue;
				const h = oo(t, c.a, c.b), u = to(t, n, c.a, c.b, o).chi2;
				h && u > c.b - c.a - 1 && 4 * no(t, n, c.a, c.b, h, o).chi2 < u || (M[B].kind = "line");
			}
			const b = (n) => "line" === M[n].kind ? d(e[n]) : fs(t, e[n]), w = (n) => "line" === M[n].kind ? d(e[n]) : ys(t, e[n]), A = (t, n) => !t || !n || t[0] * n[0] + t[1] * n[1] < g;
			for (let B = 0; B < i; B++) {
				if ("arc" !== M[B].kind) continue;
				const n = B > 0 ? B - 1 : r ? i - 1 : -1, o = B + 1 < i ? B + 1 : r ? 0 : -1, s = n >= 0 && n !== B && "cubic" !== M[n].kind && A(w(n), fs(t, e[B])), c = o >= 0 && o !== B && "cubic" !== M[o].kind && A(ys(t, e[B]), b(o));
				(s || c) && (M[B].kind = "cubic", M[B].seg = void 0);
			}
			const k = [];
			for (let B = 0; B < i; B++) "arc" === e[B].kind && e[B].circle && "cubic" === M[B].kind && k.push(B);
			for (let B = k.length - 1; B >= 0; B--) {
				const n = k[B], r = e[n].circle;
				if (!r) continue;
				const o = l[n], s = l[n + 1], i = [];
				let c = 0, a = Math.atan2(t[2 * o + 1] - r.cy, t[2 * o] - r.cx);
				for (let e = o; e <= s; e++) {
					const n = Math.atan2(t[2 * e + 1] - r.cy, t[2 * e] - r.cx);
					let s = n - a;
					s > Math.PI && (s -= 2 * Math.PI), s < -Math.PI && (s += 2 * Math.PI), c += e > o ? s : 0, i.push(c), a = n;
				}
				const h = Math.ceil(Math.abs(c) / cs - 1e-9);
				let p = n;
				for (let e = 1; e < h; e++) {
					const n = c * e / h;
					let a = o + 1;
					for (; a < s - 1 && Math.abs(i[a - o]) < Math.abs(n);) a++;
					if (a <= l[p] || a >= s) continue;
					const d = us(-(t[2 * a + 1] - r.cy), t[2 * a] - r.cx) ?? Xo(t, a), g = Xo(t, a), m = d[0] * g[0] + d[1] * g[1] < 0 ? [-d[0], -d[1]] : d;
					l.splice(p + 1, 0, a), y.splice(p + 1, 0, 0), u.splice(p + 1, 0, m), f.splice(p + 1, 0, m), M.splice(p, 1, x(l[p], a), x(a, l[p + 2])), p++;
				}
			}
			const F = () => {
				const t = M.length;
				for (let n = 1; n < t; n++) "cubic" !== M[n - 1].kind && "cubic" !== M[n].kind && p(n);
				r && t > 1 && "cubic" !== M[0].kind && "cubic" !== M[t - 1].kind && p(0);
			};
			F();
			const v = (e) => {
				const r = M[e];
				if ("cubic" !== r.kind) return;
				const o = f[e], s = u[e + 1], i = ds(t, n, l[e], l[e + 1], r.u, o, s);
				r.cubic = i, r.armS = Math.hypot(i.c1x - i.p0x, i.c1y - i.p0y), r.armE = Math.hypot(i.c2x - i.p3x, i.c2y - i.p3y);
			}, N = (n) => {
				const e = M[n];
				if ("cubic" !== e.kind || e.u.length <= 2) return;
				const r = ms(t, l[n], e.cubic, e.u);
				r && (e.u = r);
			}, I = (e) => {
				const r = M[e], s = l[e], i = l[e + 1];
				if ("fixed" === r.kind) return r.chi2 = r.seg ? Gr(t, n, r.seg, o) : 0, void (r.worst = 0);
				const c = "line" === r.kind ? to(t, n, s, i, o) : "arc" === r.kind && r.seg?.circle ? no(t, n, s, i, r.seg.circle, o) : eo(t, n, s, i, r.cubic, o);
				r.chi2 = c.chi2, r.worst = c.worst, "cubic" !== r.kind || ws(t, n, s, i, r.cubic, r.u, o) || (r.worst = 1 / 0);
			}, P = (e, o) => {
				const s = M.length, i = new Int32Array(s), c = new Int32Array(s);
				let a = 0;
				for (let t = e; t <= o; t++) t > e && y[t] && a++, i[t] = a, a++, c[t] = a;
				let h = a + 1;
				const p = 0 === e && o === s - 1;
				let x = !1;
				if (p && r && !y[0] && (c[s - 1] = 0, h = a, x = !0), x && h < 2) return;
				const d = new Float64Array(h), g = new Float64Array(h);
				for (let t = e; t <= o; t++) d[i[t]] = f[t][0], g[i[t]] = f[t][1], d[c[t]] = u[t + 1][0], g[c[t]] = u[t + 1][1];
				const m = new Float64Array(h), b = new Float64Array(h), w = new Float64Array(h), A = new Float64Array(h), k = new Float64Array(h), F = new Float64Array(h), v = new Float64Array(h);
				let N, I = 0;
				if (!p) {
					const t = (t) => !y[t] && (r || t > 0 && t < s);
					t(e) && (k[i[e]] += 1, F[i[e]] += f[e][0], v[i[e]] += f[e][1]), t(o + 1) && (k[c[o]] += 1, F[c[o]] += u[o + 1][0], v[c[o]] += u[o + 1][1]);
				}
				for (let r = e; r <= o; r++) {
					const e = M[r], o = l[r], s = l[r + 1], a = i[r], h = c[r];
					if ("cubic" !== e.kind) {
						const n = "line" === e.kind ? us(t[2 * s] - t[2 * o], t[2 * s + 1] - t[2 * o + 1]) : e.seg ? fs(t, e.seg) : f[r], i = "line" === e.kind ? n : e.seg ? ys(t, e.seg) : u[r + 1];
						n && i && (k[a] += 1, F[a] += n[0], v[a] += n[1], k[h] += 1, F[h] += i[0], v[h] += i[1]);
						continue;
					}
					const y = t[2 * o], p = t[2 * o + 1], x = t[2 * s], d = t[2 * s + 1];
					let g = 0, N = 0, P = 0, q = 0, L = 0, S = 0, C = 0;
					for (let r = o + 1; r < s; r++) {
						const s = e.u[r - o], i = 1 - s, c = i * i * i, a = 3 * i * i * s, l = 3 * i * s * s, h = s * s * s, u = 1 / (n[r] * n[r]), f = t[2 * r] - (c + a) * y - (l + h) * x, M = t[2 * r + 1] - (c + a) * p - (l + h) * d, m = a * e.armS, b = -l * e.armE;
						g += u * m * m, N += u * b * b, P += u * m * b, q += u * m * f, L += u * m * M, S += u * b * f, C += u * b * M;
					}
					m[a] += g, m[h] += N, w[a] += q, A[a] += L, w[h] += S, A[h] += C, h === a + 1 ? b[a] += P : I += P;
				}
				for (let t = 0; t < h; t++) if (k[t] > 0) {
					const n = es * (m[t] + 1);
					d[t] = F[t] / k[t], g[t] = v[t] / k[t], m[t] += n, w[t] += n * d[t], A[t] += n * g[t];
				} else {
					const n = ns * m[t] + 1e-9;
					m[t] += n, w[t] += n * d[t], A[t] += n * g[t];
				}
				if (x) if (2 === h) {
					const t = b[0] + I, n = m[0] * m[1] - t * t;
					N = Math.abs(n) > 1e-300 ? [Float64Array.of((w[0] * m[1] - t * w[1]) / n, (m[0] * w[1] - t * w[0]) / n), Float64Array.of((A[0] * m[1] - t * A[1]) / n, (m[0] * A[1] - t * A[0]) / n)] : null;
				} else N = function(t, n, e, r, o) {
					const s = t.length, i = -t[0], c = Float64Array.from(t);
					c[0] = t[0] - i, c[s - 1] = t[s - 1] - e * e / i;
					const a = bs(c, n, r, o), l = new Float64Array(s);
					l[0] = i, l[s - 1] = e;
					const h = bs(c, n, l, l);
					if (!a || !h) return null;
					const u = h[0], f = 1 + u[0] + e * u[s - 1] / i;
					if (!(Math.abs(f) > 1e-300)) return null;
					const y = (a[0][0] + e * a[0][s - 1] / i) / f, p = (a[1][0] + e * a[1][s - 1] / i) / f;
					for (let x = 0; x < s; x++) a[0][x] -= y * u[x], a[1][x] -= p * u[x];
					return a;
				}(m, b, I, w, A);
				else N = bs(m, b, w, A);
				if (!N) return;
				const P = new Array(h), q = new Float64Array(h);
				for (let t = 0; t < h; t++) {
					const n = N[0][t], e = N[1][t], r = Math.hypot(n, e);
					r > 1e-9 && Number.isFinite(r) && n * d[t] + e * g[t] > 0 ? (P[t] = [n / r, e / r], q[t] = k[t] > 0 ? 1 : r) : (P[t] = us(d[t], g[t]) ?? [1, 0], q[t] = 1);
				}
				for (let t = e; t <= o; t++) f[t] = P[i[t]], u[t + 1] = P[c[t]], M[t].armS *= q[i[t]], M[t].armE *= q[c[t]];
				x && (u[0] = f[0], f[s] = u[s]);
			}, q = (t, n) => {
				for (let e = 0; e < Vo; e++) {
					P(t, n);
					for (let e = t; e <= n; e++) v(e);
					for (let e = t; e <= n; e++) N(e);
					for (let e = t; e <= n; e++) v(e);
				}
				for (let e = t; e <= n; e++) I(e), M[e].touched = !1;
			}, L = () => q(0, M.length - 1), S = () => {
				const t = M.length;
				let n = 0;
				for (; n < t;) {
					if (!M[n].touched) {
						n++;
						continue;
					}
					const e = Math.max(0, n - Yo);
					let r = Math.min(t - 1, n + Yo);
					for (let o = n + 1; o < t && o <= r + Yo; o++) M[o].touched && (r = Math.min(t - 1, o + Yo));
					q(e, r), n = r + 1;
				}
			}, C = () => M.some((t) => t.worst > 1), E = (e, r = 2) => {
				const s = M[e], i = l[e], c = l[e + 1];
				let a = -1, h = -1;
				for (let l = i + r; l <= c - r; l++) {
					const [e, r] = xs(s.cubic, s.u[l - i]), c = Math.hypot(e - t[2 * l], r - t[2 * l + 1]) / Jr(n, l, o);
					c > h && (h = c, a = l);
				}
				if (a < 0 || !(n[a] > fr)) return a;
				for (let t = 1; t <= _o; t++) for (const e of [a - t, a + t]) if (e >= i + r && e <= c - r && n[e] <= fr) return e;
				return a;
			}, $ = (n, e) => {
				const r = M[n], o = ps(r.cubic, r.u[e - l[n]]) ?? Xo(t, e);
				l.splice(n + 1, 0, e), y.splice(n + 1, 0, 0), u.splice(n + 1, 0, o), f.splice(n + 1, 0, o), M.splice(n, 1, x(l[n], e), x(e, l[n + 2]));
			}, z = (e, r, s) => {
				const i = s.map((e) => ({
					...x(e.a, e.b),
					kind: "fixed",
					seg: e,
					chi2: Gr(t, n, e, o),
					worst: 0
				})), c = s.slice(0, -1).map((t) => t.b);
				l.splice(e + 1, r - e - 1, ...c), y.splice(e + 1, r - e - 1, ...c.map(() => 1)), u.splice(e + 1, r - e - 1, ...s.slice(0, -1).map((n) => ys(t, n))), f.splice(e + 1, r - e - 1, ...s.slice(1).map((n) => fs(t, n))), M.splice(e, r - e, ...i), p(e), p(e + s.length), f[e] = fs(t, s[0]), u[e + s.length] = ys(t, s[s.length - 1]);
			}, U = (t) => {
				const n = l[t], r = l[t + 1];
				let o = n, s = r;
				for (const e of h) if (e <= n && (o = e), e >= r) {
					s = e;
					break;
				}
				const i = l.indexOf(o), c = l.indexOf(s, i), a = e.filter((t) => t.a >= o && t.b <= s);
				return i < 0 || c <= i || 0 === a.length ? -1 : (z(i, c, a), i);
			};
			L();
			for (let B = 0; B < Qo && C(); B++) {
				let t = !1;
				for (let n = M.length - 1; n >= 0; n--) {
					const e = M[n];
					if (e.worst <= 1 || "cubic" !== e.kind || l[n + 1] - l[n] < is) continue;
					const r = E(n);
					r < 0 || ($(n, r), t = !0);
				}
				if (!t) break;
				S();
			}
			for (let B = 0; B < Wo && C(); B++) {
				let e = !1;
				for (let r = M.length - 1; r >= 0; r--) {
					const s = M[r];
					if (s.worst <= 1 || "cubic" !== s.kind) continue;
					e = !0;
					const i = l[r], c = l[r + 1], a = c - i < is && (n[i] >= fr || n[c] >= fr), h = r > 0 && !y[r] && "cubic" === M[r - 1].kind, d = r + 1 < M.length && !y[r + 1] && "cubic" === M[r + 1].kind;
					if (a && (h || d)) {
						const t = h && (!d || l[r] - l[r - 1] >= l[r + 2] - l[r + 1]) ? r : r + 1;
						l.splice(t, 1), y.splice(t, 1), u.splice(t, 1), f.splice(t, 1), M.splice(t - 1, 2, {
							...x(l[t - 1], l[t]),
							worst: 0
						});
					} else if (c - i >= hs) $(r, E(r, is));
					else if ((!a || y[r] && y[r + 1]) && to(t, n, i, c, o).worst <= 1) s.kind = "line", s.cubic = Ms(t, i, c), s.touched = !0;
					else if (!(c - i >= is) || y[r] && y[r + 1]) {
						const t = [];
						for (let n = i; n < c; n++) t.push({
							a: n,
							b: n + 1,
							kind: "line"
						});
						z(r, r + 1, t);
					} else p(r), p(r + 1), s.touched = !0;
				}
				if (!e) break;
				F(), S();
			}
			let O = !1;
			for (let B = M.length - 1; B >= 0 && C(); B--) {
				if (M[B].worst <= 1) continue;
				const t = U(B);
				t >= 0 && (B = t, O = !0);
			}
			if (C()) return null;
			const R = (t) => "line" === ("cubic" === t.kind ? "cubic" : "line" === t.kind ? "line" : t.seg?.kind ?? "line") ? 2 : 6, T = (e, r, s, i) => {
				let c = gs(a, e, r), l = ds(t, n, e, r, c, s, i);
				for (let o = 0; o < Ko; o++) {
					const o = ms(t, e, l, c);
					if (!o) break;
					c = o, l = ds(t, n, e, r, c, s, i);
				}
				const h = eo(t, n, e, r, l, o);
				return {
					kind: "cubic",
					cubic: l,
					u: c,
					armS: Math.hypot(l.c1x - l.p0x, l.c1y - l.p0y),
					armE: Math.hypot(l.c2x - l.p3x, l.c2y - l.p3y),
					chi2: h.chi2,
					worst: ws(t, n, e, r, l, c, o) ? h.worst : 1 / 0,
					touched: !1
				};
			}, X = new Array(l.length).fill(1);
			for (let B = 0; B < Go; B++) {
				let e = !1, r = 1;
				for (; r < M.length;) {
					const o = M[r - 1], s = M[r];
					if (!X[r] || y[r] || "cubic" !== o.kind || "cubic" !== s.kind) {
						r++;
						continue;
					}
					const i = l[r - 1], h = l[r + 1], p = .5 * (o.chi2 + s.chi2) + c * (R(o) + R(s));
					let x = f[r - 1], d = u[r + 1], g = T(i, h, x, d), m = null, b = null, w = g.worst <= 1 && .5 * g.chi2 + 6 * c <= p;
					if (!w && h - i >= 3) {
						const e = As(t, n, a, i, h), o = us(e.c1x - e.p0x, e.c1y - e.p0y) ?? us(e.c2x - e.p0x, e.c2y - e.p0y), s = us(e.p3x - e.c2x, e.p3y - e.c2y) ?? us(e.p3x - e.c1x, e.p3y - e.c1y), A = !y[r - 1] && r - 2 >= 0, k = !y[r + 1] && r + 1 < M.length, F = 1 === y[r - 1] || A && "cubic" === M[r - 2].kind, v = 1 === y[r + 1] || k && "cubic" === M[r + 1].kind;
						if (o && s && (F || v)) {
							F && (x = o), v && (d = s), g = T(i, h, x, d);
							let t = .5 * g.chi2 + 6 * c, n = p, e = g.worst <= 1;
							e && F && A && (m = T(l[r - 2], i, f[r - 2], x), e = m.worst <= 1, t += .5 * m.chi2, n += .5 * M[r - 2].chi2), e && v && k && (b = T(h, l[r + 2], d, u[r + 2]), e = b.worst <= 1, t += .5 * b.chi2, n += .5 * M[r + 1].chi2), w = e && t <= n;
						}
					}
					if (w) {
						O = !0, m && (M[r - 2] = m), b && (M[r + 1] = b), f[r - 1] = x, u[r + 1] = d, y[r - 1] || (u[r - 1] = x), y[r + 1] || (f[r + 1] = d), M.splice(r - 1, 2, g), l.splice(r, 1), y.splice(r, 1), u.splice(r, 1), f.splice(r, 1), X.splice(r, 1);
						for (let t = Math.max(0, r - 3); t <= Math.min(X.length - 1, r + 2); t++) X[t] = 1;
						e = !0;
					} else X[r] = 0, r++;
				}
				if (!e) break;
			}
			if (O) {
				const t = M.map((t) => ({
					...t,
					cubic: { ...t.cubic },
					u: Float64Array.from(t.u)
				})), n = u.map((t) => [t[0], t[1]]), e = f.map((t) => [t[0], t[1]]), r = t.reduce((t, n) => t + n.chi2, 0);
				if (L(), C() || M.reduce((t, n) => t + n.chi2, 0) > r) {
					M = t;
					for (let t = 0; t < n.length; t++) u[t] = n[t], f[t] = e[t];
				}
			}
			const j = [];
			for (let B = 0; B < M.length; B++) {
				const t = M[B], n = l[B], e = l[B + 1];
				"fixed" !== t.kind && "arc" !== t.kind || !t.seg ? "line" === t.kind || "fixed" === t.kind ? j.push({
					a: n,
					b: e,
					kind: "line"
				}) : j.push({
					a: n,
					b: e,
					kind: "cubic",
					cubic: t.cubic
				}) : j.push(t.seg);
			}
			return j;
		}(t, n, x, c, e < s.tau ? {
			...s,
			tau: e
		} : s, s);
		if (r) return r;
	}
	return x;
}
const jr = 6, Br = 256, Zr = 3, Dr = 1 / 0;
let Vr, Yr, Qr = "line";
function _r(t, n, e, r, o, s, i, c) {
	if (r - e <= 1) return Qr = "line", 2 * i.lambda;
	const a = i.lambda, l = to(t, n, e, r, i);
	let h, u, f = Dr, y = null;
	const p = l.worst <= 1;
	if (p && (f = .5 * l.chi2 + 2 * a, y = "line"), !p || .5 * l.chi2 > 4 * a) {
		const c = oo(t, e, r);
		let l = !1;
		if (c && function(t, n, e, r) {
			let o = Math.atan2(t[2 * n + 1] - r.cy, t[2 * n] - r.cx), s = 0, i = 0;
			for (let c = n + 1; c <= e; c++) {
				const n = Math.atan2(t[2 * c + 1] - r.cy, t[2 * c] - r.cx);
				let e = n - o;
				for (; e > Math.PI;) e -= 2 * Math.PI;
				for (; e < -Math.PI;) e += 2 * Math.PI;
				if (Math.abs(e) > 1e-9) {
					const t = e > 0 ? 1 : -1;
					if (0 === s) s = t;
					else if (t !== s) return !1;
					i += e;
				}
				o = n;
			}
			return Math.abs(i) < 11 / 6 * Math.PI;
		}(t, e, r, c) && function(t, n, e, r, o) {
			for (let s = n + 1; s < e; s++) if (r.r < Jr(t, s, o)) return !1;
			return !0;
		}(n, e, r, c, i)) {
			const o = no(t, n, e, r, c, i);
			if (o.worst <= 1) {
				l = !0;
				const t = .5 * o.chi2 + 6 * a;
				t < f && (f = t, y = "arc", h = c);
			}
		}
		if (!l) {
			const c = ro(t, e, r, o, s), l = eo(t, n, e, r, c, i);
			if (l.worst <= 1) {
				const t = .5 * l.chi2 + 6 * a;
				t < f && (f = t, y = "cubic", u = c);
			}
		}
	}
	if (null !== y) return Qr = y, Vr = h, Yr = u, f;
	if (!c) return Dr;
	const x = ro(t, e, r, o, s), M = eo(t, n, e, r, x, i);
	return l.worst <= M.worst ? (Qr = "line", .5 * l.chi2 + 2 * a) : (Qr = "cubic", Yr = x, .5 * M.chi2 + 6 * a);
}
const Wr = 6;
function Gr(t, n, e, r) {
	return Kr(t, n, e, r).chi2;
}
function Kr(t, n, e, r) {
	return "arc" === e.kind && e.circle ? no(t, n, e.a, e.b, e.circle, r) : "cubic" === e.kind && e.cubic ? eo(t, n, e.a, e.b, e.cubic, r) : to(t, n, e.a, e.b, r);
}
function Hr(t, n, e) {
	const r = n[2 * e.b], o = n[2 * e.b + 1];
	if ("line" === e.kind) t.push({
		type: "L",
		x: r,
		y: o
	});
	else if ("arc" === e.kind && e.circle) (function(t, n, e, r, o, s, i, c, a) {
		const l = Math.atan2(e - s.cy, n - s.cx), h = c + a >> 1;
		io(t, s, l, function(t, n, e) {
			const r = so(n - t);
			return so(e - t) <= r ? r : r - 2 * Math.PI;
		}(l, Math.atan2(o - s.cy, r - s.cx), Math.atan2(i[2 * h + 1] - s.cy, i[2 * h] - s.cx)), n, e, r, o);
	})(t, n[2 * e.a], n[2 * e.a + 1], r, o, e.circle, n, e.a, e.b);
	else if ("cubic" === e.kind && e.cubic) {
		const n = e.cubic;
		t.push({
			type: "C",
			x1: n.c1x,
			y1: n.c1y,
			x2: n.c2x,
			y2: n.c2y,
			x: r,
			y: o
		});
	} else t.push({
		type: "L",
		x: r,
		y: o
	});
}
function Jr(t, n, e) {
	const r = e.tau * t[n];
	return r > e.band ? r : e.band;
}
function to(t, n, e, r, o) {
	const s = t[2 * e], i = t[2 * e + 1];
	let c = t[2 * r] - s, a = t[2 * r + 1] - i;
	const l = Math.hypot(c, a), h = l >= 1e-12;
	h && (c /= l, a /= l);
	let u = 0, f = 0;
	for (let y = e + 1; y < r; y++) {
		const e = h ? Math.abs((t[2 * y] - s) * a - (t[2 * y + 1] - i) * c) : Math.hypot(t[2 * y] - s, t[2 * y + 1] - i), r = n[y];
		f += e * e / (r * r);
		const l = e / Jr(n, y, o);
		l > u && (u = l);
	}
	return {
		chi2: f,
		worst: u
	};
}
function no(t, n, e, r, o, s) {
	let i = 0, c = 0;
	for (let a = e + 1; a < r; a++) {
		const e = Math.abs(Math.hypot(t[2 * a] - o.cx, t[2 * a + 1] - o.cy) - o.r), r = n[a];
		c += e * e / (r * r);
		const l = e / Jr(n, a, s);
		l > i && (i = l);
	}
	return {
		chi2: c,
		worst: i
	};
}
function eo(t, n, e, r, o, s) {
	const i = r - e + 1;
	let c = 0, a = t[2 * e], l = t[2 * e + 1], h = 0, u = 0, f = 0;
	for (let p = 1; p < i; p++) {
		const n = e + p;
		f += Math.hypot(t[2 * n] - t[2 * (n - 1)], t[2 * n + 1] - t[2 * (n - 1) + 1]);
	}
	const y = f > 1e-12 ? f : 1;
	for (let p = e + 1; p < r; p++) {
		c += Math.hypot(t[2 * p] - a, t[2 * p + 1] - l), a = t[2 * p], l = t[2 * p + 1];
		const e = t[2 * p], r = t[2 * p + 1], i = Rn(o, e, r, c / y), f = 1 - i, x = f * f * f * o.p0x + 3 * f * f * i * o.c1x + 3 * f * i * i * o.c2x + i * i * i * o.p3x, M = f * f * f * o.p0y + 3 * f * f * i * o.c1y + 3 * f * i * i * o.c2y + i * i * i * o.p3y, d = Math.hypot(x - e, M - r), g = n[p];
		u += d * d / (g * g);
		const m = d / Jr(n, p, s);
		m > h && (h = m);
	}
	return {
		chi2: u,
		worst: h
	};
}
function ro(t, n, e, r, o) {
	const s = e - n + 1, i = new Float64Array(s);
	for (let l = 1; l < s; l++) {
		const e = n + l;
		i[l] = i[l - 1] + Math.hypot(t[2 * e] - t[2 * (e - 1)], t[2 * e + 1] - t[2 * (e - 1) + 1]);
	}
	const c = i[s - 1] || 1;
	for (let l = 0; l < s; l++) i[l] /= c;
	let a = On(t, n, e, i, r[0], r[1], -o[0], -o[1]);
	for (let l = 0; l < 1; l++) {
		let c = !0, l = -1;
		for (let e = 0; e < s; e++) {
			const r = Rn(a, t[2 * (n + e)], t[2 * (n + e) + 1], i[e]);
			if (r <= l) {
				c = !1;
				break;
			}
			i[e] = r, l = r;
		}
		if (!c) break;
		a = On(t, n, e, i, r[0], r[1], -o[0], -o[1]);
	}
	return a;
}
function oo(t, n, e) {
	if (e - n < 2) return null;
	const r = t[2 * n], o = t[2 * n + 1], s = t[2 * e], i = t[2 * e + 1], c = (r + s) / 2, a = (o + i) / 2;
	let l = s - r, h = i - o;
	const u = Math.hypot(l, h);
	if (u < 1e-9) return null;
	l /= u, h /= u;
	const f = -h, y = l, p = u * u / 4;
	let x = 0, M = 0;
	for (let m = n; m <= e; m++) {
		const n = t[2 * m] - c, e = t[2 * m + 1] - a, r = n * f + e * y;
		x += (n * n + e * e - p) * r, M += r * r;
	}
	if (M < 1e-9) return null;
	const d = x / (2 * M), g = Math.hypot(d, u / 2);
	return !isFinite(g) || g < 1e-6 || g > 1e7 ? null : {
		cx: c + d * f,
		cy: a + d * y,
		r: g
	};
}
function so(t) {
	let n = t;
	for (; n < 0;) n += 2 * Math.PI;
	for (; n >= 2 * Math.PI;) n -= 2 * Math.PI;
	return n;
}
function io(t, n, e, r, o, s, i, c) {
	const a = Math.max(1, Math.ceil(Math.abs(r) / (Math.PI / 2))), l = r / a, h = 4 / 3 * Math.tan(l / 4), { cx: u, cy: f, r: y } = n;
	let p = e, x = o, M = s;
	for (let d = 0; d < a; d++) {
		const n = d === a - 1 ? e + r : p + l, o = u + y * Math.cos(n), s = f + y * Math.sin(n), g = x - h * y * Math.sin(p), m = M + h * y * Math.cos(p), b = o + h * y * Math.sin(n), w = s - h * y * Math.cos(n), A = d === a - 1 ? i : o, k = d === a - 1 ? c : s;
		t.push({
			type: "C",
			x1: g,
			y1: m,
			x2: b,
			y2: w,
			x: A,
			y: k
		}), p = n, x = o, M = s;
	}
}
function co(t, n, e, r, o) {
	const s = [];
	for (let u = e; u <= r; u++) o(u) || s.push(u);
	if (s.length < 3) return null;
	const i = [];
	for (const u of s) i.push(t[2 * u], t[2 * u + 1]);
	const c = function(t, n, e) {
		const r = e - 0 + 1;
		if (r < 3) return null;
		let o = 0, s = 0;
		for (let k = 0; k <= e; k++) o += t[2 * k], s += t[2 * k + 1];
		const i = o / r, c = s / r;
		let a = 0, l = 0, h = 0, u = 0, f = 0, y = 0, p = 0;
		for (let k = 0; k <= e; k++) {
			const n = t[2 * k] - i, e = t[2 * k + 1] - c;
			a += n * n, l += n * e, h += e * e, u += n * n * n, f += e * e * e, y += n * e * e, p += e * n * n;
		}
		const x = a * h - l * l;
		if (Math.abs(x) < 1e-9) return null;
		const M = (u + y) / 2, d = (f + p) / 2, g = (M * h - d * l) / x, m = (d * a - M * l) / x, b = g + i, w = m + c, A = Math.sqrt(Math.max(0, g * g + m * m + (a + h) / r));
		return !isFinite(A) || A < 1e-6 || A > 1e7 ? null : {
			cx: b,
			cy: w,
			r: A
		};
	}(i, 0, s.length - 1);
	if (!c) return null;
	let { cx: a, cy: l, r: h } = c;
	for (let u = 0; u < 6; u++) {
		const e = [
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0,
			0
		], r = [
			0,
			0,
			0
		];
		for (const i of s) {
			const o = t[2 * i] - a, s = t[2 * i + 1] - l, c = Math.hypot(o, s);
			if (c < 1e-9) continue;
			const u = 1 / (n[i] * n[i]), f = c - h, y = [
				-o / c,
				-s / c,
				-1
			];
			for (let t = 0; t < 3; t++) {
				r[t] += u * y[t] * f;
				for (let n = 0; n < 3; n++) e[3 * t + n] += u * y[t] * y[n];
			}
		}
		const o = mo(e, r);
		if (!o) break;
		if (a -= o[0], l -= o[1], h -= o[2], Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) < 1e-7) break;
	}
	return !isFinite(h) || h < 1e-6 || h > 1e7 ? null : {
		cx: a,
		cy: l,
		r: h
	};
}
const ao = 3, lo = 5;
function ho(t, n, e) {
	const r = Math.cos(t.angle), o = Math.sin(t.angle), s = n - t.cx, i = e - t.cy;
	let c = Math.abs(s * r + i * o), a = Math.abs(-s * o + i * r), l = t.rx, h = t.ry;
	if (l < h && ([l, h] = [h, l], [c, a] = [a, c]), a > 0) {
		if (c > 0) {
			const t = c / l, n = a / h, e = t * t + n * n - 1;
			if (0 === e) return 0;
			const r = l / h * (l / h), o = r * t;
			let s = n - 1, i = e < 0 ? 0 : Math.hypot(o, n) - 1, u = 0;
			for (let c = 0; c < 128 && (u = (s + i) / 2, u !== s && u !== i); c++) {
				const t = o / (u + r), e = n / (u + 1), c = t * t + e * e - 1;
				if (c > 0) s = u;
				else {
					if (!(c < 0)) break;
					i = u;
				}
			}
			const f = r * c / (u + r), y = a / (u + 1);
			return Math.hypot(f - c, y - a);
		}
		return Math.abs(a - h);
	}
	const u = l * c, f = l * l - h * h;
	if (u < f) {
		const t = u / f;
		return Math.hypot(l * t - c, h * Math.sqrt(1 - t * t));
	}
	return Math.abs(c - l);
}
function uo(t, n) {
	const e = n.length;
	for (let o = 0; o < e; o++) {
		let r = o;
		for (let n = o + 1; n < e; n++) Math.abs(t[n][o]) > Math.abs(t[r][o]) && (r = n);
		if (Math.abs(t[r][o]) < 1e-300) return null;
		[t[o], t[r]] = [t[r], t[o]], [n[o], n[r]] = [n[r], n[o]];
		for (let s = o + 1; s < e; s++) {
			const r = t[s][o] / t[o][o];
			for (let n = o; n < e; n++) t[s][n] -= r * t[o][n];
			n[s] -= r * n[o];
		}
	}
	const r = new Array(e).fill(0);
	for (let o = e - 1; o >= 0; o--) {
		let s = n[o];
		for (let n = o + 1; n < e; n++) s -= t[o][n] * r[n];
		r[o] = s / t[o][o];
	}
	return r.every(Number.isFinite) ? r : null;
}
const fo = 256, yo = .4;
function po(t, n, e, r) {
	const o = t.length >> 1;
	if (o < 5) return [];
	const s = o - 1, i = [];
	let c = 1 / 0, a = 1 / 0, l = -1 / 0, h = -1 / 0;
	for (let y = 0; y < s; y++) c = Math.min(c, t[2 * y]), l = Math.max(l, t[2 * y]), a = Math.min(a, t[2 * y + 1]), h = Math.max(h, t[2 * y + 1]);
	const u = Math.hypot(l - c, h - a), f = co(t, n, 0, o - 2, () => !1);
	if (f && 2 * f.r <= u) {
		let o = 0;
		for (let e = 0; e < s; e++) {
			const r = Math.hypot(t[2 * e] - f.cx, t[2 * e + 1] - f.cy) - f.r;
			o += r * r / (n[e] * n[e]);
		}
		const c = .5 * o + e.lambda * ao;
		o <= e.tau * e.tau * Math.max(1, s - ao) && c <= r && Math.abs(Mo({
			...f,
			rx: f.r,
			ry: f.r,
			angle: 0
		}, t, s)) > 1.9 * Math.PI && i.push({
			prim: {
				kind: "circle",
				circle: f
			},
			cost: c
		});
	}
	if (!yr(e) && xo(n, s)) {
		const o = function(t, n, e) {
			if (e < 6) return null;
			let r = 0, o = 0;
			for (let N = 0; N < e; N++) r += t[2 * N], o += t[2 * N + 1];
			const s = r / e, i = o / e;
			let c = 0, a = 0, l = 0;
			for (let N = 0; N < e; N++) {
				const n = t[2 * N] - s, e = t[2 * N + 1] - i;
				c += n * n, a += e * e, l += n * e;
			}
			c /= e, a /= e, l /= e;
			const h = (c + a) / 2, u = Math.sqrt(Math.max(0, ((c - a) / 2) ** 2 + l * l)), f = h + u, y = h - u;
			if (!(y > 1e-6)) return null;
			const p = Math.min(e, fo), x = new Int32Array(p);
			for (let N = 0; N < p; N++) x[N] = Math.floor(N * e / p);
			let M = [
				s,
				i,
				Math.log(Math.sqrt(2 * f)),
				Math.log(Math.sqrt(2 * y)),
				.5 * Math.atan2(2 * l, c - a)
			];
			const d = (e, r) => {
				const o = Math.exp(e[2]), s = Math.exp(e[3]), i = Math.cos(e[4]), c = Math.sin(e[4]);
				let a = 0;
				for (let l = 0; l < p; l++) {
					const h = x[l], u = t[2 * h] - e[0], f = t[2 * h + 1] - e[1], y = u * i + f * c, p = -u * c + f * i, M = y * y / (o * o) + p * p / (s * s) - 1, d = 2 * Math.hypot(y / (o * o), p / (s * s)), g = d > 1e-12 ? M / d / n[h] : 0;
					r[l] = g, a += g * g;
				}
				return a;
			}, g = new Float64Array(p), m = new Float64Array(p), b = Array.from({ length: 5 }, () => new Float64Array(p));
			let w = d(M, g), A = .001;
			const k = Math.sqrt(f), F = [
				1e-6 * k,
				1e-6 * k,
				1e-7,
				1e-7,
				1e-7
			];
			for (let N = 0; N < 40; N++) {
				for (let r = 0; r < 5; r++) {
					const t = M.slice();
					t[r] += F[r], d(t, b[r]);
					for (let n = 0; n < p; n++) b[r][n] = (b[r][n] - g[n]) / F[r];
				}
				const t = Array.from({ length: 5 }, () => new Array(5).fill(0)), n = new Array(5).fill(0);
				for (let r = 0; r < 5; r++) {
					for (let n = r; n < 5; n++) {
						let e = 0;
						for (let t = 0; t < p; t++) e += b[r][t] * b[n][t];
						t[r][n] = e, t[n][r] = e;
					}
					let e = 0;
					for (let t = 0; t < p; t++) e += b[r][t] * g[t];
					n[r] = -e;
				}
				let e = !1;
				for (let r = 0; r < 8 && !e; r++) {
					const r = uo(t.map((t, n) => t.map((t, e) => n === e ? t * (1 + A) + 1e-12 : t)), n.slice());
					if (!r) {
						A *= 10;
						continue;
					}
					const o = M.map((t, n) => t + r[n]), s = d(o, m);
					if (s < w) {
						const t = w - s;
						M = o, g.set(m), w = s, A = Math.max(1e-9, A / 10), e = !0, t <= 1e-10 * Math.max(1, w) && (N = 40);
					} else A *= 10;
				}
				if (!e) break;
			}
			const v = {
				cx: M[0],
				cy: M[1],
				rx: Math.exp(M[2]),
				ry: Math.exp(M[3]),
				angle: M[4]
			};
			return Number.isFinite(v.cx + v.cy + v.rx + v.ry + v.angle + w) ? {
				ellipse: v,
				spread: w / p
			} : null;
		}(t, n, s), c = o && o.spread <= 4 * e.tau * e.tau ? o.ellipse : null;
		if (c && Math.min(c.rx, c.ry) >= yo && 2 * Math.max(c.rx, c.ry) <= u) {
			let o = 0;
			for (let e = 0; e < s; e++) {
				const r = ho(c, t[2 * e], t[2 * e + 1]);
				o += r * r / (n[e] * n[e]);
			}
			const a = .5 * o + e.lambda * lo;
			o <= e.tau * e.tau * Math.max(1, s - lo) && a < r && Math.abs(Mo(c, t, s)) > 1.9 * Math.PI && i.push({
				prim: {
					kind: "ellipse",
					ellipse: c
				},
				cost: a
			});
		}
	}
	return 2 === i.length && i[1].cost < i[0].cost && i.reverse(), i;
}
function xo(t, n) {
	let e = 0;
	for (let r = 0; r < n; r++) t[r] < fr && e++;
	return 2 * e >= n;
}
function Mo(t, n, e) {
	const r = Math.cos(t.angle), o = Math.sin(t.angle), s = (e) => {
		const s = n[2 * e] - t.cx, i = n[2 * e + 1] - t.cy;
		return Math.atan2((-s * o + i * r) / t.ry, (s * r + i * o) / t.rx);
	};
	let i = 0, c = s(0);
	for (let a = 1; a <= e; a++) {
		const t = s(a % e);
		let n = t - c;
		n > Math.PI && (n -= 2 * Math.PI), n < -Math.PI && (n += 2 * Math.PI), i += n, c = t;
	}
	return i;
}
function go(t, n) {
	const e = Math.cos(t.angle), r = Math.sin(t.angle), o = t.rx * Math.cos(n), s = t.ry * Math.sin(n), i = -t.rx * Math.sin(n), c = t.ry * Math.cos(n);
	return [
		t.cx + o * e - s * r,
		t.cy + o * r + s * e,
		i * e - c * r,
		i * r + c * e
	];
}
function mo(t, n) {
	const [e, r, o, s, i, c, a, l, h] = t, u = e * (i * h - c * l) - r * (s * h - c * a) + o * (s * l - i * a);
	return Math.abs(u) < 1e-12 ? null : [
		(n[0] * (i * h - c * l) - r * (n[1] * h - c * n[2]) + o * (n[1] * l - i * n[2])) / u,
		(e * (n[1] * h - c * n[2]) - n[0] * (s * h - c * a) + o * (s * n[2] - n[1] * a)) / u,
		(e * (i * n[2] - n[1] * l) - r * (s * n[2] - n[1] * a) + n[0] * (s * l - i * a)) / u
	];
}
function bo(t, n, e) {
	const r = (n - t.cx) * t.dx + (e - t.cy) * t.dy;
	return [t.cx + r * t.dx, t.cy + r * t.dy];
}
function wo(t, n, e) {
	const r = n - t.cx, o = e - t.cy, s = Math.hypot(r, o);
	return s < 1e-12 ? [n, e] : [t.cx + r * t.r / s, t.cy + o * t.r / s];
}
function Ao(t, n) {
	const e = t.dx * n.dy - t.dy * n.dx;
	if (Math.abs(e) < 1e-9) return null;
	const r = ((n.cx - t.cx) * n.dy - (n.cy - t.cy) * n.dx) / e;
	return [t.cx + t.dx * r, t.cy + t.dy * r];
}
function ko(t, n, e, r) {
	const o = t.cx - n.cx, s = t.cy - n.cy, i = o * t.dx + s * t.dy, c = i * i - (o * o + s * s - n.r * n.r);
	if (c < 0) return null;
	const a = Math.sqrt(c), l = [t.cx + t.dx * (-i - a), t.cy + t.dy * (-i - a)], h = [t.cx + t.dx * (-i + a), t.cy + t.dy * (-i + a)];
	return Math.hypot(l[0] - e, l[1] - r) <= Math.hypot(h[0] - e, h[1] - r) ? l : h;
}
const Fo = 1, vo = .25;
function No(t, n, [e, r], [o, s]) {
	if ("line" === t.kind && "line" === n.kind && t.line && n.line) {
		const e = Ao(t.line, n.line), r = t.line.dx * n.line.dy - t.line.dy * n.line.dx, i = Math.atan2(Math.abs(r), t.line.dx * n.line.dx + t.line.dy * n.line.dy), c = i >= Ir ? .5 + Math.min(3, Nr / Math.max(.2, Math.sin(.5 * (Math.PI - i)))) : .5;
		return e && Math.hypot(e[0] - o, e[1] - s) <= c ? e : null;
	}
	let i = null;
	return t.line && n.circle ? i = ko(t.line, n.circle, e, r) : t.circle && n.line ? i = ko(n.line, t.circle, e, r) : t.circle && n.circle && (i = function(t, n, e, r) {
		const o = n.cx - t.cx, s = n.cy - t.cy, i = Math.hypot(o, s);
		if (i < 1e-9 || i > t.r + n.r || i < Math.abs(t.r - n.r)) return null;
		const c = (t.r * t.r - n.r * n.r + i * i) / (2 * i), a = Math.sqrt(Math.max(0, t.r * t.r - c * c)), l = t.cx + c * o / i, h = t.cy + c * s / i, u = [l + a * s / i, h - a * o / i], f = [l - a * s / i, h + a * o / i];
		return Math.hypot(u[0] - e, u[1] - r) <= Math.hypot(f[0] - e, f[1] - r) ? u : f;
	}(t.circle, n.circle, e, r)), i && Math.hypot(i[0] - e, i[1] - r) <= 1.5 ? i : null;
}
function Io(t, n, e, r) {
	const o = bo(t, n.cx, n.cy);
	return Math.abs(Math.hypot(o[0] - n.cx, o[1] - n.cy) - n.r) <= vo ? o : ko(t, n, e, r);
}
function Po(t, n, e, r) {
	const o = (t, n) => null !== t && Math.hypot(t[0] - e, t[1] - r) <= n;
	if (n.cornerStart) {
		const { apexX: e, apexY: r, vertX: o, vertY: s } = n;
		return No(t, n, [e, r], [o, s]) ?? [e, r];
	}
	if (t.line && n.line) {
		const s = Ao(t.line, n.line);
		return o(s, Fo) ? s : [e, r];
	}
	if (t.line && n.circle) {
		const s = Io(t.line, n.circle, e, r);
		return o(s, Fo) ? s : bo(t.line, e, r);
	}
	if (t.circle && n.line) {
		const s = Io(n.line, t.circle, e, r);
		return o(s, Fo) ? s : bo(n.line, e, r);
	}
	return t.circle && n.circle ? [e, r] : t.line ? bo(t.line, e, r) : n.line ? bo(n.line, e, r) : t.circle ? wo(t.circle, e, r) : n.circle ? wo(n.circle, e, r) : [e, r];
}
function qo(t, n, e, r, o, s, i) {
	let c, a;
	if (t.line) c = t.line.dx, a = t.line.dy;
	else {
		if (!t.circle) return null;
		{
			c = -(e - t.circle.cy), a = n - t.circle.cx;
			const r = Math.hypot(c, a);
			if (r < 1e-12) return null;
			c /= r, a /= r;
		}
	}
	return c * (s - r) + a * (i - o) < 0 && (c = -c, a = -a), [c, a];
}
function Lo(t, n, e) {
	let r = 0;
	for (let o = n + 1; o <= e; o++) r += Math.hypot(t[2 * o] - t[2 * (o - 1)], t[2 * o + 1] - t[2 * (o - 1) + 1]);
	return r;
}
function So(t, n, e, r, o, s) {
	let i = 0, c = Math.atan2(n[2 * e + 1] - t.cy, n[2 * e] - t.cx);
	for (let h = e + 1; h <= r; h++) {
		const e = Math.atan2(n[2 * h + 1] - t.cy, n[2 * h] - t.cx);
		let r = e - c;
		for (; r > Math.PI;) r -= 2 * Math.PI;
		for (; r <= -Math.PI;) r += 2 * Math.PI;
		i += r, c = e;
	}
	const a = so(s - o), l = a - 2 * Math.PI;
	return Math.abs(a - i) <= Math.abs(l - i) ? a : l;
}
function Co(t, n, e, r) {
	let o = 1 / 0, s = 1 / 0, i = -1 / 0, c = -1 / 0;
	for (let h = e; h <= r; h++) {
		const t = n[2 * h], e = n[2 * h + 1];
		t < o && (o = t), t > i && (i = t), e < s && (s = e), e > c && (c = e);
	}
	const a = Math.max(4, Math.hypot(i - o, c - s)), l = (t, n) => t >= o - a && t <= i + a && n >= s - a && n <= c + a;
	return l(t.c1x, t.c1y) && l(t.c2x, t.c2y);
}
const Eo = 1, $o = 64;
function zo(t, n, e, r) {
	const o = /* @__PURE__ */ new Float64Array(65), s = /* @__PURE__ */ new Float64Array(65);
	for (let c = 0; c <= $o; c++) {
		const n = c / $o, e = 1 - n;
		o[c] = e * e * e * t.p0x + 3 * e * e * n * t.c1x + 3 * e * n * n * t.c2x + n * n * n * t.p3x, s[c] = e * e * e * t.p0y + 3 * e * e * n * t.c1y + 3 * e * n * n * t.c2y + n * n * n * t.p3y;
	}
	let i = 0;
	for (let c = e + 1; c < r; c++) {
		const t = n[2 * c], e = n[2 * c + 1];
		let r = 1 / 0;
		for (let n = 0; n < $o; n++) {
			const i = o[n + 1] - o[n], c = s[n + 1] - s[n], a = i * i + c * c;
			let l = a > 0 ? ((t - o[n]) * i + (e - s[n]) * c) / a : 0;
			l = l < 0 ? 0 : l > 1 ? 1 : l;
			const h = Math.hypot(t - o[n] - l * i, e - s[n] - l * c);
			h < r && (r = h);
		}
		r > i && (i = r);
	}
	return i;
}
const Uo = 1e3;
function Oo(t, n, e, r) {
	const o = n[r], s = n[(r - 1 + e) % e], i = n[(r + 1) % e], c = vr(t[2 * s], t[2 * s + 1], t[2 * o], t[2 * o + 1], t[2 * i], t[2 * i + 1]) * Math.PI / 180, a = .5 * (Math.PI - c);
	return Math.min(3, Math.max(Nr, Nr / Math.max(.2, Math.sin(a))));
}
const Ro = 2.5;
function To(t, n, e, r, o, s, i, c, a, l, h, u) {
	const f = (t.length >> 1) - 1, y = t[0], p = t[1], x = t[2 * f], M = t[2 * f + 1], d = (e) => {
		if (!i) return !1;
		if (0 === e || e === f) return !0;
		if (n[e] >= Uo) return !0;
		const r = t[2 * e], o = t[2 * e + 1];
		return Math.hypot(r - y, o - p) <= Nr || Math.hypot(r - x, o - M) <= Nr;
	}, g = {
		kind: e.kind,
		pts: t,
		sig: n,
		a: e.a,
		b: e.b,
		from: r,
		to: o,
		cornerStart: s,
		shows: u,
		apexX: c,
		apexY: a,
		vertX: l,
		vertY: h,
		skip: d
	};
	if ("line" === e.kind) {
		const r = function(t, n, e, r, o) {
			let s = 0, i = 0, c = 0, a = 0;
			for (let x = e; x <= r; x++) {
				if (o(x)) continue;
				const e = 1 / (n[x] * n[x]);
				s += e, i += e * t[2 * x], c += e * t[2 * x + 1], a++;
			}
			if (a < 2 || s <= 0) return null;
			i /= s, c /= s;
			let l = 0, h = 0, u = 0;
			for (let x = e; x <= r; x++) {
				if (o(x)) continue;
				const e = 1 / (n[x] * n[x]), r = t[2 * x] - i, s = t[2 * x + 1] - c;
				l += e * r * r, h += e * r * s, u += e * s * s;
			}
			const f = .5 * Math.atan2(2 * h, l - u);
			let y = Math.cos(f), p = Math.sin(f);
			return y * (t[2 * r] - t[2 * e]) + p * (t[2 * r + 1] - t[2 * e + 1]) < 0 && (y = -y, p = -p), {
				cx: i,
				cy: c,
				dx: y,
				dy: p
			};
		}(t, n, e.a, e.b, d);
		r ? g.line = r : g.kind = "line";
	} else if ("arc" === e.kind) {
		const r = co(t, n, e.a, e.b, d) ?? e.circle;
		r && (g.circle = r);
	}
	return g;
}
function Xo(t, n) {
	const e = t.length >> 1, r = Math.max(0, n - 1), o = Math.min(e - 1, n + 1);
	let s = t[2 * o] - t[2 * r], i = t[2 * o + 1] - t[2 * r + 1];
	const c = Math.hypot(s, i);
	return c < 1e-12 ? jo(t, n) : (s /= c, i /= c, [s, i]);
}
function jo(t, n) {
	const e = t.length >> 1, r = n + 1 < e ? n + 1 : n, o = n + 1 < e ? n : n - 1;
	let s = t[2 * r] - t[2 * o], i = t[2 * r + 1] - t[2 * o + 1];
	const c = Math.hypot(s, i);
	return c < 1e-12 ? [1, 0] : (s /= c, i /= c, [s, i]);
}
function Bo(t, n) {
	const e = n - 1 >= 0 ? n - 1 : n, r = n - 1 >= 0 ? n : n + 1;
	let o = t[2 * e] - t[2 * r], s = t[2 * e + 1] - t[2 * r + 1];
	const i = Math.hypot(o, s);
	return i < 1e-12 ? [-1, 0] : (o /= i, s /= i, [o, s]);
}
function Zo(t, n, e, r) {
	const o = new Array(2 * (r - e + 1)), s = new Array(r - e + 1);
	for (let i = e; i <= r; i++) o[2 * (i - e)] = t[2 * i], o[2 * (i - e) + 1] = t[2 * i + 1], s[i - e] = n[i];
	return {
		pts: o,
		sig: s
	};
}
function Do(t, n, e, r, o) {
	const s = e === r ? o : (r - e + o) % o, i = new Array(2 * (s + 1)), c = new Array(s + 1);
	for (let a = 0; a <= s; a++) {
		const r = (e + a) % o;
		i[2 * a] = t[2 * r], i[2 * a + 1] = t[2 * r + 1], c[a] = n[r];
	}
	return {
		pts: i,
		sig: c
	};
}
const Vo = 3, Yo = 2, Qo = 4, _o = 2, Wo = 8, Go = 6, Ko = 2, Ho = 2, Jo = .5, ts = 8, ns = .001, es = 1e8, rs = 3, os = 1, ss = .02, is = 4, cs = Math.PI / 2, as = 2, ls = 3, hs = 8;
function us(t, n) {
	const e = Math.hypot(t, n);
	return e > 1e-12 && Number.isFinite(e) ? [t / e, n / e] : null;
}
function fs(t, n) {
	const e = t[2 * n.a], r = t[2 * n.a + 1];
	if ("cubic" === n.kind && n.cubic) {
		const t = n.cubic, e = us(t.c1x - t.p0x, t.c1y - t.p0y) ?? us(t.c2x - t.p0x, t.c2y - t.p0y);
		if (e) return e;
	} else if ("arc" === n.kind && n.circle) {
		const o = n.circle;
		let s = -(r - o.cy), i = e - o.cx;
		s * (t[2 * (n.a + 1)] - e) + i * (t[2 * (n.a + 1) + 1] - r) < 0 && (s = -s, i = -i);
		const c = us(s, i);
		if (c) return c;
	}
	return us(t[2 * n.b] - e, t[2 * n.b + 1] - r) ?? [1, 0];
}
function ys(t, n) {
	const e = t[2 * n.b], r = t[2 * n.b + 1];
	if ("cubic" === n.kind && n.cubic) {
		const t = n.cubic, e = us(t.p3x - t.c2x, t.p3y - t.c2y) ?? us(t.p3x - t.c1x, t.p3y - t.c1y);
		if (e) return e;
	} else if ("arc" === n.kind && n.circle) {
		const o = n.circle;
		let s = -(r - o.cy), i = e - o.cx;
		s * (e - t[2 * (n.b - 1)]) + i * (r - t[2 * (n.b - 1) + 1]) < 0 && (s = -s, i = -i);
		const c = us(s, i);
		if (c) return c;
	}
	return us(e - t[2 * n.a], r - t[2 * n.a + 1]) ?? [1, 0];
}
function ps(t, n) {
	const e = 1 - n;
	return us(3 * e * e * (t.c1x - t.p0x) + 6 * e * n * (t.c2x - t.c1x) + 3 * n * n * (t.p3x - t.c2x), 3 * e * e * (t.c1y - t.p0y) + 6 * e * n * (t.c2y - t.c1y) + 3 * n * n * (t.p3y - t.c2y));
}
function xs(t, n) {
	const e = 1 - n, r = e * e * e, o = 3 * e * e * n, s = 3 * e * n * n, i = n * n * n;
	return [r * t.p0x + o * t.c1x + s * t.c2x + i * t.p3x, r * t.p0y + o * t.c1y + s * t.c2y + i * t.p3y];
}
function Ms(t, n, e) {
	const r = t[2 * n], o = t[2 * n + 1], s = t[2 * e], i = t[2 * e + 1];
	return {
		p0x: r,
		p0y: o,
		c1x: r + (s - r) / 3,
		c1y: o + (i - o) / 3,
		c2x: r + 2 * (s - r) / 3,
		c2y: o + 2 * (i - o) / 3,
		p3x: s,
		p3y: i
	};
}
function ds(t, n, e, r, o, s, i) {
	const c = t[2 * e], a = t[2 * e + 1], l = t[2 * r], h = t[2 * r + 1];
	let u = 0, f = 0, y = 0, p = 0, x = 0;
	for (let w = e + 1; w < r; w++) {
		const r = o[w - e], M = 1 - r, d = M * M * M, g = 3 * M * M * r, m = 3 * M * r * r, b = r * r * r, A = 1 / (n[w] * n[w]), k = g * s[0], F = g * s[1], v = -m * i[0], N = -m * i[1], I = t[2 * w] - (d + g) * c - (m + b) * l, P = t[2 * w + 1] - (d + g) * a - (m + b) * h;
		u += A * (k * k + F * F), f += A * (k * v + F * N), y += A * (v * v + N * N), p += A * (k * I + F * P), x += A * (v * I + N * P);
	}
	const M = Math.hypot(l - c, h - a), d = ss * M, g = os * M;
	let m = M / 3, b = M / 3;
	if (u > 0 && y > 0) {
		const t = (t) => t < d ? d : t > g ? g : t, n = (t, n) => u * t * t + 2 * f * t * n + y * n * n - 2 * (p * t + x * n), e = u * y - f * f, r = (p * y - x * f) / e, o = (u * x - f * p) / e;
		if (e > 1e-12 * u * y && r >= d && r <= g && o >= d && o <= g) m = r, b = o;
		else {
			let e = 1 / 0;
			for (const r of [d, g]) {
				const o = t((x - f * r) / y), s = t((p - f * r) / u), i = n(r, o), c = n(s, r);
				i < e && (e = i, m = r, b = o), c < e && (e = c, m = s, b = r);
			}
		}
	}
	return {
		p0x: c,
		p0y: a,
		c1x: c + m * s[0],
		c1y: a + m * s[1],
		c2x: l - b * i[0],
		c2y: h - b * i[1],
		p3x: l,
		p3y: h
	};
}
function gs(t, n, e) {
	const r = new Float64Array(e - n + 1), o = t[e] - t[n] || 1;
	for (let s = n + 1; s < e; s++) r[s - n] = (t[s] - t[n]) / o;
	return r[e - n] = 1, r;
}
function ms(t, n, e, r) {
	const o = r.length, s = new Float64Array(o);
	s[o - 1] = 1;
	let i = 0;
	for (let c = 1; c < o - 1; c++) {
		const o = Rn(e, t[2 * (n + c)], t[2 * (n + c) + 1], r[c]);
		if (o <= i || o >= 1) return null;
		s[c] = o, i = o;
	}
	return s;
}
function bs(t, n, e, r) {
	const o = t.length, s = new Float64Array(o), i = new Float64Array(o), c = new Float64Array(o);
	let a = t[0];
	if (!(Math.abs(a) > 1e-300)) return null;
	s[0] = o > 1 ? n[0] / a : 0, i[0] = e[0] / a, c[0] = r[0] / a;
	for (let l = 1; l < o; l++) {
		if (a = t[l] - n[l - 1] * s[l - 1], !(Math.abs(a) > 1e-300)) return null;
		s[l] = l < o - 1 ? n[l] / a : 0, i[l] = (e[l] - n[l - 1] * i[l - 1]) / a, c[l] = (r[l] - n[l - 1] * c[l - 1]) / a;
	}
	for (let l = o - 2; l >= 0; l--) i[l] -= s[l] * i[l + 1], c[l] -= s[l] * c[l + 1];
	return [i, c];
}
function ws(t, n, e, r, o, s, i) {
	const c = os * Math.hypot(o.p3x - o.p0x, o.p3y - o.p0y) + 1e-9;
	if (Math.hypot(o.c1x - o.p0x, o.c1y - o.p0y) > c || Math.hypot(o.c2x - o.p3x, o.c2y - o.p3y) > c) return !1;
	const a = ps(o, 0), l = ps(o, 1);
	if (a && l && a[0] * l[0] + a[1] * l[1] < Math.cos(cs)) return !1;
	const h = (e, r, o) => {
		const s = t[2 * o], c = t[2 * o + 1], a = t[2 * (o + 1)] - s, l = t[2 * (o + 1) + 1] - c, h = a * a + l * l, u = h < 1e-18 ? 0 : Math.max(0, Math.min(1, ((e - s) * a + (r - c) * l) / h)), f = Math.max(Jr(n, o, i), Jr(n, o + 1, i));
		return Math.hypot(e - s - u * a, r - c - u * l) <= as * f;
	};
	for (let u = e; u < r; u++) {
		const [t, n] = xs(o, .5 * (s[u - e] + s[u + 1 - e]));
		if (h(t, n, u)) continue;
		let i = !1;
		const c = Math.max(e, u - ls), a = Math.min(r - 1, u + ls);
		for (let e = c; e <= a && !i; e++) i = e !== u && h(t, n, e);
		if (!i) return !1;
	}
	return !0;
}
function As(t, n, e, r, o) {
	let s = gs(e, r, o);
	const i = t[2 * r], c = t[2 * r + 1], a = t[2 * o], l = t[2 * o + 1], h = () => {
		let e = 0, h = 0, u = 0, f = 0, y = 0, p = 0, x = 0;
		for (let o = 0; o < s.length; o++) {
			const M = s[o], d = 1 - M, g = d * d * d, m = 3 * d * d * M, b = 3 * d * M * M, w = M * M * M, A = 1 / (n[r + o] * n[r + o]), k = t[2 * (r + o)] - g * i - w * a, F = t[2 * (r + o) + 1] - g * c - w * l;
			e += A * m * m, h += A * m * b, u += A * b * b, f += A * m * k, y += A * b * k, p += A * m * F, x += A * b * F;
		}
		const M = e * u - h * h;
		return Math.abs(M) < 1e-12 ? Ms(t, r, o) : {
			p0x: i,
			p0y: c,
			c1x: (f * u - y * h) / M,
			c1y: (p * u - x * h) / M,
			c2x: (y * e - f * h) / M,
			c2y: (x * e - p * h) / M,
			p3x: a,
			p3y: l
		};
	};
	let u = h();
	for (let f = 0; f < 3; f++) {
		const n = ms(t, r, u, s);
		if (!n) break;
		s = n, u = h();
	}
	return u;
}
function ks(t, n, e) {
	return "pixel" === n.curveMode ? qs(t) : Ps(t, Ns(t, e ?? n.coverage, void 0, n.scale), n);
}
const Fs = .75, vs = .9;
function Ns(t, e, r, o = 1) {
	const s = t.slice();
	s.push(t[0], t[1]);
	const c = fn(s, e && function(t, n) {
		const e = t.length >> 1, r = new Int32Array(e + 1).fill(e), o = (n, r) => t[n % e * 2 + r], s = (t, n, e, r = 0) => {
			const s = [Math.min(o(t, 0), o(t + 1, 0)), Math.min(o(t, 1), o(t + 1, 1))];
			return s[n] = 0 === e ? r : e - 1 - r, s;
		}, i = (t, e, r, o) => {
			const [i, c] = s(t, e, r);
			let a = n.at(i, c);
			if (n.along && Number.isNaN(n.uncertainty?.(i, c) ?? 0)) {
				const t = n.along(i, c, ...s(o, e, r));
				Number.isNaN(t) || (a = t);
			}
			const l = n.at(...s(t, e, r, 1)) * Math.sign(a);
			return Math.abs(a) >= vs * (l > 0 ? Math.min(.5, l) : .5);
		};
		for (const [c, a] of [
			[0, 0],
			[0, n.width],
			[1, 0],
			[1, n.height]
		]) for (let t = 0; t < e; t++) {
			if (o(t, c) !== a) continue;
			let n = t;
			for (; n < e && o(n + 1, c) === a;) n++;
			let s = t;
			for (; s < n && !i(s, c, a, t);) s++;
			let l = n;
			for (; l > s && !i(l - 1, c, a, n - 1);) l--;
			if (l > s) {
				for (let n = t - 1; n >= 0 && r[n] > s; n--) r[n] = s;
				for (let e = t; e < l; e++) r[e] = Math.min(r[e], n);
			}
			t = n;
		}
		return r;
	}(t, Nn(e)));
	if (c.length < 4) return null;
	const a = [], l = e ? bn(s, e, c, r, a) : s, h = en(l), u = e ? function(t, n, e, r, o) {
		const s = r.length - 1, i = (n) => (t[2 * n] <= 0 ? 1 : t[2 * n] >= o.width ? 2 : 0) | (t[2 * n + 1] <= 0 ? 4 : t[2 * n + 1] >= o.height ? 8 : 0), c = (r, o, s, c, a) => {
			const { cx: l, cy: h, dx: u, dy: f } = on(n, e, r, o), [y, p] = [t[2 * s], t[2 * s + 1]], x = i(s) < 4 ? h + (y - l) / u * f - p : l + (p - h) / f * u - y;
			if (!(Math.abs(x) <= 1)) return !1;
			const M = (Math.abs(u) + Math.abs(f)) / 2;
			for (let e = c; e <= a; e++) {
				const r = n[2 * e] !== t[2 * e] || n[2 * e + 1] !== t[2 * e + 1];
				if (Math.abs((n[2 * e + 1] - h) * u - (n[2 * e] - l) * f) > (r ? Is : M)) return !1;
			}
			return !0;
		}, a = r.map(() => !0);
		let l = s;
		for (let h = 0; h < s; h++) {
			const t = i(r[h]);
			if (0 !== t) for (const n of [-1, 1]) {
				const e = (h + n + s) % s;
				if (3 === l || 0 === e || !a[e] || 0 !== i(r[e])) continue;
				if (0 === (i(r[(h - n + s) % s]) & t)) continue;
				const o = e + n, u = n < 0 && 0 === h ? s : h, [f, y] = n < 0 ? [o, e] : [e, o], p = n < 0 ? r[e] : r[u] + 1, x = n < 0 ? r[u] - 1 : r[e];
				c(r[f], r[y], r[u], p, x) && (a[e] = !1, l--);
			}
		}
		return l === s ? r : r.filter((t, n) => a[n]);
	}(s, l, h, c, e) : c, f = ln(l, h, u, !0, e);
	e && u.forEach((t, n) => {
		const [r, o] = [s[2 * t], s[2 * t + 1]];
		r > 0 && o > 0 && r < e.width && o < e.height || (l[2 * t] = f[2 * n], l[2 * t + 1] = f[2 * n + 1]);
	});
	const y = Math.min(Math.abs(n(t)), Math.abs(n(l)));
	if (Math.abs(n(f)) < Fs * y) return null;
	const p = Mr(s, l, void 0 !== e, u, r, a), x = e ? Math.max(e.width, e.height) : 0, M = {
		polygon: f,
		geom: l,
		vertices: u,
		sigma: p,
		refined: void 0 !== e,
		extent: x
	};
	if (!e) return M;
	r && (M.hidden = Uint8Array.from(r, (t) => 0 === t ? 0 : 1));
	const d = function(t, n, e) {
		if (!e) return n;
		const r = e.length, o = n.slice();
		for (let s = 0; s < o.length >> 1; s++) 0 !== e[s % r] && (o[2 * s] = t[2 * s], o[2 * s + 1] = t[2 * s + 1]);
		return o;
	}(s, l, r), g = function(t, n, e) {
		const r = Nn(e), o = t.length >> 1;
		if (o < 4) return;
		let s = 1 / 0, i = 1 / 0, c = -1 / 0, a = -1 / 0;
		for (let y = 0; y < o; y++) s = Math.min(s, t[2 * y]), c = Math.max(c, t[2 * y]), i = Math.min(i, t[2 * y + 1]), a = Math.max(a, t[2 * y + 1]);
		const l = Math.max(0, s - 2), h = Math.max(0, i - 2), u = Math.min(r.width, c + 2), f = Math.min(r.height, a + 2);
		return u - l <= 0 || f - h <= 0 || u - l > 64 || f - h > 64 ? void 0 : Ln(t, n, pn(n), r, Pn(t, r), l, h, u, f);
	}(s, d, e);
	g && (M.coverage = g);
	const m = function(t, e, r) {
		const o = e.length - 1, s = [];
		if (o < 4) return s;
		const i = n(t), c = (n) => t[2 * e[(n + o) % o]], a = (n) => t[2 * e[(n + o) % o] + 1], l = 6 * r;
		for (let n = 0; n < o; n++) {
			if (Math.hypot(c(n + 1) - c(n), a(n + 1) - a(n)) > 3.5 * r) continue;
			const t = (c(n) + c(n + 1)) / 2, e = (a(n) + a(n + 1)) / 2;
			if (vr(c(n - 1), a(n - 1), t, e, c(n + 2), a(n + 2)) < kr) continue;
			const o = (t - c(n - 1)) * (a(n + 2) - e) - (e - a(n - 1)) * (c(n + 2) - t);
			s.push({
				vertex: n,
				notch: o > 0 != i > 0,
				box: [
					Math.floor(t - l),
					Math.floor(e - l),
					Math.ceil(t + l),
					Math.ceil(e + l)
				]
			});
		}
		return s;
	}(l, u, o), b = function(t, n, e, r) {
		const o = Nn(e);
		if (0 === r.length || t.length >> 1 < 4) return r.map(() => {});
		const s = Pn(t, o), i = pn(n);
		return r.map(([e, r, c, a]) => {
			const l = Math.max(0, e), h = Math.max(0, r), u = Math.min(o.width, c), f = Math.min(o.height, a);
			if (!(u - l <= 0 || f - h <= 0)) return Ln(t, n, i, o, s, l, h, u, f);
		});
	}(s, d, e, m.map((t) => t.box)), w = [];
	return m.forEach(({ vertex: t, notch: n }, e) => {
		const r = b[e];
		r && w.push({
			vertex: t,
			notch: n,
			patch: r
		});
	}), w.length > 0 && (M.tips = w), M;
}
const Is = .25;
function Ps(t, n, r) {
	if ("pixel" === r.curveMode || null === n) return qs(t);
	const o = n.polygon;
	if ("polygon" === r.curveMode) {
		const t = [{
			type: "M",
			x: o[0],
			y: o[1]
		}];
		for (let n = 1; n < (o.length >> 1) - 1; n++) t.push({
			type: "L",
			x: o[2 * n],
			y: o[2 * n + 1]
		});
		return t.push({ type: "Z" }), t;
	}
	const s = r.scale ?? 1, i = (t) => t / s, c = function(t, n, e, r, o) {
		const s = (t.length >> 1) - 1, i = (r.length >> 1) - 1;
		if (s < 3 || i < 3) return null;
		o = gr(o), n = pr(n, o);
		const c = function(t, n) {
			const e = pn(t);
			return (r, o, [s, i], [c, a]) => {
				const l = c - s, h = a - i, u = Math.hypot(l, h), f = (o - r + n) % n;
				let y = 0;
				for (; y < f;) {
					const o = (r + y) % n, c = t[2 * o] - s, a = t[2 * o + 1] - i, f = Math.hypot(c, a) - u;
					if (f > e) {
						y += Math.floor(f / e);
						continue;
					}
					const p = (o + 1) % n, x = t[2 * p] - s, M = t[2 * p + 1] - i, d = l * a - h * c, g = l * M - h * x;
					if (d > 0 != g > 0) {
						const t = d / (d - g), n = (c + t * (x - c)) * l + (a + t * (M - a)) * h;
						if (n >= 0 && n <= u * u) return !0;
					}
					y++;
				}
				return !1;
			};
		}(t, s), a = (n) => t[2 * e[n]], l = (n) => t[2 * e[n] + 1], h = (t, n, e, r, s, i) => vr(t, n, e, r, s, i) >= kr && Tn(t, n, e, r, s, i, o.alphamax, o.cornerThreshold), u = new Uint8Array(i), f = new Uint8Array(i);
		for (let N = 0; N < i; N++) {
			const t = (N + i - 1) % i, n = (N + 1) % i;
			h(a(t), l(t), a(N), l(N), a(n), l(n)) && (u[N] = 1);
			const e = (N + 2) % i;
			if (i > 3 && Math.hypot(a(n) - a(N), l(n) - l(N)) <= Ro) {
				const r = (a(N) + a(n)) / 2, o = (l(N) + l(n)) / 2;
				h(a(t), l(t), r, o, a(e), l(e)) && (f[N] = 1);
			}
		}
		const y = {
			points: Float64Array.from(t.slice(0, 2 * s)),
			sigma: Float64Array.from(n.slice(0, s)),
			closed: !0
		}, p = {
			tau: o.tau,
			lambda: o.lambda
		}, x = (e, r, i) => {
			const c = function(t, n, e) {
				const r = {
					poly: t,
					n: t.points.length >> 1,
					edges: null
				}, o = new le();
				return {
					incoming: ye(r, n, !1, e, o),
					outgoing: ye(r, n, !0, e, o)
				};
			}(y, e, p), a = Math.min((e - r + s) % s, 16), l = Math.min((i - e + s) % s, 16), h = Fr(t, n, s, (e - a + s) % s, (e - 1 + s) % s, e, o.tau), u = Fr(t, n, s, (e + 1) % s, (e + l) % s, e, o.tau), f = h ?? c.incoming, x = u ?? c.outgoing;
			return !f || !x || f.x * x.x + f.y * x.y <= Math.cos(kr * Math.PI / 180);
		}, M = new Uint8Array(i);
		for (let N = 0; N < i; N++) {
			const t = e[(N + i - 1) % i];
			if (u[N] && x(e[N], t, e[(N + 1) % i]) && (M[N] = 1), !f[N]) continue;
			const n = (N + 1) % i;
			x((e[N] + ((e[n] - e[N] + s) % s >> 1)) % s, t, e[(N + 2) % i]) && (M[N] = 1, M[n] = 1);
		}
		const d = [];
		for (let N = 0; N < i; N++) M[N] && d.push(N);
		if (yr(o)) {
			const a = function(t, n, e, r, o, s, i, c, a) {
				const l = [];
				if (0 === o.length) {
					const { pts: r, sig: o } = Do(t, n, 0, 0, s), c = [];
					for (let t = 1; t < i; t++) c.push(e[t]);
					const h = Xo(r, 0), u = [1 / 0], f = Xr(r, o, c, [h[0], h[1]], [h[0], h[1]], a, u), y = function(t, n, e, r) {
						const [o] = po(t, n, e, r);
						return o ? o.prim : null;
					}(r, o, a, u[0]);
					if (y) {
						const t = [];
						return Ar(t, y, r), t.push({ type: "Z" }), t;
					}
					for (const t of f) l.push(To(r, o, t, t.a, t.b % s, !1, !1, 0, 0, 0, 0, !0));
				} else {
					const h = /* @__PURE__ */ new Map(), u = (o) => {
						const a = h.get(o);
						if (a) return a;
						const l = Or(t, n, e, s, i, o, c, [r[2 * o], r[2 * o + 1]]);
						return h.set(o, l), l;
					};
					for (let r = 0; r < o.length; r++) {
						const c = o[r], h = o[(r + 1) % o.length], { pts: f, sig: y, splits: p } = Rr(t, n, e, s, i, c, h), [x, M] = u(c), [d, g] = u(h), m = f[0], b = f[1], w = (f.length >> 1) - 1, A = f[2 * w], k = f[2 * w + 1];
						f[0] = x, f[1] = M, f[f.length - 2] = d, f[f.length - 1] = g;
						const F = Oo(t, e, i, c), v = Oo(t, e, i, h);
						for (let t = 1; t < w; t++) {
							const n = f[2 * t], e = f[2 * t + 1], r = Math.min(Math.hypot(n - m, e - b), Math.hypot(n - x, e - M)) <= F, o = Math.min(Math.hypot(n - A, e - k), Math.hypot(n - d, e - g)) <= v;
							(r || o) && (y[t] = Uo);
						}
						const N = Xr(f, y, p, jo(f, 0), jo(f, f.length / 2 - 1), a), I = e[c];
						N.forEach((n, e) => {
							const r = (I + n.a) % s, o = (I + n.b) % s, i = Sr(t, a.hidden, r, o, s);
							l.push(To(f, y, n, r, o, 0 === e, !0, x, M, m, b, i));
						});
					}
				}
				(function(t, n, e, r, o) {
					const s = (n) => [t[2 * n], t[2 * n + 1]];
					let i = 0;
					for (; i < n.length && n.length > 3;) {
						const t = n[i], c = n[(i - 1 + n.length) % n.length], a = n[(i + 1) % n.length], l = t.pts[2 * t.a], h = t.pts[2 * t.a + 1], u = t.pts[2 * t.b], f = t.pts[2 * t.b + 1], y = [(l + u) / 2, (h + f) / 2], p = t.cornerStart && a.cornerStart && Math.hypot(u - l, f - h) <= Ro, x = (c.line || c.circle) && (a.line || a.circle);
						if (!(p && x && c.shows && a.shows)) {
							i++;
							continue;
						}
						const M = No(c, a, y, y), d = o?.find((n) => e[n.vertex] === t.from), g = [[t.apexX, t.apexY], [a.apexX, a.apexY]], m = [
							s(c.from),
							...g,
							s(a.to)
						];
						!M || r(a.to, c.from, y, M) || d && $r(d, m, M) > Cr ? i++ : (a.apexX = y[0], a.apexY = y[1], a.vertX = y[0], a.vertY = y[1], n.splice(i, 1), i = i === n.length ? 0 : Math.max(0, i - 1));
					}
				})(t, l, e, c, a.tips);
				const h = l.length;
				if (0 === h) return null;
				const u = new Array(h);
				for (let y = 0; y < h; y++) {
					const t = l[(y - 1 + h) % h], n = l[y], e = n.pts[2 * n.a], r = n.pts[2 * n.a + 1];
					u[y] = 1 === h ? [e, r] : Po(t, n, e, r);
				}
				const f = [{
					type: "M",
					x: u[0][0],
					y: u[0][1]
				}];
				for (let y = 0; y < h; y++) {
					const t = l[y], [n, e] = u[y], [r, o] = u[(y + 1) % h];
					if ("line" === t.kind || !t.circle && "arc" === t.kind) f.push({
						type: "L",
						x: r,
						y: o
					});
					else if ("arc" === t.kind && t.circle) {
						const s = t.circle, i = Math.atan2(e - s.cy, n - s.cx), c = So(s, t.pts, t.a, t.b, i, Math.atan2(o - s.cy, r - s.cx));
						if (s.r * Math.abs(c) > 2 * Lo(t.pts, t.a, t.b) + 3) return null;
						io(f, s, i, c, n, e, r, o);
					} else {
						const s = t.pts.slice();
						s[2 * t.a] = n, s[2 * t.a + 1] = e, s[2 * t.b] = r, s[2 * t.b + 1] = o;
						const i = l[(y - 1 + h) % h], c = l[(y + 1) % h];
						let u = jo(s, t.a), p = jo(s, t.b - 1);
						t.cornerStart || (u = qo(i, n, e, n, e, r, o) ?? Xo(s, t.a)), c.cornerStart || (p = qo(c, r, o, n, e, r, o) ?? Xo(s, t.b));
						let x = ro(s, t.a, t.b, u, p);
						if (t.b - t.a >= 2) {
							const n = eo(s, t.sig, t.a, t.b, x, a);
							if (n.worst > 1) {
								const e = ro(s, t.a, t.b, jo(s, t.a), jo(s, t.b - 1));
								if (eo(s, t.sig, t.a, t.b, e, a).chi2 < n.chi2 && (x = e), zo(x, s, t.a, t.b) > Eo) return null;
							}
						}
						if (!Co(x, t.pts, t.a, t.b)) return null;
						f.push({
							type: "C",
							x1: x.c1x,
							y1: x.c1y,
							x2: x.c2x,
							y2: x.c2y,
							x: r,
							y: o
						});
					}
				}
				return f.push({ type: "Z" }), f;
			}(t, n, e, r, d, s, i, c, o);
			if (a) return a;
		}
		const g = [];
		if (0 === d.length) {
			const { pts: r, sig: c } = Do(t, n, 0, 0, s), a = [];
			for (let t = 1; t < i; t++) a.push(e[t]);
			const l = Xo(r, 0), h = [1 / 0], u = Xr(r, c, a, [l[0], l[1]], [l[0], l[1]], o, h, !0);
			g.push({
				type: "M",
				x: t[0],
				y: t[1]
			});
			for (const t of u) Hr(g, r, t);
			return g.push({ type: "Z" }), wr(g, r, c, o, h[0]);
		}
		const m = /* @__PURE__ */ new Map(), b = (o) => {
			let a = m.get(o);
			if (!a) {
				const l = [r[2 * o], r[2 * o + 1]];
				a = Or(t, n, e, s, i, o, c, l), m.set(o, a);
			}
			return a;
		}, w = d.length > 2 ? Cr : -.1, A = d.map((r, h) => {
			const u = function(t, n, e, r, o, s, i, c, a) {
				const l = s[i], h = s[(i + 1) % s.length];
				if (h !== (l + 1) % o) return null;
				const u = e[l], f = e[h], y = t[2 * u], p = t[2 * u + 1], x = t[2 * f], M = t[2 * f + 1];
				if (Math.hypot(x - y, M - p) > Ro) return null;
				const d = e[(l - 1 + o) % o], g = e[(h + 1) % o];
				if (!Sr(t, a, d, u, r) || !Sr(t, a, f, g, r)) return null;
				const m = Lr(t, n, d, u, r), b = Lr(t, n, f, g, r);
				if (!m || !b) return null;
				const w = x - y, A = M - p;
				if ((m.dx * A - m.dy * w) * (w * b.dy - A * b.dx) <= 0) return null;
				const k = m.dx * b.dy - m.dy * b.dx;
				if (Math.abs(k) < 1e-6) return null;
				const F = ((b.cx - m.cx) * b.dy - (b.cy - m.cy) * b.dx) / k, v = m.cx + m.dx * F, N = m.cy + m.dy * F, I = Math.atan2(Math.abs(k), m.dx * b.dx + m.dy * b.dy), P = .5 + Math.min(3, Nr / Math.max(.2, Math.sin(.5 * (Math.PI - I)))), q = (y + x) / 2, L = (p + M) / 2;
				return Math.hypot(v - q, N - L) > P || c(g, d, [q, L], [v, N]) ? null : [v, N];
			}(t, n, e, s, i, d, h, c, o.hidden);
			if (!u) return null;
			const f = o.tips?.find((t) => t.vertex === r);
			if (!f) return w > 0 ? u : null;
			const y = (r + 1) % i, p = (t) => [a(t), l(t)];
			return $r(f, [
				p((r + i - 1) % i),
				b(r),
				b(y),
				p((y + 1) % i)
			], u) <= w ? u : null;
		});
		A.forEach((t, n) => {
			t && (m.set(d[n], t), m.set(d[(n + 1) % d.length], t));
		});
		const [k, F] = b(d[0]);
		g.push({
			type: "M",
			x: k,
			y: F
		});
		const v = [0];
		for (let N = 0; N < d.length; N++) {
			const r = d[N], c = d[(N + 1) % d.length], a = b(r), l = b(c);
			if (a === A[N] && l === A[N]) continue;
			const { pts: h, sig: u, splits: f } = Rr(t, n, e, s, i, r, c);
			h[0] = a[0], h[1] = a[1], h[h.length - 2] = l[0], h[h.length - 1] = l[1], Tr(g, h, u, f, jo(h, 0), jo(h, h.length / 2 - 1), o, v);
		}
		if (g.push({ type: "Z" }), !yr(o) && xo(n, s)) {
			const e = Do(t, n, 0, 0, s);
			return wr(g, e.pts, e.sig, o, v[0]);
		}
		return g;
	}(1 === s ? n.geom : n.geom.map(i), n.sigma, n.vertices, 1 === s ? o : o.map(i), {
		alphamax: 4 * r.smoothing / 3,
		cornerThreshold: r.cornerThreshold,
		lambda: xr(n.extent / s),
		tau: 2,
		band: br(r.optTolerance),
		reach: dr(r.curveOptimize),
		stride: Math.round(mr(r.curveOptimize) * s),
		extent: n.extent / s,
		coverage: n.coverage && 1 !== s ? {
			...n.coverage,
			unit: s
		} : n.coverage,
		tips: n.tips && 1 !== s ? n.tips.map((t) => ({
			...t,
			patch: {
				...t.patch,
				unit: s
			}
		})) : n.tips,
		hidden: n.hidden
	});
	return c ? 1 === s ? c : e(c, s) : qs(t);
}
function qs(t) {
	const n = t.length >> 1, e = [];
	for (let r = 0; r < n; r++) {
		const o = (r + n - 1) % n, s = (r + 1) % n, i = t[2 * r] - t[2 * o], c = t[2 * r + 1] - t[2 * o + 1], a = t[2 * s] - t[2 * r];
		i * (t[2 * s + 1] - t[2 * r + 1]) - c * a !== 0 && (0 === e.length ? e.push({
			type: "M",
			x: t[2 * r],
			y: t[2 * r + 1]
		}) : e.push({
			type: "L",
			x: t[2 * r],
			y: t[2 * r + 1]
		}));
	}
	return 0 === e.length && e.push({
		type: "M",
		x: t[0],
		y: t[1]
	}), e.push({ type: "Z" }), e;
}
const Ls = 180 / Math.PI, Ss = Math.PI / 180;
function Cs(t, n) {
	return {
		type: "L",
		x: t,
		y: n
	};
}
function Es(t, n, e, r, o, s) {
	return {
		type: "C",
		x1: t,
		y1: n,
		x2: e,
		y2: r,
		x: o,
		y: s
	};
}
function $s(t, n, e, r, o, s, i) {
	return {
		type: "A",
		rx: t,
		ry: n,
		rotation: e * Ls,
		largeArc: r,
		sweep: o,
		x: s,
		y: i
	};
}
function zs(t) {
	switch (t.type) {
		case "L": return 2;
		case "C": return Zn();
		case "A": return function(t) {
			return "A" !== t.type || Math.abs(t.rx - t.ry) <= 1e-9 * Math.max(Math.abs(t.rx), 1) && 0 === t.rotation;
		}(t) ? Vn() : 7;
	}
}
function Us(t, n, e) {
	return {
		...t,
		x: n,
		y: e
	};
}
function Os(t, n) {
	const e = Math.hypot(t, n);
	return e < 1e-12 || !Number.isFinite(e) ? null : {
		x: t / e,
		y: n / e
	};
}
function Rs(t) {
	const n = -t.x0 + 3 * t.x1 - 3 * t.x2 + t.x3, e = -t.y0 + 3 * t.y1 - 3 * t.y2 + t.y3, r = 3 * (t.x0 - 2 * t.x1 + t.x2), o = 3 * (t.y0 - 2 * t.y1 + t.y2), s = 3 * (t.x1 - t.x0), i = 3 * (t.y1 - t.y0), c = n * o - e * r;
	if (Math.abs(c) < 1e-12) return !1;
	const a = (n * -i - e * -s) / c, l = a * a - 4 * (a * a - (-s * o + i * r) / c);
	if (l <= 0) return !1;
	const h = Math.sqrt(l), u = .5 * (a - h), f = .5 * (a + h), y = 1e-9;
	return u > y && u < .999999999 && f > y && f < .999999999 && Math.abs(f - u) > y;
}
function Ts(t, n, e) {
	const r = Math.sin(t.phi), o = Math.cos(t.phi), s = t.rx * Math.cos(n), i = t.ry * Math.sin(n);
	return e.x = t.cx + o * s - r * i, e.y = t.cy + r * s + o * i, e;
}
function Xs(t) {
	return Math.abs(Math.max(Math.abs(t.rx), Math.abs(t.ry)) * t.delta);
}
function js(t, n, e, r, o, s, i, c, a) {
	let l = Math.abs(e), h = Math.abs(r);
	const u = .5 * (t + c), f = .5 * (n + a), y = .5 * (t - c), p = .5 * (n - a);
	if (y * y + p * p <= 1e-24 || l <= 1e-12 || h <= 1e-12) return {
		cx: t - l,
		cy: n,
		rx: l,
		ry: h,
		phi: o,
		theta1: 0,
		delta: 0
	};
	const x = Math.sin(o), M = Math.cos(o), d = M * y + x * p, g = -x * y + M * p, m = d * d / (l * l) + g * g / (h * h);
	if (m > 1) {
		const t = Math.sqrt(m);
		l *= t, h *= t;
	}
	const b = Math.max(l * l * h * h - l * l * g * g - h * h * d * d, 0), w = l * l * g * g + h * h * d * d;
	let A = w > 0 ? Math.sqrt(b / w) : 0;
	s === i && (A = -A);
	const k = A * l * g / h, F = -A * h * d / l, v = M * k - x * F + u, N = x * k + M * F + f, I = Math.atan2((g - F) / h, (d - k) / l);
	let P = Math.atan2((-g - F) / h, (-d - k) / l) - I;
	return !i && P > 0 ? P -= 2 * Math.PI : i && P < 0 && (P += 2 * Math.PI), {
		cx: v,
		cy: N,
		rx: l,
		ry: h,
		phi: o,
		theta1: I,
		delta: P
	};
}
function Bs(t, n, e) {
	return js(t, n, e.rx, e.ry, function(t) {
		return t.rotation * Ss;
	}(e), e.largeArc, e.sweep, e.x, e.y);
}
function Zs(t, n, e) {
	const r = Math.ceil(t);
	return Number.isNaN(r) ? n : Math.min(Math.max(r, n), e);
}
function Ds(t, n, e, r) {
	const o = [], s = [];
	let i = 1, c = t, a = n;
	for (const f of e) {
		let t, n = null;
		"L" === f.type ? t = Zs(Math.hypot(f.x - c, f.y - a) / r, 1, 4096) : "C" === f.type ? t = Zs((Math.hypot(f.x1 - c, f.y1 - a) + Math.hypot(f.x2 - f.x1, f.y2 - f.y1) + Math.hypot(f.x - f.x2, f.y - f.y2)) / r, 4, 4096) : (n = Bs(c, a, f), t = Zs(Xs(n) / r, 2, 4096)), o.push(n), s.push(t), i += t, c = f.x, a = f.y;
	}
	const l = new Float64Array(2 * i);
	l[0] = t, l[1] = n;
	let h = 2;
	c = t, a = n;
	const u = {
		x: 0,
		y: 0
	};
	for (let f = 0; f < e.length; f++) {
		const t = e[f], n = s[f];
		if ("L" === t.type) for (let e = 1; e <= n; e++) {
			const r = e / n;
			l[h++] = c + (t.x - c) * r, l[h++] = a + (t.y - a) * r;
		}
		else if ("C" === t.type) for (let e = 1; e <= n; e++) {
			const r = e / n, o = 1 - r, s = o * o * o, i = 3 * o * o * r, u = 3 * o * r * r, f = r * r * r;
			l[h++] = s * c + i * t.x1 + u * t.x2 + f * t.x, l[h++] = s * a + i * t.y1 + u * t.y2 + f * t.y;
		}
		else {
			const e = o[f];
			for (let t = 1; t < n; t++) Ts(e, e.theta1 + e.delta * t / n, u), l[h++] = u.x, l[h++] = u.y;
			l[h++] = t.x, l[h++] = t.y;
		}
		c = t.x, a = t.y;
	}
	return l;
}
function Vs(t, n, e, r, o, s) {
	const i = o - e, c = s - r, a = i * i + c * c;
	if (a <= 1e-24) return Math.hypot(t - e, n - r);
	const l = Math.min(Math.max(((t - e) * i + (n - r) * c) / a, 0), 1);
	return Math.hypot(t - (e + i * l), n - (r + c * l));
}
function Ys(t, n, e, r, o) {
	if (0 === o.length) return 1 / 0;
	const s = function(t, n) {
		const e = t.length >> 1, r = n.length >> 1, o = new Float64Array(e);
		if (0 === r) return o.fill(1 / 0);
		let s = 0;
		const i = Math.min(Math.max(r >> 3, 16), 512);
		for (let c = 0; c < e; c++) {
			const a = t[2 * c], l = t[2 * c + 1], h = e > 1 ? Math.floor(c * (r - 1) / (e - 1)) : 0, u = Math.max(h, Math.max(s - (i >> 1), 0)), f = Math.max(u - i, 0), y = Math.min(u + i, r - 1);
			let p = 1 / 0, x = s;
			for (let t = f; t <= y; t++) {
				const e = a - n[2 * t], r = l - n[2 * t + 1], o = e * e + r * r;
				o < p && (p = o, x = t);
			}
			s = x;
			let M = Math.sqrt(p);
			const d = n[2 * x], g = n[2 * x + 1];
			x > 0 && (M = Gn(M, Vs(a, l, n[2 * x - 2], n[2 * x - 1], d, g))), x + 1 < r && (M = Gn(M, Vs(a, l, d, g, n[2 * x + 2], n[2 * x + 3]))), o[c] = M;
		}
		return o;
	}(t, Ds(e, r, o, .25));
	let i = 0;
	for (let c = 0; c < s.length; c++) {
		const t = Wn(c < n.length ? n[c] : .5, .001);
		i += s[c] / t * (s[c] / t);
	}
	return i;
}
const Qs = 10;
var _s = class {
	m;
	win = new Float64Array(Qs);
	mat = /* @__PURE__ */ new Float64Array(9);
	rhs = /* @__PURE__ */ new Float64Array(3);
	sol = /* @__PURE__ */ new Float64Array(3);
	constructor(t, n) {
		const e = t.length >> 1;
		this.m = new Float64Array(Qs * (e + 1));
		const r = new Float64Array(Qs);
		for (let o = 0; o < e; o++) {
			const e = Wn(o < n.length ? n[o] : .5, .001), s = 1 / (e * e), i = t[2 * o], c = t[2 * o + 1], a = i * i + c * c;
			r[0] += s, r[1] += s * i, r[2] += s * c, r[3] += s * a, r[4] += s * i * i, r[5] += s * i * c, r[6] += s * c * c, r[7] += s * i * a, r[8] += s * c * a, r[9] += s * a * a, this.m.set(r, Qs * (o + 1));
		}
	}
	window(t, n) {
		const e = Qs * t, r = Qs * (n + 1);
		for (let o = 0; o < Qs; o++) this.win[o] = this.m[r + o] - this.m[e + o];
		return this.win;
	}
	scale(t, n) {
		const e = this.window(t, n), r = e[0];
		if (r <= 0) return 1;
		const o = Math.max(e[4] - e[1] * e[1] / r, 0) / r, s = Math.max(e[6] - e[2] * e[2] / r, 0) / r;
		return Math.max(Math.sqrt(o + s), 1);
	}
	residualAbout(t, n, e, r, o) {
		if (o <= 1e-12) return 1 / 0;
		const s = this.window(t, n), i = -2 * e, c = -2 * r, a = e * e + r * r - o * o;
		return Math.max(Ws(s, i, c, a), 0) / (4 * o * o);
	}
	fit(t, n) {
		const e = this.window(t, n);
		if (e[0] <= 0) return null;
		const r = this.mat;
		if (r[0] = e[4], r[1] = e[5], r[2] = e[1], r[3] = e[5], r[4] = e[6], r[5] = e[2], r[6] = e[1], r[7] = e[2], r[8] = e[0], this.rhs[0] = -e[7], this.rhs[1] = -e[8], this.rhs[2] = -e[3], !ee(r, this.rhs, this.sol)) return null;
		const o = this.sol[0], s = this.sol[1], i = this.sol[2], c = .25 * (o * o + s * s) - i;
		if (!(Number.isFinite(c) && c > 1e-12)) return null;
		const a = Ws(e, o, s, i);
		return {
			cx: -.5 * o,
			cy: -.5 * s,
			r: Math.sqrt(c),
			chi2: Math.max(a, 0) / (4 * c)
		};
	}
};
function Ws(t, n, e, r) {
	return t[9] + n * n * t[4] + e * e * t[6] + r * r * t[0] + 2 * (n * t[7] + e * t[8] + r * t[3] + n * e * t[5] + n * r * t[1] + e * r * t[2]);
}
function Gs(t, n, e, r, o) {
	const s = e - t, i = r - n;
	o[0] = s * (n + .5 * i), o[1] = s * (t * n + .5 * (t * i + n * s) + s * i / 3), o[2] = s * (n * n + n * i + i * i / 3);
}
function Ks(t) {
	const n = t * (1 / Math.PI) * .5;
	return 2 * Math.PI * (n - ((e = n) < 0 ? -Math.round(-e) : Math.round(e)));
	var e;
}
function Hs(t, n, e, r, o, s, i) {
	const c = e - t, a = r - n, l = c * c + a * a;
	if (l < 1e-18 || !Number.isFinite(l)) return null;
	const h = Math.atan2(a, c), u = Ks(Math.atan2(o.y, o.x) - h), f = Ks(h - Math.atan2(s.y, s.x));
	let y = i[0], p = i[1], x = i[2];
	y -= c * (n + .5 * a);
	const M = a / 3;
	p -= c * (t * n + .5 * (t * a + n * c) + M * c), x -= c * (n * n + n * a + M * a), p -= t * y, x = .5 * x - n * y;
	const d = 1 / l;
	return {
		th0: u,
		th1: f,
		area: y * d,
		mx: (c * p + a * x) * d * d,
		chord: Math.sqrt(l)
	};
}
function Js(t, n) {
	t.length < 4 && t.push(n);
}
function ti(t, n, e, r) {
	const o = Math.sin(t), s = Math.cos(t), i = Math.sin(n), c = Math.cos(n), a = -9 * s * (((2 * i * c * s + o * (2 * c * c - 1)) * s - 2 * i * c) * s - c * c * o), l = 12 * ((((c * (30 * e * c - i) - 15 * e) * s + 2 * o - c * o * (c + 30 * e * i)) * s + c * (i - 15 * e * c)) * s - o * c * c), h = 12 * ((((70 * r + 15 * e) * i * i + c * (9 * i - 70 * c * r - 5 * c * e)) * s - 5 * o * i * (3 * i - 4 * c * (7 * r + e))) * s - c * (9 * i - 70 * c * r - 5 * c * e)), u = 16 * (((12 * o - 5 * s * (42 * r - 17 * e)) * i - 70 * c * (3 * r - e) * o - 75 * s * c * e * e) * i - 75 * c * c * e * e * o), f = 80 * i * (42 * i * r - 25 * e * (i - c * e)), y = [], p = 1e-12;
	if (Math.abs(a) > p) {
		const t = function(t, n, e, r, o) {
			const s = 9 * t * t - 24 * n, i = s >= 0 ? -2 * n / (3 * t + Qn(Math.sqrt(s), t)) : -.25 * t, c = t + 4 * i, a = n + 3 * i * (t + 2 * i), l = e + i * (2 * n + i * (3 * t + 4 * i)), h = r + i * (e + i * (n + i * (t + i)));
			let u, f;
			const y = 349e100;
			if (o) {
				const t = c / y, n = a / y, e = l / y, r = h / y;
				u = t * e - 4 / y * r - 1 / 3 * (n * n), f = 1 / 3 * (t * e + 8 / y * r - 2 / 9 * (n * n)) * n - e * (e / y) - t * t * r;
			} else u = c * l - 4 * h - 1 / 3 * (a * a), f = 1 / 3 * (c * l + 8 * h - 2 / 9 * (a * a)) * a - l * l - c * c * h;
			if (!Number.isFinite(u) || !Number.isFinite(f)) return null;
			let p = function(t, n) {
				const e = -1 / 3 * t, r = .5 * n;
				let o, s;
				if (o = Math.abs(e) < 1e102 && Math.abs(r) < 1e154 ? null : Math.abs(e) < Math.abs(r) ? 1 - e * (e / r * (e / r)) : _n(e) * (r / e * (r / e) / e - 1), null !== o && 0 === r) s = t > 0 ? 0 : Math.sqrt(-t);
				else if (null !== o ? o < 0 : r * r < e * e * e) {
					const t = null !== o ? r / e / Math.sqrt(e) : r / Math.sqrt(e * e * e);
					s = -2 * Math.sqrt(e) * Qn(Math.cos(Math.acos(Math.abs(t)) * (1 / 3)), t);
				} else {
					let t;
					t = null !== o ? Math.abs(e) < Math.abs(r) ? -r * (1 + Math.sqrt(o)) : -r - Qn(Math.sqrt(Math.abs(e)) * e * Math.sqrt(o), r) : -r - Qn(Math.sqrt(r * r - e * e * e), r);
					const n = Math.cbrt(t);
					s = n + (0 === n ? 0 : e / n);
				}
				let i = s, c = (i * i + t) * i + n;
				if (Math.abs(c) < 222045e-21 * Wn(Wn(i * i * i, t * i), n)) return i;
				for (let a = 0; a < 8; a++) {
					const e = 3 * i * i + t;
					if (0 === e) break;
					const r = i - c / e, o = (r * r + t) * r + n;
					if (0 === o) return r;
					if (Math.abs(o) >= Math.abs(c)) break;
					i = r, c = o;
				}
				return i;
			}(u, f);
			o && (p *= y);
			const x = .5 * t, M = 1 / 6 * n + .5 * p, d = e - t * M, g = 2 / 3 * n - p - x * x, m = 2 * (r - M * M) / d, b = [
				[g, .5 * d / g],
				[.5 * d / m, m],
				[g, m]
			];
			let w, A, k, F, v = 0, N = 0, I = 0;
			for (let q = 0; q < 3; q++) {
				const [t, o] = b[q], s = Hn(t + x * x + 2 * M, n) + Hn(2 * (t * o + x * M), e) + Hn(t * o * o + M * M, r);
				(0 === q || s < I) && (v = t, N = o, I = s);
			}
			if (v < 0) {
				const o = Math.sqrt(-v);
				if (w = x + o, A = M + o * N, k = x - o, F = M - o * N, Math.abs(F) < Math.abs(A) ? F = r / A : Math.abs(F) > Math.abs(A) && (A = r / F), Math.abs(w) !== Math.abs(k)) {
					let r;
					r = Math.abs(w) < Math.abs(k) ? [
						[t - k, k],
						[(e - A * k) / F, k],
						[(n - F - A) / k, k]
					] : [
						[w, t - w],
						[w, (e - w * F) / A],
						[w, (n - F - A) / w]
					];
					let o = 0;
					for (let s = 0; s < 3; s++) {
						const [i, c] = r[s];
						if (Number.isFinite(i) && Number.isFinite(c)) {
							const r = Jn(i, A, c, F, t, n, e);
							(0 === s || r < o) && (w = i, k = c, o = r);
						}
					}
				}
			} else {
				if (0 !== v) return null;
				{
					const t = r - M * M;
					w = x, A = M + Math.sqrt(-t), k = x, F = M - Math.sqrt(-t), Math.abs(A) > Math.abs(F) ? F = r / A : Math.abs(F) > Math.abs(A) && (A = r / F);
				}
			}
			let P = te(w, A, k, F, t, n, e, r);
			for (let q = 0; q < 8 && 0 !== P; q++) {
				const o = A * F - r, s = A * k + w * F - e, i = A + w * k + F - n, c = w + k - t, a = w - k, l = A * A - A * (k * a + 2 * F) + F * (w * a + F);
				if (0 === l) break;
				const h = 1 / l, u = F - A, f = A * k - w * F, y = w - h * (a * o + u * s + f * i - (A * u + w * f) * c), p = A - h * ((w * a + u) * o - A * a * s - A * u * i - A * f * c), x = k - h * (-a * o - u * s - f * i + (k * f + F * u) * c), M = F - h * (-(k * a + u) * o + F * a * s + F * u * i + F * f * c), d = te(y, p, x, M, t, n, e, r);
				if (!(d < P)) break;
				w = y, A = p, k = x, F = M, P = d;
			}
			return [
				w,
				A,
				k,
				F
			];
		}(l / a, h / a, u / a, f / a, !1);
		if (t) for (let n = 0; n < 2; n++) {
			const e = t[2 * n], r = Kn(t[2 * n + 1], e, 1);
			if (0 === r.length) Js(y, -.5 * e);
			else for (const t of r) Js(y, t);
		}
	} else if (Math.abs(l) > p) for (const d of function(t, n, e, r) {
		const o = 1 / r, s = 1 / 3, i = e * (s * o), c = n * (s * o), a = t * o;
		if (!(Number.isFinite(a) && Number.isFinite(c) && Number.isFinite(i))) return Kn(t, n, e);
		const l = -i * i + c, h = -c * i + a, u = 4 * l * (i * a - c * c) - h * h, f = -2 * i * l + h;
		if (u < 0) {
			const t = Math.sqrt(-.25 * u), n = -.5 * f;
			return [Math.cbrt(n + t) + Math.cbrt(n - t) - i];
		}
		if (0 === u) {
			const t = Qn(Math.sqrt(-l), f);
			return [t - i, -2 * t - i];
		}
		const y = Math.atan2(Math.sqrt(u), -f) * s, p = Math.sin(y), x = Math.cos(y), M = p * Math.sqrt(3), d = .5 * (-x + M), g = .5 * (-x - M), m = 2 * Math.sqrt(-l);
		return [
			m * x - i,
			m * d - i,
			m * g - i
		];
	}(f, u, h, l)) Js(y, d);
	else {
		if (!(Math.abs(h) > p || Math.abs(u) > p || Math.abs(f) > p)) return [1 / 3, 1 / 3];
		for (const t of Kn(f, u, h)) Js(y, t);
	}
	const x = [], M = o * c + i * s;
	for (const d of y) {
		let t, n;
		if (d > 0) {
			const r = (d * o - e * (10 / 3)) / (.5 * d * M - i);
			r > 0 ? (t = d, n = r) : (t = i / M, n = 0);
		} else t = 0, n = o / M;
		t >= 0 && n >= 0 && Number.isFinite(t) && Number.isFinite(n) && x.length < 8 && x.push(t, n);
	}
	return x;
}
function ni(t, n, e, r, o, s, i, c, a) {
	return {
		x0: t,
		y0: n,
		x1: t + o.x * c * i,
		y1: n + o.y * c * i,
		x2: e - s.x * a * i,
		y2: r - s.y * a * i,
		x3: e,
		y3: r
	};
}
function ei(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
function ri(t, n, e, r) {
	let o = ei(r);
	for (let f = 0; f < 3; f++) {
		const r = 1 - o, s = r * r * r, i = 3 * r * r * o, c = 3 * r * o * o, a = o * o * o, l = s * t.x0 + i * t.x1 + c * t.x2 + a * t.x3 - n, h = s * t.y0 + i * t.y1 + c * t.y2 + a * t.y3 - e, u = 3 * r * r, f = 6 * r * o, y = 3 * o * o, p = u * (t.x1 - t.x0) + f * (t.x2 - t.x1) + y * (t.x3 - t.x2), x = u * (t.y1 - t.y0) + f * (t.y2 - t.y1) + y * (t.y3 - t.y2), M = p * p + x * x;
		if (M < 1e-18) break;
		const d = ei(o - (l * p + h * x) / M);
		if (d === o) break;
		o = d;
	}
	const s = 1 - o, i = s * s * s, c = 3 * s * s * o, a = 3 * s * o * o, l = o * o * o, h = i * t.x0 + c * t.x1 + a * t.x2 + l * t.x3 - n, u = i * t.y0 + c * t.y1 + a * t.y2 + l * t.y3 - e;
	return h * h + u * u;
}
function oi(t, n, e, r, o) {
	return Math.min(t + 1 + Math.floor((e + .5) * r / o), n - 1);
}
var si = class t {
	px = /* @__PURE__ */ new Float64Array(32);
	py = /* @__PURE__ */ new Float64Array(32);
	t = /* @__PURE__ */ new Float64Array(32);
	s2 = /* @__PURE__ */ new Float64Array(32);
	len = 0;
	weight = 1;
	static of(n, e, r, o, s) {
		const i = new t();
		return i.fill(n, e, r, o, s) ? i : null;
	}
	fill(t, n, e, r, o) {
		const s = Math.max(o - r - 1, 0);
		if (0 === s) return !1;
		const i = Math.min(s, 32), c = Math.max(e[o] - e[r], 1e-12);
		this.len = i, this.weight = s / i;
		for (let a = 0; a < i; a++) {
			const l = oi(r, o, a, s, i), h = Wn(n[l], 1e-6);
			this.px[a] = t[2 * l], this.py[a] = t[2 * l + 1], this.t[a] = (e[l] - e[r]) / c, this.s2[a] = h * h;
		}
		return !0;
	}
	chi2(t, n) {
		let e = 0;
		for (let r = 0; r < this.len; r++) if (e += this.weight * ri(t, this.px[r], this.py[r], this.t[r]) / this.s2[r], e >= n) return e;
		return e;
	}
};
function ii(t, n, e, r, o, s, i) {
	const c = Math.max(o - r - 1, 0);
	if (0 === c) return 0;
	const a = i ? Math.min(c, 32) : c, l = c / a, h = Math.max(e[o] - e[r], 1e-12);
	let u = 0;
	for (let f = 0; f < a; f++) {
		const i = oi(r, o, f, c, a), y = Wn(n[i], 1e-6);
		u += l * ri(s, t[2 * i], t[2 * i + 1], (e[i] - e[r]) / h) / (y * y);
	}
	return u;
}
const ci = new si();
function ai(t, n, e, r, o, s, i, c, a) {
	const l = t[2 * r], h = t[2 * r + 1], u = t[2 * o], f = t[2 * o + 1], y = Hs(l, h, u, f, s, i, c);
	if (!y) return null;
	const p = a && ci.fill(t, n, e, r, o) ? ci : null, x = ti(y.th0, y.th1, y.area, y.mx);
	let M = null;
	for (let d = 0; d < x.length; d += 2) {
		const c = x[d], g = x[d + 1];
		if (c > 1 || g > 1) continue;
		const m = ni(l, h, u, f, s, i, y.chord, c, g), b = M ? M.chi2 : 1 / 0, w = p ? p.chi2(m, b) : ii(t, n, e, r, o, m, a);
		(null === M || w < M.chi2) && (M = {
			chi2: w,
			d0: c,
			d1: g
		});
	}
	return M;
}
function li(t) {
	return t < .001 ? .001 : t > 1.5 ? 1.5 : t;
}
function hi(t, n, e, r, o, s, i, c, a) {
	const l = t[2 * r], h = t[2 * r + 1], u = t[2 * o], f = t[2 * o + 1], y = Math.hypot(l - u, h - f), p = (c, a) => ii(t, n, e, r, o, ni(l, h, u, f, s, i, y, c, a), !1);
	let x = li(c), M = li(a), d = p(x, M);
	const g = .001;
	for (let m = 0; m < 12; m++) {
		const t = p(x + g, M), n = p(x - g, M), e = p(x, M + g), r = p(x, M - g), o = (t - n) / (2 * g), s = (e - r) / (2 * g), i = (t - 2 * d + n) / (g * g), c = (e - 2 * d + r) / (g * g), a = (p(x + g, M + g) - t - e + d) / (g * g), l = i * c - a * a;
		let h, u;
		if (i > 0 && l > 0) h = -(c * o - a * s) / l, u = -(i * s - a * o) / l;
		else {
			const t = Wn(Math.hypot(o, s), 1e-12);
			h = -.05 * o / t, u = -.05 * s / t;
		}
		let f = 1, y = !1;
		for (; f > 1e-4;) {
			const t = li(x + f * h), n = li(M + f * u), e = p(t, n);
			if (e < d) {
				const r = d - e;
				x = t, M = n, d = e, y = r > 1e-9 * Wn(d, 1);
				break;
			}
			f *= .5;
		}
		if (!y) break;
	}
	return {
		chi2: d,
		d0: x,
		d1: M
	};
}
const ui = Math.PI / 180;
function fi(t, n, e, r, o, s, i, c) {
	let a = 0;
	return (e > 0 || c) && (a += de(t.outgoing[e], o, i)), (r + 1 < n || c) && (a += de(s, t.incoming[r], i)), a;
}
const yi = {
	x: 0,
	y: 0
};
function pi(t, n) {
	let e = t - n;
	return e > Math.PI ? e -= 2 * Math.PI : e < -Math.PI && (e += 2 * Math.PI), e;
}
var xi = class {
	n;
	offset = 0;
	fits = /* @__PURE__ */ new Map();
	constructor(t) {
		this.n = t;
	}
	fit(t, n, e, r) {
		const o = (this.offset + e) % this.n * (this.n + 1) + (r - e);
		let s = this.fits.get(o);
		return void 0 === s && (s = ze(t, n), this.fits.set(o, s)), s;
	}
};
var Mi = class t {
	base = 0;
	best = 1 / 0;
	cubicFloor = 0;
	gate = 0;
	overFloor = -1 / 0;
	trigger = 1 / 0;
	static NONE = Object.freeze(new t());
	reset(t, n, e, r, o) {
		if (this.base = t, this.best = n, this.cubicFloor = e, this.gate = r, this.overFloor = o, n === 1 / 0) this.trigger = 1 / 0;
		else {
			const s = Wn(Wn(2 * (n - t - e), r), 2 * o);
			this.trigger = s - 1e-9 * Math.abs(s);
		}
		return this;
	}
	overOnly(t) {
		return this.base = 0, this.best = -1 / 0, this.cubicFloor = 0, this.gate = 0, this.overFloor = t, this.trigger = 2 * t, this;
	}
	dead(t) {
		return this.base + .5 * t + this.cubicFloor >= this.best;
	}
	drops(t) {
		return this.dead(t) && t >= this.gate && .5 * t > this.overFloor;
	}
};
const di = Object.freeze({ kind: "untried" }), gi = Object.freeze({
	kind: "dead",
	over: !0
}), mi = Object.freeze({
	kind: "dead",
	over: !1
}), bi = new si();
let wi = 0;
function Ai(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
function ki(t, n, e, r) {
	const { x0: o, y0: s, x1: i, y1: c, x2: a, y2: l, x3: h, y3: u } = n, f = i - o, y = c - s, p = a - i, x = l - c, M = h - a, d = u - l, { px: g, py: m, t: b, s2: w, weight: A } = t;
	let k = 0;
	for (let F = 0; F < t.len; F++) {
		const t = g[F], n = m[F];
		let v = Ai(b[F]);
		for (let e = 0; e < 3; e++) {
			const e = 1 - v, r = e * e * e, g = 3 * e * e * v, m = 3 * e * v * v, b = v * v * v, w = r * o + g * i + m * a + b * h - t, A = r * s + g * c + m * l + b * u - n, k = 3 * e * e, F = 6 * e * v, N = 3 * v * v, I = k * f + F * p + N * M, P = k * y + F * x + N * d, q = I * I + P * P;
			if (q < 1e-18) break;
			const L = Ai(v - (w * I + A * P) / q);
			if (L === v) break;
			v = L;
		}
		const N = 1 - v, I = N * N * N, P = 3 * N * N * v, q = 3 * N * v * v, L = v * v * v, S = I * o + P * i + q * a + L * h - t, C = I * s + P * c + q * l + L * u - n;
		if (k += A * (S * S + C * C) / w[F], k >= e) return wi = 1, k;
		if (k >= r.trigger && r.drops(k)) return wi = 2, k;
	}
	return wi = 0, k;
}
function Fi(t, n, e, r, o, s, i, c) {
	const a = ai(t, n, e, r, o, s, i, c, !0);
	return a ? {
		kind: "exact",
		chi2: a.chi2,
		d0: a.d0,
		d1: a.d1
	} : di;
}
function vi(t, n, e, r, o, s, i, c, a) {
	const l = t[2 * r], h = t[2 * r + 1], u = t[2 * o], f = t[2 * o + 1], y = Hs(l, h, u, f, s, i, c);
	if (!y) return di;
	if (!bi.fill(t, n, e, r, o)) return Fi(t, n, e, r, o, s, i, c);
	const p = bi;
	let x = !1, M = 1 / 0, d = 0, g = 0, m = !1, b = !1, w = !0;
	const A = ti(y.th0, y.th1, y.area, y.mx);
	for (let k = 0; k < A.length; k += 2) {
		const F = A[k], v = A[k + 1];
		if (F > 1 || v > 1) continue;
		m = !0;
		const N = ki(p, ni(l, h, u, f, s, i, y.chord, F, v), x ? M : 1 / 0, a);
		if (0 === wi) {
			if (!Number.isFinite(N)) return Fi(t, n, e, r, o, s, i, c);
			if ((!x || N < M) && (x = !0, M = N, d = F, g = v), .5 * N <= a.overFloor && (w = !1, a.best === -1 / 0)) return mi;
		} else 2 === wi && (b = !0);
	}
	return m ? !x || b && a.dead(M) ? x && M < a.gate ? Fi(t, n, e, r, o, s, i, c) : w ? gi : mi : {
		kind: "exact",
		chi2: M,
		d0: d,
		d1: g
	} : di;
}
var Ni = class t {
	maxSpan;
	forced;
	constructor(t, n) {
		this.maxSpan = t, this.forced = n;
	}
	static FREE = new t(1 / 0, []);
	static capped(n) {
		return new t(n, []);
	}
	static pinned(n, e, r, o) {
		const s = [...new Set(o.filter((t) => t >= 0 && t < n))].toSorted((t, n) => t - n), i = e ? s : s.filter((t) => t > 0 && t + 1 < n);
		return new t(r >= n ? 1 / 0 : Math.max(r, 1), i);
	}
	get free() {
		return this.maxSpan === 1 / 0 && 0 === this.forced.length;
	}
	allows(t, n) {
		if (n - t > this.maxSpan) return !1;
		for (const e of this.forced) if (e > t && e < n) return !1;
		return !0;
	}
	wallAfter(t) {
		for (const n of this.forced) if (n > t) return n;
		return 1 / 0;
	}
};
const Ii = Math.PI / 6;
function Pi(t) {
	return t.points.length >> 1;
}
var qi = class {
	w;
	x;
	y;
	xx;
	yy;
	xy;
	ga;
	gx;
	gy;
	s;
	constructor(t, n) {
		const e = t.length >> 1;
		this.w = new Float64Array(e + 1), this.x = new Float64Array(e + 1), this.y = new Float64Array(e + 1), this.xx = new Float64Array(e + 1), this.yy = new Float64Array(e + 1), this.xy = new Float64Array(e + 1), this.ga = new Float64Array(e), this.gx = new Float64Array(e), this.gy = new Float64Array(e), this.s = function(t) {
			const n = t.length >> 1, e = new Float64Array(n);
			let r = 0;
			for (let o = 1; o < n; o++) r += Math.hypot(t[2 * o] - t[2 * o - 2], t[2 * o + 1] - t[2 * o - 1]), e[o] = r;
			return e;
		}(t);
		const r = /* @__PURE__ */ new Float64Array(3);
		for (let o = 0; o < e; o++) {
			const s = t[2 * o], i = t[2 * o + 1], c = 1 / (n[o] * n[o]);
			this.w[o + 1] = this.w[o] + c, this.x[o + 1] = this.x[o] + s * c, this.y[o + 1] = this.y[o] + i * c, this.xx[o + 1] = this.xx[o] + s * s * c, this.yy[o + 1] = this.yy[o] + i * i * c, this.xy[o + 1] = this.xy[o] + s * i * c, o + 1 < e && (Gs(s, i, t[2 * o + 2], t[2 * o + 3], r), this.ga[o + 1] = this.ga[o] + r[0], this.gx[o + 1] = this.gx[o] + r[1], this.gy[o + 1] = this.gy[o] + r[2]);
		}
	}
	chi2Line(t, n) {
		if (n <= t) return 0;
		const e = t, r = n + 1, o = this.w[r] - this.w[e];
		return o <= 0 ? 0 : function(t, n, e, r, o, s) {
			const i = r - n * n / t, c = o - e * e / t, a = s - n * e / t, l = i + c, h = i - c, u = Math.sqrt(Math.max(h * h + 4 * a * a, 0));
			return Math.max(.5 * (l - u), 0);
		}(o, this.x[r] - this.x[e], this.y[r] - this.y[e], this.xx[r] - this.xx[e], this.yy[r] - this.yy[e], this.xy[r] - this.xy[e]);
	}
	rawMoments(t, n, e) {
		return e[0] = this.ga[n] - this.ga[t], e[1] = this.gx[n] - this.gx[t], e[2] = this.gy[n] - this.gy[t], e;
	}
};
function Li(t, n) {
	if (!t.closed || n.length < 2) return !1;
	if (n[0] === n[n.length - 1]) return !0;
	const e = Pi(t), r = t.points;
	return 0 === n[0] && n[n.length - 1] === e - 1 && Math.hypot(r[0] - r[2 * e - 2], r[1] - r[2 * e - 1]) < 1e-9;
}
function Si(t, n, e) {
	let r = 0;
	for (const p of e) r += p;
	if (t.length < 2 || r <= 0) return null;
	let o = 0, s = 0;
	for (let p = 0; p < t.length; p++) o += t[p] * e[p];
	for (let p = 0; p < t.length; p++) s += n[p] * e[p];
	o /= r, s /= r;
	let i = 0, c = 0, a = 0;
	for (let p = 0; p < t.length; p++) {
		const r = t[p] - o, l = n[p] - s;
		i += e[p] * r * r, c += e[p] * l * l, a += e[p] * r * l;
	}
	const l = i - c, h = .5 * (i + c + Math.sqrt(Math.max(l * l + 4 * a * a, 0)));
	let u, f;
	Math.abs(a) > 1e-12 ? (u = h - c, f = a) : i >= c ? (u = 1, f = 0) : (u = 0, f = 1);
	const y = Math.hypot(u, f);
	return y <= 1e-12 ? null : {
		px: o,
		py: s,
		dx: u / y,
		dy: f / y
	};
}
function Ci(t, n, e) {
	const r = Pi(t), o = t.points, s = o[2 * n], i = o[2 * n + 1], c = o[2 * e], a = o[2 * e + 1], l = [], h = [], u = [];
	let f = n;
	for (; !(l.push(o[2 * f]), h.push(o[2 * f + 1]), u.push(1 / (t.sigma[f] * t.sigma[f])), f === e || (f = (f + 1) % r, l.length > r)););
	const y = [], p = [], x = [];
	for (let d = 0; d < l.length; d++) {
		const t = Math.hypot(l[d] - s, h[d] - i), n = Math.hypot(l[d] - c, h[d] - a);
		t > 1 && n > 1 && (y.push(l[d]), p.push(h[d]), x.push(u[d]));
	}
	const M = y.length >= 3 ? Si(y, p, x) : Si(l, h, u);
	return M && M.dx * (c - s) + M.dy * (a - i) < 0 && (M.dx = -M.dx, M.dy = -M.dy), M;
}
function Ei(t) {
	let n = 0;
	for (const e of t.segments) n += zs(e);
	return 2 + n;
}
function $i(t, n, e) {
	const r = t.segments.map((t) => "C" === t.type ? {
		...t,
		x1: t.x1 + n,
		y1: t.y1 + e,
		x2: t.x2 + n,
		y2: t.y2 + e,
		x: t.x + n,
		y: t.y + e
	} : {
		...t,
		x: t.x + n,
		y: t.y + e
	});
	return {
		x0: t.x0 + n,
		y0: t.y0 + e,
		segments: r,
		closed: t.closed
	};
}
var zi = class {
	best;
	from;
	kind;
	arms;
	tans;
	arcs;
	constructor(t) {
		this.best = new Float64Array(t).fill(1 / 0), this.best[0] = 0, this.from = new Int32Array(t).fill(-1), this.kind = new Array(t).fill("line"), this.arms = new Float64Array(2 * t).fill(NaN), this.tans = new Array(t).fill(null), this.arcs = new Array(t).fill(null);
	}
	offer(t, n, e) {
		e.cost < this.best[n] && (this.best[n] = e.cost, this.from[n] = t, this.kind[n] = e.kind, this.arms[2 * n] = e.d0, this.arms[2 * n + 1] = e.d1, this.tans[n] = e.tans, this.arcs[n] = e.arc);
	}
}, Ui = class {
	cost = 1 / 0;
	kind = "line";
	d0 = NaN;
	d1 = NaN;
	tans = null;
	arc = null;
}, Oi = class {
	lastNo;
	pending = /* @__PURE__ */ new Int32Array(8);
	len = 0;
	constructor(t) {
		this.lastNo = t;
	}
	push(t, n, e, r) {
		if (0 === n ? (this.lastNo = t, this.len = 0) : 2 === n && (this.pending[this.len++] = t), t - this.lastNo < 8) return !1;
		for (; this.len > 0;) {
			this.len--;
			const t = this.pending[this.len];
			if (!e.cubicOver(r, t)) return this.lastNo = t, this.len = 0, !1;
		}
		return !0;
	}
};
const Ri = /* @__PURE__ */ new Float64Array(1), Ti = new Uint32Array(Ri.buffer), Xi = 1 === new Uint8Array(new Uint16Array([1]).buffer)[0] ? 0 : 1, ji = 1 - Xi;
function Bi(t) {
	return Number.isNaN(t) || t === 1 / 0 ? t : 0 === t ? Number.MIN_VALUE : (Ri[0] = t, t > 0 ? (Ti[Xi] += 1, 0 === Ti[Xi] && (Ti[ji] += 1)) : (0 === Ti[Xi] && (Ti[ji] -= 1), Ti[Xi] -= 1), Ri[0]);
}
var Zi = class t {
	pts;
	sigma;
	tan;
	pre;
	cfg;
	joinsAtEnds;
	ellipses;
	bounds = !0;
	n;
	circles;
	cubicFloor;
	arcFloor;
	ellipseFloor;
	line = 0;
	circle = null;
	hasG1 = !1;
	g1Chi2 = 0;
	g1Wobble = 0;
	g1Turn = 0;
	g1D0 = 0;
	g1D1 = 0;
	over = 0;
	raw = /* @__PURE__ */ new Float64Array(3);
	abandon = new Mi();
	abandonOver = new Mi();
	winner = new Ui();
	rival = new Ui();
	constructor(t, n, e, r, o, s, i) {
		this.pts = t, this.sigma = n, this.tan = e, this.pre = r, this.cfg = o, this.joinsAtEnds = s, this.ellipses = i, this.n = t.length >> 1, this.circles = new _s(t, n), this.cubicFloor = o.lambda * Zn(), this.arcFloor = o.lambda * Vn(), this.ellipseFloor = 7 * o.lambda;
	}
	static ellipseAsked(t, n, e) {
		return !(null !== e && e.chi2 <= 4 * (n - t)) && n >= t + 2;
	}
	cutoffFloor(t, n) {
		return 4 * this.cfg.lambda * 2 * (n - t);
	}
	terms(t, n, e, r) {
		const { pts: o, tan: s, cfg: i } = this, c = this.pre.chi2Line(t, n), a = function(t, n, e, r, o, s, i) {
			yi.x = t[2 * r] - t[2 * e], yi.y = t[2 * r + 1] - t[2 * e + 1];
			const c = fi(n, t.length >> 1, e, r, yi, yi, s.lambda, i);
			return .5 * o + 2 * s.lambda + c;
		}(o, s, t, n, c, i, this.joinsAtEnds);
		let l = null;
		!(e + this.arcFloor >= r && e + a >= r) && n >= t + 2 && (a > this.arcFloor || c > n - t) && (l = function(t, n, e, r, o, s, i) {
			const c = function(t, n, e, r) {
				if (r < e + 2) return null;
				const o = n.fit(e, r);
				if (!o) return null;
				const { cx: s, cy: i, r: c } = o;
				if (!Number.isFinite(c) || c <= 1e-6) return null;
				if (c > 1e3 * Math.max(n.scale(e, r), 1)) return null;
				const a = Math.max(Math.floor((r - e) / 8), 1), l = t[2 * e], h = t[2 * e + 1], u = t[2 * r], f = t[2 * r + 1];
				let y = 0, p = l - s, x = h - i, M = e;
				for (; M < r;) {
					M = Math.min(M + a, r);
					const n = t[2 * M] - s, e = t[2 * M + 1] - i, o = p * e - x * n;
					if (Math.abs(o) > 1e-12) {
						if (0 === y) y = _n(o);
						else if (_n(o) !== y) return null;
					}
					p = n, x = e;
				}
				if (0 === y) return null;
				const d = l - s, g = h - i, m = u - s, b = f - i;
				let w = Math.atan2(d * b - g * m, d * m + g * b);
				if (0 === w || _n(w) !== y) return null;
				if (w = Math.abs(w), !(w >= .001 && w <= Math.PI / 180 * 120)) return null;
				const A = y > 0, k = A ? Os(-g, d) : Os(g, -d), F = A ? Os(-b, m) : Os(b, -m);
				if (!k || !F) return null;
				const v = w > Math.PI, N = .5 * (Math.hypot(l - s, h - i) + Math.hypot(u - s, f - i)), I = function(t, n, e, r, o, s, i) {
					const c = js(t, n, e, e, 0, r, o, s, i);
					return {
						cx: c.cx,
						cy: c.cy,
						r: c.rx,
						theta1: c.theta1,
						delta: c.delta
					};
				}(l, h, N, v, A, u, f);
				return {
					chi2: n.residualAbout(e, r, I.cx, I.cy, I.r),
					radius: N,
					largeArc: v,
					sweep: A,
					t0: k,
					t1: F
				};
			}(t, e, r, o);
			if (!c) return null;
			const a = fi(n, t.length >> 1, r, o, c.t0, c.t1, s.lambda, i);
			return {
				cost: .5 * c.chi2 + s.lambda * Vn() + a,
				chi2: c.chi2,
				radius: c.radius,
				largeArc: c.largeArc,
				sweep: c.sweep,
				t0: c.t0,
				t1: c.t1
			};
		}(o, s, this.circles, t, n, i, this.joinsAtEnds));
		const h = a + (l ? (u = c, 4 * l.chi2 < u ? (n - t) * Math.LN2 : 0) : 0);
		var u;
		const f = this.cutoffFloor(t, n), y = .5 * c > f;
		this.line = h, this.circle = l, this.hasG1 = !1, this.over = 0, n >= t + 2 && h > this.cubicFloor && this.cubicTerms(t, n, e, r, y, f);
	}
	cubicTerms(t, n, e, r, o, s) {
		const { pts: i, tan: c, cfg: a } = this;
		if (e + this.cubicFloor >= r) return void (o && (this.over = 2));
		const l = e + this.ellipseFloor >= r ? 0 : 2 * (this.ellipseFloor - this.cubicFloor + 1e-9 * (Math.abs(r) + a.lambda)), h = r === 1 / 0 ? Mi.NONE : this.abandon.reset(e, r, this.cubicFloor, l, o ? s : -1 / 0), u = c.outgoing[t], f = c.incoming[n], y = this.pre.rawMoments(t, n, this.raw), p = vi(i, this.sigma, this.pre.s, t, n, u, f, y, h);
		if ("exact" === p.kind) {
			const e = i[2 * t], r = i[2 * t + 1], c = i[2 * n], l = i[2 * n + 1], h = ni(e, r, c, l, u, f, Math.hypot(c - e, l - r), p.d0, p.d1);
			this.hasG1 = !0, this.g1Chi2 = p.chi2, this.g1Wobble = function(t, n) {
				let e = 0;
				(function(t) {
					const n = t.x1 - t.x0, e = t.y1 - t.y0, r = t.x2 - t.x1, o = t.y2 - t.y1, s = t.x3 - t.x2, i = n * o - e * r, c = r * (t.y3 - t.y2) - o * s, a = (t.x3 - t.x0) ** 2 + (t.y3 - t.y0) ** 2;
					return i * c < -1e-6 * Math.max(a, 1);
				})(t) && (e += 2 * n * 1);
				const r = function(t) {
					const n = (t.x3 - t.x0) ** 2 + (t.y3 - t.y0) ** 2;
					if (n <= 1e-12) return 0;
					const e = t.x2 - 2 * t.x1 + t.x0, r = t.y2 - 2 * t.y1 + t.y0, o = t.x3 - 2 * t.x2 + t.x1, s = t.y3 - 2 * t.y2 + t.y1;
					return 12 * (e * e + r * r + (e * o + r * s) + (o * o + s * s)) / n;
				}(t);
				return r > 2.5 && (e += Math.min(r - 2.5, 10) * n * 1 * .5), e;
			}(h, a.lambda), this.g1Turn = a.lambda * function(t, n) {
				const e = Yn();
				return Number.isFinite(e) && Me(t, n) > e ? Zn() : 0;
			}(u, f), this.g1D0 = p.d0, this.g1D1 = p.d1, o && .5 * p.chi2 > s && (this.over = 1);
		} else "dead" === p.kind && o && p.over && (this.over = 1);
	}
	cubicOver(t, n) {
		const e = this.cutoffFloor(t, n), r = vi(this.pts, this.sigma, this.pre.s, t, n, this.tan.outgoing[t], this.tan.incoming[n], this.pre.rawMoments(t, n, this.raw), this.abandonOver.overOnly(e));
		return "exact" === r.kind ? .5 * r.chi2 > e : "dead" === r.kind && r.over;
	}
	resolve(n, e, r, o, s) {
		const i = this.cubicFloor;
		let c = r + this.line, a = "line", l = NaN, h = NaN, u = null, f = null;
		if (this.hasG1) {
			const t = r + .5 * this.g1Chi2 + i + this.g1Wobble + this.g1Turn;
			t < c && (c = t, a = "cubic", l = this.g1D0, h = this.g1D1);
		}
		const y = this.circle;
		if (y) {
			const t = r + y.cost;
			t < c && (c = t, a = "arc", l = NaN, h = NaN, u = {
				t0: y.t0,
				t1: y.t1
			}, f = {
				rx: y.radius,
				ry: y.radius,
				phi: 0,
				largeArc: y.largeArc,
				sweep: y.sweep
			});
		}
		if (t.ellipseAsked(n, e, y) && c - r > this.ellipseFloor && !(this.bounds && r + this.ellipseFloor >= o)) {
			const t = function(t, n, e, r, o, s, i, c) {
				if (o < r + 24 || (o - r) % 16 != 0) return null;
				const a = t.subarray(2 * r, 2 * o + 2), l = n.subarray(r, o + 1), h = c ? c.fit(a, l, r, o) : ze(a, l);
				if (!h) return null;
				if (!Number.isFinite(h.rx) || !Number.isFinite(h.ry) || h.rx <= 1e-6 || h.ry <= 1e-6) return null;
				const u = Wn(h.rx, h.ry);
				if (u / Gn(h.rx, h.ry) > 12) return null;
				const f = a.length >> 1;
				let y = 0;
				for (let L = 0; L < f; L++) y = Wn(y, Math.hypot(a[2 * L] - a[0], a[2 * L + 1] - a[1]));
				if (u > 1e3 * Wn(y, 1)) return null;
				const p = function(t, n) {
					const e = Math.sin(n.angle), r = Math.cos(n.angle), o = (o) => {
						const s = t[2 * o] - n.cx, i = t[2 * o + 1] - n.cy, c = r * s + e * i, a = -e * s + r * i;
						return Math.atan2(a / n.ry, c / n.rx);
					}, s = t.length >> 1;
					let i = o(0);
					const c = pi(o(1), i) > 0;
					let a = 0;
					for (let h = 1; h < s; h++) {
						const t = o(h), n = pi(t, i);
						if (c && n < -.001 || !c && n > .001) return null;
						a += n, i = t;
					}
					const l = Math.abs(a);
					return l >= .001 && l <= 120 * ui ? {
						turn: l,
						ccw: c
					} : null;
				}(a, h);
				if (!p) return null;
				const x = Math.sin(h.angle), M = Math.cos(h.angle), d = (t, n) => {
					const e = t - h.cx, r = n - h.cy, o = -x * e + M * r, s = (M * e + x * r) / h.rx, i = o / h.ry;
					return Math.sqrt(s * s + i * i);
				}, g = a[0], m = a[1], b = a[2 * f - 2], w = a[2 * f - 1], A = .5 * (d(g, m) + d(b, w));
				if (!(A >= .5 && A <= 2)) return null;
				const k = p.turn > Math.PI, F = js(g, m, h.rx * A, h.ry * A, h.angle, k, p.ccw, b, w);
				if (Math.abs(F.delta) <= 1e-6) return null;
				const v = function(t, n, e, r, o, s, i) {
					const c = Math.sin(i), a = Math.cos(i), l = 1 / (o * o), h = 1 / (s * s), u = t.length >> 1;
					let f = 0;
					for (let y = 0; y < u; y++) {
						const o = t[2 * y] - e, s = t[2 * y + 1] - r, i = a * o + c * s, u = -c * o + a * s, p = i * i * l + u * u * h - 1, x = Math.sqrt(4 * i * i * l * l + 4 * u * u * h * h);
						if (x < 1e-12) return 1 / 0;
						const M = p / x, d = Wn(y < n.length ? n[y] : .5, .001);
						f += M / d * (M / d);
					}
					return f;
				}(a, l, F.cx, F.cy, F.rx, F.ry, F.phi);
				if (!Number.isFinite(v)) return null;
				const N = function(t) {
					const n = Math.sin(t.phi), e = Math.cos(t.phi), r = (r) => {
						const o = -t.rx * Math.sin(r), s = t.ry * Math.cos(r);
						let i = e * o - n * s, c = n * o + e * s;
						return t.delta > 0 || (i = -i, c = -c), Os(i, c);
					}, o = r(t.theta1);
					if (!o) return null;
					const s = r(t.theta1 + t.delta);
					return s ? [o, s] : null;
				}(F);
				if (!N) return null;
				const [I, P] = N, q = fi(e, t.length >> 1, r, o, I, P, s.lambda, i);
				return {
					cost: .5 * v + 7 * s.lambda + q,
					rx: F.rx,
					ry: F.ry,
					phi: F.phi,
					largeArc: k,
					sweep: p.ccw,
					t0: I,
					t1: P
				};
			}(this.pts, this.sigma, this.tan, n, e, this.cfg, this.joinsAtEnds, this.ellipses);
			if (t) {
				const n = r + t.cost;
				n < c && (c = n, a = "arc", l = NaN, h = NaN, u = {
					t0: t.t0,
					t1: t.t1
				}, f = {
					rx: t.rx,
					ry: t.ry,
					phi: t.phi,
					largeArc: t.largeArc,
					sweep: t.sweep
				});
			}
		}
		s.cost = c, s.kind = a, s.d0 = l, s.d1 = h, s.tans = u, s.arc = f;
	}
	get lastOver() {
		return this.over;
	}
	score(t, n, e, r) {
		this.bounds ? this.terms(t.i, n, t.base, e) : this.terms(t.i, n, 0, 1 / 0);
		const o = this.over;
		this.resolve(t.i, n, t.base, e, r), t.stopped = t.cut.push(n, o, this, t.i);
	}
	fillTable(t) {
		if (!this.bounds) return this.fillPush(t);
		const n = this.n, e = new zi(n), r = [];
		for (let o = 1; o < n; o++) this.admit(e, r, o), Di(r, (n) => t.allows(n.i, o)), 0 !== r.length && (this.endpoint(e, r, o), Di(r, (t) => !t.stopped));
		return e;
	}
	admit(t, n, e) {
		const r = e - 1;
		if (!Number.isFinite(t.best[r])) return;
		const o = t.best[r] + (r > 0 ? ge(this.tan, r, this.cfg) : 0);
		n.push({
			i: r,
			base: o,
			cut: new Oi(r),
			stopped: !1
		});
	}
	endpoint(t, n, e) {
		let r = n.length - 1;
		const o = t.from[e - 1];
		for (let a = 0; a < n.length; a++) if (n[a].i === o) {
			r = a;
			break;
		}
		let s = this.winner, i = this.rival;
		this.score(n[r], e, 1 / 0, s);
		let c = n[r].i;
		for (let a = 0; a < n.length; a++) {
			if (a === r) continue;
			const t = n[a], o = t.i < c ? Bi(s.cost) : s.cost;
			if (this.score(t, e, o, i), i.cost < s.cost || i.cost === s.cost && t.i < c) {
				const n = s;
				s = i, i = n, c = t.i;
			}
		}
		t.offer(c, e, s);
	}
	fillPush(t) {
		const n = this.n, e = new zi(n), r = this.winner;
		for (let o = 0; o < n - 1; o++) {
			if (!Number.isFinite(e.best[o])) continue;
			const s = e.best[o] + (o > 0 ? ge(this.tan, o, this.cfg) : 0), i = new Oi(o), c = Math.min(o + t.maxSpan + 1, t.wallAfter(o) + 1, n);
			for (let t = o + 1; t < c; t++) {
				this.terms(o, t, 0, 1 / 0);
				const n = this.over;
				if (this.resolve(o, t, s, 1 / 0, r), e.offer(o, t, r), i.push(t, n, this, o)) break;
			}
		}
		return e;
	}
};
function Di(t, n) {
	let e = 0;
	for (let r = 0; r < t.length; r++) n(t[r]) && (t[e++] = t[r]);
	t.length = e;
}
function Vi(t, n, e, r, o = {}) {
	const s = function(t, n, e) {
		if (2 * n.length !== t.length) throw new Error("sigma must be per-point");
		const r = new Float64Array(n.length);
		for (let o = 0; o < r.length; o++) r[o] = Wn(n[o], 1e-6);
		return {
			points: Float64Array.from(t),
			sigma: r,
			closed: e
		};
	}(t, n, e), i = Pi(s);
	return function(t, n) {
		const e = Pi(t), r = t.points, o = n.path.segments.slice();
		let s = n.path.x0, i = n.path.y0;
		if (o.length > 0) {
			const n = o.length - 1;
			t.closed ? e >= 3 && (o[n] = Us(o[n], s, i)) : (s = r[0], i = r[1], o[n] = Us(o[n], r[2 * e - 2], r[2 * e - 1]));
		}
		const c = {
			x0: s,
			y0: i,
			segments: o,
			closed: t.closed
		};
		let a = 0;
		if (o.length > 0) if (t.closed && n.vertices.length > 0 && 0 !== n.vertices[0]) {
			const c = n.vertices[0], l = new Float64Array(2 * e), h = new Float64Array(e);
			for (let n = 0; n < e; n++) {
				const o = (c + n) % e;
				l[2 * n] = r[2 * o], l[2 * n + 1] = r[2 * o + 1], h[n] = t.sigma[o];
			}
			a = Ys(l, h, s, i, o);
		} else a = Ys(r, t.sigma, s, i, o);
		return {
			x0: s,
			y0: i,
			segments: o,
			closed: t.closed,
			params: Ei(c),
			chi2: a
		};
	}(s, Qi(s, r, Ni.pinned(i, e, o.maxSpan ?? 1 / 0, o.forced ?? []), o));
}
const Yi = /* @__PURE__ */ new WeakMap();
function Qi(t, n, e, r) {
	const o = Pi(t);
	if (o < 2) return {
		path: {
			x0: o > 0 ? t.points[0] : 0,
			y0: o > 0 ? t.points[1] : 0,
			segments: [],
			closed: t.closed
		},
		vertices: Array.from({ length: o }, (t, n) => n),
		kinds: [],
		cost: 0
	};
	const s = Math.max(r.maxPoints ?? 768, 16);
	if (e.free && o > s) return function(t, n, e, r, o) {
		const s = function(t, n, e) {
			const r = Pi(t), o = t.points, s = t.sigma;
			let i = Math.max(Math.ceil(r / e), 1);
			const c = [], a = [];
			for (;;) {
				const o = new Uint8Array(r);
				for (const e of _i(t, i, n)) e >= 0 && (o[e] = 1);
				t.closed || (o[0] = 1, o[r - 1] = 1), c.length = 0, a.length = 0;
				let s = 0;
				const l = (t) => {
					const n = t - s;
					if (n <= 0) return;
					const e = Math.ceil(n / i);
					for (let r = 0; r < e; r++) c.push(s + Math.floor(r * n / e)), a.push(s + Math.floor((r + 1) * n / e));
				};
				for (let t = 0; t < r; t++) 0 !== o[t] && (l(t), c.push(t), a.push(t + 1), s = t + 1);
				if (l(r), c.length <= e || i >= r) break;
				i++;
			}
			const l = c.length, h = new Float64Array(2 * l), u = new Float64Array(l), f = [];
			for (let y = 0; y < l; y++) {
				let t = 0, n = 0, e = 0;
				for (let i = c[y]; i < a[y]; i++) {
					const r = Wn(s[i], 1e-6), c = 1 / (r * r);
					t += c, n += c * o[2 * i], e += c * o[2 * i + 1];
				}
				const r = a[y] - c[y] === 1;
				h[2 * y] = r ? o[2 * c[y]] : n / t, h[2 * y + 1] = r ? o[2 * c[y] + 1] : e / t, u[y] = r ? s[c[y]] : 1 / Math.sqrt(t), f.push(c[y] + a[y] - 1 >> 1);
			}
			return {
				points: h,
				sigma: u,
				index: f
			};
		}(t, n, o), i = Qi({
			points: s.points,
			sigma: s.sigma,
			closed: t.closed
		}, n, e, { maxPoints: o });
		if (i.vertices = i.vertices.map((t) => s.index[t]), r.postFit) {
			const { cx: e, cy: o, shifted: s } = Wi(t);
			i.path = $i(r.postFit($i(i.path, -e, -o), s, i.vertices, n, null), e, o);
		}
		return i;
	}(t, n, e, r, s);
	const { cx: i, cy: c, shifted: a } = Wi(t);
	let l, h = Yi.get(t);
	if (void 0 === h && (h = new xi(o), Yi.set(t, h)), t.closed && o >= 3) l = function(t, n, e, r) {
		const o = Pi(t), s = xe(t, n), i = (e, i) => {
			const c = function(t, n, e) {
				const r = Pi(t), o = new Float64Array(2 * (r + 1)), s = new Float64Array(r + 1), i = [], c = [];
				for (let a = 0; a <= r; a++) {
					const l = (e + a) % r;
					o[2 * a] = t.points[2 * l], o[2 * a + 1] = t.points[2 * l + 1], s[a] = t.sigma[l], i.push(n.incoming[l]), c.push(n.outgoing[l]);
				}
				return {
					poly: {
						points: o,
						sigma: s,
						closed: !0
					},
					tan: {
						incoming: i,
						outgoing: c
					}
				};
			}(t, s, e);
			r.offset = e;
			const { sol: a, path: l } = Hi(c.poly, c.tan, n, !0, i, r);
			return {
				path: l,
				vertices: a.vertices.map((t) => (e + t) % o),
				kinds: a.kinds,
				cost: a.cost + ge(s, e, n)
			};
		};
		if (e.forced.length > 0) {
			const t = e.forced[0], n = e.forced.map((n) => (n + o - t) % o).filter((t) => t > 0).toSorted((t, n) => t - n);
			return i(t, new Ni(e.maxSpan, n));
		}
		let c = 0, a = -1 / 0;
		for (let p = 0; p < o; p++) {
			const t = Me(s.incoming[p], s.outgoing[p]);
			(t >= a || Number.isNaN(t)) && (a = t, c = p);
		}
		const l = a >= Dn() ? c : function(t) {
			const n = t.length >> 1;
			let e = 0, r = 0;
			for (let a = 0; a < n; a++) e += t[2 * a];
			for (let a = 0; a < n; a++) r += t[2 * a + 1];
			const o = e / n, s = r / n;
			let i = 0, c = -1 / 0;
			for (let a = 0; a < n; a++) {
				const n = Math.hypot(t[2 * a] - o, t[2 * a + 1] - s);
				(n >= c || Number.isNaN(n)) && (c = n, i = a);
			}
			return i;
		}(t.points), h = i(l, e);
		let u = l, f = -1;
		for (const p of h.vertices) {
			const t = (p + o - l) % o, n = Math.min(t, o - t);
			n >= f && (f = n, u = p);
		}
		if (u === l) return h;
		const y = i(u, e);
		return y.cost < h.cost ? y : h;
	}(a, n, e, h);
	else {
		const t = xe(a, n);
		h.offset = 0;
		const { sol: r, path: o } = Hi(a, t, n, !1, e, h);
		l = {
			path: o,
			vertices: r.vertices,
			kinds: r.kinds,
			cost: r.cost
		};
	}
	return r.postFit && (e.free ? l.path = r.postFit(l.path, a, l.vertices, n, null) : e.maxSpan === 1 / 0 && (l.path = r.postFit(l.path, a, l.vertices, n, e.forced))), l.path = $i(l.path, i, c), l;
}
function _i(t, n, e) {
	const r = Pi(t), o = t.points, s = [];
	for (let h = 0; h < r; h += n) s.push(h);
	t.closed || s[s.length - 1] === r - 1 || s.push(r - 1);
	const i = s.map(() => -1), c = s.length, a = (t) => (t % r + r) % r, l = Dn();
	for (let h = 0; h < c; h++) {
		if (!t.closed && (0 === h || h + 1 === c)) continue;
		const n = s[h], u = 0 === h ? s[c - 1] - r : s[h - 1], f = h + 1 === c ? r : s[h + 1], y = a(u), p = a(f), x = o[2 * y], M = o[2 * y + 1], d = o[2 * p] - x, g = o[2 * p + 1] - M, m = d * d + g * g;
		if (m < 1e-12) continue;
		let b = e.tau * e.tau;
		const w = Math.floor((u + n + 1) / 2), A = Math.floor((n + f + 1) / 2);
		for (let e = w; e < A; e++) {
			const n = a(e), r = o[2 * n] - x, s = o[2 * n + 1] - M, c = o[2 * p] - o[2 * n], u = o[2 * p + 1] - o[2 * n + 1], f = Math.hypot(r, s) * Math.hypot(c, u);
			if (f < 1e-12) continue;
			const y = Math.min(Math.max((r * c + s * u) / f, -1), 1);
			if (Math.acos(y) < l) continue;
			const w = r * g - s * d, A = w * w / (m * Wn(t.sigma[n] * t.sigma[n], 1e-12));
			A > b && (b = A, i[h] = n);
		}
	}
	return i;
}
function Wi(t) {
	const n = Pi(t), e = t.points;
	let r = 1 / 0, o = 1 / 0, s = -1 / 0, i = -1 / 0;
	for (let h = 0; h < n; h++) r = Gn(r, e[2 * h]), o = Gn(o, e[2 * h + 1]), s = Wn(s, e[2 * h]), i = Wn(i, e[2 * h + 1]);
	const c = .5 * (r + s), a = .5 * (o + i), l = new Float64Array(2 * n);
	for (let h = 0; h < n; h++) l[2 * h] = e[2 * h] - c, l[2 * h + 1] = e[2 * h + 1] - a;
	return {
		cx: c,
		cy: a,
		shifted: {
			points: l,
			sigma: t.sigma,
			closed: t.closed
		}
	};
}
function Gi(t, n, e, r, o) {
	const s = r.vertices, i = s.length, c = Li(t, s), a = t.closed && i >= 2 && s[0] === s[i - 1], l = function(t, n, e) {
		const r = n.vertices.length, o = r - 1, s = n.kinds;
		let i = 0;
		for (let c = 0; c < t.sigma.length; c++) i = Wn(i, t.sigma[c]);
		return function(t, n, e, r) {
			const o = n, s = t.points, i = new Float64Array(2 * o.length);
			for (let f = 0; f < o.length; f++) i[2 * f] = s[2 * o[f]], i[2 * f + 1] = s[2 * o[f] + 1];
			if (o.length < 3) return i;
			const c = Li(t, o), a = o.length, l = a - 1, h = [];
			for (let f = 0; f < l; f++) h.push(Ci(t, o[f], o[f + 1]));
			const u = c ? l : a - 1;
			for (let f = c ? 0 : 1; f < u; f++) {
				if (!r(f)) continue;
				const t = c ? f % l : f, n = h[c ? (f + l - 1) % l : f - 1], o = h[t];
				if (!n || !o) continue;
				const s = n.dx * o.dy - n.dy * o.dx;
				if (Math.abs(s) < 1e-6) continue;
				const a = ((o.px - n.px) * o.dy - (o.py - n.py) * o.dx) / s, u = n.px + n.dx * a, y = n.py + n.dy * a, p = Math.atan2(Math.abs(s), n.dx * o.dx + n.dy * o.dy);
				let x = e;
				if (p >= Ii) {
					const t = .5 * (Math.PI - p);
					x = e + Gn(1 / Wn(Math.sin(t), .2), 3);
				}
				Math.hypot(u - i[2 * f], y - i[2 * f + 1]) <= x && (i[2 * f] = u, i[2 * f + 1] = y);
			}
			return c && (i[2 * a - 2] = i[0], i[2 * a - 1] = i[1]), i;
		}(t, n.vertices, 3 * Wn(i, .25), (t) => {
			let n, i;
			if (e) n = (t + o - 1) % o, i = t % o;
			else {
				if (0 === t || t >= r - 1) return !1;
				n = t - 1, i = t;
			}
			return "line" === s[n] && "line" === s[i];
		});
	}(t, r, c), h = function(t, n, e, r) {
		const o = r.vertices, s = o.length - 1, i = [], c = [], a = [], l = [];
		for (let h = 0; h < s; h++) {
			const s = r.tans[h];
			i.push(s ? s.t0 : n.outgoing[o[h]]), c.push(s ? s.t1 : n.incoming[o[h + 1]]);
			const u = r.arms[h];
			if (u) {
				const n = hi(t.points, t.sigma, e.s, o[h], o[h + 1], i[h], c[h], u.d0, u.d1);
				a.push({
					d0: n.d0,
					d1: n.d1
				}), l.push(n.chi2);
			} else a.push(null), l.push(0);
		}
		return {
			tStart: i,
			tEnd: c,
			arms: a,
			chi2: l
		};
	}(t, n, e, r);
	return function(t, n, e, r, o, s, i) {
		const c = t.points, a = e.vertices, l = e.kinds, h = a.length - 1, u = /* @__PURE__ */ new Float64Array(3), f = (t) => Os(r[2 * t + 2] - r[2 * t], r[2 * t + 3] - r[2 * t + 1]), y = (e, r, o) => {
			const s = a[e], i = a[e + 1], l = ai(c, t.sigma, n.s, s, i, r, o, n.rawMoments(s, i, u), !1);
			return l ? hi(c, t.sigma, n.s, s, i, r, o, l.d0, l.d1) : null;
		};
		for (let p = o ? 0 : 1; p < h; p++) {
			const n = o ? (p + h - 1) % h : p - 1, r = o ? p % h : p;
			if (n === r) continue;
			const c = "line" === l[n] ? f(n) : i.tEnd[n], a = "line" === l[r] ? f(r) : i.tStart[r];
			if (!c || !a) continue;
			const u = Ki(t, e, n, r, p, c, a, s);
			if (!u) continue;
			const x = de(c, a, s.lambda);
			let M = null, d = null, g = 0, m = 0;
			if ("cubic" === l[n]) {
				if (M = y(n, i.tStart[n], u), !M) continue;
				g += i.chi2[n], m += M.chi2;
			}
			if ("cubic" === l[r]) {
				if (d = y(r, u, i.tEnd[r]), !d) continue;
				g += i.chi2[r], m += d.chi2;
			}
			.5 * m <= .5 * g + x && (M && (i.tEnd[n] = u, i.arms[n] = {
				d0: M.d0,
				d1: M.d1
			}, i.chi2[n] = M.chi2), d && (i.tStart[r] = u, i.arms[r] = {
				d0: d.d0,
				d1: d.d1
			}, i.chi2[r] = d.chi2));
		}
	}(t, e, r, l, c, o, h), function(t, n, e, r, o) {
		const s = t.points, i = n.vertices, c = i.length - 1, a = [];
		for (let l = 0; l < c; l++) {
			const t = e[2 * l + 2], o = e[2 * l + 3], c = n.kinds[l], h = n.arcs[l], u = r.arms[l];
			if ("arc" === c && h) a.push($s(h.rx, h.ry, h.phi, h.largeArc, h.sweep, t, o));
			else if ("cubic" === c && u) {
				const n = i[l], e = i[l + 1], c = s[2 * n], h = s[2 * n + 1], f = s[2 * e], y = s[2 * e + 1], p = Math.hypot(c - f, h - y), x = ni(c, h, f, y, r.tStart[l], r.tEnd[l], p, u.d0, u.d1);
				a.push(Es(x.x1, x.y1, x.x2, x.y2, t, o));
			} else a.push(Cs(t, o));
		}
		return {
			x0: e[0],
			y0: e[1],
			segments: a,
			closed: o
		};
	}(t, r, l, h, a);
}
function Ki(t, n, e, r, o, s, i, c) {
	const a = n.vertices, l = n.kinds;
	if (Me(s, i) >= Dn()) return null;
	if ("arc" === l[e] || "arc" === l[r]) return null;
	if ("line" === l[e] && "line" === l[r]) return null;
	if ("line" === l[e]) return s;
	if ("line" === l[r]) return i;
	const h = Math.max(Math.min(Math.floor((a[e + 1] - a[e]) / 2), Math.floor((a[r + 1] - a[r]) / 2)), 1);
	return function(t, n, e, r) {
		return pe({
			poly: t,
			n: t.points.length >> 1,
			edges: null
		}, n, e, r, new le());
	}(t, a[o % a.length], h, c) ?? Os(s.x + i.x, s.y + i.y) ?? s;
}
function Hi(t, n, e, r, o, s) {
	const i = new qi(t.points, t.sigma), c = function(t, n, e, r, o, s, i) {
		const c = Pi(t), a = new Zi(t.points, t.sigma, n, e, r, o, i).fillTable(s), l = [], h = [], u = [], f = [], y = [];
		let p = c - 1;
		for (; -1 !== p && (l.push(p), 0 !== p);) {
			h.push(a.kind[p]);
			const t = a.arms[2 * p];
			u.push(Number.isNaN(t) ? null : {
				d0: t,
				d1: a.arms[2 * p + 1]
			}), f.push(a.tans[p]), y.push(a.arcs[p]), p = a.from[p];
		}
		return l.reverse(), h.reverse(), u.reverse(), f.reverse(), y.reverse(), {
			vertices: l,
			kinds: h,
			arms: u,
			tans: f,
			arcs: y,
			cost: a.best[c - 1]
		};
	}(t, n, i, e, r, o, s);
	return {
		sol: c,
		path: Gi(t, n, i, c, e)
	};
}
const Ji = Math.PI / 180, tc = Object.freeze({
	scale: 100,
	x0: 0,
	y0: 0
});
function nc(t, n, e, r, o) {
	const s = o.x - r.x, i = o.y - r.y, c = Math.sqrt(s * s + i * i);
	if (c < 1e-12) return 1 / 0;
	const a = -i / c, l = s / c, h = t.points, u = Math.min(e, (h.length >> 1) - 1);
	let f = 0;
	for (let y = n; y <= u; y++) {
		const n = (h[2 * y] - r.x) * a + (h[2 * y + 1] - r.y) * l;
		f = Wn(f, Math.abs(n / Wn(t.sigma[y], 1e-6)));
	}
	return f;
}
function ec(t, n, e, r, o) {
	const s = o.x - r.x, i = o.y - r.y, c = Math.sqrt(s * s + i * i);
	if (c < 1e-12) return 1 / 0;
	const a = -i / c, l = s / c, h = t.points, u = Math.min(e, (h.length >> 1) - 1);
	let f = 0;
	for (let y = n; y <= u; y++) {
		const n = (h[2 * y] - r.x) * a + (h[2 * y + 1] - r.y) * l, e = Wn(t.sigma[y], 1e-6);
		f += n / e * (n / e);
	}
	return f;
}
const rc = {
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0,
	x2: 0,
	y2: 0,
	x3: 0,
	y3: 0
};
function oc(t, n, e, r, o, s, i) {
	return rc.x0 = r.x, rc.y0 = r.y, rc.x1 = o.x, rc.y1 = o.y, rc.x2 = s.x, rc.y2 = s.y, rc.x3 = i.x, rc.y3 = i.y, ii(t.poly.points, t.poly.sigma, t.s, n, e, rc, !0);
}
function sc(t) {
	const n = t.length >> 1, e = new Float64Array(n);
	let r = 0;
	for (let o = 1; o < n; o++) r += ae(t[2 * o - 2] - t[2 * o], t[2 * o - 1] - t[2 * o + 1]), e[o] = r;
	return e;
}
function ic(t, n) {
	const e = ae(t.x, t.y), r = ae(n.x, n.y);
	if (e < 1e-9 || r < 1e-9) return null;
	let o = (Math.atan2(t.y, t.x) - Math.atan2(n.y, n.x) + Math.PI) % (2 * Math.PI);
	return o < 0 && (o += 2 * Math.PI), o -= Math.PI, Math.abs(o) > 20 * Ji ? null : [e, r];
}
function cc(t, n, e, r) {
	let o = n, s = r(t);
	const i = new Float64Array(t.length);
	for (let c = 0; c < 12; c++) {
		let n = !1;
		for (let c = 0; c < t.length; c++) for (let a = -1; a <= 1; a += 2) {
			if (i.set(t), i[c] += a * o, !e(c, i)) continue;
			const l = r(i);
			l < s - 1e-9 && (s = l, t.set(i), n = !0);
		}
		if (!n && (o *= .5, o < 1e-4)) break;
	}
	return s;
}
function ac(t, n, e) {
	const r = (t - n) * e, o = Math.round(r);
	if (Math.abs(r - o) < .5 - (2e-16 * Math.abs(r) + 1e-9)) return o;
	const s = Math.round(Math.log10(e));
	return 0 === n && s >= 0 && s <= 20 && 10 ** s === e ? Math.round(Number(t.toFixed(s)) * e) : o;
}
function lc(t, n, e) {
	return n + t / e;
}
function hc(t, n, e, r) {
	const { q0: o, q1: s } = n, i = {
		x: e.x1,
		y: e.y1
	}, c = {
		x: e.x2,
		y: e.y2
	}, a = {
		x: e.x,
		y: e.y
	}, l = {
		x: r.x1,
		y: r.y1
	}, h = {
		x: r.x2,
		y: r.y2
	}, u = {
		x: r.x,
		y: r.y
	};
	if (!ic({
		x: a.x - c.x,
		y: a.y - c.y
	}, {
		x: l.x - s.x,
		y: l.y - s.y
	})) return null;
	const f = (e, r, c) => oc(t, n.a0, n.b0, o, i, e, a) + oc(t, n.a1, n.b1, s, r, c, u), y = f(c, l, h), p = (t) => ({
		x: 2 * s.x - t.x,
		y: 2 * s.y - t.y
	}), x = Float64Array.of(c.x, c.y, h.x, h.y);
	let M = cc(x, Wn(.25, .05 * ae(s.x - u.x, s.y - u.y)), () => !0, (t) => {
		const n = {
			x: t[0],
			y: t[1]
		};
		return f(n, p(n), {
			x: t[2],
			y: t[3]
		});
	}), d = {
		x: x[0],
		y: x[1]
	}, g = p(d);
	const m = {
		x: x[2],
		y: x[3]
	}, b = t.grid;
	if (b) {
		const t = ac(d.x, b.x0, b.scale), n = ac(d.y, b.y0, b.scale), e = ac(s.x, b.x0, b.scale), r = ac(s.y, b.y0, b.scale);
		d = {
			x: lc(t, b.x0, b.scale),
			y: lc(n, b.y0, b.scale)
		}, g = {
			x: lc(2 * e - t, b.x0, b.scale),
			y: lc(2 * r - n, b.y0, b.scale)
		}, M = f(d, g, m);
	}
	return M - y < t.budget ? [Es(i.x, i.y, d.x, d.y, a.x, a.y), Es(g.x, g.y, m.x, m.y, u.x, u.y)] : null;
}
function uc(t, n, e) {
	const { q0: r, q1: o } = n, s = {
		x: e.x1,
		y: e.y1
	}, i = {
		x: e.x2,
		y: e.y2
	}, c = {
		x: e.x,
		y: e.y
	}, a = {
		x: o.x - r.x,
		y: o.y - r.y
	}, l = ic(a, {
		x: s.x - o.x,
		y: s.y - o.y
	});
	if (!l) return null;
	const h = a.x / l[0], u = a.y / l[0], f = oc(t, n.a1, n.b1, o, s, i, c), y = Float64Array.of(l[1], i.x, i.y);
	return cc(y, Wn(.25, .05 * ae(o.x - c.x, o.y - c.y)), (t, n) => !(0 === t && n[0] < 1e-4), (e) => oc(t, n.a1, n.b1, o, {
		x: o.x + h * e[0],
		y: o.y + u * e[0]
	}, {
		x: e[1],
		y: e[2]
	}, c)) - f < t.lambda ? Es(o.x + h * y[0], o.y + u * y[0], y[1], y[2], c.x, c.y) : null;
}
function fc(t, n, e, r) {
	const { q0: o, q1: s } = n, i = {
		x: e.x1,
		y: e.y1
	}, c = {
		x: e.x2,
		y: e.y2
	}, a = {
		x: e.x,
		y: e.y
	}, l = {
		x: r.x - s.x,
		y: r.y - s.y
	}, h = ic({
		x: a.x - c.x,
		y: a.y - c.y
	}, l);
	if (!h) return null;
	const u = l.x / h[1], f = l.y / h[1], y = oc(t, n.a0, n.b0, o, i, c, a), p = Float64Array.of(i.x, i.y, h[0]);
	return cc(p, Wn(.25, .05 * ae(o.x - s.x, o.y - s.y)), (t, n) => !(2 === t && n[2] < 1e-4), (e) => oc(t, n.a0, n.b0, o, {
		x: e[0],
		y: e[1]
	}, {
		x: s.x - u * e[2],
		y: s.y - f * e[2]
	}, s)) - y < t.lambda ? Es(p[0], p[1], s.x - u * p[2], s.y - f * p[2], a.x, a.y) : null;
}
const yc = [
	-90,
	-65,
	-45,
	-22,
	0,
	22,
	45,
	65,
	90
], pc = [
	.15,
	.3,
	.45,
	.6,
	.8
], xc = .02, Mc = Ii, dc = 1 - 1e-12, gc = 1 + 1e-12, mc = Math.PI / 180, bc = /* @__PURE__ */ new Float64Array(194), wc = /* @__PURE__ */ new Uint8Array(97);
function Ac(t, n, e) {
	for (let r = 0; r <= n; r++) {
		const o = r / n, s = 1 - o, i = s * s * s, c = 3 * s * s * o, a = 3 * s * o * o, l = o * o * o;
		e[2 * r] = i * t.x0 + c * t.x1 + a * t.x2 + l * t.x3, e[2 * r + 1] = i * t.y0 + c * t.y1 + a * t.y2 + l * t.y3;
	}
}
function kc(t, n, e, r) {
	let o = 1 / 0, s = 0;
	for (let i = 0; i < r; i++) {
		const r = t - e[2 * i], c = n - e[2 * i + 1], a = r * r + c * c;
		a < o && (o = a, s = i);
	}
	return s;
}
function Fc(t, n, e, r, o) {
	const s = ae(t - r, n - o), i = e >= 1e-6 ? e : 1e-6;
	return s / i * (s / i);
}
function vc(t, n) {
	const e = n >= 1e-6 ? n : 1e-6, r = t / (e * e);
	return r >= 1e-290 && r <= 1e300 ? r * dc : 0;
}
function Nc(t, n, e, r, o, s) {
	let i = 0;
	for (let c = o; c <= s; c++) {
		const o = e[2 * c], s = e[2 * c + 1], a = kc(o, s, t, n);
		i += Fc(o, s, r[c], t[2 * a], t[2 * a + 1]);
	}
	return i;
}
function Ic(t, n, e, r, o, s, i) {
	if (Number.isNaN(i) || i === 1 / 0) return Nc(t, n, e, r, o, s);
	const c = s + 1 - o;
	if (c > 97 || i < 1e-250) {
		let c = 0;
		for (let a = o; a <= s; a++) {
			const o = e[2 * a], s = e[2 * a + 1], l = kc(o, s, t, n);
			if (c += Fc(o, s, r[a], t[2 * l], t[2 * l + 1]), c >= i) return 1 / 0;
		}
		return c;
	}
	const a = i * gc, l = c - 1 >> 1, h = 2 * n;
	let u = 0;
	for (let y = 0; y < c; y++) {
		const n = y + 1 >> 1, s = 1 & ~y ? l - n : l + n, i = o + s, c = e[2 * i], f = e[2 * i + 1];
		let p = 1 / 0, x = 0;
		for (let e = 0; e < h; e += 2) {
			const n = c - t[e], r = f - t[e + 1], o = n * n + r * r;
			o < p && (p = o, x = e);
		}
		if (wc[s] = x >> 1, u += vc(p, r[i]), u >= a) return 1 / 0;
	}
	let f = 0;
	for (let y = 0; y < c; y++) {
		const n = o + y, s = wc[y];
		f += Fc(e[2 * n], e[2 * n + 1], r[n], t[2 * s], t[2 * s + 1]);
	}
	return f;
}
function Pc(t, n, e, r, o = 96) {
	const s = Math.min(Math.max(Math.floor(o), 1), 96);
	return Ac(t, s, bc), Nc(bc, s + 1, n.points, n.sigma, e, r);
}
const qc = 25, Lc = yc.length * pc.length, Sc = (() => {
	const t = /* @__PURE__ */ new Float64Array(100);
	for (let n = 0; n < qc; n++) {
		const e = n / 24, r = 1 - e;
		t[4 * n] = r * r * r, t[4 * n + 1] = 3 * r * r * e, t[4 * n + 2] = 3 * r * e * e, t[4 * n + 3] = e * e * e;
	}
	return t;
})(), Cc = ((yc.indexOf(0) * yc.length + yc.indexOf(0)) * pc.length + pc.indexOf(.3)) * pc.length + pc.indexOf(.3), Ec = pc.map((t) => t >= xc && t <= 1), $c = new Float64Array(Lc * qc), zc = new Float64Array(Lc * qc), Uc = new Float64Array(Lc * qc), Oc = new Float64Array(Lc * qc), Rc = new Float64Array(qc), Tc = new Float64Array(qc), Xc = new Float64Array(Lc), jc = new Float64Array(Lc), Bc = new Float64Array(Lc), Zc = new Float64Array(Lc), Dc = /* @__PURE__ */ new Float64Array(50), Vc = {
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0,
	x2: 0,
	y2: 0,
	x3: 0,
	y3: 0
}, Yc = {
	x: 0,
	y: 0
};
function Qc(t, n, e, r) {
	const o = e * mc, s = Math.sin(o), i = Math.cos(o);
	return r.x = t * i - n * s, r.y = t * s + n * i, r;
}
var _c = class {
	pts;
	sigma;
	a;
	b;
	p0x;
	p0y;
	p3x;
	p3y;
	chord;
	base0x;
	base0y;
	base1x;
	base1y;
	constructor(t, n, e, r, o, s, i, c, a, l, h, u, f) {
		this.pts = t, this.sigma = n, this.a = e, this.b = r, this.p0x = o, this.p0y = s, this.p3x = i, this.p3y = c, this.chord = a, this.base0x = l, this.base0y = h, this.base1x = u, this.base1y = f;
	}
	build(t, n, e, r, o) {
		const s = this.chord;
		Qc(this.base0x, this.base0y, t, Yc);
		const i = Yc.x, c = Yc.y;
		return Qc(this.base1x, this.base1y, n, Yc), o.x0 = this.p0x, o.y0 = this.p0y, o.x1 = this.p0x + i * e * s, o.y1 = this.p0y + c * e * s, o.x2 = this.p3x - Yc.x * r * s, o.y2 = this.p3y - Yc.y * r * s, o.x3 = this.p3x, o.y3 = this.p3y, o;
	}
	score(t, n, e, r, o) {
		if (!(e >= xc && e <= 1 && r >= xc && r <= 1)) return 1 / 0;
		if (Math.abs(t) > 100 || Math.abs(n) > 100) return 1 / 0;
		const s = this.build(t, n, e, r, Vc);
		return Rs(s) ? 1 / 0 : (Ac(s, 96, bc), Ic(bc, 97, this.pts, this.sigma, this.a, this.b, o));
	}
	grid(t) {
		const { p0x: n, p0y: e, p3x: r, p3y: o, chord: s } = this, i = pc.length;
		for (let h = 0; h < yc.length; h++) {
			Qc(this.base0x, this.base0y, yc[h], Yc);
			const t = Yc.x, c = Yc.y;
			Qc(this.base1x, this.base1y, yc[h], Yc);
			const a = Yc.x, l = Yc.y;
			for (let u = 0; u < i; u++) {
				const f = h * i + u, y = pc[u];
				Xc[f] = n + t * y * s, jc[f] = e + c * y * s, Bc[f] = r - a * y * s, Zc[f] = o - l * y * s;
			}
		}
		for (let h = 0; h < Lc; h++) {
			const t = Xc[h], r = jc[h], o = Bc[h], s = Zc[h];
			for (let i = 0; i < qc; i++) {
				const c = 4 * i;
				$c[h * qc + i] = Sc[c] * n + Sc[c + 1] * t, zc[h * qc + i] = Sc[c] * e + Sc[c + 1] * r, Uc[h * qc + i] = Sc[c + 2] * o, Oc[h * qc + i] = Sc[c + 2] * s;
			}
		}
		for (let h = 0; h < qc; h++) Rc[h] = Sc[4 * h + 3] * r, Tc[h] = Sc[4 * h + 3] * o;
		let c = 1 / 0, a = -1;
		t[0] = 0, t[1] = 0, t[2] = .35, t[3] = .35;
		const l = yc.length * yc.length * i * i;
		for (let h = -1; h < l; h++) {
			const n = h < 0 ? Cc : h;
			if (h >= 0 && n === Cc) continue;
			const e = n % i, r = Math.floor(n / i) % i, o = Math.floor(n / (i * i)) % yc.length, s = Math.floor(n / (i * i * yc.length));
			if (!Ec[r] || !Ec[e]) continue;
			const l = s * i + r, u = o * i + e, f = l * qc, y = u * qc;
			for (let t = 0; t < qc; t++) Dc[2 * t] = $c[f + t] + Uc[y + t] + Rc[t], Dc[2 * t + 1] = zc[f + t] + Oc[y + t] + Tc[t];
			const p = Ic(Dc, qc, this.pts, this.sigma, this.a, this.b, Bi(c));
			(p < c || p === c && n < a) && !this.crosses(l, u) && (c = p, a = n, t[0] = yc[s], t[1] = yc[o], t[2] = pc[r], t[3] = pc[e]);
		}
		return Number.isFinite(c);
	}
	crosses(t, n) {
		return Vc.x0 = this.p0x, Vc.y0 = this.p0y, Vc.x1 = Xc[t], Vc.y1 = jc[t], Vc.x2 = Bc[n], Vc.y2 = Zc[n], Vc.x3 = this.p3x, Vc.y3 = this.p3y, Rs(Vc);
	}
	refine(t) {
		let n = this.score(t[0], t[1], t[2], t[3], 1 / 0);
		const e = [
			10,
			10,
			.1,
			.1
		], r = /* @__PURE__ */ new Float64Array(4), o = [
			t[0],
			t[1],
			t[2],
			t[3],
			n
		];
		for (let s = 0; s < 6; s++) {
			let s = !0;
			for (; s;) {
				s = !1;
				for (let i = 0; i < 4; i++) for (let c = -1; c <= 1; c += 2) {
					r.set(t), r[i] += c * e[i];
					let a = NaN, l = !1;
					for (let t = 0; t < o.length; t += 5) if (o[t] === r[0] && o[t + 1] === r[1] && o[t + 2] === r[2] && o[t + 3] === r[3]) {
						a = o[t + 4], l = !0;
						break;
					}
					l || (a = this.score(r[0], r[1], r[2], r[3], n), o.push(r[0], r[1], r[2], r[3], a)), a < n && (n = a, t.set(r), s = !0);
				}
			}
			for (let t = 0; t < 4; t++) e[t] *= .5;
		}
		return n;
	}
};
function Wc(t, n, e, r, o, s, i) {
	const c = t.points, a = ae(r - s, o - i);
	if (a <= 1e-9 || e <= n + 1) return null;
	const l = Math.min(n + 2, e), h = c[2 * l] - r, u = c[2 * l + 1] - o, f = Math.max(e >= 2 ? e - 2 : 0, n), y = s - c[2 * f], p = i - c[2 * f + 1], x = ae(h, u), M = ae(y, p);
	if (x <= 1e-9 || M <= 1e-9) return null;
	let d = 0;
	for (let w = n; w < e; w++) d += ae(c[2 * w] - c[2 * w + 2], c[2 * w + 1] - c[2 * w + 3]);
	if (d <= 1e-9) return null;
	const g = new _c(c, t.sigma, n, e, r, o, s, i, a, h / x, u / x, y / M, p / M), m = /* @__PURE__ */ new Float64Array(4);
	if (!g.grid(m)) return null;
	const b = g.refine(m);
	return Number.isFinite(b) ? {
		cubic: g.build(m[0], m[1], m[2], m[3], {
			x0: 0,
			y0: 0,
			x1: 0,
			y1: 0,
			x2: 0,
			y2: 0,
			x3: 0,
			y3: 0
		}),
		chi2: b
	} : null;
}
function Gc(t, n, e, r, o, s, i, c) {
	const a = Yn();
	return Number.isFinite(a) && Me(ae(e - t, r - n) > 1e-12 ? {
		x: e - t,
		y: r - n
	} : {
		x: o - t,
		y: s - n
	}, ae(i - o, c - s) > 1e-12 ? {
		x: i - o,
		y: c - s
	} : {
		x: i - e,
		y: c - r
	}) > a ? Zn() : 0;
}
const Kc = {
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0,
	x2: 0,
	y2: 0,
	x3: 0,
	y3: 0
};
function Hc(t, n, e, r, o, s) {
	const i = t.segments;
	let c = 0, a = 0;
	for (; a + 1 < i.length;) {
		let l = 0, h = null;
		for (let c = Math.min(4, i.length - a); c >= 2; c--) {
			if (a + c >= e.length) continue;
			const u = e[a], f = e[a + c];
			if (f <= u + 3 || f - u > 96) continue;
			if (s) {
				let t = !1;
				for (let n = a + 1; n < a + c; n++) s.has(e[n]) && (t = !0);
				if (t) continue;
			}
			let y = !1;
			for (let t = a; t < a + c; t++) "A" === i[t].type && (y = !0);
			if (y) continue;
			const p = e.slice(a, a + c + 1).join(",");
			if (o.has(p)) continue;
			let x = 0, M = 0, d = 0 === a ? t.x0 : i[a - 1].x, g = 0 === a ? t.y0 : i[a - 1].y;
			for (let t = a; t < a + c; t++) {
				const r = i[t];
				M += zs(r), Kc.x0 = d, Kc.y0 = g, "C" === r.type ? (M += Gc(d, g, r.x1, r.y1, r.x2, r.y2, r.x, r.y), Kc.x1 = r.x1, Kc.y1 = r.y1, Kc.x2 = r.x2, Kc.y2 = r.y2) : (Kc.x1 = d, Kc.y1 = g, Kc.x2 = r.x, Kc.y2 = r.y), Kc.x3 = r.x, Kc.y3 = r.y, x += Pc(Kc, n, e[t], e[t + 1]), d = r.x, g = r.y;
			}
			const m = .5 * x + r.lambda * M + 0 * r.lambda, b = r.lambda * (Zn() + 2);
			if (b >= m) {
				o.add(p);
				continue;
			}
			const w = 0 === a ? t.x0 : i[a - 1].x, A = 0 === a ? t.y0 : i[a - 1].y, k = i[a + c - 1], F = Wc(n, u, f, w, A, k.x, k.y);
			if (!F || Rs(F.cubic)) {
				o.add(p);
				continue;
			}
			const v = F.cubic;
			if (.5 * F.chi2 + b + r.lambda * Gc(v.x0, v.y0, v.x1, v.y1, v.x2, v.y2, v.x3, v.y3) < m) {
				l = c, h = v;
				break;
			}
			o.add(p);
		}
		if (h) {
			const t = h;
			i.splice(a, l, Es(t.x1, t.y1, t.x2, t.y2, t.x3, t.y3)), e.splice(a + 1, l - 1), c++;
		}
		a++;
	}
	return c;
}
function Jc(t, n) {
	const e = ae(t, n);
	return e > 1e-12 ? {
		x: t / e,
		y: n / e
	} : null;
}
function ta(t, n, e, r, o, s) {
	const i = n.x * o.y - n.y * o.x, c = Math.atan2(Math.abs(i), n.x * o.x + n.y * o.y);
	if (c < Mc || Math.abs(i) <= 1e-9) return null;
	const a = ((r.x - t.x) * o.y - (r.y - t.y) * o.x) / i, l = {
		x: t.x + n.x * a,
		y: t.y + n.y * a
	}, h = .5 * (Math.PI - c), u = Gn(1 / Wn(Math.sin(h), .2), 3) + .5, f = (l.x - e.x) * n.x + (l.y - e.y) * n.y >= -u, y = (s.x - l.x) * o.x + (s.y - l.y) * o.y >= -u;
	return f && y && ae(l.x - e.x, l.y - e.y) <= u && ae(l.x - s.x, l.y - s.y) <= u ? l : null;
}
function na(t, n, e, r, o) {
	if (r < 0 || o < 0) return null;
	if ("L" !== t[r].type || "L" !== t[o].type) return null;
	const s = n[r], i = {
		x: t[o].x,
		y: t[o].y
	}, c = n[e], a = t[e], l = ae(c.x - a.x, c.y - a.y);
	if ("C" === a.type && l <= 8) {
		const t = Jc(c.x - s.x, c.y - s.y);
		if (!t) return null;
		const n = Jc(i.x - a.x, i.y - a.y);
		return n ? function(t, n, e, r, o) {
			const s = {
				x: t.x0,
				y: t.y0
			}, i = {
				x: t.x3,
				y: t.y3
			}, c = .125, a = .375, l = {
				x: c * t.x0 + a * t.x1 + a * t.x2 + c * t.x3,
				y: c * t.y0 + a * t.y1 + a * t.y2 + c * t.y3
			}, h = 3 * (.25 * (t.x1 - t.x0) + .5 * (t.x2 - t.x1) + .25 * (t.x3 - t.x2)), u = 3 * (.25 * (t.y1 - t.y0) + .5 * (t.y2 - t.y1) + .25 * (t.y3 - t.y2));
			if (ae(s.x - i.x, s.y - i.y) <= 2.5) {
				const t = ta(n, e, s, r, o, i);
				if (t) return {
					h1: t,
					h2: null
				};
			}
			const f = Jc(h, u);
			if (!f) return null;
			const y = ta(n, e, s, l, f, s), p = ta(l, f, i, r, o, i);
			if (y && p) {
				const t = ae(y.x - p.x, y.y - p.y);
				if (t >= 1 && t <= 8) return {
					h1: y,
					h2: p
				};
			}
			return null;
		}({
			x0: c.x,
			y0: c.y,
			x1: a.x1,
			y1: a.y1,
			x2: a.x2,
			y2: a.y2,
			x3: a.x,
			y3: a.y
		}, s, t, i, n) : null;
	}
	if ("L" === a.type && l <= 2.5) {
		const t = Jc(c.x - s.x, c.y - s.y);
		if (!t) return null;
		const n = Jc(i.x - a.x, i.y - a.y);
		if (!n) return null;
		const e = ta(s, t, c, i, n, {
			x: a.x,
			y: a.y
		});
		return e ? {
			h1: e,
			h2: null
		} : null;
	}
	return null;
}
function ea(t, n) {
	const e = t[t.length - 1];
	return !(!e || "L" !== e.type || (t[t.length - 1] = Cs(n.x, n.y), 0));
}
function ra(t, n, e, r) {
	let o = 1 / 0, s = e;
	for (let i = e; i <= r; i++) {
		const e = t[2 * i] - n.x, r = t[2 * i + 1] - n.y, c = e * e + r * r;
		c < o && (o = c, s = i);
	}
	return s;
}
function oa(t, n, e) {
	const r = Ds(t, n, e, .05), o = r.length >> 1;
	let s = 0;
	for (let i = 0; i < o; i++) {
		const t = i + 1 === o ? 0 : i + 1;
		s += r[2 * i] * r[2 * t + 1] - r[2 * t] * r[2 * i + 1];
	}
	return s / 2;
}
function sa(t, n, e, r, o = {}) {
	const s = o.keep ?? [], i = {
		merged: 0,
		sharpened: 0,
		axisSnapped: 0,
		smoothSnapped: 0
	};
	if (i.merged = function(t, n, e, r, o = []) {
		if (t.segments.length < 2 || e.length !== t.segments.length + 1) return 0;
		const s = o.length > 0 ? new Set(o) : null, i = /* @__PURE__ */ new Set();
		let c = 0;
		for (let a = 0; a < 6; a++) {
			const o = Hc(t, n, e, r, i, s);
			if (c += o, 0 === o) break;
		}
		return c;
	}(t, n, e, r, s), i.sharpened = function(t, n) {
		const e = t.segments, r = e.length;
		if (r < 3) return 0;
		const o = n && n.vertices.length === r + 1 ? n.vertices : null, s = n ? n.poly.points : /* @__PURE__ */ new Float64Array(0), i = n?.keep && n.keep.length > 0 ? new Set(n.keep) : null, c = [];
		let a = t.x0, l = t.y0;
		for (const d of e) c.push({
			x: a,
			y: l
		}), a = d.x, l = d.y;
		const h = t.closed && ae(a - t.x0, l - t.y0) < 1e-9, u = [], f = o ? [o[0]] : [];
		let y = t.x0, p = t.y0, x = null, M = 0;
		for (let d = 0; d < r; d++) {
			const t = d >= 1 ? d - 1 : h ? r - 1 : -1, n = d + 1 < r ? d + 1 : h ? 0 : -1, a = null !== o && null !== i && (i.has(o[d]) || i.has(o[d + 1])) ? null : na(e, c, d, t, n);
			if (!a) {
				u.push(e[d]), o && f.push(o[d + 1]);
				continue;
			}
			const { h1: l, h2: g } = a, m = d === r - 1 && h, b = g ? o && o[d + 1] - 1 : o && o[d + 1];
			if (0 === d ? (x = l, y = l.x, p = l.y) : ea(u, l) && o && null !== b && (f[f.length - 1] = m && !g ? o[d + 1] : ra(s, l, o[d], b)), m && (y = (g ?? l).x, p = (g ?? l).y), g) {
				if (u.push(Cs(g.x, g.y)), o) {
					const t = Math.min(f[f.length - 1] + 1, o[d + 1]);
					f.push(m ? o[d + 1] : ra(s, g, t, o[d + 1]));
				}
				M++;
			}
			M++;
		}
		if (0 === M) return 0;
		if (u.length < (h ? 3 : 1)) return 0;
		if (x && (ea(u, x), y = x.x, p = x.y), h) {
			const n = Math.abs(oa(t.x0, t.y0, e));
			if (Math.abs(oa(y, p, u)) < .5 * n) return 0;
		}
		return t.x0 = y, t.y0 = p, t.segments = u, o && o.splice(0, o.length, ...f), M;
	}(t, {
		vertices: e,
		poly: n,
		keep: s
	}), 0 === s.length && (o.axisLines && (i.axisSnapped = function(t, n, e, r) {
		const o = t.segments;
		if (0 === o.length || e.length !== o.length + 1) return 0;
		const s = n.points.length >> 1, i = 2 * r.lambda * 1;
		let c = 0, a = {
			x: t.x0,
			y: t.y0
		};
		for (let l = 0; l < o.length; l++) {
			const t = o[l], r = {
				x: t.x,
				y: t.y
			};
			if ("L" !== t.type) {
				a = r;
				continue;
			}
			const h = r.x - a.x, u = r.y - a.y;
			if (0 === h && 0 === u) {
				a = r;
				continue;
			}
			const f = Math.abs(u) <= Math.abs(h) ? {
				x: r.x,
				y: a.y
			} : {
				x: a.x,
				y: r.y
			}, y = ae(f.x - r.x, f.y - r.y), p = l + 1 < o.length && "L" === o[l + 1].type, x = e[l], M = e[l + 1];
			if (y < 1e-12 || !p || M <= x || M >= s) {
				a = r;
				continue;
			}
			if (y > Wn(n.sigma[M], 1e-6)) {
				a = r;
				continue;
			}
			if (nc(n, x, M, a, f) > 3) {
				a = r;
				continue;
			}
			const d = ec(n, x, M, a, r);
			ec(n, x, M, a, f) - d < i ? (o[l] = Cs(f.x, f.y), c++, a = f) : a = r;
		}
		return c;
	}(t, n, e, r)), o.smoothJoins)) i.smoothSnapped = function(t, n, e, r, o = tc) {
		const s = t.segments;
		if (s.length < 2 || e.length !== s.length + 1) return 0;
		const i = n.points.length >> 1, c = {
			poly: n,
			s: sc(n.points),
			budget: 2 * r.lambda * (Zn() - 4),
			lambda: r.lambda,
			grid: o
		}, a = [];
		let l = t.x0, h = t.y0;
		for (const f of s) a.push({
			x: l,
			y: h
		}), l = f.x, h = f.y;
		let u = 0;
		for (let f = 1; f < s.length; f++) {
			const t = {
				a0: e[f - 1],
				b0: e[f],
				a1: e[f],
				b1: e[f + 1],
				q0: a[f - 1],
				q1: a[f]
			};
			if (t.b0 <= t.a0 || t.b1 <= t.a1 || t.b1 >= i) continue;
			const n = s[f - 1], r = s[f];
			if ("C" === n.type && "C" === r.type) {
				const e = hc(c, t, n, r);
				e && (s[f - 1] = e[0], s[f] = e[1], u++);
			} else if ("L" === n.type && "C" === r.type) {
				const n = uc(c, t, r);
				n && (s[f] = n, u++);
			} else if ("C" === n.type && "L" === r.type) {
				const e = fc(c, t, n, {
					x: r.x,
					y: r.y
				});
				e && (s[f - 1] = e, u++);
			}
		}
		return u;
	}(t, n, e, r, void 0 === o.grid ? tc : o.grid);
	return i;
}
function ia(t) {
	const n = {
		x0: t.x0,
		y0: t.y0,
		segments: t.segments,
		closed: t.closed,
		params: t.params,
		chi2: t.chi2
	};
	return t.primitive && (n.primitive = t.primitive), n;
}
function ca(t, n, e, r, o, s) {
	const i = function(t, n, e, r) {
		const o = ur(t, n, e, r);
		return null === o || o.primitive ? o : {
			...o,
			params: o.params + 2,
			cost: o.cost + 2 * r.lambda
		};
	}(t, n, e, r);
	return o && null !== i && i.cost < function(t, n, e) {
		const r = e.lambda;
		if (Number.isNaN(r) || r < 0) return -1 / 0;
		const o = 6 * r, s = r * (2 + Zn()), i = .5 * function(t, n) {
			const e = t.length >> 1, r = (t) => {
				const e = Math.max(t < n.length ? n[t] : .5, .001);
				return 1 / (e * e);
			};
			let o = 0, s = 0, i = 0, c = 0;
			for (let x = 0; x < e; x++) {
				const n = r(x), e = t[2 * x], a = t[2 * x + 1];
				o += n, s += n * e, i += n * a, c = Math.max(c, Math.abs(e), Math.abs(a));
			}
			if (Number.isNaN(o) || o <= 0) return 0;
			const a = s / o, l = i / o;
			let h = 0, u = 0, f = 0;
			for (let x = 0; x < e; x++) {
				const n = r(x), e = t[2 * x] - a, o = t[2 * x + 1] - l;
				h += n * e * e, u += n * e * o, f += n * o * o;
			}
			const y = .5 * (h - f), p = .5 * (.5 * (h + f) - Math.sqrt(y * y + u * u)) - 1e-9 * (h + f + o * c * c);
			return p > 0 && Number.isFinite(p) ? p : 0;
		}(t, n) + 4 * r;
		return Math.min(o, s, i);
	}(t, n, r) ? ia(i) : function(t, n, e) {
		return null !== n && n.cost < function(t, n) {
			return 0 !== t.segments.length || t.primitive ? .5 * t.chi2 + n.lambda * t.params : 1 / 0;
		}(t, e) ? ia(n) : t;
	}(s(), i, r);
}
const aa = (t, n, e, r, o) => {
	const s = {
		x0: t.x0,
		y0: t.y0,
		segments: t.segments.slice(),
		closed: n.closed
	}, i = e.length - 1;
	if (n.closed && i >= 1 && e[0] === e[i]) {
		const t = Pi(n), c = e[0];
		sa(s, function(t, n) {
			const e = Pi(t), r = new Float64Array(2 * (e + 1)), o = new Float64Array(e + 1);
			for (let s = 0; s <= e; s++) {
				const i = (n + s) % e;
				r[2 * s] = t.points[2 * i], r[2 * s + 1] = t.points[2 * i + 1], o[s] = t.sigma[i];
			}
			return {
				points: r,
				sigma: o,
				closed: !1
			};
		}(n, c), e.map((n, e) => e === i ? t : (n - c + t) % t), r, { keep: (o ?? []).flatMap((n) => {
			const e = (n - c + t) % t;
			return 0 === e ? [0, t] : [e];
		}).toSorted((t, n) => t - n) });
	} else sa(s, n, e.slice(), r, { keep: o ?? [] });
	return s.closed = t.closed, s;
};
function la(t, n) {
	const e = n.length, r = t.map((t, e) => [...t, n[e]]);
	for (let o = 0; o < e; o++) {
		let t = o;
		for (let n = o + 1; n < e; n++) Math.abs(r[n][o]) > Math.abs(r[t][o]) && (t = n);
		if (Math.abs(r[t][o]) < 1e-12) return null;
		[r[o], r[t]] = [r[t], r[o]];
		for (let n = 0; n < e; n++) {
			if (n === o) continue;
			const t = r[n][o] / r[o][o];
			for (let s = o; s <= e; s++) r[n][s] -= t * r[o][s];
		}
	}
	return r.map((t, n) => t[e] / t[n]);
}
function ha(t) {
	const n = t.length;
	if (n < 3) return null;
	let e = 0, r = 0, o = 0, s = 0, i = 0, c = 0, a = 0, l = 0;
	for (const d of t) {
		const t = d.x * d.x + d.y * d.y;
		e += d.x * d.x, r += d.x * d.y, o += d.y * d.y, s += d.x, i += d.y, c += d.x * t, a += d.y * t, l += t;
	}
	const h = la([
		[
			e,
			r,
			s
		],
		[
			r,
			o,
			i
		],
		[
			s,
			i,
			n
		]
	], [
		-c,
		-a,
		-l
	]);
	if (!h) return null;
	const [u, f, y] = h, p = -u / 2, x = -f / 2, M = p * p + x * x - y;
	return M <= 0 ? null : {
		cx: p,
		cy: x,
		r: Math.sqrt(M)
	};
}
function ua(t) {
	const n = t.length;
	if (n < 6) return null;
	let e = 0, r = 0;
	for (const E of t) e += E.x, r += E.y;
	e /= n, r /= n;
	let o = 0;
	for (const E of t) o += (E.x - e) ** 2 + (E.y - r) ** 2;
	const s = Math.sqrt(o / n) || 1, i = Array.from({ length: 6 }, () => new Array(6).fill(0));
	for (const E of t) {
		const t = (E.x - e) / s, n = (E.y - r) / s, o = [
			t * t,
			t * n,
			n * n,
			t,
			n,
			1
		];
		for (let e = 0; e < 6; e++) for (let t = 0; t < 6; t++) i[e][t] += o[e] * o[t];
	}
	const { values: c, vectors: a } = function(t) {
		const n = t.map((t) => [...t]), e = Array.from({ length: 6 }, (t, n) => Array.from({ length: 6 }, (t, e) => n === e ? 1 : 0));
		for (let r = 0; r < 100; r++) {
			let t = 0;
			for (let e = 0; e < 6; e++) for (let r = e + 1; r < 6; r++) t += n[e][r] * n[e][r];
			if (t < 1e-20) break;
			for (let r = 0; r < 6; r++) for (let t = r + 1; t < 6; t++) {
				if (Math.abs(n[r][t]) < 1e-18) continue;
				const o = (n[t][t] - n[r][r]) / (2 * n[r][t]), s = Math.sign(o || 1) / (Math.abs(o) + Math.sqrt(o * o + 1)), i = 1 / Math.sqrt(s * s + 1), c = s * i;
				for (let e = 0; e < 6; e++) {
					const o = n[e][r], s = n[e][t];
					n[e][r] = i * o - c * s, n[e][t] = c * o + i * s;
				}
				for (let e = 0; e < 6; e++) {
					const o = n[r][e], s = n[t][e];
					n[r][e] = i * o - c * s, n[t][e] = c * o + i * s;
				}
				for (let n = 0; n < 6; n++) {
					const o = e[n][r], s = e[n][t];
					e[n][r] = i * o - c * s, e[n][t] = c * o + i * s;
				}
			}
		}
		return {
			values: n.map((t, n) => t[n]),
			vectors: e
		};
	}(i);
	let l = 0;
	for (let E = 1; E < 6; E++) c[E] < c[l] && (l = E);
	const [h, u, f, y, p, x] = a.map((t) => t[l]);
	if (u * u - 4 * h * f >= 0) return null;
	const M = la([[2 * h, u], [u, 2 * f]], [-y, -p]);
	if (!M) return null;
	const [d, g] = M, m = h * d * d + u * d * g + f * g * g + y * d + p * g + x, b = h + f, w = h * f - u * u / 4, A = Math.sqrt(Math.max(0, b * b / 4 - w)), k = b / 2 + A, F = b / 2 - A;
	if (0 === k || 0 === F) return null;
	const v = -m / k, N = -m / F;
	if (v <= 0 || N <= 0) return null;
	const I = Math.sqrt(v), P = Math.sqrt(N), q = Math.abs(u) < 1e-12 && Math.abs(h - k) < 1e-12 ? 0 : Math.atan2(k - h, u / 2);
	let L, S, C;
	for (I >= P ? (L = I, S = P, C = q) : (L = P, S = I, C = q + Math.PI / 2); C > Math.PI / 2;) C -= Math.PI;
	for (; C <= -Math.PI / 2;) C += Math.PI;
	return {
		cx: e + d * s,
		cy: r + g * s,
		rx: L * s,
		ry: S * s,
		angle: C
	};
}
function fa(t, n, e, r, o, s, i) {
	const c = Math.abs(t - e) - (o - i), a = Math.abs(n - r) - (s - i), l = Math.max(c, 0), h = Math.max(a, 0);
	return (0 === h ? l : 0 === l ? h : Math.hypot(l, h)) + Math.min(Math.max(c, a), 0) - i;
}
function ya(t) {
	const n = Math.max(t.hx, 0), e = Math.max(t.hy, 0);
	return {
		cx: t.cx,
		cy: t.cy,
		hx: n,
		hy: e,
		r: Math.min(Math.max(t.r, 0), n, e)
	};
}
function pa(t, n, e) {
	let r = 0;
	for (let o = 0; o < t.length; o++) {
		const s = fa(t[o], n[o], e.cx, e.cy, e.hx, e.hy, e.r);
		r += s * s;
	}
	return r;
}
function xa(t, n) {
	let e = t.toFixed(Ma(n));
	return e.includes(".") && (e = e.replace(/\.?0+$/, "")), "-0" === e && (e = "0"), e;
}
function Ma(t) {
	const n = Math.round(t);
	return n < 0 ? 0 : n > 4 ? 4 : n;
}
function da(t, n, e) {
	const r = 1 - e, o = r * r * r, s = 3 * r * r * e, i = 3 * r * e * e, c = e * e * e;
	return {
		x: o * t.x + s * n.x1 + i * n.x2 + c * n.x,
		y: o * t.y + s * n.y1 + i * n.y2 + c * n.y
	};
}
function ga(t, n) {
	let e = t - n;
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e <= -Math.PI;) e += 2 * Math.PI;
	return e;
}
function ma(t, n, e, r, o, s) {
	const i = t * o + n * s, c = -t * s + n * o, a = i * i / (e * e) + c * c / (r * r) - 1, l = 2 * Math.hypot(i / (e * e), c / (r * r));
	return l > 0 ? Math.abs(a) / l : 1 / 0;
}
function ba(t, n, e, r) {
	const s = o(t.x, t.y, n);
	if (null === s) return !1;
	const { cx: i, cy: c, rx: a, ry: l, phi: h, theta1: u, dTheta: f } = s, y = Math.cos(h), p = Math.sin(h), x = Math.min(a, l), M = 2 * Math.PI, d = r / x, g = (t) => {
		let n = t - u;
		return f >= 0 ? (n = (n % M + M) % M, n <= f + d || n >= M - d) : (n = -(-n % M + M) % M, n >= f - d || n <= -M + d);
	}, m = (t) => Math.hypot(a * Math.sin(t), l * Math.cos(t));
	let b = u, w = t;
	for (const o of e) {
		const t = o.x - i, n = o.y - c;
		if (ma(t, n, a, l, y, p) > r) return !1;
		const e = (t * y + n * p) / a, s = (-t * p + n * y) / l, h = Math.atan2(s, e);
		if (!g(h)) return !1;
		let u = h - b;
		if (u = f >= 0 ? (u % M + M) % M : -(-u % M + M) % M, u > Math.PI && (u -= M), u < -Math.PI && (u += M), Math.abs(u) * m(b + u / 2) > wa * Math.hypot(o.x - w.x, o.y - w.y) + 2 * r) return !1;
		b = h, w = o;
	}
	return !0;
}
const wa = 1.5;
function Aa(t, n, e) {
	const r = [t];
	let s = t;
	for (const o of n) {
		const t = Math.hypot(o.x1 - s.x, o.y1 - s.y) + Math.hypot(o.x2 - o.x1, o.y2 - o.y1) + Math.hypot(o.x - o.x2, o.y - o.y2), n = Math.max(4, Math.ceil(t / 1));
		for (let e = 1; e < n; e++) r.push(da(s, o, e / n));
		r.push({
			x: o.x,
			y: o.y
		}), s = {
			x: o.x,
			y: o.y
		};
	}
	const i = s, c = function(t) {
		const n = ha(t);
		if (null !== n && n.r > 0) {
			const e = .15;
			if (t.every((t) => Math.abs(Math.hypot(t.x - n.cx, t.y - n.cy) - n.r) <= e)) return {
				cx: n.cx,
				cy: n.cy,
				rx: n.r,
				ry: n.r,
				angle: 0,
				tol: e
			};
		}
		const e = ua(t);
		if (null !== e && e.rx > 0 && e.ry > 0) {
			const n = .15, r = Math.cos(e.angle), o = Math.sin(e.angle);
			if (t.every((t) => ma(t.x - e.cx, t.y - e.cy, e.rx, e.ry, r, o) <= n)) return {
				cx: e.cx,
				cy: e.cy,
				rx: e.rx,
				ry: e.ry,
				angle: e.angle,
				tol: n
			};
		}
		return null;
	}(r);
	if (null === c) return ka;
	const { cx: a, cy: l, tol: h } = c, u = r.map((t) => Math.atan2(t.y - l, t.x - a));
	let f = 0, y = 0;
	for (let o = 1; o < u.length; o++) {
		const t = ga(u[o], u[o - 1]);
		if (Math.abs(t) > 1e-4) {
			const n = Math.sign(t);
			if (0 !== y && n !== y) return ka;
			y = n;
		}
		f += t;
	}
	const p = Math.abs(f);
	if (p < .5 || p > 2 * Math.PI - .2) return ka;
	const x = Ma(e), M = (t) => Number(t.toFixed(x)), d = 10 ** -x, g = M(180 * c.angle / Math.PI), m = M(i.x), b = M(i.y), w = {
		x: M(t.x),
		y: M(t.y)
	};
	if (M(c.rx) <= 0 || M(c.ry) <= 0) return ka;
	const A = [];
	for (let k = -va; k <= va; k++) {
		const t = M(c.rx + k * d), n = M(t * (c.ry / c.rx));
		if (!(t <= 0 || n <= 0)) for (const e of [!1, !0]) for (const r of [!1, !0]) {
			const s = {
				type: "A",
				rx: t,
				ry: n,
				rotation: g,
				largeArc: e,
				sweep: r,
				x: m,
				y: b
			}, i = o(w.x, w.y, s);
			null !== i && A.push({
				arc: s,
				miss: Math.hypot(i.cx - a, i.cy - l),
				step: k
			});
		}
	}
	for (const { arc: o } of A.toSorted(Na)) if (ba(w, o, r, h)) return o;
	return Fa;
}
const ka = 0, Fa = 1, va = 4;
function Na(t, n) {
	return Math.round(1e3 * t.miss) - Math.round(1e3 * n.miss) || Math.abs(t.step) - Math.abs(n.step);
}
function Ia(t, n) {
	const e = [];
	let r = 0, o = 0, s = 0, i = 0, c = null;
	const a = () => {
		if (null !== c) {
			if (c.cubics.length >= 2) for (const t of function(t, n, e) {
				const r = [];
				let o = t, s = 0;
				for (; s < n.length;) {
					let t = null, i = 0;
					for (let r = 2; s + r <= n.length; r++) {
						const c = Aa(o, n.slice(s, s + r), e);
						if (c === ka) break;
						c !== Fa && (t = c, i = r);
					}
					if (null !== t) {
						r.push(t);
						const e = n[s + i - 1];
						o = {
							x: e.x,
							y: e.y
						}, s += i;
					} else r.push(n[s]), o = {
						x: n[s].x,
						y: n[s].y
					}, s++;
				}
				return r;
			}(c.start, c.cubics, n)) e.push(t);
			else for (const t of c.cubics) e.push(t);
			c = null;
		}
	};
	for (const l of t) if ("C" !== l.type) switch (a(), e.push(l), l.type) {
		case "M":
			r = l.x, o = l.y, s = l.x, i = l.y;
			break;
		case "L":
		case "Q":
		case "A":
			r = l.x, o = l.y;
			break;
		case "Z": r = s, o = i;
	}
	else null === c && (c = {
		start: {
			x: r,
			y: o
		},
		cubics: []
	}), c.cubics.push(l), r = l.x, o = l.y;
	return a(), e;
}
const Pa = [
	1,
	10,
	100,
	1e3,
	1e4
], qa = [
	"",
	"0",
	"00",
	"000",
	"0000"
], La = 0x38d7ea4c68000;
function Sa(t) {
	if (t < 10) return 1;
	if (t < 100) return 2;
	if (t < 1e3) return 3;
	if (t < 1e4) return 4;
	if (t < 1e5) return 5;
	if (t < 1e6) return 6;
	if (t < 1e7) return 7;
	let n = 8;
	for (let e = 1e8; t >= e; e *= 10) n++;
	return n;
}
function Ca(t, n) {
	const e = t < 0;
	let r = String(Math.abs(t));
	r.length <= n && (r = "0".repeat(n - r.length + 1) + r);
	const o = r.length - n, s = r.slice(0, o);
	let i = r.length;
	for (; i > o && 48 === r.charCodeAt(i - 1);) i--;
	const c = i > o ? `${s}.${r.slice(o, i)}` : s;
	return e && "0" !== c ? `-${c}` : c;
}
function Ea(t, n) {
	if (0 === n) return String(0 | t);
	const e = t < 0 ? -t : t;
	if (!(e <= La && Number.isInteger(e))) return Ca(t, n);
	const r = Pa[n], o = e % r, s = (e - o) / r;
	if (0 === o) return t < 0 ? `-${s}` : `${s}`;
	let i = o, c = n;
	for (; i % 10 == 0;) i /= 10, c--;
	const a = `${qa[c - Sa(i)]}${i}`;
	return t < 0 ? `-${s}.${a}` : `${s}.${a}`;
}
function $a(t, n) {
	if (0 === n) {
		const n = 0 | t;
		return Sa(n < 0 ? -n : n);
	}
	const e = t < 0 ? -t : t;
	if (!(e <= La && Number.isInteger(e))) {
		const e = Ca(t, n);
		return 45 === e.charCodeAt(0) ? e.length - 1 : e.length;
	}
	const r = Pa[n], o = e % r, s = (e - o) / r;
	if (0 === o) return Sa(s);
	let i = o, c = n;
	for (; i % 10 == 0;) i /= 10, c--;
	return Sa(s) + 1 + c;
}
function za(t, n, e) {
	const r = t * e, o = Math.round(r);
	return Math.abs(r - o) < .5 - (2e-16 * Math.abs(r) + 1e-9) ? o : Math.round(Number(t.toFixed(n)) * e);
}
function Ua(t, n) {
	const e = Ea(t, n);
	return e.startsWith("0.") ? e.slice(1) : e.startsWith("-0.") ? `-${e.slice(2)}` : e;
}
function Oa(t) {
	return "Z" === t.type ? 0 : t.x;
}
function Ra(t) {
	return "Z" === t.type ? 0 : t.y;
}
const Ta = (t) => "L" === t.type, Xa = (t) => "C" === t.type, ja = (t) => "L" === t.type || "C" === t.type;
function Ba(t, n, e) {
	return Math.abs(t - n) * Math.abs(Math.sin(e * Math.PI / 180)) <= .0375;
}
function Za(t, n, e) {
	const r = 1 - e, o = r * r * r, s = 3 * r * r * e, i = 3 * r * e * e, c = e * e * e;
	return {
		x: o * t.x + s * n.x1 + i * n.x2 + c * n.x,
		y: o * t.y + s * n.y1 + i * n.y2 + c * n.y
	};
}
function Da(t, n, e, r) {
	const o = t.length;
	let s = 0;
	for (let c = 0; c < o; c++) {
		const e = c + 1 === o ? 0 : c + 1;
		s += t[c] * n[e] - t[e] * n[c];
	}
	const i = 4 * e * r - Math.abs(s) / 2;
	return Math.min(Math.sqrt(Math.max(i, 0) / (4 - Math.PI)), e, r);
}
function Va(t, n) {
	let e = t - n;
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e <= -Math.PI;) e += 2 * Math.PI;
	return e;
}
function Ya(t, n, e, r, o, s) {
	const i = o - e, c = s - r, a = i * i + c * c;
	let l = a > 0 ? ((t - e) * i + (n - r) * c) / a : 0;
	return l = l < 0 ? 0 : l > 1 ? 1 : l, Math.hypot(t - (e + l * i), n - (r + l * c));
}
const Qa = (t) => (t * (t - 1) >> 1) - 3;
function _a(t, n) {
	const e = Ma(n), r = (t) => Number(t.toFixed(e));
	return "polygon" === t.kind ? {
		kind: "polygon",
		points: t.points.map((t) => ({
			x: r(t.x),
			y: r(t.y)
		}))
	} : "rect" === t.kind ? {
		kind: "rect",
		x: r(t.x),
		y: r(t.y),
		width: r(t.width),
		height: r(t.height)
	} : "rrect" === t.kind ? {
		kind: "rrect",
		x: r(t.x),
		y: r(t.y),
		width: r(t.width),
		height: r(t.height),
		r: r(t.r)
	} : "circle" === t.kind ? {
		kind: "circle",
		cx: r(t.cx),
		cy: r(t.cy),
		r: r(t.r)
	} : {
		kind: "ellipse",
		cx: r(t.cx),
		cy: r(t.cy),
		rx: r(t.rx),
		ry: r(t.ry),
		...void 0 !== t.angle ? { angle: r(t.angle) } : {}
	};
}
function Wa(t, n, e) {
	const r = function(t) {
		if (t.length < 2 || "M" !== t[0].type) return null;
		const n = {
			x: t[0].x,
			y: t[0].y
		}, e = [];
		let r = !1;
		for (let o = 1; o < t.length; o++) {
			const n = t[o];
			if ("M" === n.type) return null;
			if ("Z" === n.type) {
				if (r = !0, o !== t.length - 1) return null;
				break;
			}
			e.push(n);
		}
		return r ? {
			start: n,
			ops: e
		} : null;
	}(t);
	if (!r) return null;
	const s = r.ops;
	if (s.every(Ta)) {
		const t = function(t, n, e) {
			const r = function(t, n, e) {
				const r = [t];
				for (const i of n) r.push({
					x: i.x,
					y: i.y
				});
				const o = r[0], s = r[r.length - 1];
				return r.length > 1 && Math.round(o.x * e) === Math.round(s.x * e) && Math.round(o.y * e) === Math.round(s.y * e) && r.pop(), r;
			}(t, n, e);
			if (4 !== r.length) return null;
			const o = r.map((t) => Math.round(t.x * e)), s = r.map((t) => Math.round(t.y * e)), i = Math.min(...o), c = Math.max(...o), a = Math.min(...s), l = Math.max(...s);
			if (c === i || l === a) return null;
			for (let h = 0; h < 4; h++) {
				if (o[h] !== i && o[h] !== c || s[h] !== a && s[h] !== l) return null;
				const t = (h + 1) % 4;
				if (o[h] !== o[t] && s[h] !== s[t]) return null;
			}
			return 4 !== new Set(o.map((t, n) => `${t},${s[n]}`)).size ? null : {
				kind: "rect",
				x: i / e,
				y: a / e,
				width: (c - i) / e,
				height: (l - a) / e
			};
		}(r.start, s, 10 ** Ma(n));
		if (t) return t;
	}
	if (!e) return null;
	if (s.length >= 3 && s.every(Xa)) {
		const t = function(t, n, e) {
			const r = [t];
			let o = t;
			for (const c of n) {
				const t = Math.hypot(c.x1 - o.x, c.y1 - o.y) + Math.hypot(c.x2 - c.x1, c.y2 - c.y1) + Math.hypot(c.x - c.x2, c.y - c.y2), n = Math.max(4, Math.ceil(t / 1));
				for (let e = 1; e < n; e++) r.push(Za(o, c, e / n));
				r.push({
					x: c.x,
					y: c.y
				}), o = {
					x: c.x,
					y: c.y
				};
			}
			const s = ha(r);
			if (s && s.r > 0) {
				const t = .15;
				if (r.every((n) => Math.abs(Math.hypot(n.x - s.cx, n.y - s.cy) - s.r) <= t)) return _a({
					kind: "circle",
					cx: s.cx,
					cy: s.cy,
					r: s.r
				}, e);
			}
			const i = ua(r);
			if (i && i.rx > 0 && i.ry > 0) {
				const t = Math.cos(i.angle), n = Math.sin(i.angle);
				if (r.every((e) => ma(e.x - i.cx, e.y - i.cy, i.rx, i.ry, t, n) <= .15)) {
					const t = 180 * i.angle / Math.PI, n = Ba(i.rx, i.ry, t) ? void 0 : t;
					return _a({
						kind: "ellipse",
						cx: i.cx,
						cy: i.cy,
						rx: i.rx,
						ry: i.ry,
						...void 0 !== n ? { angle: n } : {}
					}, e);
				}
			}
			return null;
		}(r.start, s, n);
		if (t) return t;
	}
	if (s.length >= 4 && s.some(Xa) && s.every(ja)) {
		const t = function(t, n, e) {
			const { sx: r, sy: o } = function(t, n) {
				const e = [t.x], r = [t.y], o = (t, n, o, s) => {
					const i = Math.max(2, Math.ceil(Math.hypot(o - t, s - n) / 1));
					for (let c = 1; c <= i; c++) e.push(t + (o - t) * c / i), r.push(n + (s - n) * c / i);
				};
				let s = t;
				for (const i of n) {
					if ("C" === i.type) {
						const t = Math.hypot(i.x1 - s.x, i.y1 - s.y) + Math.hypot(i.x2 - i.x1, i.y2 - i.y1) + Math.hypot(i.x - i.x2, i.y - i.y2), n = Math.max(4, Math.ceil(t / 1));
						for (let o = 1; o < n; o++) {
							const t = Za(s, i, o / n);
							e.push(t.x), r.push(t.y);
						}
						e.push(i.x), r.push(i.y);
					} else o(s.x, s.y, i.x, i.y);
					s = {
						x: i.x,
						y: i.y
					};
				}
				return s.x === t.x && s.y === t.y || (o(s.x, s.y, t.x, t.y), e.pop(), r.pop()), {
					sx: Float64Array.from(e),
					sy: Float64Array.from(r)
				};
			}(t, n), s = r.length;
			let i = 1 / 0, c = -1 / 0, a = 1 / 0, l = -1 / 0;
			for (let d = 0; d < s; d++) r[d] < i && (i = r[d]), r[d] > c && (c = r[d]), o[d] < a && (a = o[d]), o[d] > l && (l = o[d]);
			const h = (i + c) / 2, u = (a + l) / 2, f = (c - i) / 2, y = (l - a) / 2;
			if (f <= 0 || y <= 0) return null;
			const p = .3, x = .3 * (Math.min(f, y) + p) + .6;
			for (let d = 0; d < s; d++) if (Math.min(f - Math.abs(r[d] - h), y - Math.abs(o[d] - u)) > x) return null;
			const M = function(t, n, e) {
				let r = ya(e), o = pa(t, n, r), s = .001;
				const i = Array.from({ length: 5 }, () => new Array(5).fill(0)), c = new Array(5).fill(0), a = new Array(5).fill(0);
				for (let l = 0; l < 50 && o > 0; l++) {
					for (let t = 0; t < 5; t++) c[t] = 0, i[t].fill(0);
					for (let o = 0; o < t.length; o++) {
						const e = t[o] - r.cx, s = n[o] - r.cy, l = e >= 0 ? 1 : -1, h = s >= 0 ? 1 : -1, u = Math.abs(e) - (r.hx - r.r), f = Math.abs(s) - (r.hy - r.r);
						let y;
						if (a.fill(0), u > 0 && f > 0) {
							const t = Math.hypot(u, f), n = u / t, e = f / t;
							y = t - r.r, a[0] = -l * n, a[1] = -h * e, a[2] = -n, a[3] = -e, a[4] = n + e - 1;
						} else u >= f ? (y = Math.abs(e) - r.hx, a[0] = -l, a[2] = -1) : (y = Math.abs(s) - r.hy, a[1] = -h, a[3] = -1);
						for (let t = 0; t < 5; t++) if (0 !== a[t]) {
							c[t] += a[t] * y;
							for (let n = 0; n < 5; n++) i[t][n] += a[t] * a[n];
						}
					}
					let e = 0;
					for (let t = 0; t < 5; t++) e += i[t][t];
					const l = 1e-9 * e + 1e-12;
					let h = !1;
					for (; s < 0xe8d4a51000;) {
						const e = la(i.map((t, n) => t.map((t, e) => n === e ? t + s * Math.max(t, l) : t)), c.map((t) => -t));
						if (e) {
							const i = ya({
								cx: r.cx + e[0],
								cy: r.cy + e[1],
								hx: r.hx + e[2],
								hy: r.hy + e[3],
								r: r.r + e[4]
							}), c = pa(t, n, i);
							if (c < o) {
								h = !0;
								const t = o - c;
								if (r = i, o = c, s = Math.max(s / 10, 1e-12), t <= 1e-12 * (o + t)) return r;
								break;
							}
						}
						s *= 10;
					}
					if (!h) break;
				}
				return r;
			}(r, o, {
				cx: h,
				cy: u,
				hx: f,
				hy: y,
				r: Da(r, o, f, y)
			});
			for (let d = 0; d < s; d++) if (Math.abs(fa(r[d], o[d], M.cx, M.cy, M.hx, M.hy, M.r)) > p) return null;
			return M.r < p ? null : function(t, n, e, r, o, s, i) {
				const c = t.length;
				let a = 0;
				const l = (e, r) => {
					for (let o = 0; o < c; o++) {
						const s = ((a + (o % 2 == 1 ? (o + 1) / 2 : -o / 2)) % c + c) % c, i = s + 1 === c ? 0 : s + 1;
						if (Ya(e, r, t[s], n[s], t[i], n[i]) <= .3) return a = s, !0;
					}
					return !1;
				}, h = o - i, u = s - i, f = [
					[
						e + h,
						r - u,
						-Math.PI / 2
					],
					[
						e + h,
						r + u,
						0
					],
					[
						e - h,
						r + u,
						Math.PI / 2
					],
					[
						e - h,
						r - u,
						Math.PI
					]
				], y = Math.max(2, Math.ceil(.5 * Math.PI * i / .5));
				for (let p = 0; p < 4; p++) {
					const [t, n, e] = f[p];
					for (let f = 0; f < y; f++) {
						const r = e + .5 * Math.PI * f / y;
						if (!l(t + i * Math.cos(r), n + i * Math.sin(r))) return !1;
					}
					const r = e + .5 * Math.PI, o = t + i * Math.cos(r), s = n + i * Math.sin(r), [c, a, h] = f[(p + 1) % 4], u = c + i * Math.cos(h), x = a + i * Math.sin(h), M = Math.max(1, Math.ceil(Math.hypot(u - o, x - s) / .5));
					for (let i = 0; i < M; i++) if (!l(o + (u - o) * i / M, s + (x - s) * i / M)) return !1;
				}
				return !0;
			}(r, o, M.cx, M.cy, M.hx, M.hy, M.r) ? _a({
				kind: "rrect",
				x: M.cx - M.hx,
				y: M.cy - M.hy,
				width: 2 * M.hx,
				height: 2 * M.hy,
				r: M.r
			}, e) : null;
		}(r.start, s, n);
		if (t) return t;
	}
	return s.length < 3 ? null : function(t, n, e) {
		const r = [], s = [];
		(function(t, n, e, r) {
			let s = t.x, i = t.y;
			for (const c of n) {
				if ("A" === c.type) {
					const t = o(s, i, c);
					if (null === t) e.push(s), r.push(i);
					else {
						const n = Math.cos(t.phi), o = Math.sin(t.phi), s = Math.abs(t.dTheta) * Math.max(t.rx, t.ry), i = Math.max(2, Math.ceil(s / 1));
						for (let c = 0; c < i; c++) {
							const s = t.theta1 + t.dTheta * c / i, a = t.rx * Math.cos(s), l = t.ry * Math.sin(s);
							e.push(t.cx + n * a - o * l), r.push(t.cy + o * a + n * l);
						}
					}
					s = c.x, i = c.y;
					continue;
				}
				if ("C" === c.type) {
					for (let t = 0; t < 8; t++) {
						const n = t / 8, o = 1 - n, a = o * o * o, l = 3 * o * o * n, h = 3 * o * n * n, u = n * n * n;
						e.push(a * s + l * c.x1 + h * c.x2 + u * c.x), r.push(a * i + l * c.y1 + h * c.y2 + u * c.y);
					}
					s = c.x, i = c.y;
				} else if ("Q" === c.type) {
					for (let t = 0; t < 8; t++) {
						const n = t / 8, o = 1 - n;
						e.push(o * o * s + 2 * o * n * c.x1 + n * n * c.x), r.push(o * o * i + 2 * o * n * c.y1 + n * n * c.y);
					}
					s = c.x, i = c.y;
				} else if ("L" === c.type) {
					const t = Math.max(1, Math.round(Math.hypot(c.x - s, c.y - i) / 2));
					for (let n = 0; n < t; n++) e.push(s + (c.x - s) * n / t), r.push(i + (c.y - i) * n / t);
					s = c.x, i = c.y;
				}
			}
			if (Math.hypot(s - t.x, i - t.y) > 1e-6) {
				const n = Math.max(1, Math.round(Math.hypot(t.x - s, t.y - i) / 2));
				for (let o = 0; o < n; o++) e.push(s + (t.x - s) * o / n), r.push(i + (t.y - i) * o / n);
			}
		})(t, n, r, s);
		const i = r.length;
		if (i < 24) return null;
		let c = 0, a = 0, l = 0, h = 0, u = 0;
		for (let o = 0; o < i; o++) {
			const t = o + 1 < i ? o + 1 : 0, n = r[o] * s[t] - r[t] * s[o];
			l += n, h += (r[o] + r[t]) * n, u += (s[o] + s[t]) * n, c += r[o], a += s[o];
		}
		const f = Math.abs(l) < 1e-6, y = f ? c / i : h / (3 * l), p = f ? a / i : u / (3 * l), x = new Float64Array(i), M = new Float64Array(i);
		let d = -1 / 0, g = 1 / 0, m = -1 / 0, b = 1 / 0, w = -1 / 0;
		for (let o = 0; o < i; o++) x[o] = Math.hypot(r[o] - y, s[o] - p), M[o] = Math.atan2(s[o] - p, r[o] - y), d = Math.max(d, x[o]), g = Math.min(g, r[o]), m = Math.max(m, r[o]), b = Math.min(b, s[o]), w = Math.max(w, s[o]);
		if (d < 3) return null;
		const A = (t, n, e) => {
			let r = 1 / 0, o = -1 / 0, s = 1 / 0, i = -1 / 0;
			for (let a = 0; a < e; a++) t[a] < r && (r = t[a]), t[a] > o && (o = t[a]), n[a] < s && (s = n[a]), n[a] > i && (i = n[a]);
			const c = .6;
			return Math.abs(r - g) <= c && Math.abs(o - m) <= c && Math.abs(s - b) <= c && Math.abs(i - w) <= c;
		}, k = (t, n, e, o, c) => {
			let a = 0;
			for (let l = 0; l < i; l++) {
				const i = M[l];
				let h = !1;
				for (let t = 0; t < o; t++) if (Math.abs(Va(i, e[t])) < c) {
					h = !0;
					break;
				}
				if (h) continue;
				let u = 1 / 0;
				for (let e = 0; e < o && u > .3; e++) {
					const i = (e + 1) % o, c = Ya(r[l], s[l], t[e], n[e], t[i], n[i]);
					c < u && (u = c);
				}
				if (u > .3) return !1;
				a++;
			}
			return a >= o;
		};
		let F = 0;
		for (let o = 1; o < i; o++) x[o] > x[F] && (F = o);
		const v = M[F], N = /* @__PURE__ */ new Float64Array(75), I = /* @__PURE__ */ new Float64Array(75), P = /* @__PURE__ */ new Uint8Array(75), q = /* @__PURE__ */ new Uint8Array(75), L = /* @__PURE__ */ new Uint8Array(13), S = (t) => {
			if (1 === L[t]) return;
			L[t] = 1;
			const n = Qa(t), e = 2 * Math.PI / t, r = e / 5;
			for (let o = 0; o < t; o++) N[n + o] = -1 / 0, I[n + o] = 1 / 0;
			for (let o = 0; o < i; o++) {
				const s = M[o], i = (s - v) / e, c = Math.floor(i), a = i - c;
				if (a < .200000001 || a > .799999999) {
					let i = (0 | (a < .5 ? c : c + 1)) % t;
					i < 0 && (i += t), Math.abs(Va(s, v + i * e)) <= r && (P[n + i] = 1, x[o] > N[n + i] && (N[n + i] = x[o]));
				} else if (a > .29999999899999996 && a < .700000001) {
					let i = (0 | c) % t;
					i < 0 && (i += t), Math.abs(Va(s, v + (i + .5) * e)) <= r && (q[n + i] = 1, x[o] < I[n + i] && (I[n + i] = x[o]));
				}
			}
		}, C = (t) => {
			const n = Qa(t);
			for (let e = 0; e < t; e++) if (0 === P[n + e] || 0 === q[n + e]) return !1;
			return !0;
		}, E = /* @__PURE__ */ new Float64Array(24), $ = /* @__PURE__ */ new Float64Array(24), z = /* @__PURE__ */ new Float64Array(24), U = (t) => {
			const n = [];
			for (let e = 0; e < t; e++) n.push({
				x: E[e],
				y: $[e]
			});
			return n;
		};
		for (let o = 3; o <= 12; o++) {
			if (S(o), !C(o)) continue;
			const t = Qa(o), n = 2 * Math.PI / o;
			let r = 0;
			for (let e = 0; e < o; e++) r += I[t + e];
			const s = r / o / Math.cos(Math.PI / o);
			for (let e = 0; e < o; e++) {
				const t = v + e * n;
				z[e] = t, E[e] = y + s * Math.cos(t), $[e] = p + s * Math.sin(t);
			}
			if (4 === o) {
				const t = Math.atan2(Math.abs($[1] - $[0]), Math.abs(E[1] - E[0]));
				if (t < Math.PI / 12 || t > Math.PI / 2 - Math.PI / 12) continue;
			}
			if (A(E, $, o) && k(E, $, z, o, .18 * n)) return _a({
				kind: "polygon",
				points: U(o)
			}, e);
		}
		for (let o = 3; o <= 12; o++) {
			if (S(o), !C(o)) continue;
			const t = Qa(o), n = 2 * Math.PI / o;
			let r = 0, s = 0;
			for (let e = 0; e < o; e++) r += N[t + e], s += I[t + e];
			const i = r / o, c = s / o;
			if (!(c >= i * Math.cos(Math.PI / o) - .3)) {
				for (let t = 0; t < 2 * o; t++) {
					const e = v + t * n / 2;
					z[t] = e;
					const r = t % 2 == 0 ? i : c;
					E[t] = y + r * Math.cos(e), $[t] = p + r * Math.sin(e);
				}
				if (A(E, $, 2 * o) && k(E, $, z, 2 * o, .09 * n)) return _a({
					kind: "polygon",
					points: U(2 * o)
				}, e);
			}
		}
		return null;
	}(r.start, s, n);
}
const Ga = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&apos;"
};
function Ka(t, n) {
	if (t.includes("<") || t.includes("\"")) throw new Error(`unsafe ${n} in SVG output: ${JSON.stringify(t)}`);
	return t;
}
function Ha(t, n, e) {
	let r = "";
	var o;
	return r += ` fill="${void 0 === t.fill ? "none" : Ka(t.fill, "fill")}"`, void 0 !== t.fillOpacity && t.fillOpacity < 1 && (r += ` fill-opacity="${xa(t.fillOpacity, 3)}"`), e && void 0 !== t.fillRule && (r += ` fill-rule="${t.fillRule}"`), void 0 !== t.stroke && (r += ` stroke="${Ka(t.stroke, "stroke")}"`), void 0 !== t.strokeWidth && (r += ` stroke-width="${xa(t.strokeWidth, n)}"`), void 0 !== t.strokeLinecap && (r += ` stroke-linecap="${t.strokeLinecap}"`), void 0 !== t.strokeLinejoin && (r += ` stroke-linejoin="${t.strokeLinejoin}"`), void 0 !== t.id && "" !== t.id && (r += ` id="${o = t.id, o.replace(/[&<>"']/g, (t) => Ga[t])}"`), r;
}
function Ja(t, n, e, r, o) {
	const s = (t) => Number(xa(t, o)), i = s(t), c = s(n);
	return [
		xa(i, o),
		xa(c, o),
		xa(s(t + e) - i, o),
		xa(s(n + r) - c, o)
	];
}
function tl(t, n, e) {
	const r = Ha(n, e, !1), o = (t) => xa(t, e);
	switch (t.kind) {
		case "rect": {
			const [n, o, s, i] = Ja(t.x, t.y, t.width, t.height, e);
			return `<rect x="${n}" y="${o}" width="${s}" height="${i}"${r}/>`;
		}
		case "rrect": {
			const [n, s, i, c] = Ja(t.x, t.y, t.width, t.height, e);
			return `<rect x="${n}" y="${s}" width="${i}" height="${c}" rx="${o(t.r)}"${r}/>`;
		}
		case "circle": return `<circle cx="${o(t.cx)}" cy="${o(t.cy)}" r="${o(t.r)}"${r}/>`;
		case "ellipse": {
			const n = void 0 === t.angle || Ba(t.rx, t.ry, t.angle) ? "" : ` transform="rotate(${o(t.angle)} ${o(t.cx)} ${o(t.cy)})"`;
			return `<ellipse cx="${o(t.cx)}" cy="${o(t.cy)}" rx="${o(t.rx)}" ry="${o(t.ry)}"${n}${r}/>`;
		}
		case "polygon": return `<polygon points="${t.points.map((t) => `${o(t.x)},${o(t.y)}`).join(" ")}"${r}/>`;
	}
}
function nl(t, n, e, r, o = !1) {
	if (0 === t.commands.length) return null;
	if (void 0 === t.fill && void 0 === t.stroke) return null;
	if (e) {
		const e = t.strokedPrimitive;
		if (void 0 !== e && void 0 === t.stroke && void 0 !== t.fill && t.fill.startsWith("#") && (void 0 === t.fillOpacity || t.fillOpacity >= 1)) {
			const r = {
				commands: t.commands,
				fill: "none",
				stroke: t.fill,
				strokeWidth: e.width,
				...void 0 !== t.id ? { id: t.id } : {}
			};
			return {
				kind: "element",
				svg: tl(e.primitive, r, n)
			};
		}
		if (void 0 !== t.primitive && void 0 === t.stroke) return {
			kind: "element",
			svg: tl(t.primitive, t, n)
		};
		const s = function(t, n) {
			const e = 10 ** Ma(n);
			return function(t) {
				const n = [];
				let e = null;
				for (const r of t) "M" === r.type ? (e && n.push(e), e = {
					start: {
						x: r.x,
						y: r.y
					},
					ops: [],
					closed: !1
				}) : "Z" === r.type ? e && (e.closed = !0) : e && e.ops.push(r);
				return e && n.push(e), n;
			}(t).flatMap((t) => function(t) {
				const n = [{
					type: "M",
					x: t.start.x,
					y: t.start.y
				}];
				for (const e of t.ops) n.push(e);
				return t.closed && n.push({ type: "Z" }), n;
			}(function(t, n) {
				const e = (t) => Math.round(t * n), r = [{
					x: t.start.x,
					y: t.start.y,
					edge: "M",
					op: null
				}];
				for (const i of t.ops) r.push({
					x: Oa(i),
					y: Ra(i),
					edge: i.type,
					op: i
				});
				const o = r.slice(0, 1);
				for (let i = 1; i < r.length; i++) {
					let t = r[i];
					for (; o.length >= 2 && "L" === o[o.length - 1].edge && "L" === t.edge;) {
						const n = o[o.length - 2], r = o[o.length - 1], s = e(n.x), i = e(n.y), c = e(r.x), a = e(r.y), l = e(t.x), h = e(t.y), u = (c - s) * (l - s) + (a - i) * (h - i);
						if (!(0 === (c - s) * (h - i) - (a - i) * (l - s) && u >= 0 && u <= (l - s) * (l - s) + (h - i) * (h - i))) break;
						o.pop(), t = {
							x: t.x,
							y: t.y,
							edge: "L",
							op: {
								type: "L",
								x: t.x,
								y: t.y
							}
						};
					}
					o.push(t);
				}
				const s = [];
				for (let i = 1; i < o.length; i++) s.push(o[i].op);
				return {
					start: t.start,
					ops: s,
					closed: t.closed
				};
			}(t, e)));
		}(t.commands, n), i = Wa(s, n, r);
		if (null !== i) return {
			kind: "element",
			svg: tl(i, t, n)
		};
		const c = Ka(function(t, n, e = !1) {
			const r = Ma(n), o = Pa[r], s = e ? Ua : Ea, i = e ? (t, n) => $a(t, n) - (0 !== t && t > -o && t < o ? 1 : 0) : $a;
			let c = 0, a = 0, l = 0, h = 0, u = !1, f = "";
			const y = /* @__PURE__ */ new Float64Array(6), p = /* @__PURE__ */ new Float64Array(6);
			let x = "", M = !1;
			const d = (t, n) => {
				const r = t.charCodeAt(0);
				e ? (n || 45 === r || 46 === r && M || (f += " "), M = t.includes(".")) : 45 !== r && (f += " "), f += t;
			}, g = (t, n, o, i) => {
				let c = !0;
				e ? t === x && "M" !== t && "m" !== t ? c = !1 : f += t : f += "" === f ? t : ` ${t}`, x = t;
				for (let e = o; e < o + i; e++) d(s(n[e], r), c), c = !1;
			}, m = (t, n, e, o) => {
				g(t, y, 0, 3), f += ` ${e} ${o}`, M = !1;
				for (let i = 3; i < 5; i++) {
					const t = s(n[i], r);
					45 !== t.charCodeAt(0) && (f += " "), f += t, M = t.includes(".");
				}
			};
			for (const b of t) switch (b.type) {
				case "M": {
					const t = za(b.x, r, o), n = za(b.y, r, o);
					if (y[0] = t, y[1] = n, u) {
						p[0] = t - c, p[1] = n - a;
						const e = i(t, r) + i(n, r);
						i(p[0], r) + i(p[1], r) < e ? g("m", p, 0, 2) : g("M", y, 0, 2);
					} else g("M", y, 0, 2), u = !0;
					c = t, a = n, l = t, h = n;
					break;
				}
				case "L": {
					const t = za(b.x, r, o), n = za(b.y, r, o);
					y[0] = t, y[1] = n, p[0] = t - c, p[1] = n - a;
					let e = "L", s = y, l = 0, h = 2, u = i(t, r) + i(n, r) + 2;
					const f = i(p[0], r) + i(p[1], r) + 2;
					if (f < u && (u = f, e = "l", s = p), n === a) {
						const n = i(t, r) + 1;
						n < u && (u = n, e = "H", s = y, l = 0, h = 1);
						const o = i(p[0], r) + 1;
						o < u && (u = o, e = "h", s = p, l = 0, h = 1);
					}
					if (t === c) {
						const t = i(n, r) + 1;
						t < u && (u = t, e = "V", s = y, l = 1, h = 1);
						const o = i(p[1], r) + 1;
						o < u && (u = o, e = "v", s = p, l = 1, h = 1);
					}
					g(e, s, l, h), c = t, a = n;
					break;
				}
				case "Q": {
					y[0] = za(b.x1, r, o), y[1] = za(b.y1, r, o), y[2] = za(b.x, r, o), y[3] = za(b.y, r, o), p[0] = y[0] - c, p[1] = y[1] - a, p[2] = y[2] - c, p[3] = y[3] - a;
					let t = 0, n = 0;
					for (let e = 0; e < 4; e++) t += i(y[e], r), n += i(p[e], r);
					n < t ? g("q", p, 0, 4) : g("Q", y, 0, 4), c = y[2], a = y[3];
					break;
				}
				case "C": {
					y[0] = za(b.x1, r, o), y[1] = za(b.y1, r, o), y[2] = za(b.x2, r, o), y[3] = za(b.y2, r, o), y[4] = za(b.x, r, o), y[5] = za(b.y, r, o);
					for (let e = 0; e < 6; e += 2) p[e] = y[e] - c, p[e + 1] = y[e + 1] - a;
					let t = 0, n = 0;
					for (let e = 0; e < 6; e++) t += i(y[e], r), n += i(p[e], r);
					n < t ? g("c", p, 0, 6) : g("C", y, 0, 6), c = y[4], a = y[5];
					break;
				}
				case "A": {
					y[0] = za(b.rx, r, o), y[1] = za(b.ry, r, o), y[2] = za(b.rotation, r, o), y[3] = za(b.x, r, o), y[4] = za(b.y, r, o), p[3] = y[3] - c, p[4] = y[4] - a;
					const t = i(y[3], r) + i(y[4], r);
					i(p[3], r) + i(p[4], r) < t ? m("a", p, b.largeArc ? 1 : 0, b.sweep ? 1 : 0) : m("A", y, b.largeArc ? 1 : 0, b.sweep ? 1 : 0), c = y[3], a = y[4];
					break;
				}
				case "Z": f += e || "" === f ? "Z" : " Z", x = "Z", M = !1, c = l, a = h;
			}
			return f;
		}(r ? Ia(s, n) : s, n, o), "path data");
		return "" === c ? null : {
			kind: "path",
			d: c,
			paint: Ha(t, n, !0)
		};
	}
	const s = Ka(function(t, n) {
		const e = Ma(n);
		let r = "";
		const o = (t) => {
			"" !== r && 45 !== t.charCodeAt(0) && (r += " "), r += t;
		}, s = (t) => {
			o(xa(t, e));
		};
		for (const i of t) switch (i.type) {
			case "M":
			case "L":
				o(i.type), s(i.x), s(i.y);
				break;
			case "Q":
				o("Q"), s(i.x1), s(i.y1), s(i.x), s(i.y);
				break;
			case "C":
				o("C"), s(i.x1), s(i.y1), s(i.x2), s(i.y2), s(i.x), s(i.y);
				break;
			case "A":
				o("A"), s(i.rx), s(i.ry), s(i.rotation), o(i.largeArc ? "1" : "0"), o(i.sweep ? "1" : "0"), s(i.x), s(i.y);
				break;
			case "Z": o("Z");
		}
		return r;
	}(t.commands, n), "path data");
	return "" === s ? null : {
		kind: "element",
		svg: `<path d="${s}"${Ha(t, n, !0)}/>`
	};
}
function el(t) {
	return [t.data.buffer, t.offsets.buffer];
}
function rl(t, n) {
	const e = t.offsets[n], r = t.offsets[n + 1], o = new Array(r - e);
	for (let s = e; s < r; s++) o[s - e] = t.data[s];
	return o;
}
function ol(t) {
	return t.offsets.length - 1;
}
function sl(t) {
	switch (t.type) {
		case "M":
		case "L": return 3;
		case "Q": return 5;
		case "C": return 7;
		case "A": return 8;
		case "Z": return 1;
	}
}
function il(t, n, e) {
	switch (e.type) {
		case "M": return t[n] = 0, t[n + 1] = e.x, t[n + 2] = e.y, n + 3;
		case "L": return t[n] = 1, t[n + 1] = e.x, t[n + 2] = e.y, n + 3;
		case "Q": return t[n] = 2, t[n + 1] = e.x1, t[n + 2] = e.y1, t[n + 3] = e.x, t[n + 4] = e.y, n + 5;
		case "C": return t[n] = 3, t[n + 1] = e.x1, t[n + 2] = e.y1, t[n + 3] = e.x2, t[n + 4] = e.y2, t[n + 5] = e.x, t[n + 6] = e.y, n + 7;
		case "A": return t[n] = 4, t[n + 1] = e.rx, t[n + 2] = e.ry, t[n + 3] = e.rotation, t[n + 4] = e.largeArc ? 1 : 0, t[n + 5] = e.sweep ? 1 : 0, t[n + 6] = e.x, t[n + 7] = e.y, n + 8;
		case "Z": return t[n] = 5, n + 1;
	}
}
function cl(t) {
	const n = new Int32Array(t.length + 1);
	let e = 0;
	for (let s = 0; s < t.length; s++) {
		for (const n of t[s]) e += sl(n);
		n[s + 1] = e;
	}
	const r = new Float64Array(e);
	let o = 0;
	for (const s of t) for (const t of s) o = il(r, o, t);
	return {
		data: r,
		offsets: n
	};
}
function al(t) {
	const n = new Float64Array(12 * t.length);
	for (let e = 0; e < t.length; e++) {
		const r = t[e], o = 12 * e;
		n[o] = r.x0, n[o + 1] = r.y0, n[o + 2] = r.closed ? 1 : 0, n[o + 3] = r.params, n[o + 4] = r.chi2;
		const s = r.primitive;
		if (void 0 !== s) switch (s.kind) {
			case "circle":
				n.set([
					1,
					s.cx,
					s.cy,
					s.r
				], o + 5);
				break;
			case "ellipse":
				n.set([
					2,
					s.cx,
					s.cy,
					s.rx,
					s.ry,
					s.rotation
				], o + 5);
				break;
			case "rect": n.set([
				3,
				s.cx,
				s.cy,
				s.w,
				s.h,
				s.r,
				s.rotation
			], o + 5);
		}
	}
	return {
		commands: cl(t.map((t) => t.segments)),
		records: n
	};
}
function ll(t, n, e) {
	const r = t.length;
	let o = -1;
	for (let c = 0; c < r; c++) if (t[c] !== n) {
		o = c;
		break;
	}
	if (o < 0) return;
	const s = 1 === n ? 0 : 1;
	let i = 0;
	for (; i < r;) {
		const c = (o + i) % r;
		if (t[c] !== n) {
			i++;
			continue;
		}
		let a = 0;
		for (; a < r && t[(c + a) % r] === n;) a++;
		if (a < e) for (let n = 0; n < a; n++) t[(c + n) % r] = s;
		i += a;
	}
}
const hl = [
	1,
	-1,
	0
];
function ul(t, n) {
	const { stackLabels: e, order: r, labelCount: o } = t, s = e.length, i = n, c = new Int32Array(o).fill(-1);
	for (let v = 0; v < r.length; v++) c[r[v]] = v;
	const a = new Int32Array(s).fill(-1), l = new Int32Array(s), h = [], u = [];
	let f = 0;
	for (let v = 0; v < s; v++) {
		const t = e[v];
		if (a[v] >= 0 || t < 0 || c[t] < 0) continue;
		const n = u.length;
		u.push(c[t]), h.push(f);
		let r = f;
		for (l[f++] = v, a[v] = n; r < f;) {
			const o = l[r++], c = o % i;
			c > 0 && e[o - 1] === t && a[o - 1] < 0 && (a[o - 1] = n, l[f++] = o - 1), c < i - 1 && e[o + 1] === t && a[o + 1] < 0 && (a[o + 1] = n, l[f++] = o + 1), o >= i && e[o - i] === t && a[o - i] < 0 && (a[o - i] = n, l[f++] = o - i), o < s - i && e[o + i] === t && a[o + i] < 0 && (a[o + i] = n, l[f++] = o + i);
		}
	}
	h.push(f);
	const y = u.length, p = Int32Array.from(u), x = new Int32Array(r.length + 1);
	for (let v = 0; v < y; v++) x[p[v] + 1]++;
	for (let v = 0; v < r.length; v++) x[v + 1] += x[v];
	const M = new Int32Array(y), d = x.slice(0, r.length);
	for (let v = 0; v < y; v++) M[d[p[v]]++] = v;
	const g = new Int32Array(y), m = new Int32Array(y), b = Int32Array.from({ length: y }, (t, n) => n), w = (t) => {
		for (; b[t] !== t;) b[t] = b[b[t]], t = b[t];
		return t;
	}, A = (t, n) => {
		if (t !== n) if (t < 0) g[n]++;
		else if (n < 0) g[t]++;
		else {
			m[t]++, m[n]++, g[p[t] < p[n] ? n : t]++;
			const e = w(t), r = w(n);
			p[e] <= p[r] ? b[r] = e : b[e] = r;
		}
	};
	for (let v = 0; v < s; v++) v % i < i - 1 && A(a[v], a[v + 1]), v < s - i && A(a[v], a[v + i]);
	const k = new Uint8Array(y);
	for (let v = 0; v < y; v++) g[v] > 0 || (k[v] = 1, g[v] = m[v]);
	const F = Math.round(4 * t.scale);
	return {
		plan: t,
		width: n,
		position: c,
		lap: F,
		piece: a,
		pixels: l,
		start: Int32Array.from(h),
		level: p,
		byLayer: M,
		layerStart: x,
		border: g,
		pocket: k,
		floor: Int32Array.from(p, (t, n) => p[w(n)]),
		fills: 0,
		held: new Int32Array(y),
		heldBy: new Int32Array(y),
		under: new Int32Array(y),
		laid: new Int32Array(y),
		queue: new Int32Array(y),
		wave: new Int32Array(s),
		rings: new Int32Array(F + 1),
		shore: new Uint8Array(s)
	};
}
function fl(t, n, e, r) {
	const o = t.length / n;
	let s = 0, i = 0, c = 0, a = 0;
	for (const y of e) {
		const r = y % n, l = (y - r) / n;
		s += r / e.length, i += l / e.length, r > 0 && 1 === t[y - 1] && c--, r < n - 1 && 1 === t[y + 1] && c++, l > 0 && 1 === t[y - n] && a--, l < o - 1 && 1 === t[y + n] && a++;
	}
	const l = Math.hypot(c, a);
	if (0 === l) return !0;
	c /= l, a /= l;
	let h = 0, u = 0;
	for (const y of e) {
		const t = y % n, e = ((y - t) / n - i) * c - (t - s) * a;
		h = Math.min(h, e), u = Math.max(u, e);
	}
	const f = (e) => {
		const l = Math.round(s + c * r - a * e), h = Math.round(i + a * r + c * e);
		return l < 0 || h < 0 || l >= n || h >= o || 1 === t[h * n + l];
	};
	return f(h - 2 * r) && f(u + 2 * r);
}
function yl(t) {
	let r = null, o = null, s = null, a = null, l = null, h = null;
	const u = /* @__PURE__ */ new Set(), f = (n, e) => t.postMessage(n, e);
	function y(t) {
		if (("trace-layers" === t.kind ? o?.msg.key : "trace-rings" === t.kind ? s?.msg.key : "fit-edges" === t.kind ? l?.key : "fit-bands" === t.kind ? h?.batch?.key : a?.key) !== t.stateKey) throw new Error(`helper: ${t.kind} payload ${t.stateKey} was replaced`);
	}
	function p(t, e, a, l) {
		if (e.cutout) return { shapes: x(e.cutout, a) };
		const h = e.curve;
		if (!h) throw new Error(`helper: no curve options for ${t.kind}`);
		const u = !0 === t.meta?.[l]?.translucent, f = "trace-layers" === t.kind ? function(t, e, s, a) {
			const l = o;
			if (!l) throw new Error("helper: no stacked plan for trace-layers");
			const h = "pixel" !== t.curveMode;
			let u = l.layers.get(e);
			if (!u || h && !u.polygons) {
				const o = function(t, e) {
					const r = t.mask.data, o = e - t.sheets.plan.order.length;
					if (o >= 0) {
						r.fill(0);
						for (let n = t.islandOffsets[o]; n < t.islandOffsets[o + 1]; n++) r[t.islandPixels[n]] = 1;
					} else (function(t, n, e) {
						const { width: r, lap: o, piece: s, pixels: i, start: c, level: a, border: l, pocket: h, floor: u } = t, { held: f, heldBy: y, under: p, laid: x, queue: M, wave: d, rings: g, shore: m } = t, { whole: b } = t.plan, w = s.length, A = ++t.fills;
						e.fill(0);
						let k = 0;
						for (let L = t.layerStart[n]; L < t.layerStart[n + 1]; L++) {
							const n = t.byLayer[L];
							p[n] = A, M[k++] = n;
						}
						let F = 0, v = 0;
						const N = (t, r) => {
							const o = s[r];
							if (o !== t && (v += o >= 0 && x[o] === A ? -1 : 1, !(o < 0 || p[o] === A || a[o] <= n))) {
								if (0 === e[r] && (e[r] = 2, d[F++] = r), !b && u[o] !== n) {
									if (0 === h[o] && a[t] > a[o]) return;
									if (y[o] !== A && (y[o] = A, f[o] = 0), ++f[o] < .5 * l[o]) return;
								}
								p[o] = A, M[k++] = o;
							}
						};
						for (let L = 0; L < k; L++) {
							const t = M[L];
							for (let n = c[t]; n < c[t + 1]; n++) {
								const o = i[n];
								e[o] = 1;
								const s = o % r;
								s > 0 ? N(t, o - 1) : v++, s < r - 1 ? N(t, o + 1) : v++, o >= r ? N(t, o - r) : v++, o < w - r ? N(t, o + r) : v++;
							}
							x[t] = A;
						}
						let I = function({ width: t, wave: n, lap: e, plan: r }, o, s) {
							const i = [];
							for (let a = 0; a < s; a++) if (2 === o[n[a]]) {
								i.length = 0, i.push(n[a]), o[n[a]] = 3;
								for (let n = 0; n < i.length; n++) {
									const e = i[n] % t, r = (i[n] - e) / t, s = Math.min(t - 1, e + 1), c = Math.min(o.length - 1, (r + 1) * t + s);
									for (let n = Math.max(0, r - 1) * t; n <= c; n += t) for (let t = n + Math.max(0, e - 1); t <= n + s; t++) 2 === o[t] && (o[t] = 3, i.push(t));
								}
								if (i.length < e && fl(o, t, i, r.scale)) for (const t of i) o[t] = 0;
							}
							let c = 0;
							for (let a = 0; a < s; a++) {
								const t = n[a];
								3 === o[t] && (o[t] = 2, n[c++] = t);
							}
							return c;
						}(t, e, F);
						if (0 === I) return v;
						const P = (t) => {
							0 !== e[t] || s[t] < 0 || a[s[t]] <= n || (e[t] = 2, d[I++] = t);
						};
						g[1] = I;
						for (let L = 2; L <= o; L++) {
							for (let t = g[L - 2]; t < g[L - 1]; t++) {
								const n = d[t], e = n % r;
								e > 0 && P(n - 1), e < r - 1 && P(n + 1), n >= r && P(n - r), n < w - r && P(n + r);
							}
							g[L] = I;
						}
						const q = (t) => s[t] < 0 || a[s[t]] < n;
						for (let L = 0; L < I; L++) {
							const t = d[L], n = t % r;
							(n > 0 && q(t - 1) || n < r - 1 && q(t + 1) || t >= r && q(t - r) || t < w - r && q(t + r)) && (m[t] = 1);
						}
						for (let L = 1; L < o - 1; L++) for (let t = 0; t < I; t++) {
							const n = d[t];
							if (0 !== m[n]) continue;
							const e = n % r;
							(e > 0 && m[n - 1] === L || e < r - 1 && m[n + 1] === L || n >= r && m[n - r] === L || n < w - r && m[n + r] === L) && (m[n] = L + 1);
						}
						for (let L = 2; L <= o; L++) for (let t = g[L - 1]; t < g[L]; t++) {
							const n = d[t];
							m[n] > 0 && m[n] < L && (e[n] = 0);
						}
						for (let L = 0; L < I; L++) {
							const t = d[L];
							if (m[t] = 0, 0 === e[t]) continue;
							const n = t % r;
							v += n > 0 ? hl[e[t - 1]] : 1, v += n < r - 1 ? hl[e[t + 1]] : 1, v += t >= r ? hl[e[t - r]] : 1, v += t < w - r ? hl[e[t + r]] : 1;
						}
						for (let L = 0; L < I; L++) 2 === e[d[L]] && (e[d[L]] = 1);
					})(t.sheets, e, r);
					return function(t, e, r) {
						const { width: o, height: s } = t, i = new Uint8Array(t.data), c = (t, n) => t >= 0 && t < o && n >= 0 && n < s ? i[n * o + t] : 0, a = [], l = new Int32Array(o * s);
						let h = /* @__PURE__ */ new Int32Array(64);
						const u = new Int32Array(s), f = new Int32Array(s);
						for (let d = 0; d < s; d++) {
							const e = d * o;
							for (let s = 0; s < o; s++) {
								if (1 !== i[e + s]) continue;
								const o = y(s, d), c = Math.abs(n(o)), h = 1 === t.data[e + s], u = c >= r, f = l[e + s];
								M(o, h ? u ? a.length + 1 : f : -1), u && a.push({
									points: o,
									area: h ? c : -c,
									interiorX: s,
									interiorY: d,
									parent: f - 1
								});
							}
						}
						return a;
						function y(t, n) {
							const e = [];
							let r = t, o = n, s = 0;
							do {
								e.push(r, o);
								const [t, n] = nn[s], i = c(r + (t + n - 1) / 2, o + (n - t - 1) / 2), a = c(r + (t - n - 1) / 2, o + (n + t - 1) / 2);
								1 === a && 0 === i || (s = 1 === a && 1 === i ? s + 3 & 3 : 0 === a && 0 === i ? s + 1 & 3 : p(r, o, s));
								const [l, h] = nn[s];
								r += l, o += h;
							} while (r !== t || o !== n);
							return e;
						}
						function p(t, n, r) {
							const o = r + 3 & 3, s = r + 1 & 3;
							switch (e) {
								case "left":
								case "black": return o;
								case "right":
								case "white": return s;
								case "majority": return x(t, n) ? o : s;
								case "minority": return x(t, n) ? s : o;
							}
						}
						function x(t, n) {
							for (let e = 2; e < 5; e++) {
								let r = 0;
								for (let o = 1 - e; o <= e - 1; o++) r += c(t + o, n + e - 1) ? 1 : -1, r += c(t + e - 1, n + o - 1) ? 1 : -1, r += c(t + o - 1, n - e) ? 1 : -1, r += c(t - e, n + o) ? 1 : -1;
								if (r > 0) return !0;
								if (r < 0) return !1;
							}
							return !1;
						}
						function M(t, n) {
							const e = t.length;
							let r = 0, c = s, a = -1;
							for (let o = 0; o < e; o += 2) {
								const n = t[o + 1], s = t[(o + 3) % e];
								if (s === n) continue;
								const i = s < n ? s : n;
								u[i]++, i < c && (c = i), i > a && (a = i), r++;
							}
							if (0 === r) return;
							if (r > h.length) {
								let t = h.length;
								for (; t < r;) t *= 2;
								h = new Int32Array(t);
							}
							let y = 0;
							for (let o = c; o <= a; o++) f[o] = y, y += u[o];
							for (let o = 0; o < e; o += 2) {
								const n = t[o + 1], r = t[(o + 3) % e];
								r !== n && (h[f[r < n ? r : n]++] = t[o]);
							}
							for (let s = c; s <= a; s++) {
								const t = f[s], e = t - u[s];
								u[s] = 0;
								for (let n = e + 1; n < t; n++) {
									const t = h[n];
									let r = n - 1;
									for (; r >= e && h[r] > t;) h[r + 1] = h[r], r--;
									h[r + 1] = t;
								}
								const r = s * o;
								for (let o = e; o + 1 < t; o += 2) {
									const t = h[o], e = h[o + 1];
									for (let n = t; n < e; n++) i[r + n] ^= 1;
									if (n >= 0) for (let o = t; o < e; o++) l[r + o] = n;
								}
							}
						}
					}(t.mask, t.msg.turnPolicy, Math.max(1, t.msg.minArea));
				}(l, e);
				if (u = { paths: o }, h) {
					const n = s ? function(t, n, e, o) {
						const s = n - t.sheets.plan.order.length, a = r;
						if (!a) throw new Error("helper: no working image");
						return function(t) {
							const { width: n, height: e, mask: r, labels: o, pixels: s, paletteRgb: a, label: l, alpha: h, position: u, layer: f } = t, y = h?.data, p = (t, n, e, r) => {
								const o = vn(s, 4 * t, a, 3 * n, 3 * e);
								return o < 0 ? r : o - .5;
							}, x = (t, n) => {
								if (void 0 === y) return n;
								const e = y[t];
								return e < xn ? e : n;
							}, M = (t, o, s, i) => o > 0 && r[t - 1] === i ? t - 1 : o < n - 1 && r[t + 1] === i ? t + 1 : s > 0 && r[t - n] === i ? t - n : s < e - 1 && r[t + n] === i ? t + n : -1;
							let d = -1;
							const g = () => (d < 0 && (d = function(t, n, e) {
								let r = Fn.get(t);
								if (void 0 === r) {
									const o = new Float32Array(n * e);
									for (let n = 0, e = 0; n < o.length; n++, e += 4) {
										const r = t[e + 3] / 255, s = (.2126 * t[e] + .7152 * t[e + 1] + .0722 * t[e + 2]) / 255;
										o[n] = s * r + 1 - r;
									}
									r = function(t, n, e) {
										if (n < 3 || e < 3 || t.length < n * e) return 1 / 255;
										const r = new Float32Array((n - 2) * (e - 2));
										let o = 0;
										for (let i = 1; i < e - 1; i++) for (let e = 1; e < n - 1; e++) {
											const s = i * n + e;
											r[o++] = Math.abs(4 * t[s] - t[s - 1] - t[s + 1] - t[s - n] - t[s + n]);
										}
										const s = function(t, n) {
											let e = 0, r = t.length - 1;
											for (; e < r;) {
												const o = t[e], s = t[e + r >>> 1], i = t[r], c = o < s ? s < i ? s : o < i ? i : o : o < i ? o : s < i ? i : s;
												let a = e, l = r;
												for (; a <= l;) {
													for (; t[a] < c;) a++;
													for (; t[l] > c;) l--;
													if (a <= l) {
														const n = t[a];
														t[a] = t[l], t[l] = n, a++, l--;
													}
												}
												if (n <= l) r = l;
												else {
													if (!(n >= a)) return t[n];
													e = a;
												}
											}
											return t[n];
										}(r, Math.floor(.1 * r.length));
										let a = 0;
										for (const i of c) a += i * i;
										return Math.max(s / .12566 / Math.sqrt(a), i);
									}(o, n, e), Fn.set(t, r);
								}
								return r;
							}(s, n, e)), d), m = [0, 0], b = (t, e) => {
								const s = e * n + t, i = 0 !== r[s], c = M(s, t, e, i ? 0 : 1);
								if (c < 0) return !1;
								const [a, h] = i ? [s, c] : [c, s];
								return m[0] = l >= 0 ? l : o[a], m[1] = o[h], m[0] >= 0 && m[1] >= 0;
							}, w = (t, n) => {
								const e = a[3 * t] - a[3 * n], r = a[3 * t + 1] - a[3 * n + 1], o = a[3 * t + 2] - a[3 * n + 2], s = e * e + r * r + o * o;
								return s < 1 ? NaN : 255 * g() / Math.sqrt(s);
							}, A = (t) => void 0 !== y && y[t] < xn ? g() : NaN;
							return {
								width: n,
								height: e,
								at(t, e) {
									const s = e * n + t, i = o[s];
									if (0 !== r[s]) {
										const n = M(s, t, e, 0);
										if (n >= 0 && o[n] >= 0) {
											const t = l >= 0 ? l : i;
											return t < 0 ? .5 : p(s, t, o[n], .5);
										}
										return x(s, .5);
									}
									if (i < 0) return x(s, -.5);
									const c = M(s, t, e, 1);
									if (c < 0) return -.5;
									const a = l >= 0 ? l : o[c];
									return a < 0 ? -.5 : p(s, a, i, -.5);
								},
								along(t, e, r, o) {
									if (!b(r, o)) return NaN;
									const i = vn(s, 4 * (e * n + t), a, 3 * m[0], 3 * m[1]);
									return i < 0 ? NaN : i - .5;
								},
								blends(t, e, r, o) {
									if (!b(r, o)) return !1;
									const [i, c] = m, l = 4 * (e * n + t), h = vn(s, l, a, 3 * i, 3 * c);
									if (h < 0) return !1;
									let u = 0, f = 0;
									for (let n = 0; n < 3; n++) {
										const t = a[3 * c + n], e = a[3 * i + n] - t;
										u += (s[l + n] - t - h * e) ** 2, f += e * e;
									}
									return u <= Math.max(144, .2 ** 2 * f);
								},
								underlaid(t, e) {
									if (void 0 === u || void 0 === f) return !1;
									const s = e * n + t, i = o[s];
									return 0 === r[s] && i >= 0 && u[i] >= 0 && u[i] < f - 1;
								},
								uncertainty(t, e) {
									const s = e * n + t, i = o[s];
									if (0 !== r[s]) {
										const n = M(s, t, e, 0);
										if (n >= 0 && o[n] >= 0) {
											const t = l >= 0 ? l : i;
											return t < 0 ? NaN : w(t, o[n]);
										}
										return A(s);
									}
									if (i < 0) return A(s);
									const c = M(s, t, e, 1);
									if (c < 0) return NaN;
									const a = l >= 0 ? l : o[c];
									return a < 0 ? NaN : w(a, i);
								}
							};
						}({
							width: t.msg.width,
							height: t.msg.height,
							mask: t.mask.data,
							labels: t.sheets.plan.stackLabels,
							pixels: a.image.data,
							paletteRgb: e.paletteRgb,
							label: s >= 0 ? t.islandLabels[s] : -1,
							alpha: o ? void 0 : e.alpha,
							position: s >= 0 ? void 0 : t.sheets.position,
							layer: s >= 0 ? void 0 : n
						});
					}(l, e, s, a) : void 0, h = void 0 !== n && e < l.sheets.plan.order.length;
					u.polygons = o.map((r) => Ns(r.points, n, h ? function(t, n, e, r, o, s, i, c = 1) {
						const a = t.length >> 1, l = 1 * c, h = .75 * c, u = l / Math.max(1, Math.round(3 * c)), f = Math.max(1, Math.round(4 * c)), y = Math.min(a >> 1, Math.max(1, Math.round(2 * c))), p = new Uint8Array(a), x = new Int8Array(a), M = new Float64Array(a).fill(1 / 0);
						let d = !1;
						const g = (t, n) => t >= 0 && n >= 0 && t < s && n < i, m = (t, n) => {
							if (!g(t, n)) return !1;
							const i = e[n * s + t];
							return i >= 0 && r[i] > o;
						};
						for (let w = 0; w < a; w++) {
							const e = w + 1 < a ? w + 1 : 0, r = t[2 * w], o = t[2 * w + 1], i = t[2 * e] - r, c = t[2 * e + 1] - o;
							let u, f, b, A;
							if (i > 0 ? (u = r, f = o, b = r, A = o - 1) : i < 0 ? (u = r - 1, f = o - 1, b = r - 1, A = o) : c > 0 ? (u = r - 1, f = o, b = r, A = o) : (u = r, f = o - 1, b = r - 1, A = o - 1), !g(u, f) || !g(b, A)) continue;
							const k = 0 !== n[f * s + u];
							if (k === (0 !== n[A * s + b])) continue;
							if (x[w] = k ? 1 : -1, !m(k ? u : b, k ? f : A)) continue;
							p[w] = 1, d = !0;
							const F = (w - y + a) % a, v = (e + y) % a;
							let N = t[2 * v + 1] - t[2 * F + 1], I = t[2 * F] - t[2 * v];
							const P = Math.hypot(N, I), q = x[w] * (u - b), L = x[w] * (f - A);
							N *= -x[w] / P, I *= -x[w] / P;
							const S = .5 * (N * q + I * L), C = (k ? u : b) + .5 - S * N, E = (k ? f : A) + .5 - S * I;
							let $ = 0;
							for (; $ < l + h;) {
								const t = $ + .499;
								if (!m(Math.floor(C + t * N), Math.floor(E + t * I))) break;
								$ += .5;
							}
							M[w] = Math.max(0, $ - h);
						}
						if (!d) return;
						ll(p, 0, f), ll(p, 1, f);
						const b = new Float64Array(a);
						for (let w = 0; w < a; w++) {
							const t = w > 0 ? w - 1 : a - 1;
							b[w] = 1 === p[t] && 1 === p[w] ? Math.min(l, M[t], M[w]) : 0;
						}
						for (let w = 0; w < 2; w++) {
							for (let t = 0; t < a; t++) b[t] = Math.min(b[t], b[t > 0 ? t - 1 : a - 1] + u);
							for (let t = a - 1; t >= 0; t--) b[t] = Math.min(b[t], b[t + 1 < a ? t + 1 : 0] + u);
						}
						d = !1;
						for (let w = 0; w < a; w++) b[w] *= x[w], 0 !== b[w] && (d = !0);
						return d ? b : void 0;
					}(r.points, l.mask.data, l.sheets.plan.stackLabels, l.sheets.position, e, l.msg.width, l.msg.height, t.scale) : void 0, t.scale));
				}
				l.layers.set(e, u);
			}
			return function(t, n, e) {
				const r = (t, r) => e ? Ps(t.points, e[r], n) : ks(t.points, n), o = [], s = new Int32Array(t.length);
				for (let c = 0; c < t.length; c++) {
					const n = t[c];
					n.area > 0 ? (s[c] = o.length, o.push({
						area: n.area,
						commands: r(n, c),
						holes: []
					})) : n.parent >= 0 && o[s[n.parent]].holes.push(r(n, c));
				}
				const i = o.map((t) => ({
					commands: t.commands.concat(...t.holes),
					area: t.area,
					holeCount: t.holes.length
				}));
				return i.sort((t, n) => n.area - t.area), i;
			}(u.paths, t, h ? u.polygons : void 0).map((t) => t.commands);
		}(h, a, e.layer, u) : function(t, n) {
			const e = s;
			if (!e) throw new Error("helper: no rings for trace-rings");
			const r = e.local.get(n);
			if (void 0 === r) throw new Error(`helper: ring ${n} not held`);
			let o = null;
			if ("pixel" !== t.curveMode) {
				const n = e.polygons[r];
				o = void 0 === n ? Ns(rl(e.msg.rings, r), e.coverage, void 0, t.scale) : n, e.polygons[r] = o;
			}
			return [Ps(null === o ? rl(e.msg.rings, r) : [], o, t)];
		}(h, a), y = t.serialize;
		if (!y) return { shapes: f };
		const p = t.meta?.[l], M = p?.under ? [p.under, p.own] : [p?.own ?? {}], d = [], g = 1 === y.scale && 0 === y.offset ? f : f.map((t) => {
			return n = t, e = y.scale, r = y.offset, o = y.offset, n.map((t) => {
				switch (t.type) {
					case "M":
					case "L": return {
						type: t.type,
						x: t.x * e + r,
						y: t.y * e + o
					};
					case "Q": return {
						type: "Q",
						x1: t.x1 * e + r,
						y1: t.y1 * e + o,
						x: t.x * e + r,
						y: t.y * e + o
					};
					case "C": return {
						type: "C",
						x1: t.x1 * e + r,
						y1: t.y1 * e + o,
						x2: t.x2 * e + r,
						y2: t.y2 * e + o,
						x: t.x * e + r,
						y: t.y * e + o
					};
					case "A": return {
						...t,
						rx: t.rx * e,
						ry: t.ry * e,
						x: t.x * e + r,
						y: t.y * e + o
					};
					case "Z": return t;
				}
			});
			var n, e, r, o;
		});
		for (const n of M) for (const t of g) d.push(nl({
			...n,
			commands: t
		}, y.precision, y.optimize, y.roundPrimitives, y.compact));
		return {
			shapes: f,
			svg: d
		};
	}
	function x(t, n) {
		const r = a;
		if (!r) throw new Error("helper: no chains for fit-chains");
		const o = r.local.get(n);
		if (void 0 === o) throw new Error(`helper: chain ${n} not held`);
		const s = function(t, n, r) {
			const o = t.chains[n], s = function(t, n, e) {
				const r = e.colorField;
				if (r) {
					if (n.left < 0 || n.right < 0) {
						if (!r.alpha || n.left < 0 && n.right < 0) return;
						return n.right >= 0 ? Nn(r.alpha) : function(t) {
							const n = Nn(t);
							return {
								width: n.width,
								height: n.height,
								at: (t, e) => -n.at(t, e)
							};
						}(r.alpha);
					}
					return function(t, n, e, r, o, s) {
						const i = 3 * o, c = 3 * s;
						return {
							width: e,
							height: r,
							at(r, o) {
								const s = vn(t, 4 * (o * e + r), n, c, i);
								return s < 0 ? 0 : s - .5;
							}
						};
					}(r.pixels, r.paletteRgb, t.width, t.height, n.left, n.right);
				}
			}(t, o, r), i = function(t, n, e) {
				if (!e.refineChain) return t;
				const r = n.points[0], o = n.points[1];
				return e.refineChain([{
					type: "M",
					x: r,
					y: o
				}, ...t]).filter((t) => "M" !== t.type && "Z" !== t.type);
			}(function(t, n, r) {
				const o = t.length >> 1;
				if (o < 2) return [];
				if ("pixel" === n.curveMode) return function(t) {
					const n = t.length >> 1, e = [];
					for (let r = 1; r < n - 1; r++) {
						const n = t[2 * r] - t[2 * (r - 1)], o = t[2 * r + 1] - t[2 * (r - 1) + 1], s = t[2 * (r + 1)] - t[2 * r];
						n * (t[2 * (r + 1) + 1] - t[2 * r + 1]) - o * s !== 0 && e.push({
							type: "L",
							x: t[2 * r],
							y: t[2 * r + 1]
						});
					}
					return e.push({
						type: "L",
						x: t[2 * (n - 1)],
						y: t[2 * (n - 1) + 1]
					}), e;
				}(t);
				const s = fn(t);
				let i = t;
				if (r) {
					i = bn(t, r, s);
					const n = i.length;
					i[0] = t[0], i[1] = t[1], i[n - 2] = t[n - 2], i[n - 1] = t[n - 1];
				}
				if ("polygon" === n.curveMode || s.length <= 2) {
					const t = ln(i, en(i), s, !1), n = t.length >> 1, e = [];
					for (let r = 1; r < n; r++) e.push({
						type: "L",
						x: t[2 * r],
						y: t[2 * r + 1]
					});
					return e;
				}
				const c = Mr(t, i, void 0 !== r), a = r ? Math.max(r.width, r.height) : 0, l = n.scale ?? 1, h = function(t, n, e, r) {
					const o = t.length >> 1;
					if (o < 2) return [];
					if (2 === o) return [{
						type: "L",
						x: t[2],
						y: t[3]
					}];
					n = pr(n, r = gr(r));
					const s = e.length, i = [0];
					for (let a = 1; a < s - 1; a++) {
						const n = e[a - 1], o = e[a], s = e[a + 1];
						Tn(t[2 * n], t[2 * n + 1], t[2 * o], t[2 * o + 1], t[2 * s], t[2 * s + 1], r.alphamax, r.cornerThreshold) && i.push(a);
					}
					i.push(s - 1);
					const c = [];
					for (let a = 0; a + 1 < i.length; a++) {
						const o = i[a], s = i[a + 1], l = e[o], h = e[s], { pts: u, sig: f } = Zo(t, n, l, h), y = [];
						for (let t = o + 1; t < s; t++) y.push(e[t] - l);
						Tr(c, u, f, y, jo(u, 0), jo(u, u.length / 2 - 1), r);
					}
					return c;
				}(1 === l ? i : i.map((t) => t / l), c, s, {
					alphamax: 4 * n.smoothing / 3,
					cornerThreshold: n.cornerThreshold,
					lambda: xr(a / l),
					tau: 2,
					band: br(n.optTolerance),
					reach: dr(n.curveOptimize),
					stride: Math.round(mr(n.curveOptimize) * l),
					extent: a / l
				});
				if (1 === l || 0 === h.length) return h;
				const u = e(h, l), f = u[u.length - 1];
				return "Z" !== f.type && (u[u.length - 1] = {
					...f,
					x: t[2 * o - 2],
					y: t[2 * o - 1]
				}), u;
			}(o.points, r, s), o, r);
			if (!o.loop) return { open: i };
			const c = function(t, n, e) {
				const r = t.slice(0, t.length - 2), o = r.length >> 1;
				let s = 0;
				for (let c = 0; c < o; c++) {
					const t = (c + o - 1) % o, n = (c + 1) % o, e = r[2 * c] - r[2 * t], i = r[2 * c + 1] - r[2 * t + 1], a = r[2 * n] - r[2 * c];
					if (e * (r[2 * n + 1] - r[2 * c + 1]) - i * a !== 0) {
						s = c;
						break;
					}
				}
				const i = new Array(r.length);
				for (let c = 0; c < o; c++) {
					const t = (s + c) % o;
					i[2 * c] = r[2 * t], i[2 * c + 1] = r[2 * t + 1];
				}
				return ks(i, n, e);
			}(o.points, r, s);
			return {
				open: i,
				closed: r.refineChain ? r.refineChain(c) : c
			};
		}(r.network, o, t);
		return s.closed ? [s.open, s.closed] : [s.open];
	}
	function M(t) {
		const n = l;
		if (!n) throw new Error("helper: no edges for fit-edges");
		const e = n.local.get(t);
		if (void 0 === e) throw new Error(`helper: edge ${t} not held`);
		return function(t, n, e, r = {}) {
			const { points: o, sigma: s, closed: i } = t, c = function(t, n) {
				return 1 === n ? t : {
					tau: t.tau,
					lambda: t.lambda * n
				};
			}(e, r.lambdaScale ?? 1), a = r.forced ?? [], l = () => Vi(o, s, i, c, {
				forced: a,
				postFit: aa
			});
			if (Ni.pinned(o.length >> 1, i, 1 / 0, a).forced.length > 0) return l();
			return ca(o, s, i, c, i && function(t, n, e) {
				const r = t.length >> 1;
				if (0 === r) return !1;
				for (let o = 0; o < r; o++) {
					const r = t[2 * o], s = t[2 * o + 1];
					if (0 !== r && 0 !== s && r !== n && s !== e) return !1;
				}
				return !0;
			}(o, n.width, n.height), l);
		}(n.edges[e], n.frame, n.cfg);
	}
	function d(t) {
		const n = h, e = n?.batch;
		if (!n || !e) throw new Error("helper: no band batch for fit-bands");
		return n.fits.fit(e.a[t], e.b[t], 1 === e.inner[t]);
	}
	function g() {
		const t = r;
		if (!t) throw new Error("helper: no working image");
		return t.image.data;
	}
	function m(t) {
		const n = r;
		if (void 0 !== t && n?.alpha) return void 0 !== n.alphaField && n.alphaLevel === t || (n.alphaField = function(t, n, e, r) {
			const o = Math.min(255, Math.max(0, r)) / 255, s = .5 / Math.max(1 - o, 1e-6), i = .5 / Math.max(o, 1e-6), c = new Float32Array(t.length);
			for (let a = 0; a < t.length; a++) {
				const n = t[a] / 255 - o;
				c[a] = n * (n > 0 ? s : i);
			}
			return {
				width: n,
				height: e,
				data: c
			};
		}(n.alpha, n.image.width, n.image.height, t), n.alphaLevel = t), n.alphaField;
	}
	t.addEventListener("message", (t) => {
		const n = t.data;
		switch (n.type) {
			case "helper-image":
				r = function(t) {
					return {
						image: {
							width: t.width,
							height: t.height,
							data: new Uint8ClampedArray(t.buffer)
						},
						alpha: t.alpha ? new Uint8Array(t.alpha) : void 0
					};
				}(n);
				return;
			case "helper-stack":
				o = function(t) {
					const { width: n, height: e, labelCount: r, scale: o, whole: s } = t;
					return {
						msg: t,
						sheets: ul({
							stackLabels: new Int32Array(t.stackLabels),
							labelCount: r,
							order: new Int32Array(t.order),
							scale: o,
							whole: s
						}, n),
						islandLabels: new Int32Array(t.islandLabels),
						islandPixels: new Int32Array(t.islandPixels),
						islandOffsets: new Int32Array(t.islandOffsets),
						mask: {
							width: n,
							height: e,
							data: new Uint8Array(n * e)
						},
						layers: /* @__PURE__ */ new Map()
					};
				}(n);
				return;
			case "helper-rings":
				s = function(t) {
					const n = new Int32Array(t.units);
					if (n.length !== ol(t.rings)) throw new Error("helper: ring count mismatch");
					const e = /* @__PURE__ */ new Map();
					for (let r = 0; r < n.length; r++) e.set(n[r], r);
					return {
						msg: t,
						local: e,
						coverage: t.coverage ? {
							width: t.width,
							height: t.height,
							data: new Float32Array(t.coverage)
						} : void 0,
						polygons: new Array(n.length)
					};
				}(n);
				return;
			case "helper-chains":
				a = function(t) {
					const n = new Int32Array(t.units), e = new Int32Array(t.left), r = new Int32Array(t.right), o = new Uint8Array(t.loop);
					if (n.length !== ol(t.points)) throw new Error("helper: chain count mismatch");
					const s = /* @__PURE__ */ new Map(), i = [];
					for (let c = 0; c < n.length; c++) s.set(n[c], c), i.push({
						points: rl(t.points, c),
						left: e[c],
						right: r[c],
						loop: 0 !== o[c],
						firstDir: 0,
						lastDir: 0,
						shoelace: 0
					});
					return {
						key: t.key,
						network: {
							width: t.width,
							height: t.height,
							chains: i,
							areas: /* @__PURE__ */ new Map()
						},
						local: s
					};
				}(n);
				return;
			case "helper-edges":
				l = function(t) {
					const n = new Int32Array(t.units), e = new Uint8Array(t.closed), r = n.length;
					if (r !== ol(t.points) || r !== ol(t.sigma)) throw new Error("helper: edge count mismatch");
					const o = /* @__PURE__ */ new Map(), s = [];
					for (let i = 0; i < r; i++) o.set(n[i], i), s.push({
						points: t.points.data.subarray(t.points.offsets[i], t.points.offsets[i + 1]),
						sigma: t.sigma.data.subarray(t.sigma.offsets[i], t.sigma.offsets[i + 1]),
						closed: 0 !== e[i]
					});
					return {
						key: t.key,
						frame: {
							width: t.width,
							height: t.height
						},
						cfg: {
							tau: t.tau,
							lambda: t.lambda
						},
						local: o,
						edges: s
					};
				}(n);
				return;
			case "helper-bands":
				h = {
					key: n.key,
					fits: new Gt(xl(n)),
					batch: null
				};
				return;
			case "helper-band-batch":
				(function(t) {
					const n = h;
					n && n.key === t.bands && (n.fits.apply(new Int32Array(t.merges)), n.batch = {
						key: t.key,
						a: new Int32Array(t.a),
						b: new Int32Array(t.b),
						inner: new Uint8Array(t.inner)
					});
				})(n);
				return;
			case "helper-cancel":
				u.add(n.id);
				return;
			case "helper-job":
				(async function(t) {
					const n = Math.max(1, t.batch), e = "fit-chains" !== t.kind && "fit-edges" !== t.kind && "fit-bands" !== t.kind && void 0 !== t.serialize, r = "fit-edges" === t.kind, o = "fit-bands" === t.kind;
					try {
						const i = function(t) {
							if ("fit-edges" === t.kind || "fit-bands" === t.kind) return {};
							const n = t.paletteRgb ? new Uint8Array(t.paletteRgb) : void 0;
							if ("fit-chains" === t.kind) {
								const e = t.arcPrecision;
								return { cutout: {
									...pl(t.curve),
									colorField: n ? {
										pixels: g(),
										paletteRgb: n,
										alpha: m(t.alphaThreshold)
									} : void 0,
									refineChain: void 0 === e ? void 0 : (t) => Ia(t, e)
								} };
							}
							return "trace-layers" === t.kind ? {
								curve: pl(t.curve),
								layer: n ? {
									paletteRgb: n,
									alpha: m(t.alphaThreshold)
								} : void 0
							} : { curve: pl(t.curve, s?.coverage) };
						}(t);
						y(t);
						for (let s = 0; s < t.units.length && !u.has(t.id); s += n) {
							const c = [], a = [], l = e ? [] : void 0, h = [], u = [], x = [], g = e ? [] : void 0;
							for (let e = s; e < Math.min(s + n, t.units.length); e++) {
								const n = t.units[e];
								if (o) {
									x.push(d(n)), y(t), c.push(n), a.push(0);
									continue;
								}
								if (r) {
									u.push(M(n)), y(t), c.push(n), a.push(1);
									continue;
								}
								const s = p(t, i, n, e);
								y(t), c.push(n), a.push(s.shapes.length);
								for (const t of s.shapes) h.push(t);
								g && s.svg && (g.push(...s.svg), l?.push(s.svg.length));
							}
							const { commands: m, records: b } = r ? al(u) : {
								commands: cl(h),
								records: null
							};
							f({
								type: "helper-batch",
								id: t.id,
								units: c,
								counts: a,
								svgCounts: l,
								commands: m,
								svg: g,
								fits: b ? b.buffer : void 0,
								fills: o ? x : void 0
							}, b ? [...el(m), b.buffer] : el(m)), await new Promise((t) => setTimeout(t, 0));
						}
						f({
							type: "helper-done",
							id: t.id
						});
					} catch (i) {
						f({
							type: "helper-error",
							id: t.id,
							message: i instanceof Error ? i.message : String(i)
						});
					} finally {
						u.delete(t.id);
					}
				})(n);
				return;
		}
	});
}
function pl(t, n) {
	if (!t) throw new Error("helper: job carries no curve settings");
	return {
		...t,
		coverage: n
	};
}
function xl(t) {
	return {
		labels: new Int32Array(t.labels),
		rgb: new Float32Array(t.rgb),
		w: t.width,
		h: t.height,
		inkRgb: new Float64Array(t.inkRgb),
		sigmaNoise: t.sigmaNoise,
		lambda: t.lambda,
		regionRecovery: t.regionRecovery,
		gradients: t.gradients,
		scale: t.scale,
		search: {
			stopGeometries: t.stopGeometries,
			radialsPerSpace: t.radialsPerSpace
		}
	};
}
self.addEventListener("message", (t) => {
	const { port: n } = t.data;
	yl(n), n.start();
}, { once: !0 });
