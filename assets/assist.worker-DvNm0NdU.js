function t(t) {
	return t <= .04045 ? t / 12.92 : Math.pow((t + .055) / 1.055, 2.4);
}
function e(t) {
	return t <= .0031308 ? 12.92 * t : 1.055 * Math.pow(t, 1 / 2.4) - .055;
}
function n(e, n, o) {
	const r = t(e), a = t(n), s = t(o), i = Math.cbrt(.4122214708 * r + .5363325363 * a + .0514459929 * s), l = Math.cbrt(.2119034982 * r + .6806995451 * a + .1073969566 * s), c = Math.cbrt(.0883024619 * r + .2817188376 * a + .6299787005 * s);
	return [
		.2104542553 * i + .793617785 * l - .0040720468 * c,
		1.9779984951 * i - 2.428592205 * l + .4505937099 * c,
		.0259040371 * i + .7827717662 * l - .808675766 * c
	];
}
function o(t, n, o) {
	const a = t + .3963377774 * n + .2158037573 * o, s = t - .1055613458 * n - .0638541728 * o, i = t - .0894841775 * n - 1.291485548 * o, l = a * a * a, c = s * s * s, h = i * i * i, f = -1.2684380046 * l + 2.6097574011 * c - .3413193965 * h, u = -.0041960863 * l - .7034186147 * c + 1.707614701 * h;
	return [
		r(e(4.0767416621 * l - 3.3077115913 * c + .2309699292 * h)),
		r(e(f)),
		r(e(u))
	];
}
function r(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
function a(t) {
	const e = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t.trim());
	if (!e) return null;
	let n = e[1];
	return 3 === n.length && (n = n[0] + n[0] + n[1] + n[1] + n[2] + n[2]), [
		Number.parseInt(n.slice(0, 2), 16),
		Number.parseInt(n.slice(2, 4), 16),
		Number.parseInt(n.slice(4, 6), 16)
	];
}
function s(t) {
	return Math.max(0, Math.min(255, Math.round(t))).toString(16).padStart(2, "0");
}
function i(t, e, n) {
	return `#${s(t)}${s(e)}${s(n)}`;
}
function l(t, e, n) {
	const [r, a, s] = o(t, e, n);
	return i(255 * r, 255 * a, 255 * s);
}
function c(t) {
	return t > 216 / 24389 ? Math.cbrt(t) : 841 / 108 * t + 4 / 29;
}
function h(e, n, o) {
	const r = t(e), a = t(n), s = t(o), i = .2126729 * r + .7151522 * a + .072175 * s, l = (.0193339 * r + .119192 * a + .9503041 * s) / 1.08883, h = c((.4124564 * r + .3575761 * a + .1804375 * s) / .95047), f = c(i);
	return [
		116 * f - 16,
		500 * (h - f),
		200 * (f - c(l))
	];
}
const f = Math.PI / 180;
function u(t, e, n, o, r, a) {
	const s = ((Math.hypot(e, n) + Math.hypot(r, a)) / 2) ** 7, i = .5 * (1 - Math.sqrt(s / (s + 25 ** 7))), l = e * (1 + i), c = r * (1 + i), h = Math.hypot(l, n), u = Math.hypot(c, a), d = (t, e) => {
		if (0 === t && 0 === e) return 0;
		const n = Math.atan2(e, t) / f;
		return n < 0 ? n + 360 : n;
	}, g = d(l, n), p = d(c, a), m = o - t, M = u - h;
	let w = 0;
	h * u !== 0 && (w = p - g, w > 180 ? w -= 360 : w < -180 && (w += 360));
	const y = 2 * Math.sqrt(h * u) * Math.sin(w / 2 * f), b = (t + o) / 2, A = (h + u) / 2;
	let x = g + p;
	h * u !== 0 && (Math.abs(g - p) > 180 && (x += g + p < 360 ? 360 : -360), x /= 2);
	const k = 1 - .17 * Math.cos((x - 30) * f) + .24 * Math.cos(2 * x * f) + .32 * Math.cos((3 * x + 6) * f) - .2 * Math.cos((4 * x - 63) * f), S = 30 * Math.exp(-(((x - 275) / 25) ** 2)), v = A ** 7, F = 2 * Math.sqrt(v / (v + 25 ** 7)), z = 1 + .015 * (b - 50) ** 2 / Math.sqrt(20 + (b - 50) ** 2), R = 1 + .045 * A, C = 1 + .015 * A * k, I = -Math.sin(2 * S * f) * F, U = m / z, q = M / R, P = y / C;
	return Math.sqrt(U * U + q * q + P * P + I * q * P);
}
const d = [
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
function g(t, e, n) {
	return t < e ? e : t > n ? n : t;
}
function p(t, e, n) {
	return g(Math.round(t), e, n);
}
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
const m = (() => {
	const e = /* @__PURE__ */ new Float64Array(256);
	for (let n = 0; n < 256; n++) e[n] = t(n / 255);
	return e;
})();
function M(t) {
	const { width: e, height: n, data: o } = t, r = e * n, a = new Float32Array(3 * r);
	for (let s = 0, i = 0, l = 0; s < r; s++, i += 4, l += 3) {
		const t = m[o[i]], e = m[o[i + 1]], n = m[o[i + 2]], r = Math.cbrt(.4122214708 * t + .5363325363 * e + .0514459929 * n), s = Math.cbrt(.2119034982 * t + .6806995451 * e + .1073969566 * n), c = Math.cbrt(.0883024619 * t + .2817188376 * e + .6299787005 * n);
		a[l] = .2104542553 * r + .793617785 * s - .0040720468 * c, a[l + 1] = 1.9779984951 * r - 2.428592205 * s + .4505937099 * c, a[l + 2] = .0259040371 * r + .7827717662 * s - .808675766 * c;
	}
	return a;
}
const w = .018 * .018, y = 144e-6;
function b(t, e, n, o, r, a) {
	const s = e * e + n * n;
	if (s < w) return o;
	const i = r[3 * o + 1], l = r[3 * o + 2], c = i * i + l * l;
	if (c < y) return o;
	const h = e * i + n * l;
	if (h > 0 && h * h >= .5 * s * c) return o;
	let f = -1, u = .0081;
	for (let d = 0, g = 0; d < a; d++, g += 3) {
		if (d === o) continue;
		const a = r[g + 1], i = r[g + 2], l = a * a + i * i;
		let c = l < y;
		if (!c) {
			const t = e * a + n * i;
			c = t > 0 && t * t >= .5 * s * l;
		}
		if (!c) continue;
		const h = t - r[g], p = e - a, m = n - i, M = h * h + p * p + m * m;
		M < u && (u = M, f = d);
	}
	return f >= 0 ? f : o;
}
function A(t, e, n, o, r, a, s, i, l) {
	const c = new Uint32Array(n), h = /* @__PURE__ */ new Map();
	if (null !== r) for (let f = 0, u = 0, d = 0; f < s; f++, u += 3, d += 4) {
		if (null !== a && 0 === a[f]) {
			t[f] = -1;
			continue;
		}
		const s = o[d] << 16 | o[d + 1] << 8 | o[d + 2];
		let g = h.get(s);
		if (void 0 === g) {
			const t = r[u], o = r[u + 1], a = r[u + 2];
			g = 0;
			let i = 1 / 0;
			for (let r = 0, s = 0; r < n; r++, s += 3) {
				const n = t - e[s], l = o - e[s + 1], c = a - e[s + 2], h = n * n + l * l + c * c;
				h < i && (i = h, g = r);
			}
			l && (g = b(t, o, a, g, e, n)), h.set(s, g);
		}
		if (t[f] = g, c[g]++, null !== i) {
			const t = 3 * g;
			i[t] += o[d], i[t + 1] += o[d + 1], i[t + 2] += o[d + 2];
		}
	}
	else for (let f = 0, u = 0; f < s; f++, u += 4) {
		if (null !== a && 0 === a[f]) {
			t[f] = -1;
			continue;
		}
		const r = o[u] << 16 | o[u + 1] << 8 | o[u + 2];
		let s = h.get(r);
		if (void 0 === s) {
			const t = o[u] / 255, a = o[u + 1] / 255, i = o[u + 2] / 255;
			s = 0;
			let l = 1 / 0;
			for (let o = 0, r = 0; o < n; o++, r += 3) {
				const n = t - e[r], c = a - e[r + 1], h = i - e[r + 2], f = n * n + c * c + h * h;
				f < l && (l = f, s = o);
			}
			h.set(r, s);
		}
		if (t[f] = s, c[s]++, null !== i) {
			const t = 3 * s;
			i[t] += o[u], i[t + 1] += o[u + 1], i[t + 2] += o[u + 2];
		}
	}
	return c;
}
function x(t, e) {
	const n = new Array(e);
	for (let o = 0; o < e; o++) n[o] = o;
	return n.sort((e, n) => t[n] - t[e] || e - n), n;
}
(() => {
	const t = [];
	for (let e = -2; e <= 2; e++) for (let n = -2; n <= 2; n++) (n || e) && t.push([n, e]);
})(), function(t) {
	const e = d.find((e) => e.id === t);
	if (!e) throw new Error(`unknown profile: ${t}`);
	return e;
}("illustration").patch.paletteSize;
const k = Math.fround, S = /* @__PURE__ */ new Float32Array(1), v = new Uint32Array(S.buffer);
var F = class {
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
	constructor(t, e, n) {
		this.a = t, this.base = 256 * (127 + e), this.size = 256 * (n - e), this.start = new Float64Array(this.size), this.inv = new Float64Array(this.size), this.at = new Float64Array(this.size);
		for (let o = 0; o < this.size; o++) {
			v[0] = this.base + o << 15;
			const e = S[0];
			this.start[o] = e, this.inv[o] = 1 / e, this.at[o] = Math.pow(e, t);
		}
		this.c1 = t, this.c2 = this.c1 * (t - 1) / 2, this.c3 = this.c2 * (t - 2) / 3, this.c4 = this.c3 * (t - 3) / 4, this.c5 = this.c4 * (t - 4) / 5;
	}
	of(t) {
		S[0] = t;
		const e = (v[0] >>> 15) - this.base;
		if (e >= 0 && e < this.size) {
			const n = (t - this.start[e]) * this.inv[e], o = this.at[e] * (1 + n * (this.c1 + n * (this.c2 + n * (this.c3 + n * (this.c4 + n * this.c5))))), r = k(.9999999999999 * o);
			if (r === k(1.0000000000001 * o)) return r;
		}
		return k(Math.pow(t, this.a));
	}
};
const z = Math.fround, R = z(.04045), C = (z(.0031308), z(12.92)), I = z(.055), U = z(1.055), q = z(2.4), P = z(1 / q), T = new F(q, -4, 1);
new F(P, -9, 1), Float64Array.from({ length: 256 }, (t, e) => z(e / 255)).map(function(t) {
	return t <= R ? z(t / C) : T.of(z(z(t + I) / U));
}), Float64Array.from({ length: 1002 }, (t, e) => function(t) {
	return Math.min(t, 1e3) / 1e3;
}(e)), Object.freeze({
	sigmaNoise: 0,
	lambda: 0,
	noiseSigmas: 0,
	sameInkDe00: 0
});
const B = Math.fround, H = (B(1 / (B(.04045), B(.0031308), B(12.92), B(.055), B(1.055), B(2.4))), [
	.41222147,
	.53633255,
	.051445995,
	.2119035,
	.6806995,
	.10739696,
	.08830246,
	.28171885,
	.6299787
].map(B), [
	.21045426,
	.7936178,
	-.004072047,
	1.9779985,
	-2.4285922,
	.4505937,
	.025904037,
	.78277177,
	-.80867577
].map(B), [
	.39633778,
	.21580376,
	-.105561346,
	-.06385417,
	-.08948418,
	-1.2914855
].map(B), [
	4.0767417,
	-3.3077116,
	.23096994,
	-1.268438,
	2.6097574,
	-.34131938,
	-.004196086,
	-.7034186,
	1.7076147
].map(B), B(.05), B(.15), B(.06), B(.02), Math.fround), D = (H(.4), H(.8), (0, Math.fround)(1e-12), Math.fround), L = Float32Array.from({ length: 256 }, (t, e) => e / 255);
function O(t) {
	const e = t.width * t.height, n = t.data, o = new Float32Array(3 * e);
	for (let r = 0; r < e; r++) {
		const t = n[4 * r + 3];
		if (1 === t) {
			o[3 * r] = n[4 * r], o[3 * r + 1] = n[4 * r + 1], o[3 * r + 2] = n[4 * r + 2];
			continue;
		}
		const e = D(1 - t);
		o[3 * r] = D(n[4 * r] * t) + e, o[3 * r + 1] = D(n[4 * r + 1] * t) + e, o[3 * r + 2] = D(n[4 * r + 2] * t) + e;
	}
	return o;
}
D(.2126), D(.7152), D(.0722), D(2 / 255), D(1e-6), D(24 / 255);
const $ = 2 / 255, N = Object.freeze({
	edges: 0,
	softFraction: 0,
	width: 1,
	featureP10: 1 / 0,
	cores: 0,
	sharpFraction: 0
}), W = 2 ** -600, j = 2 ** 511, V = 2 ** -511, Q = 2 ** -54;
function G(t, e) {
	let n, o, r = Math.sqrt(t * t + e * e);
	if (r <= 2 * e) {
		const a = r - e;
		n = t * (2 * a - t), o = (a - 2 * (t - e)) * a;
	} else {
		const a = r - t;
		n = 2 * a * (t - 2 * e), o = (4 * a - e) * e + a * a;
	}
	return r -= (n + o) / (2 * r), r;
}
function K(t, e, n, o, r, a) {
	if (o < 1 || r < 1 || o + 1 >= e || r + 1 >= n) return -1;
	const s = (r - 1) * e, i = r * e, l = (r + 1) * e, c = t[s + o + 1] + 2 * t[i + o + 1] + t[l + o + 1] - (t[s + o - 1] + 2 * t[i + o - 1] + t[l + o - 1]), h = t[l + o - 1] + 2 * t[l + o] + t[l + o + 1] - (t[s + o - 1] + 2 * t[s + o] + t[s + o + 1]), f = function(t, e) {
		if (!Number.isFinite(t) || !Number.isFinite(e)) return Math.abs(t) === 1 / 0 || Math.abs(e) === 1 / 0 ? 1 / 0 : NaN;
		const n = Math.abs(t), o = Math.abs(e), r = n < o ? o : n, a = n < o ? n : o;
		return r > j ? a <= r * Q ? r + a : G(r * W, a * W) / W : a < V ? r >= a / Q ? r + a : G(r / W, a / W) * W : a <= r * Q ? r + a : G(r, a);
	}(c, h);
	if (f < 1e-9) return -1;
	const u = Math.abs(a ? c : h) / f;
	return u >= .92 ? u : -1;
}
function J(t, e, n, o, r, a, s) {
	const i = Math.max(t.length - 1, 0);
	let l = 0, c = 0, h = 0;
	for (; h < i;) {
		if (!(Math.abs(t[h + 1] - t[h]) > $)) {
			h++;
			continue;
		}
		const f = t[h + 1] - t[h] > 0 ? 1 : -1, u = h;
		for (; h < i && (t[h + 1] - t[h]) * f > $;) h++;
		const d = h;
		let g = 0;
		for (let e = u; e < d; e++) g += (t[e + 1] - t[e]) * f;
		if (g < .2) continue;
		let p = 0;
		for (let e = u; e < d; e++) p += (t[e + 1] - t[e]) * f / g * e;
		0 !== c && c !== f && s.spacings.push(p - l), l = p, c = f;
		const m = (u + d >>> 1) + 1, M = r ? K(e, n, o, m, a, !0) : K(e, n, o, a, m, !1);
		if (M < 0) continue;
		if (s.cores.push(X(t, u, d, f) * M * M), u < 3 || d + 3 > i) continue;
		const w = Math.abs(t[u] - t[u - 3]), y = Math.abs(t[d + 3] - t[d]);
		if (!(w <= .12 * g && y <= .12 * g)) continue;
		let b = 0;
		for (let e = u; e < d; e++) {
			const n = e - p;
			b += (t[e + 1] - t[e]) * f / g * (n * n);
		}
		s.spreads.push(b * M * M);
	}
}
function X(t, e, n, o) {
	let r = e;
	for (let f = e; f < n; f++) (t[f + 1] - t[f]) * o > (t[r + 1] - t[r]) * o && (r = f);
	const a = .25 * (t[r + 1] - t[r]) * o;
	let s = r;
	for (; s > e && (t[s] - t[s - 1]) * o >= a;) s--;
	let i = r + 1;
	for (; i < n && (t[i + 1] - t[i]) * o >= a;) i++;
	let l = 0;
	for (let f = s; f < i; f++) l += (t[f + 1] - t[f]) * o;
	let c = 0;
	for (let f = s; f < i; f++) c += (t[f + 1] - t[f]) * o / l * f;
	let h = 0;
	for (let f = s; f < i; f++) {
		const e = f - c;
		h += (t[f + 1] - t[f]) * o / l * (e * e);
	}
	return h;
}
(0, Math.fround)(1e-9);
const Y = Math.fround, Z = ([
	.41222147,
	.53633255,
	.051445995,
	.2119035,
	.6806995,
	.10739696,
	.08830246,
	.28171885,
	.6299787
].map(Y), [
	.21045426,
	.7936178,
	-.004072047,
	1.9779985,
	-2.4285922,
	.4505937,
	.025904037,
	.78277177,
	-.80867577
].map(Y), Math.fround), _ = (Z(.999), Z(.02), Z(.5), Z(.05), Z(.995), Z(.005), Z(.5), Z(.4), Z(.8), Math.fround), et = (_(1 + (_(.02), _(.004), _(.012), _(1.6), _(.04), _(.12), _(.02), _(1e-9), _(1e-12), _(.15))), Math.fround), nt = (et(.98), et(.05), 512);
function ot(t, e) {
	return 255 === e ? t : Math.round((t * e + 255 * (255 - e)) / 255);
}
function rt(t) {
	const { width: e, height: o, data: r } = t, a = e * o, s = Math.max(1, Math.floor(Math.sqrt(a / 262144))), l = Math.ceil(e / s), c = Math.ceil(o / s), h = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Float64Array(4096), d = new Uint32Array(nt), p = /* @__PURE__ */ new Float64Array(2048), m = new Uint32Array(nt), M = /* @__PURE__ */ new Float64Array(1536), w = /* @__PURE__ */ new Map(), y = [], b = new Uint8Array(l * c);
	let A = !1, x = 0, k = 0, S = 0, v = 0, F = 0, z = 0, R = 0, C = 0, I = 0;
	const U = {
		L: new Float32Array(l * c),
		a: new Float32Array(l * c),
		b: new Float32Array(l * c),
		rgb: new Uint8Array(l * c * 3),
		lightHist: new Uint32Array(at),
		gw: l,
		gh: c
	};
	for (let i = 0; i < c; i++) {
		const t = i * s, a = t * e;
		for (let c = 0; c < l; c++) {
			const g = c * s, q = 4 * (a + g), P = r[q + 3], T = ot(r[q], P), B = ot(r[q + 1], P), E = ot(r[q + 2], P);
			P < 250 && (A = !0), x++;
			const H = T << 16 | B << 8 | E;
			h.size < 65536 && h.add(H), u[T >> 4 << 8 | B >> 4 << 4 | E >> 4]++;
			const [D, L, O] = n(T / 255, B / 255, E / 255), $ = i * l + c;
			U.L[$] = D, U.a[$] = L, U.b[$] = O, U.rgb[3 * $] = T, U.rgb[3 * $ + 1] = B, U.rgb[3 * $ + 2] = E, U.lightHist[ft(D)]++;
			const N = T >> 5 << 6 | B >> 5 << 3 | E >> 5;
			0 === d[N] && y.push(N), d[N]++, p[4 * N] += T, p[4 * N + 1] += B, p[4 * N + 2] += E, p[4 * N + 3] += D, R += D, C += D * D;
			const W = Math.hypot(L, O);
			I += W, W > .05 && z++;
			let j = 0, V = 0;
			if (g + s < e) {
				const t = 4 * (a + g + s), e = r[t + 3];
				j = Math.abs(T - ot(r[t], e)) + Math.abs(B - ot(r[t + 1], e)) + Math.abs(E - ot(r[t + 2], e));
			}
			if (t + s < o) {
				const n = 4 * ((t + s) * e + g), o = r[n + 3];
				V = Math.abs(T - ot(r[n], o)) + Math.abs(B - ot(r[n + 1], o)) + Math.abs(E - ot(r[n + 2], o));
			}
			if (g + s < e && t + s < o) {
				const t = Math.max(j, V);
				if (t > 72) S++;
				else if (t > 3) v++;
				else if (0 === t) {
					F++, m[N]++, M[3 * N] += T, M[3 * N + 1] += B, M[3 * N + 2] += E;
					const t = w.get(H);
					void 0 !== t ? w.set(H, t + 1) : w.size < 65536 && w.set(H, 1), f.size < 65536 && f.add(H);
				}
			}
			P >= 128 && (k++, j <= 12 && V <= 12 && (b[i * l + c] = 1));
		}
	}
	const { flat: q, ramp: P, fine: T } = function(t, e, n, o, r) {
		const { width: a, data: s } = t, i = n * o, l = new Uint8Array(i), c = new Int32Array(i), h = /* @__PURE__ */ new Int32Array(96);
		let f = 0, u = 0, d = 0;
		for (let g = 0; g < i; g++) {
			if (0 === r[g] || 1 === l[g]) continue;
			h.fill(0);
			let t = 0, i = 0;
			for (c[i++] = g, l[g] = 1; i > 0;) {
				const f = c[--i];
				t++;
				const u = f - (f / n | 0) * n, d = f / n | 0, g = 4 * (d * e * a + u * e), p = s[g + 3];
				h[ot(s[g], p) + ot(s[g + 1], p) + ot(s[g + 2], p) >> 3]++, u > 0 && 1 === r[f - 1] && 0 === l[f - 1] && (l[f - 1] = 1, c[i++] = f - 1), u + 1 < n && 1 === r[f + 1] && 0 === l[f + 1] && (l[f + 1] = 1, c[i++] = f + 1), d > 0 && 1 === r[f - n] && 0 === l[f - n] && (l[f - n] = 1, c[i++] = f - n), d + 1 < o && 1 === r[f + n] && 0 === l[f + n] && (l[f + n] = 1, c[i++] = f + n);
			}
			let p = 0, m = -1, M = 95;
			for (let e = 0; e < 96; e++) if (p += h[e], m < 0 && p >= .05 * t && (m = e), p >= .95 * t) {
				M = e;
				break;
			}
			8 * (M - m) >= 60 ? u += t : f += t, t < 16 && (d += t);
		}
		return {
			flat: f,
			ramp: u,
			fine: d
		};
	}(t, s, l, c, b);
	let B = 0;
	for (let n = 0; n < 4096; n++) {
		const t = u[n];
		if (t > 0) {
			const e = t / x;
			B -= e * Math.log2(e);
		}
	}
	const E = y.toSorted((t, e) => d[e] - d[t]), H = E[0], D = E[1], $ = (t) => void 0 === t ? 0 : d[t], W = 0 === x ? 0 : ($(H) + $(D)) / x, j = E.slice(0, 6).map((t) => i(32 * (t >> 6 & 7) + 16, 32 * (t >> 3 & 7) + 16, 32 * (7 & t) + 16)), V = (t) => void 0 === t ? 0 : m[t], Q = 0 === x ? 0 : (F - V(H) - V(D) + mt(w, H) + mt(w, D)) / x, G = (t) => {
		const e = d[t], n = 4 * t, o = m[t], r = 3 * t;
		return {
			hex: o > 0 ? i(Math.round(M[r] / o), Math.round(M[r + 1] / o), Math.round(M[r + 2] / o)) : i(Math.round(p[n] / e), Math.round(p[n + 1] / e), Math.round(p[n + 2] / e)),
			lightness: p[n + 3] / e
		};
	}, K = void 0 === H ? {
		hex: "#000000",
		lightness: 0
	} : G(H), X = void 0 === D ? K : G(D), [Y, Z] = K.lightness <= X.lightness ? [K, X] : [X, K], _ = 0 === x ? 0 : R / x, tt = 0 === x ? 0 : Math.max(0, C / x - _ ** 2), et = Math.sqrt(tt), rt = 0 === x ? 0 : I / x, st = 0 === x ? 0 : S / x, it = 0 === x ? 0 : v / x, lt = 0 === x ? 0 : F / x, ct = 0 === x ? 0 : z / x, ht = 0 === k ? 0 : q / k, dt = 0 === k ? 0 : P / k, gt = 0 === k ? 0 : T / k, Nt = g(.45 * g(Math.log2(Math.max(1, h.size)) / 15, 0, 1) + .75 * g(2.2 * it, 0, 1), 0, 1), Wt = Math.max(0, h.size - f.size), jt = h.size <= 32 && 2 * Wt <= h.size, Vt = function(t) {
		const { width: e, height: n, data: o } = t, r = Math.min(e, wt), a = Math.min(n, wt), s = Math.floor((e - r) / 2), i = Math.floor((n - a) / 2), l = new Int32Array(r * a);
		for (let q = 0; q < a; q++) for (let t = 0; t < r; t++) {
			const n = 4 * ((i + q) * e + s + t), a = o[n + 3];
			l[q * r + t] = ot(o[n], a) << 16 | ot(o[n + 1], a) << 8 | ot(o[n + 2], a);
		}
		let c = 0, h = 0;
		for (let q = 0; q < a && 1 !== c; q++) {
			let t = -1;
			for (let e = 1; e < r; e++) l[q * r + e] !== l[q * r + e - 1] && (t >= 0 && (c = Ht(c, e - t), h++), t = e);
		}
		for (let q = 0; q < r && 1 !== c; q++) {
			let t = -1;
			for (let e = 1; e < a; e++) l[e * r + q] !== l[(e - 1) * r + q] && (t >= 0 && (c = Ht(c, e - t), h++), t = e);
		}
		const f = c >= 2 && c <= yt && h >= bt ? c : 1, u = Math.max(1, Math.floor(r / f)), d = Math.max(1, Math.floor(a / f)), g = u * d, p = /* @__PURE__ */ new Map(), m = [], M = new Uint16Array(g);
		for (let q = 0; q < d; q++) for (let t = 0; t < u; t++) {
			const e = l[q * f * r + t * f];
			let n = p.get(e);
			if (void 0 === n) {
				if (m.length === At) return {
					pixelScale: f,
					gridColors: 257,
					gridRimColors: 257,
					blendRimShare: 1,
					softStepShare: 1,
					fineRegionShare: 0,
					meanRegionArea: g
				};
				n = m.length, p.set(e, n), m.push(e);
			}
			M[q * u + t] = n;
		}
		const w = new Uint8Array(m.length);
		for (let q = 0; q + 1 < d; q++) for (let t = 0; t + 1 < u; t++) {
			const e = q * u + t;
			M[e] === M[e + 1] && M[e] === M[e + u] && (w[M[e]] = 1);
		}
		let y = 0;
		for (let q = 0; q < g; q++) 0 === w[M[q]] && y++;
		let b = 0;
		for (const q of w) 0 === q && b++;
		const A = Math.max(1, Math.ceil(y / kt));
		let x = 0, k = 0, S = 0;
		const v = [];
		for (let q = 0; q < g; q++) {
			if (1 === w[M[q]] || S++ % A !== 0) continue;
			const t = q % u, e = (q - t) / u;
			v.length = 0;
			for (let o = -1; o <= 1; o++) for (let n = -1; n <= 1; n++) {
				const r = t + n, a = e + o;
				if ((0 !== n || 0 !== o) && r >= 0 && a >= 0 && r < u && a < d) {
					const t = M[a * u + r];
					t === M[q] || v.includes(t) || v.push(t);
				}
			}
			const n = Ot(m[M[q]], v, m);
			void 0 !== n && (x++, n && k++);
		}
		let F = 0, z = 0;
		for (let q = 0; q < d; q++) for (let t = 0; t < u; t++) {
			const e = q * u + t, n = m[M[e]];
			t + 1 < u && M[e + 1] !== M[e] && (F++, Lt(n, m[M[e + 1]]) < St && z++), q + 1 < d && M[e + u] !== M[e] && (F++, Lt(n, m[M[e + u]]) < St && z++);
		}
		const R = new Uint8Array(g), C = new Int32Array(g);
		let I = 0, U = 0;
		for (let q = 0; q < g; q++) {
			if (1 === R[q]) continue;
			I++;
			const t = M[q];
			let e = 0, n = 0;
			for (C[n++] = q, R[q] = 1; n > 0;) {
				const o = C[--n];
				e++;
				const r = o % u;
				r > 0 && (n = Dt(o - 1, t, M, R, C, n)), r + 1 < u && (n = Dt(o + 1, t, M, R, C, n)), o >= u && (n = Dt(o - u, t, M, R, C, n)), o + u < g && (n = Dt(o + u, t, M, R, C, n));
			}
			e <= xt && (U += e);
		}
		return {
			pixelScale: f,
			gridColors: m.length,
			gridRimColors: b,
			blendRimShare: 0 === x ? 0 : k / Math.max(x, Et * g),
			softStepShare: 0 === F ? 0 : z / F,
			fineRegionShare: U / g,
			meanRegionArea: g / I
		};
	}(t);
	let Qt = 0;
	Math.ceil(e / Vt.pixelScale) * Math.ceil(o / Vt.pixelScale) <= 16384 && (Qt += .45), jt && (Qt += .4), it < .02 && (Qt += .15), Qt = g(Qt, 0, 1);
	const Gt = function(t) {
		const { width: e, height: n, data: o } = t, r = Math.min(e, $t), a = Math.min(n, $t);
		let s = t;
		if (r < e || a < n) {
			const t = Math.floor((e - r) / 2), i = Math.floor((n - a) / 2), l = new Uint8ClampedArray(r * a * 4);
			for (let n = 0; n < a; n++) {
				const a = 4 * ((i + n) * e + t);
				l.set(o.subarray(a, a + 4 * r), n * r * 4);
			}
			s = {
				width: r,
				height: a,
				data: l
			};
		}
		return function(t, e, n) {
			if (e < 10 || n < 10 || t.length < e * n * 3) return { ...N };
			const o = function(t, e) {
				const n = new Float64Array(e);
				for (let o = 0; o < e; o++) n[o] = .2126 * t[3 * o] + .7152 * t[3 * o + 1] + .0722 * t[3 * o + 2];
				return n;
			}(t, e * n), r = {
				spreads: [],
				cores: [],
				spacings: []
			};
			for (let s = 0; s < n; s++) J(o.subarray(s * e, (s + 1) * e), o, e, n, !0, s, r);
			const a = new Float64Array(n);
			for (let s = 0; s < e; s++) {
				for (let t = 0; t < n; t++) a[t] = o[t * e + s];
				J(a, o, e, n, !1, s, r);
			}
			return function(t) {
				const e = t.cores.length;
				let n = 0;
				for (const f of t.cores) f <= .25 && n++;
				const o = 0 === e ? 0 : n / e, r = t.spreads.length;
				if (r < 16) return {
					...N,
					edges: r,
					cores: e,
					sharpFraction: o
				};
				let a = 1 / 0;
				if (t.spacings.length >= 16) {
					const e = Float64Array.from(t.spacings).toSorted();
					a = e[Math.floor(e.length / 10)];
				}
				let s = 0;
				for (const f of t.spreads) f > .3 && s++;
				const i = Float64Array.from(t.spreads).toSorted(), l = Math.min(Math.max(Math.ceil(.8 * r), 1), r);
				let c = 0;
				for (let f = 0; f < l; f++) c += i[f];
				const h = c / l;
				return {
					edges: r,
					softFraction: s / r,
					width: Math.sqrt((12 * h + 1) / 3),
					featureP10: a,
					cores: e,
					sharpFraction: o
				};
			}(r);
		}(function(t) {
			const e = function(t) {
				const e = t.width * t.height * 4, n = new Float32Array(e);
				for (let o = 0; o < e; o++) n[o] = L[t.data[o]];
				return {
					width: t.width,
					height: t.height,
					data: n
				};
			}(t), n = t.width * t.height;
			let o = !0;
			for (let a = 0; a < n; a++) if (255 !== t.data[4 * a + 3]) {
				o = !1;
				break;
			}
			let r = null;
			if (!o) {
				r = new Float32Array(n);
				for (let t = 0; t < n; t++) r[t] = e.data[4 * t + 3];
			}
			return {
				rgb: O(e),
				alpha: r
			};
		}(s).rgb, r, a).width;
	}(t), Kt = function(t, e) {
		return t.gridColors >= vt && t.gridColors <= Ft && !function(t) {
			return 2 * t.gridRimColors > t.gridColors && t.blendRimShare >= zt;
		}(t) && (e <= Rt || e <= Ct && function(t) {
			return t.meanRegionArea <= It && t.fineRegionShare >= Ut && t.gridRimColors * qt <= t.gridColors;
		}(t)) && t.softStepShare <= Pt && (t.meanRegionArea <= Tt || t.fineRegionShare >= Bt);
	}(Vt, Gt), Jt = Kt || Qt >= .7 ? function(t, e) {
		const { width: n, height: o, data: r } = t, a = /* @__PURE__ */ new Set();
		let s = -1, i = 0, l = new Int32Array(n), c = new Int32Array(n);
		for (let h = 0; h < o; h++) {
			for (let o = 0, f = h * n * 4; o < n; o++, f += 4) {
				const t = r[f + 3], n = ot(r[f], t) << 16 | ot(r[f + 1], t) << 8 | ot(r[f + 2], t);
				if (c[o] = n, n !== s && (s = n, a.size <= e && a.add(n)), o > 0 && h > 0) {
					const t = l[o - 1] === l[o] && c[o - 1] === n, e = l[o - 1] === c[o - 1] && l[o] === n;
					t || e || i++;
				}
			}
			const t = l;
			l = c, c = t;
		}
		return {
			colors: a.size,
			corners: i
		};
	}(t, Mt) : null;
	return {
		width: e,
		height: o,
		pixels: a,
		hasAlpha: A,
		distinctColors: h.size,
		rimColors: Wt,
		entropyBits: B,
		edgeDensity: st,
		microGradientDensity: it,
		flatDensity: lt,
		flatArea: ht,
		rampArea: dt,
		fineArea: gt,
		twoToneCoverage: W,
		photoScore: Nt,
		pixelArtScore: Qt,
		dominantHex: j,
		meanLightness: _,
		contrast: et,
		colorfulness: rt,
		coloredFraction: ct,
		minorTonesArea: Q,
		inkHex: Y.hex,
		paperHex: Z.hex,
		edgeWidth: Gt,
		...Vt,
		pixelGrid: Kt,
		pixelColors: Jt?.colors ?? 0,
		pixelCorners: Jt?.corners ?? 0,
		...ut(U)
	};
}
const at = 256, st = 3, it = .12, lt = 1024, ct = .25, ht = 12;
function ft(t) {
	return Math.min(255, Math.max(0, Math.floor(t * at)));
}
function ut(t) {
	const { L: e, a: n, b: o, rgb: r, lightHist: a, gw: s, gh: l } = t, c = s * l;
	if (0 === c) return {
		groundHex: "#ffffff",
		groundLightness: 1,
		groundChroma: 0,
		groundSpread: 0,
		groundShare: 0,
		markHex: "#ffffff",
		markLightness: 1,
		toneAxisResidual: 0,
		midToneShare: 0,
		midToneArea: 0
	};
	const h = at, f = new Float64Array(h);
	for (let i = 0; i < h; i++) {
		let t = 0;
		for (let e = -3; e <= st; e++) {
			const n = i + e;
			n >= 0 && n < h && (t += a[n]);
		}
		f[i] = t;
	}
	let u = 0;
	for (let i = 1; i < h; i++) f[i] > f[u] && (u = i);
	let d = u;
	for (; d > 0 && f[d] > f[u] / 2;) d--;
	let p = u;
	for (; p < 255 && f[p] > f[u] / 2;) p++;
	const m = Math.max(1, u - d, p - u) / h;
	let M = 0, w = 0;
	for (let i = -3; i <= st; i++) {
		const t = u + i;
		t >= 0 && t < h && (M += a[t], w += a[t] * (t + .5));
	}
	const y = w / M / h, b = y - Math.max(it, 4 * m);
	let A = 0, x = 0, k = 0, S = 0, v = 0, F = 0, z = 0, R = 0, C = 0;
	for (let i = 0; i < c; i++) {
		const t = e[i];
		Math.abs(t - y) <= m && (A += r[3 * i], x += r[3 * i + 1], k += r[3 * i + 2], S += t, v += n[i], F += o[i], z += Math.sqrt(n[i] * n[i] + o[i] * o[i]), R++), t < b && C++;
	}
	R = Math.max(1, R);
	const I = [
		S / R,
		v / R,
		F / R
	], U = i(Math.round(A / R), Math.round(x / R), Math.round(k / R));
	let q = U, P = I;
	if (C > 0) {
		const t = Math.ceil(C / 3);
		let s = 0, l = 0;
		for (; l + a[s] < t;) l += a[s++];
		const h = (t - l) / a[s];
		let f = 0, u = 0, d = 0, g = 0, p = 0, m = 0;
		for (let a = 0; a < c; a++) {
			const t = ft(e[a]);
			if (t > s) continue;
			const i = t < s ? 1 : h;
			f += i * r[3 * a], u += i * r[3 * a + 1], d += i * r[3 * a + 2], g += i * e[a], p += i * n[a], m += i * o[a];
		}
		q = i(Math.round(f / t), Math.round(u / t), Math.round(d / t)), P = [
			g / t,
			p / t,
			m / t
		];
	}
	const T = [
		P[0] - I[0],
		P[1] - I[1],
		P[2] - I[2]
	], B = T[0] * T[0] + T[1] * T[1] + T[2] * T[2] || 1, E = new Uint32Array(lt);
	for (let i = 0; i < c; i++) {
		const t = e[i] - I[0], r = n[i] - I[1], a = o[i] - I[2], s = g((t * T[0] + r * T[1] + a * T[2]) / B, 0, 1), l = r - s * T[1], c = a - s * T[2], h = Math.sqrt(l * l + c * c);
		E[Math.min(1023, Math.floor(h / ct * lt))]++;
	}
	const H = Math.floor(.9 * (c - 1)) + 1;
	let D = 0;
	for (let i = E[0]; i < H; i += E[++D]);
	return {
		groundHex: U,
		groundLightness: y,
		groundChroma: z / R,
		groundSpread: m,
		groundShare: R / c,
		markHex: q,
		markLightness: P[0],
		toneAxisResidual: (D + .5) * ct / lt,
		...dt(t, y, C > 0 ? P[0] : y)
	};
}
function dt(t, e, n) {
	const { L: o, rgb: r, gw: a, gh: s } = t;
	if (n >= e) return {
		midToneShare: 0,
		midToneArea: 0
	};
	const i = e - .25 * (e - n), l = e - .75 * (e - n), c = new Uint8Array(a * s);
	let h = 0;
	for (let m = 0; m < a * s; m++) o[m] >= l && o[m] <= i && (c[m] = 1, h++);
	const f = a >> 1, u = s >> 1, d = new Float32Array(f * u * 3);
	for (let m = 0; m < u; m++) for (let t = 0; t < f; t++) {
		const e = 2 * m * a + 2 * t, n = 3 * (m * f + t);
		for (let t = 0; t < 3; t++) d[n + t] = (r[3 * e + t] + r[3 * (e + 1) + t] + r[3 * (e + a) + t] + r[3 * (e + a + 1) + t]) / 4;
	}
	const g = (t, e) => Math.abs(d[t] - d[e]) + Math.abs(d[t + 1] - d[e + 1]) + Math.abs(d[t + 2] - d[e + 2]);
	let p = 0;
	for (let m = 0; m < u; m++) for (let t = 0; t < f; t++) {
		const e = 3 * (m * f + t);
		if (!(t + 1 < f && g(e, e + 3) > ht || m + 1 < u && g(e, e + 3 * f) > ht)) for (let n = 0; n < 2; n++) for (let e = 0; e < 2; e++) {
			const o = 2 * t + e, r = 2 * m + n, i = r * a + o;
			1 !== c[i] || 0 !== o && 1 !== c[i - 1] || o + 1 !== a && 1 !== c[i + 1] || 0 !== r && 1 !== c[i - a] || r + 1 !== s && 1 !== c[i + a] || p++;
		}
	}
	return {
		midToneShare: h / (a * s),
		midToneArea: p / (a * s)
	};
}
function gt(t) {
	return t >> 21 << 6 | (t >> 13 & 7) << 3 | t >> 5 & 7;
}
function pt(t) {
	return h((t >> 16 & 255) / 255, (t >> 8 & 255) / 255, (255 & t) / 255);
}
function mt(t, e) {
	if (void 0 === e) return 0;
	let n = -1, o = 0;
	for (const [s, i] of t) gt(s) === e && (i > o || i === o && s < n) && (n = s, o = i);
	if (n < 0) return 0;
	const r = pt(n);
	let a = 0;
	for (const [s, i] of t) {
		if (gt(s) !== e || s === n) continue;
		const t = pt(s);
		u(r[0], r[1], r[2], t[0], t[1], t[2]) > 1.5 && (a += i);
	}
	return a;
}
const Mt = 4096, wt = 1024, yt = 8, bt = 32, At = 256, xt = 16, kt = 65536, St = 24, vt = 3, Ft = 192, zt = .4, Rt = .8, Ct = .86, It = 8, Ut = .3, qt = 4, Pt = .08, Tt = 64, Bt = .04, Et = .005;
function Ht(t, e) {
	for (; 0 !== e;) [t, e] = [e, t % e];
	return t;
}
function Dt(t, e, n, o, r, a) {
	return 1 === o[t] || n[t] !== e ? a : (o[t] = 1, r[a] = t, a + 1);
}
function Lt(t, e) {
	return Math.abs((t >> 16) - (e >> 16)) + Math.abs((t >> 8 & 255) - (e >> 8 & 255)) + Math.abs((255 & t) - (255 & e));
}
function Ot(t, e, n) {
	const o = t >> 16, r = t >> 8 & 255, a = 255 & t;
	let s = !1;
	for (let i = 0; i < e.length; i++) {
		const t = n[e[i]], l = t >> 16, c = t >> 8 & 255, h = 255 & t;
		for (let f = i + 1; f < e.length; f++) {
			const t = n[e[f]], i = (t >> 16) - l, u = (t >> 8 & 255) - c, d = (255 & t) - h, g = i * i + u * u + d * d;
			if (g < 1600) continue;
			s = !0;
			const p = ((o - l) * i + (r - c) * u + (a - h) * d) / g;
			if (p < .08 || p > .92) continue;
			const m = o - l - p * i, M = r - c - p * u, w = a - h - p * d;
			if (m * m + M * M + w * w <= 144) return !0;
		}
	}
	return !s && void 0;
}
const $t = 1024;
function Nt(t, e = rt(t)) {
	const r = [], s = e.distinctColors, l = (e) => function(t, e) {
		const { width: r, height: s, data: l } = t, c = r * s, f = p(e.k, 2, 64), d = p(e.quality, 1, 10), g = e.mask ? e.mask.data : null, m = "oklab" === e.colorSpace, w = new Int32Array(c), y = e.fixedPalette;
		if (null != y && y.length > 0) {
			const e = [];
			for (const t of y) {
				const n = a(t);
				null !== n && e.push(n);
			}
			if (e.length > 0) {
				const o = e.length, a = new Float32Array(3 * o), h = new Uint8Array(3 * o), f = [];
				for (let t = 0; t < o; t++) {
					const [o, r, s] = e[t];
					if (h[3 * t] = o, h[3 * t + 1] = r, h[3 * t + 2] = s, f.push(i(o, r, s)), m) {
						const [e, i, l] = n(o / 255, r / 255, s / 255);
						a[3 * t] = e, a[3 * t + 1] = i, a[3 * t + 2] = l;
					} else a[3 * t] = o / 255, a[3 * t + 1] = r / 255, a[3 * t + 2] = s / 255;
				}
				return {
					labels: {
						width: r,
						height: s,
						data: w,
						count: o
					},
					paletteHex: f,
					paletteRgb: h,
					counts: A(w, a, o, l, m ? M(t) : null, g, c, null, !1)
				};
			}
		}
		const b = /* @__PURE__ */ new Map();
		let k = 0, S = !1;
		for (let n = 0, o = 0; n < c; n++, o += 4) {
			if (null !== g) {
				if (0 === g[n]) continue;
				k++;
			}
			if (S) continue;
			const t = l[o] << 16 | l[o + 1] << 8 | l[o + 2], e = b.get(t);
			if (void 0 === e) {
				if (b.size === f) {
					if (S = !0, b.clear(), null === g) break;
					continue;
				}
				b.set(t, 1);
			} else b.set(t, e + 1);
		}
		if (null === g && (k = c), 0 === k) return w.fill(-1), {
			labels: {
				width: r,
				height: s,
				data: w,
				count: 0
			},
			paletteHex: [],
			paletteRgb: /* @__PURE__ */ new Uint8Array(0),
			counts: /* @__PURE__ */ new Uint32Array(0)
		};
		if (!S) {
			const t = b.size, e = new Int32Array(t), n = new Uint32Array(t), o = /* @__PURE__ */ new Map();
			let a = 0;
			for (const [r, s] of b) e[a] = r, n[a] = s, o.set(r, a), a++;
			const h = x(n, t), f = new Int32Array(t), u = new Uint8Array(3 * t), d = [], p = new Uint32Array(t);
			for (let r = 0; r < t; r++) {
				const t = h[r];
				f[t] = r;
				const o = e[t], a = o >> 16 & 255, s = o >> 8 & 255, l = 255 & o;
				u[3 * r] = a, u[3 * r + 1] = s, u[3 * r + 2] = l, d.push(i(a, s, l)), p[r] = n[t];
			}
			for (let r = 0, s = 0; r < c; r++, s += 4) {
				if (null !== g && 0 === g[r]) {
					w[r] = -1;
					continue;
				}
				const t = l[s] << 16 | l[s + 1] << 8 | l[s + 2];
				w[r] = f[o.get(t)];
			}
			return {
				labels: {
					width: r,
					height: s,
					data: w,
					count: t
				},
				paletteHex: d,
				paletteRgb: u,
				counts: p
			};
		}
		const v = m ? M(t) : null, F = function(t) {
			let e = t >>> 0;
			return () => {
				e = e + 1831565813 | 0;
				let t = Math.imul(e ^ e >>> 15, 1 | e);
				return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
			};
		}(e.seed), z = e.sampleMask ? e.sampleMask.data : null;
		let R = null, C = k;
		if (null !== z) {
			let t = 0;
			for (let e = 0; e < c; e++) null !== g && 0 === g[e] || 0 === z[e] || t++;
			if (t >= Math.max(f, 256)) {
				const e = new Int32Array(t);
				let n = 0;
				for (let t = 0; t < c; t++) null !== g && 0 === g[t] || 0 === z[t] || (e[n++] = t);
				R = e, C = t;
			}
		}
		const I = Math.min(C, 2e4 + 2e4 * d), U = new Int32Array(I);
		if (null !== R) if (C <= I) for (let n = 0; n < C; n++) U[n] = R[n];
		else for (let n = 0; n < I; n++) U[n] = R[F() * C | 0];
		else if (k <= I) {
			let t = 0;
			for (let e = 0; e < c; e++) null !== g && 0 === g[e] || (U[t++] = e);
		} else if (null === g) for (let n = 0; n < I; n++) U[n] = F() * c | 0;
		else {
			const t = new Int32Array(k);
			let e = 0;
			for (let n = 0; n < c; n++) 0 !== g[n] && (t[e++] = n);
			for (let n = 0; n < I; n++) U[n] = t[F() * k | 0];
		}
		const q = new Float32Array(3 * I);
		if (null !== v) for (let n = 0, o = 0; n < I; n++, o += 3) {
			const t = 3 * U[n];
			q[o] = v[t], q[o + 1] = v[t + 1], q[o + 2] = v[t + 2];
		}
		else for (let n = 0, o = 0; n < I; n++, o += 3) {
			const t = 4 * U[n];
			q[o] = l[t] / 255, q[o + 1] = l[t + 1] / 255, q[o + 2] = l[t + 2] / 255;
		}
		const P = new Float32Array(3 * f), T = new Float64Array(I).fill(1 / 0), B = 3 * (F() * I | 0);
		P[0] = q[B], P[1] = q[B + 1], P[2] = q[B + 2];
		for (let n = 1; n < f; n++) {
			const t = P[3 * (n - 1)], e = P[3 * (n - 1) + 1], o = P[3 * (n - 1) + 2];
			let r = 0;
			for (let n = 0, s = 0; n < I; n++, s += 3) {
				const a = q[s] - t, i = q[s + 1] - e, l = q[s + 2] - o, c = a * a + i * i + l * l;
				c < T[n] && (T[n] = c), r += T[n];
			}
			let a = I - 1;
			if (r > 0) {
				const t = F() * r;
				let e = 0;
				for (let n = 0; n < I; n++) if (e += T[n], e >= t) {
					a = n;
					break;
				}
			} else a = F() * I | 0;
			P[3 * n] = q[3 * a], P[3 * n + 1] = q[3 * a + 1], P[3 * n + 2] = q[3 * a + 2];
		}
		const E = 8 + 3 * d, H = new Float64Array(3 * f), D = new Uint32Array(f);
		for (let n = 0; n < E; n++) {
			H.fill(0), D.fill(0);
			for (let e = 0, n = 0; e < I; e++, n += 3) {
				const t = q[n], e = q[n + 1], o = q[n + 2];
				let r = 0, a = 1 / 0;
				for (let n = 0, i = 0; n < f; n++, i += 3) {
					const s = t - P[i], l = e - P[i + 1], c = o - P[i + 2], h = s * s + l * l + c * c;
					h < a && (a = h, r = n);
				}
				const s = 3 * r;
				H[s] += t, H[s + 1] += e, H[s + 2] += o, D[r]++;
			}
			let t = 0;
			for (let e = 0, n = 0; e < f; e++, n += 3) {
				if (0 === D[e]) continue;
				const o = 1 / D[e], r = H[n] * o, a = H[n + 1] * o, s = H[n + 2] * o, i = r - P[n], l = a - P[n + 1], c = s - P[n + 2], h = Math.sqrt(i * i + l * l + c * c);
				h > t && (t = h), P[n] = r, P[n + 1] = a, P[n + 2] = s;
			}
			if (t < 1e-4) break;
		}
		null !== R && null !== z && function(t, e, n, r, a, s, i, l) {
			let c = 0;
			for (let o = 0; o < l; o++) null !== s && 0 === s[o] || c++;
			const h = Math.max(16, .001 * c), f = (t, e) => {
				null !== a ? (e[0] = a[3 * t], e[1] = a[3 * t + 1], e[2] = a[3 * t + 2]) : (e[0] = r[4 * t] / 255, e[1] = r[4 * t + 1] / 255, e[2] = r[4 * t + 2] / 255);
			}, u = /* @__PURE__ */ new Float64Array(3), d = new Uint8Array(e);
			for (let o = 0; o < e; o++) d[o] = n[o] > 0 ? 1 : 0;
			let g = 0;
			const p = [
				0,
				0,
				0
			];
			if (null !== s) for (let o = 0; o < l; o++) 0 === s[o] && (p[0] += r[4 * o], p[1] += r[4 * o + 1], p[2] += r[4 * o + 2], g++);
			for (let m = 0; m < 4; m++) {
				const c = new Float64Array(3 * e);
				for (let n = 0; n < e; n++) if (null !== a) {
					const [e, r, a] = o(t[3 * n], t[3 * n + 1], t[3 * n + 2]);
					c[3 * n] = e, c[3 * n + 1] = r, c[3 * n + 2] = a;
				} else c[3 * n] = t[3 * n], c[3 * n + 1] = t[3 * n + 1], c[3 * n + 2] = t[3 * n + 2];
				const m = [];
				for (let t = 0; t < e; t++) d[t] && m.push(t);
				const M = [];
				for (const t of m) M.push(c[3 * t], c[3 * t + 1], c[3 * t + 2]);
				g > 0 && M.push(p[0] / g / 255, p[1] / g / 255, p[2] / g / 255);
				const w = M.length / 3, y = [], b = [];
				for (let e = 0; e < l; e++) {
					if (0 !== i[e] || null !== s && 0 === s[e]) continue;
					f(e, u);
					let n = 1 / 0;
					for (const e of m) {
						const o = u[0] - t[3 * e], r = u[1] - t[3 * e + 1], a = u[2] - t[3 * e + 2], s = o * o + r * r + a * a;
						s < n && (n = s);
					}
					if (n <= .0225) continue;
					const o = r[4 * e] / 255, a = r[4 * e + 1] / 255, l = r[4 * e + 2] / 255;
					let c = !1;
					for (let t = 0; t < w && !c; t++) for (let e = t + 1; e < w; e++) {
						const n = M[3 * e] - M[3 * t], r = M[3 * e + 1] - M[3 * t + 1], s = M[3 * e + 2] - M[3 * t + 2], i = n * n + r * r + s * s;
						if (i < 1e-9) continue;
						let h = ((o - M[3 * t]) * n + (a - M[3 * t + 1]) * r + (l - M[3 * t + 2]) * s) / i;
						h = h < 0 ? 0 : h > 1 ? 1 : h;
						const f = o - M[3 * t] - h * n, u = a - M[3 * t + 1] - h * r, d = l - M[3 * t + 2] - h * s;
						if (f * f + u * u + d * d < .0036) {
							c = !0;
							break;
						}
					}
					c || (y.push(e), b.push(n));
				}
				if (y.length < h) return;
				let A = -1;
				for (let t = 0; t < e; t++) if (!d[t]) {
					A = t;
					break;
				}
				if (A < 0) {
					let e = .0036;
					for (let o = 0; o < m.length; o++) for (let r = o + 1; r < m.length; r++) {
						const a = m[o], s = m[r], i = t[3 * a] - t[3 * s], l = t[3 * a + 1] - t[3 * s + 1], c = t[3 * a + 2] - t[3 * s + 2], h = i * i + l * l + c * c;
						h < e && (e = h, A = n[a] < n[s] ? a : s);
					}
				}
				if (A < 0) return;
				const x = y.map((t, e) => e).toSorted((t, e) => b[e] - b[t] || y[t] - y[e]), k = Math.max(1, x.length >> 2);
				let S = 0, v = 0, F = 0;
				for (let t = 0; t < k; t++) f(y[x[t]], u), S += u[0], v += u[1], F += u[2];
				t[3 * A] = S / k, t[3 * A + 1] = v / k, t[3 * A + 2] = F / k, d[A] = 1, n[A] = k;
			}
		}(P, f, D, l, v, g, z, c);
		const L = new Float64Array(3 * f);
		let O = A(w, P, f, l, v, g, c, L, m), $ = 0;
		const N = new Int32Array(f);
		for (let n = 0; n < f; n++) 0 !== O[n] ? (N[n] = $, P[3 * $] = P[3 * n], P[3 * $ + 1] = P[3 * n + 1], P[3 * $ + 2] = P[3 * n + 2], L[3 * $] = L[3 * n], L[3 * $ + 1] = L[3 * n + 1], L[3 * $ + 2] = L[3 * n + 2], O[$] = O[n], $++) : N[n] = -1;
		if ($ < f) {
			for (let t = 0; t < c; t++) w[t] >= 0 && (w[t] = N[w[t]]);
			O = O.slice(0, $);
		}
		if (!0 === e.autoK && $ > 1) {
			const t = new Float64Array(3 * $), e = new Float64Array(3 * $), o = (e) => {
				if (m) t[3 * e] = P[3 * e], t[3 * e + 1] = P[3 * e + 1], t[3 * e + 2] = P[3 * e + 2];
				else {
					const [o, r, a] = n(P[3 * e], P[3 * e + 1], P[3 * e + 2]);
					t[3 * e] = o, t[3 * e + 1] = r, t[3 * e + 2] = a;
				}
			}, r = (t) => {
				const n = 1 / O[t], [o, r, a] = h(L[3 * t] * n / 255, L[3 * t + 1] * n / 255, L[3 * t + 2] * n / 255);
				e[3 * t] = o, e[3 * t + 1] = r, e[3 * t + 2] = a;
			};
			for (let n = 0; n < $; n++) o(n), r(n);
			const a = new Uint8Array($).fill(1), s = new Int32Array($);
			for (let n = 0; n < $; n++) s[n] = n;
			const i = 9e-4, l = (t, e) => {
				const n = O[t], i = O[e], l = n + i;
				P[3 * t] = (P[3 * t] * n + P[3 * e] * i) / l, P[3 * t + 1] = (P[3 * t + 1] * n + P[3 * e + 1] * i) / l, P[3 * t + 2] = (P[3 * t + 2] * n + P[3 * e + 2] * i) / l, L[3 * t] += L[3 * e], L[3 * t + 1] += L[3 * e + 1], L[3 * t + 2] += L[3 * e + 2], O[t] = l, a[e] = 0, s[e] = t, o(t), r(t);
			};
			for (;;) {
				let e = -1, n = -1, o = 1 / 0;
				for (let r = 0; r < $; r++) if (0 !== a[r]) for (let s = r + 1; s < $; s++) {
					if (0 === a[s]) continue;
					const i = t[3 * r] - t[3 * s], l = t[3 * r + 1] - t[3 * s + 1], c = t[3 * r + 2] - t[3 * s + 2], h = i * i + l * l + c * c;
					h < o && (o = h, e = r, n = s);
				}
				if (e < 0 || o >= i) break;
				l(e, n);
			}
			for (;;) {
				let t = -1, n = -1, o = 1 / 0;
				for (let r = 0; r < $; r++) if (0 !== a[r]) for (let s = r + 1; s < $; s++) {
					if (0 === a[s]) continue;
					const i = u(e[3 * r], e[3 * r + 1], e[3 * r + 2], e[3 * s], e[3 * s + 1], e[3 * s + 2]);
					i < o && (o = i, t = r, n = s);
				}
				if (t < 0 || o >= 1.5) break;
				l(t, n);
			}
			const f = new Int32Array($);
			let d = 0;
			for (let n = 0; n < $; n++) 0 !== a[n] && (f[n] = d, P[3 * d] = P[3 * n], P[3 * d + 1] = P[3 * n + 1], P[3 * d + 2] = P[3 * n + 2], L[3 * d] = L[3 * n], L[3 * d + 1] = L[3 * n + 1], L[3 * d + 2] = L[3 * n + 2], O[d] = O[n], d++);
			if (d < $) {
				const t = new Int32Array($);
				for (let e = 0; e < $; e++) {
					let n = e;
					for (; s[n] !== n;) n = s[n];
					t[e] = f[n];
				}
				for (let e = 0; e < c; e++) w[e] >= 0 && (w[e] = t[w[e]]);
				O = O.slice(0, d), $ = d;
			}
		}
		const W = x(O, $), j = new Int32Array($), V = new Uint8Array(3 * $), Q = [], G = new Uint32Array($);
		for (let n = 0; n < $; n++) {
			const t = W[n];
			j[t] = n;
			const e = 1 / O[t], o = Math.round(L[3 * t] * e), r = Math.round(L[3 * t + 1] * e), a = Math.round(L[3 * t + 2] * e);
			V[3 * n] = o, V[3 * n + 1] = r, V[3 * n + 2] = a, Q.push(i(o, r, a)), G[n] = O[t];
		}
		for (let n = 0; n < c; n++) w[n] >= 0 && (w[n] = j[w[n]]);
		return {
			labels: {
				width: r,
				height: s,
				data: w,
				count: $
			},
			paletteHex: Q,
			paletteRgb: V,
			counts: G
		};
	}(t, {
		k: e,
		colorSpace: "oklab",
		quality: 4,
		seed: 1374496523,
		autoK: !0
	}).paletteHex;
	s >= 2 && s <= 32 && r.push({
		id: "exact",
		label: `Exact (${s})`,
		colors: l(Math.min(32, s)),
		description: "Every color the image actually uses."
	});
	const c = l(s <= 12 ? Math.max(2, Math.min(12, s)) : 12);
	if (r.push({
		id: "balanced",
		label: `Balanced (${c.length})`,
		colors: c,
		description: "Perceptual clustering at a comfortable size."
	}), s > 8) {
		const t = l(6);
		r.push({
			id: "bold",
			label: `Bold (${t.length})`,
			colors: t,
			description: "Few strong tones — poster and print friendly."
		});
	}
	if (s > 64) {
		const t = l(24);
		r.push({
			id: "rich",
			label: `Rich (${t.length})`,
			colors: t,
			description: "Wide tonal coverage for detailed art."
		});
	}
	r.push({
		id: "vivid",
		label: `Vivid (${c.length})`,
		colors: Qt(c.map((t) => Wt(t, 1.45, 0))),
		description: "The balanced palette with the saturation pushed."
	}), r.push({
		id: "muted",
		label: `Muted (${c.length})`,
		colors: Qt(c.map((t) => Wt(t, .5, .06))),
		description: "Soft, pastel take on the image colors."
	});
	const f = function(t) {
		let e = null, o = -1;
		for (const r of t) {
			const t = a(r);
			if (!t) continue;
			const [, s, i] = n(t[0] / 255, t[1] / 255, t[2] / 255), l = Math.hypot(s, i);
			l > o && (o = l, e = r);
		}
		return e;
	}(e.dominantHex) ?? "#1a1a2e";
	r.push({
		id: "duotone",
		label: "Duotone",
		colors: jt(f, 4),
		description: "One ink over paper — riso / screen-print look."
	}), r.push({
		id: "mono",
		label: "Mono (6)",
		colors: Vt(6),
		description: "Neutral grayscale ramp."
	});
	const d = /* @__PURE__ */ new Set();
	return r.filter((t) => {
		if (t.colors.length < 2) return !1;
		const e = t.colors.join(",");
		return !d.has(e) && (d.add(e), !0);
	});
}
function Wt(t, e, o) {
	const r = a(t);
	if (!r) return t;
	const [s, i, c] = n(r[0] / 255, r[1] / 255, r[2] / 255);
	return l(g(s * (1 - o) + o, 0, 1), i * e, c * e);
}
function jt(t, e) {
	const o = a(t) ?? [
		26,
		26,
		46
	], [r, s, i] = n(o[0] / 255, o[1] / 255, o[2] / 255), c = Math.min(r, .45), h = [];
	for (let n = 0; n < e; n++) {
		const t = n / (e - 1), o = c + (.97 - c) * t, r = 1 - .85 * t;
		h.push(l(o, s * r, i * r));
	}
	return Qt(h);
}
function Vt(t) {
	const e = [];
	for (let n = 0; n < t; n++) e.push(l(.12 + n / (t - 1) * .84, 0, 0));
	return e;
}
function Qt(t) {
	return [...new Set(t)];
}
const Gt = 1e6, Kt = Math.sqrt(Math.PI / 2) / 6;
function Jt(t) {
	const e = function(t) {
		const { data: e, width: n } = t, { x0: o, y0: r, w: a, h: s } = function(t, e) {
			if (t * e <= Gt) return {
				x0: 0,
				y0: 0,
				w: t,
				h: e
			};
			const n = Math.sqrt(Gt / (t * e)), o = Math.max(16, Math.floor(t * n)), r = Math.max(16, Math.floor(e * n));
			return {
				x0: t - o >> 1,
				y0: e - r >> 1,
				w: o,
				h: r
			};
		}(t.width, t.height), i = new Float32Array(a * s), l = /* @__PURE__ */ new Set();
		let c = 0, h = 0;
		for (let A = 0; A < s; A++) {
			const t = (r + A) * n + o, f = A * a;
			for (let o = 0; o < a; o++) {
				const r = 4 * (t + o), u = e[r], d = e[r + 1], g = e[r + 2];
				if (i[f + o] = .299 * u + .587 * d + .114 * g, l.size < 4096 && l.add(u << 16 | d << 8 | g), o + 1 < a && A + 1 < s) {
					h++;
					const t = r + 4, o = r + 4 * n;
					u === e[t] && d === e[t + 1] && g === e[t + 2] && u === e[o] && d === e[o + 1] && g === e[o + 2] && c++;
				}
			}
		}
		const f = function(t, e, n) {
			if (e < 3 || n < 3) return 0;
			let o = 0;
			for (let r = 1; r < n - 1; r++) {
				const n = (r - 1) * e, a = r * e, s = (r + 1) * e;
				for (let r = 1; r < e - 1; r++) {
					const e = t[n + r - 1] - 2 * t[n + r] + t[n + r + 1] - 2 * t[a + r - 1] + 4 * t[a + r] - 2 * t[a + r + 1] + t[s + r - 1] - 2 * t[s + r] + t[s + r + 1];
					o += Math.abs(e);
				}
			}
			return Kt * o / ((e - 2) * (n - 2));
		}(i, a, s), { sharpness: u, lumaVar: d } = function(t, e, n) {
			let o = 0, r = 0, a = 0;
			for (let f = 1; f < n - 1; f++) {
				const n = (f - 1) * e, s = f * e, i = (f + 1) * e;
				for (let l = 1; l < e - 1; l++) {
					const e = t[n + l] + t[i + l] + t[s + l - 1] + t[s + l + 1] - 4 * t[s + l];
					o += e, r += e * e, a++;
				}
			}
			const s = a > 0 ? Math.max(0, r / a - (o / a) ** 2) : 0;
			let i = 0, l = 0, c = 0;
			for (let f = 0; f < e * n; f++) i += t[f], l += t[f] * t[f], c++;
			const h = c > 0 ? Math.max(1, l / c - (i / c) ** 2) : 1;
			return {
				sharpness: s / h,
				lumaVar: h
			};
		}(i, a, s), { blockiness: g } = function(t, e, n) {
			const o = /* @__PURE__ */ new Float64Array(8), r = /* @__PURE__ */ new Float64Array(8);
			for (let i = 0; i < n; i++) {
				const n = i * e;
				for (let a = 1; a < e; a++) {
					const e = 7 & a;
					o[e] += Math.abs(t[n + a] - t[n + a - 1]), r[e]++;
				}
			}
			const a = /* @__PURE__ */ new Float64Array(8), s = /* @__PURE__ */ new Float64Array(8);
			for (let i = 1; i < n; i++) {
				const n = i * e, o = (i - 1) * e;
				for (let r = 0; r < e; r++) {
					const e = 7 & i;
					a[e] += Math.abs(t[n + r] - t[o + r]), s[e]++;
				}
			}
			return { blockiness: (Yt(o, r) + Yt(a, s)) / 2 };
		}(i, a, s), { edgeDensity: p, aaRimFraction: m, blurEdgeWidth: M, ringing: w } = function(t, e, n, o) {
			let r = 0, a = 0, s = 0, i = 0, l = 0, c = 0;
			const h = Math.max(4, .15 * Math.sqrt(o));
			for (let u = 0; u < n; u++) {
				const n = u * e;
				for (let o = 1; o < e - 1; o++) {
					if (Math.abs(t[n + o + 1] - t[n + o - 1]) / 2 <= 16) continue;
					r++;
					const f = Math.sign(t[n + o + 1] - t[n + o - 1]);
					let u = o;
					for (; u > 0 && Math.sign(t[n + u] - t[n + u - 1]) === f;) u--;
					let d = o;
					for (; d < e - 1 && Math.sign(t[n + d + 1] - t[n + d]) === f;) d++;
					const g = d - u;
					if (a++, s += g, g <= 2 && i++, d + 2 < e) {
						const e = t[n + d], o = t[n + d + 2];
						c++, 0 !== f && f * (o - e) < -h && l++;
					}
				}
			}
			const f = e * n;
			return {
				edgeDensity: f > 0 ? r / f : 0,
				aaRimFraction: f > 0 ? i / f : 0,
				blurEdgeWidth: a > 0 ? s / a : 0,
				ringing: c > 0 ? l / c : 0
			};
		}(i, a, s, d), y = Zt(i, a, s), b = function(t, e, n) {
			const o = e >> 1, r = n >> 1, a = new Float32Array(Math.max(1, o * r));
			for (let s = 0; s < r; s++) {
				const n = 2 * s * e, r = n + e, i = s * o;
				for (let e = 0; e < o; e++) {
					const o = 2 * e;
					a[i + e] = (t[n + o] + t[n + o + 1] + t[r + o] + t[r + o + 1]) / 4;
				}
			}
			return {
				plane: a,
				w: o,
				h: r
			};
		}(i, a, s);
		return {
			noiseSigma: f,
			blurEdgeWidth: M,
			sharpness: u,
			blockiness: g,
			ringing: w,
			aaRimFraction: m,
			dither: y,
			ditherCoarse: Zt(b.plane, b.w, b.h),
			upscaleFactor: _t(i, a, s),
			edgeDensity: p,
			flatFraction: h > 0 ? c / h : 0,
			distinctColors: l.size,
			analyzedSize: Math.max(a, s)
		};
	}(t), { class: n, confidence: o } = function(t) {
		if (t.distinctColors <= 64 && t.noiseSigma < te && t.blockiness < ee && (t.upscaleFactor > 1 || t.analyzedSize <= 128)) return {
			class: "pixel-art",
			confidence: .7
		};
		const e = t.noiseSigma / te, n = t.blockiness / ee, o = t.blurEdgeWidth / ne, r = t.dither / oe, a = t.dither >= re && t.dither >= ae * t.ditherCoarse, s = Math.max(r, a ? t.dither / re : 0);
		return s >= 1 && t.distinctColors <= 512 ? {
			class: "screenshot",
			confidence: se(s, [n, o])
		} : e >= 1 && t.distinctColors > 512 && t.blockiness < ee ? t.flatFraction > .12 && t.blurEdgeWidth > .7 * ne ? {
			class: "scan",
			confidence: se(e, [n, o])
		} : {
			class: "noisy-photo",
			confidence: se(e, [n, r])
		} : t.distinctColors > 256 && n >= 1 ? {
			class: "compressed",
			confidence: se(n, [e, o])
		} : o >= 1 && t.sharpness < .5 ? {
			class: "blurred",
			confidence: se(o, [e, n])
		} : {
			class: "clean-vector",
			confidence: se(1, [
				e,
				n,
				o,
				r
			])
		};
	}(e);
	return {
		estimates: e,
		class: n,
		confidence: o,
		overrides: Xt(n, o)
	};
}
function Xt(t, e) {
	return e >= .6 ? function(t) {
		switch (t) {
			case "compressed": return {
				denoise: "bilateral",
				autoPaletteSize: !0
			};
			case "screenshot": return {
				dissolveBands: 1,
				minRegionArea: 8,
				autoPaletteSize: !0
			};
			case "noisy-photo":
			case "blurred":
			case "scan":
			case "clean-vector":
			case "pixel-art": return {};
		}
	}(t) : {};
}
function Yt(t, e) {
	let n = 0, o = 0;
	for (let a = 0; a < 8; a++) {
		const r = e[a] > 0 ? t[a] / e[a] : 0;
		r > n && (n = r), o += r;
	}
	const r = o / 8;
	return (n - r) / (r + .5);
}
function Zt(t, e, n) {
	if (e < 3 || n < 3) return 0;
	let o = 0, r = 0;
	for (let a = 0; a < n - 1; a++) {
		const s = a * e, i = (a + 1) * e;
		for (let l = 0; l < e - 1; l++) {
			const c = Math.abs(t[s + l] - t[s + l + 1] - t[i + l] + t[i + l + 1]), h = (t[s + l] + t[s + l + 1] + t[i + l] + t[i + l + 1]) / 4, f = l + 2 < e ? Math.abs(t[s + l + 2] - h) : 0, u = a + 2 < n ? Math.abs(t[(a + 2) * e + l] - h) : 0;
			f < 24 && u < 24 && (o += c, r++);
		}
	}
	return g((r > 0 ? o / r : 0) / 24, 0, 1);
}
function _t(t, e, n) {
	for (let o = 6; o >= 2; o--) {
		const r = new Float64Array(o);
		let a = 0;
		for (let i = 0; i < n; i++) {
			const n = i * e;
			for (let s = 1; s < e; s++) {
				const e = Math.abs(t[n + s] - t[n + s - 1]);
				e < 6 || (r[s % o] += e, a += e);
			}
		}
		if (a < 192) continue;
		let s = 0;
		for (let t = 0; t < o; t++) r[t] > s && (s = r[t]);
		if (s / a > .85) return o;
	}
	return 1;
}
const te = 3.2, ee = .18, ne = 3.2, oe = .7, re = .3, ae = 1.2;
function se(t, e) {
	return g(.5 + .5 * (t - (e.length > 0 ? Math.max(...e) : 0)), .3, .98);
}
(function(t) {
	const e = (e, n) => t.postMessage(e, n);
	t.addEventListener("message", (t) => {
		const n = t.data;
		try {
			const t = {
				width: n.width,
				height: n.height,
				data: new Uint8ClampedArray(n.buffer)
			};
			"suggestPalettes" === n.type ? e({
				type: "palettes",
				id: n.id,
				suggestions: Nt(t, n.analysis)
			}) : "inputProfile" === n.type && e({
				type: "profile",
				id: n.id,
				profile: Jt(t)
			});
		} catch (o) {
			e({
				type: "error",
				id: n.id,
				message: o instanceof Error ? o.message : String(o)
			});
		}
	});
})(self);
