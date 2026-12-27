function t(t) {
	return t <= .04045 ? t / 12.92 : Math.pow((t + .055) / 1.055, 2.4);
}
function n(t) {
	return t <= .0031308 ? 12.92 * t : 1.055 * Math.pow(t, 1 / 2.4) - .055;
}
function e(n, e, o) {
	const r = t(n), s = t(e), i = t(o), a = Math.cbrt(.4122214708 * r + .5363325363 * s + .0514459929 * i), l = Math.cbrt(.2119034982 * r + .6806995451 * s + .1073969566 * i), c = Math.cbrt(.0883024619 * r + .2817188376 * s + .6299787005 * i);
	return [
		.2104542553 * a + .793617785 * l - .0040720468 * c,
		1.9779984951 * a - 2.428592205 * l + .4505937099 * c,
		.0259040371 * a + .7827717662 * l - .808675766 * c
	];
}
function o(t, e, o) {
	const s = t + .3963377774 * e + .2158037573 * o, i = t - .1055613458 * e - .0638541728 * o, a = t - .0894841775 * e - 1.291485548 * o, l = s * s * s, c = i * i * i, h = a * a * a, f = -1.2684380046 * l + 2.6097574011 * c - .3413193965 * h, u = -.0041960863 * l - .7034186147 * c + 1.707614701 * h;
	return [
		r(n(4.0767416621 * l - 3.3077115913 * c + .2309699292 * h)),
		r(n(f)),
		r(n(u))
	];
}
function r(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
function s(t, n, e, o, r, s) {
	const i = t - o, a = n - r, l = e - s;
	return i * i + a * a + l * l;
}
function i(t, n, e, o, r, i) {
	return Math.sqrt(s(t, n, e, o, r, i));
}
function a(t) {
	const n = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t.trim());
	if (!n) return null;
	let e = n[1];
	return 3 === e.length && (e = e[0] + e[0] + e[1] + e[1] + e[2] + e[2]), [
		Number.parseInt(e.slice(0, 2), 16),
		Number.parseInt(e.slice(2, 4), 16),
		Number.parseInt(e.slice(4, 6), 16)
	];
}
function l(t) {
	return Math.max(0, Math.min(255, Math.round(t))).toString(16).padStart(2, "0");
}
function c(t, n, e) {
	return `#${l(t)}${l(n)}${l(e)}`;
}
function h(t, n, e) {
	const [r, s, i] = o(t, n, e);
	return c(255 * r, 255 * s, 255 * i);
}
function f(t, n, o) {
	return e(t / 255, n / 255, o / 255)[0];
}
function u(t) {
	return t > 216 / 24389 ? Math.cbrt(t) : 841 / 108 * t + 4 / 29;
}
function d(n, e, o) {
	const r = t(n), s = t(e), i = t(o), a = .2126729 * r + .7151522 * s + .072175 * i, l = (.0193339 * r + .119192 * s + .9503041 * i) / 1.08883, c = u((.4124564 * r + .3575761 * s + .1804375 * i) / .95047), h = u(a);
	return [
		116 * h - 16,
		500 * (c - h),
		200 * (h - u(l))
	];
}
const y = Math.PI / 180;
function p(t, n, e, o, r, s) {
	const i = ((Math.hypot(n, e) + Math.hypot(r, s)) / 2) ** 7, a = .5 * (1 - Math.sqrt(i / (i + 25 ** 7))), l = n * (1 + a), c = r * (1 + a), h = Math.hypot(l, e), f = Math.hypot(c, s), u = (t, n) => {
		if (0 === t && 0 === n) return 0;
		const e = Math.atan2(n, t) / y;
		return e < 0 ? e + 360 : e;
	}, d = u(l, e), p = u(c, s), g = o - t, m = f - h;
	let M = 0;
	h * f !== 0 && (M = p - d, M > 180 ? M -= 360 : M < -180 && (M += 360));
	const x = 2 * Math.sqrt(h * f) * Math.sin(M / 2 * y), w = (t + o) / 2, b = (h + f) / 2;
	let A = d + p;
	h * f !== 0 && (Math.abs(d - p) > 180 && (A += d + p < 360 ? 360 : -360), A /= 2);
	const k = 1 - .17 * Math.cos((A - 30) * y) + .24 * Math.cos(2 * A * y) + .32 * Math.cos((3 * A + 6) * y) - .2 * Math.cos((4 * A - 63) * y), v = 30 * Math.exp(-(((A - 275) / 25) ** 2)), F = b ** 7, I = 2 * Math.sqrt(F / (F + 25 ** 7)), N = 1 + .015 * (w - 50) ** 2 / Math.sqrt(20 + (w - 50) ** 2), S = 1 + .045 * b, P = 1 + .015 * b * k, C = -Math.sin(2 * v * y) * I, U = g / N, L = m / S, R = x / P;
	return Math.sqrt(U * U + L * L + R * R + C * L * R);
}
var g = class extends Error {
	constructor() {
		super("vectorization cancelled"), this.name = "CancelledError";
	}
};
function m(t) {
	const n = t.length;
	if (n < 6) return 0;
	let e = 0, o = t[n - 2], r = t[n - 1];
	for (let s = 0; s < n; s += 2) {
		const n = t[s], i = t[s + 1];
		e += o * i - n * r, o = n, r = i;
	}
	return e / 2;
}
function M(t) {
	let n = 0;
	for (let e = 2; e < t.length; e += 2) {
		const o = t[e] - t[e - 2], r = t[e + 1] - t[e - 1];
		n += Math.hypot(o, r);
	}
	return n;
}
function x(t, n, e, o, r, s) {
	const i = r - e, a = s - o, l = i * i + a * a;
	if (0 === l) return Math.hypot(t - e, n - o);
	let c = ((t - e) * i + (n - o) * a) / l;
	return c = c < 0 ? 0 : c > 1 ? 1 : c, Math.hypot(t - (e + c * i), n - (o + c * a));
}
function w(t, n, e, o, r, s) {
	const i = t - e, a = n - o, l = r - e, c = s - o, h = Math.hypot(i, a), f = Math.hypot(l, c);
	if (0 === h || 0 === f) return 180;
	let u = (i * l + a * c) / (h * f);
	return u = u < -1 ? -1 : u > 1 ? 1 : u, 180 * Math.acos(u) / Math.PI;
}
function b(t, n) {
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
function A(t, n, e, o) {
	return t.map((t) => {
		switch (t.type) {
			case "M":
			case "L": return {
				type: t.type,
				x: t.x * n + e,
				y: t.y * n + o
			};
			case "Q": return {
				type: "Q",
				x1: t.x1 * n + e,
				y1: t.y1 * n + o,
				x: t.x * n + e,
				y: t.y * n + o
			};
			case "C": return {
				type: "C",
				x1: t.x1 * n + e,
				y1: t.y1 * n + o,
				x2: t.x2 * n + e,
				y2: t.y2 * n + o,
				x: t.x * n + e,
				y: t.y * n + o
			};
			case "A": return {
				...t,
				rx: t.rx * n,
				ry: t.ry * n,
				x: t.x * n + e,
				y: t.y * n + o
			};
			case "Z": return t;
		}
	});
}
function k(t, n, e, o) {
	const r = t * e + n * o, s = Math.hypot(t, n) * Math.hypot(e, o);
	let i = Math.acos(Math.min(1, Math.max(-1, 0 === s ? 1 : r / s)));
	return t * o - n * e < 0 && (i = -i), i;
}
function v(t, n, e) {
	let o = Math.abs(e.rx), r = Math.abs(e.ry);
	if (0 === o || 0 === r) return null;
	const s = e.rotation * Math.PI / 180, i = Math.cos(s), a = Math.sin(s), l = (t - e.x) / 2, c = (n - e.y) / 2, h = i * l + a * c, f = -a * l + i * c, u = h * h / (o * o) + f * f / (r * r);
	if (u > 1) {
		const t = Math.sqrt(u);
		o *= t, r *= t;
	}
	const d = o * o * r * r - o * o * f * f - r * r * h * h, y = o * o * f * f + r * r * h * h;
	let p = y <= 0 ? 0 : Math.sqrt(Math.max(0, d) / y);
	e.largeArc === e.sweep && (p = -p);
	const g = p * (o * f) / r, m = r * h * -p / o, M = i * g - a * m + (t + e.x) / 2, x = a * g + i * m + (n + e.y) / 2, w = k(1, 0, (h - g) / o, (f - m) / r);
	let b = k((h - g) / o, (f - m) / r, (-h - g) / o, (-f - m) / r) % (2 * Math.PI);
	return !e.sweep && b > 0 && (b -= 2 * Math.PI), e.sweep && b < 0 && (b += 2 * Math.PI), {
		cx: M,
		cy: x,
		rx: o,
		ry: r,
		phi: s,
		theta1: w,
		dTheta: b
	};
}
const F = [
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
function I(t, n) {
	return {
		width: t,
		height: n,
		data: new Uint8Array(t * n)
	};
}
function N(t) {
	return {
		width: t.width,
		height: t.height,
		data: new Uint8ClampedArray(t.data)
	};
}
function S(t, n, e) {
	return t < n ? n : t > e ? e : t;
}
function P(t, n, e) {
	return S(Math.round(t), n, e);
}
function C(t, n) {
	return t > 0 ? (void 0 !== n && n > 0 ? n : t / 96 * 25.4) / t : 0;
}
function U() {
	return "undefined" != typeof performance ? performance.now() : Date.now();
}
const L = Object.freeze({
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
}), R = .5 / 255, $ = [
	4,
	-1,
	-1,
	-1,
	-1
];
function q(t, n, e) {
	if (n < 3 || e < 3 || t.length < n * e) return 1 / 255;
	const o = new Float32Array((n - 2) * (e - 2));
	let r = 0;
	for (let a = 1; a < e - 1; a++) for (let e = 1; e < n - 1; e++) {
		const s = a * n + e;
		o[r++] = Math.abs(4 * t[s] - t[s - 1] - t[s + 1] - t[s - n] - t[s + n]);
	}
	const s = function(t, n) {
		let e = 0, o = t.length - 1;
		for (; e < o;) {
			const r = t[e], s = t[e + o >>> 1], i = t[o], a = r < s ? s < i ? s : r < i ? i : r : r < i ? r : s < i ? i : s;
			let l = e, c = o;
			for (; l <= c;) {
				for (; t[l] < a;) l++;
				for (; t[c] > a;) c--;
				if (l <= c) {
					const n = t[l];
					t[l] = t[c], t[c] = n, l++, c--;
				}
			}
			if (n <= c) o = c;
			else {
				if (!(n >= l)) return t[n];
				e = l;
			}
		}
		return t[n];
	}(o, Math.floor(.1 * o.length));
	let i = 0;
	for (const a of $) i += a * a;
	return Math.max(s / .12566 / Math.sqrt(i), R);
}
function z(t, n) {
	return t < 0 ? 0 : t > n ? n : t;
}
function T(t, n) {
	const e = t / n, o = Math.ceil(e) + 1, r = new Int32Array(n), s = new Int32Array(n), i = new Float64Array(n * o);
	for (let a = 0; a < n; a++) {
		const n = a * e, l = (a + 1) * e, c = Math.floor(n), h = Math.min(t, Math.ceil(l));
		r[a] = c;
		let f = 0, u = 0;
		for (let t = c; t < h; t++) {
			const e = Math.min(t + 1, l) - Math.max(t, n), r = e > 0 ? e : 0;
			i[a * o + f] = r, u += r, f++;
		}
		if (s[a] = f, u > 0) {
			const t = 1 / u;
			for (let n = 0; n < f; n++) i[a * o + n] *= t;
		}
	}
	return {
		start: r,
		count: s,
		weight: i,
		stride: o
	};
}
function E(t, n) {
	const { width: e, height: o, data: r } = t;
	if (n <= 0 || Math.max(e, o) <= n) return t;
	const s = n / Math.max(e, o), i = Math.max(1, Math.round(e * s)), a = Math.max(1, Math.round(o * s)), l = T(e, i), c = l.start, h = l.count, f = l.weight, u = l.stride, d = new Float32Array(i * o * 4);
	for (let w = 0; w < o; w++) {
		const t = w * e * 4, n = w * i * 4;
		for (let e = 0; e < i; e++) {
			const o = e * u, s = h[e], i = t + 4 * c[e];
			let a = 0, l = 0, y = 0, p = 0;
			for (let t = 0; t < s; t++) {
				const n = f[o + t], e = i + 4 * t;
				a += r[e] * n, l += r[e + 1] * n, y += r[e + 2] * n, p += r[e + 3] * n;
			}
			const g = n + 4 * e;
			d[g] = a, d[g + 1] = l, d[g + 2] = y, d[g + 3] = p;
		}
	}
	const y = T(o, a), p = y.start, g = y.count, m = y.weight, M = y.stride, x = new Uint8ClampedArray(i * a * 4);
	for (let w = 0; w < a; w++) {
		const t = w * M, n = g[w], e = w * i * 4;
		for (let o = 0; o < i; o++) {
			const r = 4 * o;
			let s = 0, a = 0, l = 0, c = 0;
			for (let e = 0; e < n; e++) {
				const n = m[t + e], o = (p[w] + e) * i * 4 + r;
				s += d[o] * n, a += d[o + 1] * n, l += d[o + 2] * n, c += d[o + 3] * n;
			}
			const h = e + r;
			x[h] = Math.round(s), x[h + 1] = Math.round(a), x[h + 2] = Math.round(l), x[h + 3] = Math.round(c);
		}
	}
	return {
		width: i,
		height: a,
		data: x
	};
}
function B(t) {
	const n = t * t, e = n * t;
	return [
		(2 * n - e - t) / 2,
		(3 * e - 5 * n + 2) / 2,
		(-3 * e + 4 * n + t) / 2,
		(e - n) / 2
	];
}
function j(t, n) {
	for (let e = 1; e < n; e++) {
		const n = t[e];
		let o = e - 1;
		for (; o >= 0 && t[o] > n;) t[o + 1] = t[o], o--;
		t[o + 1] = n;
	}
}
function O(t, n, e, o) {
	const { width: r, height: s, data: i } = t, a = new Uint8ClampedArray(i.length);
	for (let l = 0; l < i.length; l += 4) {
		const t = i[l + 3];
		if (255 === t) a[l] = i[l], a[l + 1] = i[l + 1], a[l + 2] = i[l + 2];
		else {
			const r = 255 - t;
			a[l] = Math.round((i[l] * t + n * r) / 255), a[l + 1] = Math.round((i[l + 1] * t + e * r) / 255), a[l + 2] = Math.round((i[l + 2] * t + o * r) / 255);
		}
		a[l + 3] = 255;
	}
	return {
		width: r,
		height: s,
		data: a
	};
}
function D(t, n, e = 1) {
	const { width: o, height: r, data: s } = t, i = o * r;
	let l;
	if ("custom" === n.background) l = "custom";
	else if ("transparent" === n.background) l = "transparent";
	else {
		l = "opaque";
		for (let t = 3; t < s.length; t += 4) if (s[t] < 250) {
			l = "transparent";
			break;
		}
	}
	if ("custom" === l) {
		const e = a(n.backgroundColor) ?? [
			255,
			255,
			255
		];
		return {
			image: O(t, e[0], e[1], e[2]),
			opaque: null,
			alpha: null
		};
	}
	const c = O(t, 255, 255, 255);
	if ("opaque" === l) return {
		image: c,
		opaque: null,
		alpha: null
	};
	const h = I(o, r), f = new Uint8Array(i), u = n.alphaThreshold;
	for (let a = 0, g = 3; a < i; a++, g += 4) f[a] = s[g];
	const d = function(t, n, e, o) {
		const r = new Uint8Array(t.length), s = (t, n) => n >= 8 && n < 250 && Math.abs(t - n) <= K, i = (t, n, e) => n >= t + K && e <= t - K || e >= t + K && n <= t - K, a = o * n;
		for (let l = 0; l < e; l++) {
			const c = l * n;
			for (let h = 0; h < n; h++) {
				const f = c + h, u = t[f];
				if (u < 8 || u >= 250) continue;
				const d = h >= o, y = h < n - o, p = l >= o, g = l < e - o, m = d && s(u, t[f - o]) || y && s(u, t[f + o]), M = p && s(u, t[f - a]) || g && s(u, t[f + a]), x = d && y && i(u, t[f - o], t[f + o]), w = p && g && i(u, t[f - a], t[f + a]);
				(m && !w || M && !x) && (r[f] = 1);
			}
		}
		return r;
	}(f, o, r, Math.max(1, Math.round(e)));
	let y = 0;
	for (let a = 0; a < i; a++) y += d[a];
	const p = y >= i * H;
	for (let a = 0; a < i; a++) h.data[a] = f[a] >= u || p && 1 === d[a] ? 1 : 0;
	return {
		image: c,
		opaque: h,
		alpha: f
	};
}
const K = 24, H = .05, X = (() => {
	const n = /* @__PURE__ */ new Float64Array(256);
	for (let e = 0; e < 256; e++) n[e] = t(e / 255);
	return n;
})();
function W(t) {
	const { width: n, height: e, data: o } = t, r = n * e, s = new Float32Array(3 * r);
	for (let i = 0, a = 0, l = 0; i < r; i++, a += 4, l += 3) {
		const t = X[o[a]], n = X[o[a + 1]], e = X[o[a + 2]], r = Math.cbrt(.4122214708 * t + .5363325363 * n + .0514459929 * e), i = Math.cbrt(.2119034982 * t + .6806995451 * n + .1073969566 * e), c = Math.cbrt(.0883024619 * t + .2817188376 * n + .6299787005 * e);
		s[l] = .2104542553 * r + .793617785 * i - .0040720468 * c, s[l + 1] = 1.9779984951 * r - 2.428592205 * i + .4505937099 * c, s[l + 2] = .0259040371 * r + .7827717662 * i - .808675766 * c;
	}
	return s;
}
const G = .88, Z = 1e-5, Q = 32, Y = .15, _ = 32768;
function V(t, n) {
	const e = t[n];
	if (e < 3) return null;
	const o = 1 / e, r = t[n + 1] * o, s = t[n + 2] * o, i = t[n + 3] * o - r * r, a = t[n + 4] * o - r * s, l = t[n + 5] * o - s * s, c = i * l - a * a;
	if (c <= 1e-9) return null;
	const h = l / c, f = -a / c, u = i / c;
	let d = 0, y = 0, p = 0;
	for (let v = 0; v < 3; v++) {
		const e = t[n + 6 + v] * o, i = t[n + 12 + 2 * v] * o - r * e, a = t[n + 13 + 2 * v] * o - s * e, l = h * i + f * a, c = f * i + u * a;
		d += l * l, y += l * c, p += c * c;
	}
	const g = d + p;
	if (g <= 1e-12) return null;
	const m = d * p - y * y, M = Math.sqrt(Math.max(0, g * g / 4 - m)), x = g / 2 + M, w = x / (x + (g / 2 - M));
	let b, A;
	Math.abs(y) > 1e-12 ? (b = x - p, A = y) : d >= p ? (b = 1, A = 0) : (b = 0, A = 1);
	const k = Math.hypot(b, A);
	return k < 1e-12 ? null : (b /= k, A /= k, {
		dx: b,
		dy: A,
		directionality: w
	});
}
function J(t) {
	if (t.length < 3) return 0;
	const n = t[0], e = t[t.length - 1];
	let o = e[0] - n[0], r = e[1] - n[1], s = e[2] - n[2];
	const i = Math.hypot(o, r, s);
	if (i < 1e-6) return 1;
	o /= i, r /= i, s /= i;
	let a = 0, l = 0;
	for (let h = 1; h < t.length; h++) {
		const n = (t[h][0] - t[h - 1][0]) * o + (t[h][1] - t[h - 1][1]) * r + (t[h][2] - t[h - 1][2]) * s;
		n >= 0 ? a += n : l -= n;
	}
	const c = a + l;
	return c > 1e-9 ? l / c : 0;
}
function tt(t, n, e) {
	const o = n.slice(), r = e.map((t) => t.slice());
	for (let s = 0; s < t; s++) {
		let n = s, e = Math.abs(o[s * t + s]);
		for (let r = s + 1; r < t; r++) {
			const i = Math.abs(o[r * t + s]);
			i > e && (e = i, n = r);
		}
		if (e < 1e-12) return null;
		if (n !== s) {
			for (let e = 0; e < t; e++) {
				const r = o[s * t + e];
				o[s * t + e] = o[n * t + e], o[n * t + e] = r;
			}
			for (const t of r) {
				const e = t[s];
				t[s] = t[n], t[n] = e;
			}
		}
		const i = o[s * t + s];
		for (let r = 0; r < t; r++) o[s * t + r] /= i;
		for (const t of r) t[s] /= i;
		for (let a = 0; a < t; a++) {
			if (a === s) continue;
			const n = o[a * t + s];
			if (0 !== n) {
				for (let e = 0; e < t; e++) o[a * t + e] -= n * o[s * t + e];
				for (const t of r) t[a] -= n * t[s];
			}
		}
	}
	return r;
}
function nt(t, n) {
	const e = t[n];
	if (e < 6) return null;
	const o = 1 / e, r = t[n + 1], s = t[n + 2], i = t[n + 3], a = t[n + 4], l = t[n + 5], c = i + l, h = t[n + 22] + 2 * t[n + 23] + t[n + 24], f = t[n + 18] + t[n + 20], u = t[n + 19] + t[n + 21], d = [
		h,
		f,
		u,
		c,
		f,
		i,
		a,
		r,
		u,
		a,
		l,
		s,
		c,
		r,
		s,
		e
	], y = [
		[
			t[n + 25],
			t[n + 12],
			t[n + 13],
			t[n + 6]
		],
		[
			t[n + 26],
			t[n + 14],
			t[n + 15],
			t[n + 7]
		],
		[
			t[n + 27],
			t[n + 16],
			t[n + 17],
			t[n + 8]
		]
	], p = tt(4, d, y);
	if (!p) return null;
	let g = 0, m = 0, M = 0, x = 0, w = 0;
	for (let N = 0; N < 3; N++) {
		const [e, r, s, i] = p[N];
		g += e * e, m += e * r, M += e * s;
		const a = y[N], l = t[n + 6 + N], c = t[n + 9 + N];
		x += Math.max(0, c - (e * a[0] + r * a[1] + s * a[2] + i * a[3])), w += c - l * l * o;
	}
	if (g < 1e-12) return null;
	if (w < 1e-9) return null;
	const b = -m / (2 * g), A = -M / (2 * g), k = r * o, v = s * o, F = Math.sqrt(Math.max(i * o - k * k, 1e-9)), I = Math.sqrt(Math.max(l * o - v * v, 1e-9));
	return Math.abs(b - k) > 1.4 * F + 1 || Math.abs(A - v) > 1.4 * I + 1 ? null : {
		cx: b,
		cy: A,
		misfit: x / w
	};
}
function et(t) {
	return null !== t && t.misfit <= .15;
}
function ot(t, n, e) {
	e.fill(0);
	for (const o of n) {
		const n = 28 * o;
		for (let o = 0; o < 28; o++) e[o] += t[n + o];
	}
}
function rt(t, n) {
	let e = 0, o = 0;
	for (const r of n) {
		const n = 28 * r, s = t[n];
		if (!(s <= 0)) {
			o += s;
			for (let o = 0; o < 3; o++) e += Math.max(0, t[n + 9 + o] - t[n + 6 + o] * t[n + 6 + o] / s);
		}
	}
	return o > 0 ? e / o : 0;
}
function st(t, n, e) {
	for (let o = 1; o < n.length; o++) if (n[o] >= e) {
		const r = n[o] - n[o - 1], s = r > 1e-9 ? (e - n[o - 1]) / r : 0;
		return t[o - 1] + (t[o] - t[o - 1]) * s;
	}
	return t[t.length - 1];
}
function it(t, n, e) {
	let o = 0, r = 0;
	const s = [0];
	for (const a of n) o += a, a > r && (r = a), s.push(o);
	if (o <= 0 || r > .5 * o) return -1;
	if (r > .04 && r > 4 * o / n.length) return -1;
	const i = t[t.length - 1] - t[0];
	return i < 1e-9 || (st(t, s, .9 * o) - st(t, s, .1 * o)) / i < e ? -1 : o;
}
function at(t, n, e) {
	const o = [0, t.length - 1];
	for (; o.length < 8;) {
		let r = n, s = -1, i = -1;
		for (let n = 0; n < o.length - 1; n++) {
			const a = o[n], l = o[n + 1], c = t[l] - t[a];
			for (let o = a + 1; o < l; o++) {
				const h = e(o, a, l, c > 1e-9 ? (t[o] - t[a]) / c : 0);
				h > r && (r = h, s = o, i = n + 1);
			}
		}
		if (s < 0) break;
		o.splice(i, 0, s);
	}
	return o;
}
function lt(t) {
	const n = t.length, e = [], o = [];
	for (let s = 0; s < n; s++) {
		let n = t[s], r = 1;
		for (; e.length > 0 && e[e.length - 1] > n;) {
			const t = e.pop(), s = o.pop();
			n = (n * r + t * s) / (r + s), r += s;
		}
		e.push(n), o.push(r);
	}
	let r = 0;
	for (let s = 0; s < e.length; s++) for (let n = 0; n < o[s]; n++) t[r++] = e[s];
}
function ct(t) {
	const n = Math.round(1e3 * Math.min(1, Math.max(0, t))) / 1e3;
	return n >= 1 ? void 0 : n;
}
function ht(t, n, e, o) {
	const r = t[e] - t[n];
	return Math.abs(r) > 1e-9 ? (o - t[n]) / r : 0;
}
function ft(t, n, e) {
	let o = -1, r = -1;
	for (let c = 0; c < Q; c++) {
		const s = t[c * n];
		s <= 0 || s < e || (o < 0 && (o = c), r = c);
	}
	if (o < 0) return null;
	const s = t.slice(), i = (t, e) => {
		for (let o = 0; o < n; o++) s[e * n + o] += s[t * n + o];
		s[t * n] = 0;
	};
	let a = o;
	for (; a > 0 && s[(a - 1) * n] > 0;) a--;
	let l = r;
	for (; l + 1 < Q && s[(l + 1) * n] > 0;) l++;
	for (let c = 0; c < a; c++) s[c * n] = 0;
	for (let c = l + 1; c < Q; c++) s[c * n] = 0;
	for (let c = a; c < o; c++) i(c, o);
	for (let c = r + 1; c <= l; c++) i(c, r);
	return {
		bins: s,
		first: o,
		last: r,
		lo: a / Q,
		hi: (l + 1) / Q
	};
}
function ut(t, n, e, r, s) {
	let a = 0;
	for (let o = 0; o < Q; o++) t[12 * o] > a && (a = t[12 * o]);
	const l = a * Y, f = ft(t, 12, l);
	if (!f) return null;
	const { bins: u, first: d, last: y, hi: p } = f, g = s ? 0 : f.lo, m = 1 / (p - g), M = [], x = [], w = [];
	for (let o = d; o <= y; o++) {
		const t = 12 * o, n = u[t];
		if (n < l || n <= 0) continue;
		const e = 1 / n;
		M.push((u[t + 11] * e - g) * m), x.push([
			u[t + 1] * e,
			u[t + 2] * e,
			u[t + 3] * e
		]), w.push(t);
	}
	const b = M.length;
	if (b < 3) return null;
	const A = x[0], k = x[b - 1];
	if (i(A[0], A[1], A[2], k[0], k[1], k[2]) < r) return null;
	const v = [];
	for (let o = 1; o < b; o++) {
		const t = x[o - 1], n = x[o];
		v.push(i(t[0], t[1], t[2], n[0], n[1], n[2]));
	}
	if (it(M, v, .33) < 0) return null;
	if (J(x) > e) return null;
	(function(t) {
		const n = t.length;
		if (n < 3) return;
		const e = t[0], o = t[n - 1], r = [
			o[0] - e[0],
			o[1] - e[1],
			o[2] - e[2]
		], s = Math.hypot(r[0], r[1], r[2]);
		if (s < 1e-9) return;
		r[0] /= s, r[1] /= s, r[2] /= s;
		const i = t.map((t) => (t[0] - e[0]) * r[0] + (t[1] - e[1]) * r[1] + (t[2] - e[2]) * r[2]), a = i.slice();
		lt(a);
		for (let l = 0; l < n; l++) {
			const n = a[l] - i[l];
			0 !== n && (t[l] = [
				t[l][0] + n * r[0],
				t[l][1] + n * r[1],
				t[l][2] + n * r[2]
			]);
		}
	})(x);
	const F = at(M, .01, (t, n, e, o) => {
		const r = x[n][0] + (x[e][0] - x[n][0]) * o, s = x[n][1] + (x[e][1] - x[n][1]) * o, a = x[n][2] + (x[e][2] - x[n][2]) * o;
		return i(x[t][0], x[t][1], x[t][2], r, s, a);
	});
	if (J(F.map((t) => x[t])) > e) return null;
	const I = new Float64Array(4 * b), N = new Float64Array(4 * b);
	for (let i = 0; i < b; i++) {
		const [t, n, e] = o(x[i][0], x[i][1], x[i][2]);
		I[4 * i] = M[i], I[4 * i + 1] = x[i][0], I[4 * i + 2] = x[i][1], I[4 * i + 3] = x[i][2], N[4 * i] = M[i], N[4 * i + 1] = t, N[4 * i + 2] = n, N[4 * i + 3] = e;
	}
	const S = F.length;
	let P = !1;
	const C = [];
	for (let o = 0; o < S; o++) {
		const t = F[o], e = w[t], r = u[e];
		let s = u[e + 7], i = M[t], a = x[t][0], l = x[t][1], f = x[t][2];
		const d = 0 === o && i > 0 ? 0 : o === S - 1 && i < 1 ? 1 : -1;
		if (d >= 0 && b > 1) {
			const n = 0 === o ? t + 1 : t - 1, e = ht(M, t, n, d);
			a += (x[n][0] - a) * e, l += (x[n][1] - l) * e, f += (x[n][2] - f) * e;
			const c = w[n];
			s = r * (s / r + (u[c + 7] / u[c] - s / r) * e), i = d;
		}
		const y = null === n.alpha || s >= r - 1e-9 ? void 0 : ct(s / r);
		if (void 0 === y) {
			C.push({
				offset: i,
				color: h(a, l, f)
			});
			continue;
		}
		P = !0;
		const p = u[e + 7], g = p > 1e-9 ? c(u[e + 8] / p, u[e + 9] / p, u[e + 10] / p) : h(a, l, f);
		C.push({
			offset: i,
			color: g,
			opacity: y
		});
	}
	return {
		stops: C,
		fineLab: I,
		fineRgb: N,
		translucent: P,
		lo: g,
		hi: p
	};
}
function dt(t, n, e, o, r, s) {
	let a = 0;
	for (let i = 0; i < Q; i++) t[6 * i] > a && (a = t[6 * i]);
	const l = a * Y, c = ft(t, 6, l);
	if (!c) return null;
	const { bins: h, first: f, last: u, hi: d } = c, y = s ? 0 : c.lo, p = 1 / (d - y), g = [], m = [], M = [];
	for (let i = f; i <= u; i++) {
		const t = 6 * i, n = h[t];
		n < l || n <= 0 || (g.push((h[t + 2] / n - y) * p), m.push(h[t + 1] / n), M.push([
			h[t + 3] / n,
			h[t + 4] / n,
			h[t + 5] / n
		]));
	}
	const x = g.length;
	if (x < 3) return null;
	if (Math.abs(m[x - 1] - m[0]) < o) return null;
	const w = M[0], b = M[x - 1];
	if (i(w[0], w[1], w[2], b[0], b[1], b[2]) < r) return null;
	const A = [];
	for (let i = 1; i < x; i++) A.push(Math.abs(m[i] - m[i - 1]));
	const k = it(g, A, 0);
	if (k < 0) return null;
	const v = m[x - 1] >= m[0] ? 1 : -1;
	let F = 0;
	for (let i = 1; i < x; i++) {
		const t = (m[i] - m[i - 1]) * v;
		t < 0 && (F -= t);
	}
	if (F / k > e) return null;
	if (v < 0) for (let i = 0; i < x; i++) m[i] = -m[i];
	if (lt(m), v < 0) for (let i = 0; i < x; i++) m[i] = -m[i];
	const I = at(g, .02, (t, n, e, o) => Math.abs(m[t] - (m[n] + (m[e] - m[n]) * o))), N = I.length, S = [];
	for (let i = 0; i < N; i++) {
		const t = I[i];
		let e = g[t], o = m[t];
		const r = 0 === i && e > 0 ? 0 : i === N - 1 && e < 1 ? 1 : -1;
		if (r >= 0 && x > 1) {
			const n = 0 === i ? t + 1 : t - 1;
			o += (m[n] - o) * ht(g, t, n, r), e = r;
		}
		const s = ct(o);
		S.push(void 0 === s ? {
			offset: e,
			color: n
		} : {
			offset: e,
			color: n,
			opacity: s
		});
	}
	const P = S[0], C = S[N - 1], U = (P.opacity ?? 1) <= (C.opacity ?? 1) ? P : C;
	return (U.opacity ?? 1) < .25 && (U.opacity = 0), {
		stops: S,
		lo: y,
		hi: d
	};
}
function yt(t, n, e) {
	const o = t.length / 4;
	if (n <= t[0] || 1 === o) return e[0] = t[1], e[1] = t[2], void (e[2] = t[3]);
	const r = 4 * (o - 1);
	if (n >= t[r]) return e[0] = t[r + 1], e[1] = t[r + 2], void (e[2] = t[r + 3]);
	let s = 1;
	for (; t[4 * s] < n;) s++;
	const i = 4 * (s - 1), a = 4 * s, l = t[a] - t[i], c = l > 1e-12 ? (n - t[i]) / l : 0;
	e[0] = t[i + 1] + (t[a + 1] - t[i + 1]) * c, e[1] = t[i + 2] + (t[a + 2] - t[i + 2]) * c, e[2] = t[i + 3] + (t[a + 3] - t[i + 3]) * c;
}
function pt(t, n, e) {
	const o = [];
	for (let r = 0; r < Q; r++) {
		const s = 6 * r;
		if (t[s] <= 0) continue;
		const i = t[s + 2] / t[s];
		i < n || i > e || o.push((i - n) / (e - n), Math.min(1, Math.max(0, t[s + 1] / t[s])));
	}
	return Float64Array.from(o);
}
function gt(t, n) {
	const e = t.length / 2;
	if (n <= t[0] || 1 === e) return t[1];
	if (n >= t[2 * (e - 1)]) return t[2 * (e - 1) + 1];
	let o = 1;
	for (; t[2 * o] < n;) o++;
	const r = 2 * (o - 1), s = t[2 * o] - t[r], i = s > 1e-12 ? (n - t[r]) / s : 0;
	return t[r + 1] + (t[2 * o + 1] - t[r + 1]) * i;
}
function mt(t, n, e) {
	let o;
	if ("linear" === t.kind) {
		const r = t.x2 - t.x1, s = t.y2 - t.y1, i = r * r + s * s;
		o = i > 1e-12 ? ((n - t.x1) * r + (e - t.y1) * s) / i : 0;
	} else o = t.r > 1e-12 ? Math.hypot(n - t.cx, e - t.cy) / t.r : 0;
	return o < 0 ? 0 : o > 1 ? 1 : o;
}
function Mt(t, n, e, o) {
	const r = 12 * wt(n), s = 3 * o, i = e.ok[s], a = e.ok[s + 1], l = e.ok[s + 2];
	if (t[r] += 1, t[r + 1] += i, t[r + 2] += a, t[r + 3] += l, t[r + 4] += i * i, t[r + 5] += a * a, t[r + 6] += l * l, t[r + 11] += n, null === e.alpha) return void (t[r + 7] += 1);
	const c = e.alpha[o] / 255, h = 4 * o, f = 255 * (1 - c);
	t[r + 7] += c, t[r + 8] += e.rgb[h] - f, t[r + 9] += e.rgb[h + 1] - f, t[r + 10] += e.rgb[h + 2] - f;
}
function xt(t, n, e, o, r) {
	const s = 6 * wt(n);
	t[s] += 1, t[s + 1] += e, t[s + 2] += n, t[s + 3] += o[r], t[s + 4] += o[r + 1], t[s + 5] += o[r + 2];
}
function wt(t) {
	const n = Math.floor(t * Q);
	return n < 0 ? 0 : n >= Q ? 31 : n;
}
function bt(n, e, o, r) {
	const s = t(n), i = t(e), a = t(o), l = Math.cbrt(.4122214708 * s + .5363325363 * i + .0514459929 * a), c = Math.cbrt(.2119034982 * s + .6806995451 * i + .1073969566 * a), h = Math.cbrt(.0883024619 * s + .2817188376 * i + .6299787005 * a);
	r[0] = .2104542553 * l + .793617785 * c - .0040720468 * h, r[1] = 1.9779984951 * l - 2.428592205 * c + .4505937099 * h, r[2] = .0259040371 * l + .7827717662 * c - .808675766 * h;
}
function At(t, n, e) {
	const o = t[n] - e[0], r = t[n + 1] - e[1], s = t[n + 2] - e[2];
	return o * o + r * r + s * s;
}
function kt(t, n) {
	let e = Math.max(1, Math.ceil(t / _));
	for (; e > 1 && 1 !== vt(e, n);) e++;
	return e;
}
function vt(t, n) {
	return 0 === n ? t : vt(n, t % n);
}
function Ft(t) {
	return {
		abs: 0,
		sse: 0,
		flatSse: 0,
		perMember: new Float64Array(t),
		perMemberFlat: new Float64Array(t),
		binN: new Float64Array(Q),
		binOutliers: new Float64Array(Q)
	};
}
function It(t, n, e, o, r) {
	t.abs += Math.sqrt(o);
	const s = .0064, i = wt(e);
	t.binN[i]++, o > s && t.binOutliers[i]++;
	const a = o > s ? s : o, l = r > s ? s : r;
	t.sse += a, t.flatSse += l, t.perMember[n] += a, t.perMemberFlat[n] += l;
}
function Nt(t, n, e) {
	if (t.abs / n > .045) return !1;
	if (t.flatSse <= 0 || 1 - t.sse / t.flatSse < .3) return !1;
	for (let r = 0; r < e.length; r++) {
		if (e[r] <= 0) continue;
		const n = t.perMemberFlat[r] / e[r];
		if (t.perMember[r] / e[r] > n + 25e-5 + .5 * n) return !1;
	}
	let o = 0;
	for (let r = 0; r < Q; r++) t.binN[r] > o && (o = t.binN[r]);
	for (let r = 0; r < Q; r++) if (!(t.binN[r] < o * Y) && t.binOutliers[r] > .2 * t.binN[r]) return !1;
	return !0;
}
function St(t, n) {
	const e = new Float64Array(3 * n.length);
	return n.forEach((n, o) => {
		const r = 28 * n, s = t[r];
		if (!(s <= 0)) for (let i = 0; i < 3; i++) e[3 * o + i] = t[r + 6 + i] / s;
	}), e;
}
function Pt(t, n, e, o) {
	const r = t[n] - e[3 * o], s = t[n + 1] - e[3 * o + 1], i = t[n + 2] - e[3 * o + 2];
	return r * r + s * s + i * i;
}
function Ct(t, n, e) {
	const { m: o, sacc: r, offset: s, bucket: i, width: a, ok: l } = t;
	ot(o, n, r);
	const c = r[0];
	if (c < 3) return null;
	if (rt(o, n) < Z) return null;
	const h = V(r, 0), f = nt(r, 0), u = null !== h && h.directionality >= G, d = et(f);
	if (!u && !d) return null;
	const y = u ? h.dx : 0, p = u ? h.dy : 0, g = d ? f.cx : 0, m = d ? f.cy : 0, M = kt(c, a);
	let x = 1 / 0, w = -1 / 0, b = 0;
	for (const G of n) for (let t = s[G], n = s[G + 1]; t < n; t += M) {
		const n = i[t], e = n % a + .5, o = (n - n % a) / a + .5;
		if (u) {
			const t = y * e + p * o;
			t < x && (x = t), t > w && (w = t);
		}
		if (d) {
			const t = Math.hypot(e - g, o - m);
			t > b && (b = t);
		}
	}
	const A = w - x, k = u && A > 1e-6, v = d && b > 1e-6;
	if (!k && !v) return null;
	const F = k ? /* @__PURE__ */ new Float64Array(384) : null, I = v ? /* @__PURE__ */ new Float64Array(384) : null;
	for (const G of n) for (let n = s[G], e = s[G + 1]; n < e; n += M) {
		const e = i[n], o = e % a + .5, r = (e - e % a) / a + .5;
		F && Mt(F, (y * o + p * r - x) / A, t, e), I && Mt(I, Math.hypot(o - g, r - m) / b, t, e);
	}
	const N = e ? t.minColorSpan : 0, S = F ? ut(F, t, t.maxBacktrack, N, !1) : null, P = I ? ut(I, t, 1, N, !0) : null;
	if (!S && !P) return null;
	const C = S ? S.lo : 0, U = S ? 1 / (S.hi - S.lo) : 1, L = P ? 1 / P.hi : 1, R = t.lab, $ = Ft(n.length), q = Ft(n.length), z = new Float64Array(n.length), T = St(o, n);
	let E = 0;
	const B = S ? /* @__PURE__ */ new Float64Array(544) : null, j = 1 / c, O = r[1] * j, D = r[2] * j, K = -p * O + y * D, H = r[3] * j - O * O, X = r[4] * j - O * D, W = r[5] * j - D * D, Y = Math.sqrt(Math.max(1e-9, p * p * H - 2 * y * p * X + y * y * W));
	for (let G = 0; G < n.length; G++) {
		const t = n[G];
		for (let n = s[t], e = s[t + 1]; n < e; n += M) {
			const t = i[n], e = t % a + .5, o = (t - t % a) / a + .5, r = 3 * t;
			z[G]++, E++;
			const s = Pt(l, r, T, G);
			if (S && B) {
				const t = Math.min(1, Math.max(0, ((y * e + p * o - x) / A - C) * U));
				yt(S.fineLab, t, R), It($, G, t, At(l, r, R), s);
				const n = (-p * e + y * o - K) / Y, i = 17 * wt(t), a = n * n;
				B[i] += 1, B[i + 1] += n, B[i + 2] += a, B[i + 3] += a * n, B[i + 4] += a * a;
				for (let e = 0; e < 3; e++) {
					const t = l[r + e] - R[e];
					B[i + 5 + 4 * e] += t, B[i + 6 + 4 * e] += n * t, B[i + 7 + 4 * e] += a * t, B[i + 8 + 4 * e] += t * t;
				}
			}
			if (P) {
				const t = Math.min(1, Math.hypot(e - g, o - m) / b * L);
				yt(P.fineLab, t, R), It(q, G, t, At(l, r, R), s);
			}
		}
	}
	let _ = null;
	const J = null !== B && function(t) {
		let n = 0, e = 0, o = 0;
		for (let r = 0; r < Q; r++) {
			const s = 17 * r, i = t[s];
			if (i < 12) continue;
			o += i;
			const a = [
				i,
				t[s + 1],
				t[s + 2],
				t[s + 1],
				t[s + 2],
				t[s + 3],
				t[s + 2],
				t[s + 3],
				t[s + 4]
			], l = [
				0,
				1,
				2
			].map((n) => [
				t[s + 5 + 4 * n],
				t[s + 6 + 4 * n],
				t[s + 7 + 4 * n]
			]), c = tt(3, a, l);
			for (let o = 0; o < 3; o++) {
				const r = l[o];
				if (e += t[s + 8 + 4 * o], !c) continue;
				const a = c[o][0] * r[0] + c[o][1] * r[1] + c[o][2] * r[2] - r[0] * r[0] / i;
				a > 0 && (n += a);
			}
		}
		return e <= 4e-4 * o ? 0 : e > 0 ? n / e : 0;
	}(B) <= .25;
	if (S && J && Nt($, E, z)) {
		const t = r[1] / c, n = r[2] / c, e = y * t + p * n, o = x + S.lo * A, s = x + S.hi * A;
		_ = {
			residual: $.abs / E,
			fineLab: S.fineLab,
			fineRgb: S.fineRgb,
			translucent: S.translucent,
			paint: {
				kind: "linear",
				x1: t + (o - e) * y,
				y1: n + (o - e) * p,
				x2: t + (s - e) * y,
				y2: n + (s - e) * p,
				stops: S.stops
			}
		};
	}
	return P && Nt(q, E, z) && (null === _ || q.abs < $.abs) && (_ = {
		residual: q.abs / E,
		fineLab: P.fineLab,
		fineRgb: P.fineRgb,
		translucent: P.translucent,
		paint: {
			kind: "radial",
			cx: g,
			cy: m,
			r: b * P.hi,
			stops: P.stops
		}
	}), _;
}
function Ut(t, n, e, o) {
	const { m: r, sacc: s, offset: i, bucket: a, width: l, ok: h, rgb: f, lab: u, sBc: d, sPx: y, sPy: p, sAl: g } = t;
	ot(r, n, s);
	const m = s[0];
	if (m < 6) return null;
	if (rt(r, n) < Z) return null;
	const M = e.paint, x = kt(m, l), w = 1 / 255;
	let b = 0, A = 0, k = 0, v = 0, F = 0, I = 0, N = 0, S = 0, P = 0, C = -1;
	const U = /* @__PURE__ */ new Float64Array(3);
	let L = 0;
	for (const c of n) for (let t = i[c], n = i[c + 1]; t < n; t += x) {
		const n = a[t], o = n % l + .5, r = (n - n % l) / l + .5;
		yt(e.fineRgb, mt(M, o, r), u), y[L] = o, p[L] = r, d[3 * L] = u[0], d[3 * L + 1] = u[1], d[3 * L + 2] = u[2], L++;
		const s = 4 * n, i = f[s] * w - u[0], c = f[s + 1] * w - u[1], h = f[s + 2] * w - u[2], g = i * i + c * c + h * h;
		g > C && (C = g, U[0] = f[s] * w, U[1] = f[s + 1] * w, U[2] = f[s + 2] * w);
		const m = g * (g - i * i), x = g * -i * c, R = g * -i * h, $ = g * (g - c * c), q = g * -c * h, z = g * (g - h * h);
		b += m, A += x, k += R, v += $, F += q, I += z, N += m * u[0] + x * u[1] + R * u[2], S += x * u[0] + $ * u[1] + q * u[2], P += R * u[0] + q * u[1] + z * u[2];
	}
	if (C <= 1e-9) return null;
	const R = b + v + I;
	if (R > 1e-18) {
		const t = .01 * R / 3, n = tt(3, [
			b + t,
			A,
			k,
			A,
			v + t,
			F,
			k,
			F,
			I + t
		], [[
			N + t * U[0],
			S + t * U[1],
			P + t * U[2]
		]]);
		n && (U[0] = n[0][0], U[1] = n[0][1], U[2] = n[0][2]);
	}
	const $ = (t) => {
		const n = U[0] - u[0], e = U[1] - u[1], o = U[2] - u[2], r = n * n + e * e + o * o;
		return r > 1e-9 ? ((f[t] * w - u[0]) * n + (f[t + 1] * w - u[1]) * e + (f[t + 2] * w - u[2]) * o) / r : 0;
	};
	for (let c = 0; c < 2; c++) {
		let t = 0;
		const e = [
			0,
			0,
			0
		];
		let o = 0;
		for (const r of n) for (let n = i[r], s = i[r + 1]; n < s; n += x) {
			const r = a[n];
			u[0] = d[3 * o], u[1] = d[3 * o + 1], u[2] = d[3 * o + 2], o++;
			const s = 4 * r, i = Math.min(1, Math.max(0, $(s)));
			t += i * i;
			for (let t = 0; t < 3; t++) e[t] += i * (f[s + t] * w - (1 - i) * u[t]);
		}
		if (t <= 1e-9) return null;
		for (let n = 0; n < 3; n++) U[n] = e[n] / t;
	}
	for (let c = 0; c < 3; c++) U[c] = U[c] < 0 ? 0 : U[c] > 1 ? 1 : U[c];
	const q = c(255 * U[0], 255 * U[1], 255 * U[2]), z = /* @__PURE__ */ new Float64Array(28);
	for (let c = 0; c < 6; c++) z[c] = s[c];
	for (let c = 18; c < 25; c++) z[c] = s[c];
	let T = 0;
	for (const c of n) for (let t = i[c], n = i[c + 1]; t < n; t += x) {
		const n = a[t], e = y[T], o = p[T];
		u[0] = d[3 * T], u[1] = d[3 * T + 1], u[2] = d[3 * T + 2];
		const r = $(4 * n);
		g[T] = r, T++, z[6] += r, z[9] += r * r, z[12] += r * e, z[13] += r * o, z[25] += r * (e * e + o * o);
	}
	if (x > 1) {
		const t = x;
		z[6] *= t, z[9] *= t, z[12] *= t, z[13] *= t, z[25] *= t;
	}
	const E = V(z, 0), B = nt(z, 0), j = null !== E && E.directionality >= G, O = et(B);
	if (!j && !O) return null;
	const D = j ? E.dx : 0, K = j ? E.dy : 0, H = O ? B.cx : 0, X = O ? B.cy : 0;
	let W = 1 / 0, Q = -1 / 0, Y = 0;
	for (let c = 0; c < L; c++) {
		const t = y[c], n = p[c];
		if (j) {
			const e = D * t + K * n;
			e < W && (W = e), e > Q && (Q = e);
		}
		if (O) {
			const e = Math.hypot(t - H, n - X);
			e > Y && (Y = e);
		}
	}
	const _ = Q - W, J = j && _ > 1e-6, st = O && Y > 1e-6;
	if (!J && !st) return null;
	const it = J ? /* @__PURE__ */ new Float64Array(192) : null, at = st ? /* @__PURE__ */ new Float64Array(192) : null;
	let lt = 0;
	for (const c of n) for (let t = i[c], n = i[c + 1]; t < n; t += x) {
		const n = a[t], e = y[lt], o = p[lt], r = g[lt];
		lt++, it && xt(it, (D * e + K * o - W) / _, r, h, 3 * n), at && xt(at, Math.hypot(e - H, o - X) / Y, r, h, 3 * n);
	}
	const ct = o ? .2 : 0, ht = o ? t.minColorSpan : 0, ft = it ? dt(it, q, t.maxBacktrack, ct, ht, !1) : null, ut = at ? dt(at, q, 1, ct, ht, !0) : null;
	if (!ft && !ut) return null;
	const Mt = ft?.stops ?? null, wt = ut?.stops ?? null, vt = it && ft ? pt(it, ft.lo, ft.hi) : null, Ct = at && ut ? pt(at, 0, ut.hi) : null, Ut = ft ? ft.lo : 0, Lt = ft ? 1 / (ft.hi - ft.lo) : 1, Rt = ut ? 1 / ut.hi : 1, $t = Ft(n.length), qt = Ft(n.length), zt = new Float64Array(n.length), Tt = St(r, n), Et = /* @__PURE__ */ new Float64Array(3);
	let Bt = 0;
	for (let c = 0; c < n.length; c++) {
		const t = n[c];
		for (let n = i[t], e = i[t + 1]; n < e; n += x) {
			const t = a[n], e = y[Bt], o = p[Bt];
			u[0] = d[3 * Bt], u[1] = d[3 * Bt + 1], u[2] = d[3 * Bt + 2], Bt++;
			const r = 3 * t;
			zt[c]++;
			const s = Pt(h, r, Tt, c);
			if (vt) {
				const t = Math.min(1, Math.max(0, ((D * e + K * o - W) / _ - Ut) * Lt)), n = gt(vt, t);
				bt(u[0] + n * (U[0] - u[0]), u[1] + n * (U[1] - u[1]), u[2] + n * (U[2] - u[2]), Et), It($t, c, t, At(h, r, Et), s);
			}
			if (Ct) {
				const t = Math.min(1, Math.hypot(e - H, o - X) / Y * Rt), n = gt(Ct, t);
				bt(u[0] + n * (U[0] - u[0]), u[1] + n * (U[1] - u[1]), u[2] + n * (U[2] - u[2]), Et), It(qt, c, t, At(h, r, Et), s);
			}
		}
	}
	const jt = /* @__PURE__ */ new Float64Array(0);
	let Ot = null;
	if (Mt && ft && Nt($t, L, zt)) {
		const t = s[1] / m, n = s[2] / m, e = D * t + K * n, o = W + ft.lo * _, r = W + ft.hi * _;
		Ot = {
			residual: $t.abs / L,
			fineLab: jt,
			fineRgb: jt,
			translucent: !0,
			paint: {
				kind: "linear",
				x1: t + (o - e) * D,
				y1: n + (o - e) * K,
				x2: t + (r - e) * D,
				y2: n + (r - e) * K,
				stops: Mt
			}
		};
	}
	return wt && ut && Nt(qt, L, zt) && (null === Ot || qt.abs < $t.abs) && (Ot = {
		residual: qt.abs / L,
		fineLab: jt,
		fineRgb: jt,
		translucent: !0,
		paint: {
			kind: "radial",
			cx: H,
			cy: X,
			r: Y * ut.hi,
			stops: wt
		}
	}), Ot;
}
var Lt = class {
	s = /* @__PURE__ */ new Float64Array(64);
	a = /* @__PURE__ */ new Int32Array(64);
	b = /* @__PURE__ */ new Int32Array(64);
	n = 0;
	outScore = 0;
	outA = 0;
	outB = 0;
	get size() {
		return this.n;
	}
	less(t, n) {
		return this.s[t] !== this.s[n] ? this.s[t] < this.s[n] : this.a[t] !== this.a[n] ? this.a[t] < this.a[n] : this.b[t] < this.b[n];
	}
	swap(t, n) {
		const e = this.s[t];
		this.s[t] = this.s[n], this.s[n] = e;
		const o = this.a[t];
		this.a[t] = this.a[n], this.a[n] = o;
		const r = this.b[t];
		this.b[t] = this.b[n], this.b[n] = r;
	}
	push(t, n, e) {
		if (this.n === this.s.length) {
			const t = 2 * this.n, n = new Float64Array(t);
			n.set(this.s), this.s = n;
			const e = new Int32Array(t);
			e.set(this.a), this.a = e;
			const o = new Int32Array(t);
			o.set(this.b), this.b = o;
		}
		let o = this.n++;
		for (this.s[o] = t, this.a[o] = n, this.b[o] = e; o > 0;) {
			const t = o - 1 >> 1;
			if (!this.less(o, t)) break;
			this.swap(o, t), o = t;
		}
	}
	pop() {
		this.outScore = this.s[0], this.outA = this.a[0], this.outB = this.b[0];
		const t = --this.n;
		this.s[0] = this.s[t], this.a[0] = this.a[t], this.b[0] = this.b[t];
		let n = 0;
		for (;;) {
			const t = 2 * n + 1, e = t + 1;
			let o = n;
			if (t < this.n && this.less(t, o) && (o = t), e < this.n && this.less(e, o) && (o = e), o === n) break;
			this.swap(n, o), n = o;
		}
	}
};
function Rt(t, n, e, o, r, s, i, a) {
	const l = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
	for (const A of e) {
		if (o[A] >= 0) continue;
		const n = /* @__PURE__ */ new Float64Array(28);
		for (let e = 0; e < 28; e++) n[e] = t[28 * A + e];
		c.set(A, {
			members: [A],
			acc: n,
			adj: /* @__PURE__ */ new Set()
		}), l.set(A, A);
	}
	for (const [A, k] of c) for (const t of k.members) for (const e of n[t]) {
		const t = l.get(e);
		void 0 !== t && t !== A && k.adj.add(t);
	}
	const h = /* @__PURE__ */ new Float64Array(28), f = [], u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map(), p = new Lt(), g = (t, n) => {
		f.length = 0;
		for (const e of t.members) f.push(e);
		for (const e of n.members) f.push(e);
	}, m = (t, n) => {
		let e = y.get(t);
		void 0 === e && (e = /* @__PURE__ */ new Set(), y.set(t, e)), e.add(n);
	}, M = (t, n) => {
		const e = c.get(t), o = c.get(n);
		for (let s = 0; s < 28; s++) h[s] = e.acc[s] + o.acc[s];
		g(e, o);
		const r = s(h, f);
		if (Number.isFinite(r)) {
			const e = t * a + n;
			u.set(e, r), m(t, e), m(n, e), p.push(r, t, n);
		}
	}, x = /* @__PURE__ */ new Set(), w = (t, n) => {
		if (n <= t) return;
		const e = t * a + n;
		x.has(e) || (x.add(e), M(t, n));
	};
	for (const [A, k] of c) {
		for (const t of k.adj) w(A, t);
		for (const t of k.adj) for (const n of c.get(t).adj) n !== A && w(A, n);
	}
	for (;;) {
		let t = -1, n = -1;
		for (; p.size > 0;) {
			p.pop();
			const e = p.outA, o = p.outB;
			if (!c.has(e) || !c.has(o)) continue;
			const r = e * a + o;
			if (d.has(r)) continue;
			const s = u.get(r);
			if (void 0 !== s && s === p.outScore) {
				if (g(c.get(e), c.get(o)), null !== i(f, !1)) {
					t = e, n = o;
					break;
				}
				d.add(r), u.delete(r);
			}
		}
		if (t < 0) break;
		const e = c.get(t), o = c.get(n), r = new Set(e.adj), s = /* @__PURE__ */ new Set(), h = y.get(t);
		if (h) for (const i of h) s.add(i);
		const m = y.get(n);
		if (m) for (const i of m) s.add(i);
		for (const i of s) u.delete(i), d.delete(i), y.get(Math.floor(i / a))?.delete(i), y.get(i % a)?.delete(i);
		y.delete(n);
		for (let i = 0; i < 28; i++) e.acc[i] += o.acc[i];
		for (const i of o.members) e.members.push(i), l.set(i, t);
		const x = [];
		e.adj.delete(n), o.adj.delete(t);
		for (const i of o.adj) {
			e.adj.has(i) || x.push(i), e.adj.add(i);
			const o = c.get(i);
			o.adj.delete(n), o.adj.add(t);
		}
		c.delete(n);
		const w = /* @__PURE__ */ new Set();
		for (const i of e.adj) {
			w.add(i);
			for (const n of c.get(i).adj) n !== t && w.add(n);
		}
		for (const i of w) M(t < i ? t : i, t < i ? i : t);
		if (x.length > 0) {
			for (const i of r) if (i !== n) for (const t of x) {
				const n = i < t ? i : t, e = i < t ? t : i, o = n * a + e;
				u.has(o) || d.has(o) || M(n, e);
			}
		}
	}
	const b = [];
	for (const [A, k] of c) {
		if (k.acc[0] < r) continue;
		const t = i(k.members, !0);
		if (t) {
			for (const t of k.members) o[t] = 1;
			b.push({
				members: k.members.slice(),
				rep: A,
				built: t
			});
		}
	}
	return b;
}
function $t(t, n, e) {
	const { width: o, height: r, count: s } = n, i = n.data;
	if (s < 1) return {
		gradients: new Array(s).fill(null),
		underlays: new Int32Array(s).fill(-1),
		labels: n,
		parentLabel: Int32Array.from({ length: s }, (t, n) => n)
	};
	const a = e?.detectMaxDimension ?? 0;
	if (a > 0 && Math.max(o, r) > a) return function(t, n, e, o) {
		const { width: r, height: s, data: i, count: a } = n, l = o / Math.max(r, s), c = Math.max(1, Math.round(r * l)), h = Math.max(1, Math.round(s * l)), f = E(t, o), u = function(t, n, e) {
			const { width: o, height: r, data: s } = t, i = new Int32Array(n * e);
			for (let a = 0; a < e; a++) {
				const t = Math.min(r - 1, a * r / e | 0);
				for (let e = 0; e < n; e++) i[a * n + e] = s[t * o + Math.min(o - 1, e * o / n | 0)];
			}
			return i;
		}(n, c, h), d = u.slice(), y = e?.alpha ? function(t, n, e, o, r) {
			const s = new Uint8Array(o * r);
			for (let i = 0; i < r; i++) {
				const a = Math.min(e - 1, i * e / r | 0);
				for (let e = 0; e < o; e++) s[i * o + e] = t[a * n + Math.min(n - 1, e * n / o | 0)];
			}
			return s;
		}(e.alpha, r, s, c, h) : void 0, p = $t(f, {
			width: c,
			height: h,
			data: u,
			count: a
		}, {
			...e,
			detectMaxDimension: 0,
			oklab: void 0,
			alpha: y
		}), g = new Int32Array(i.length), m = new Int32Array(i.length).fill(-1), M = new Int32Array(i.length), x = new Int32Array(i.length), w = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map();
		for (let N = 0; N < i.length; N++) {
			if (i[N] < 0) {
				g[N] = -1, m[N] = N;
				continue;
			}
			if (m[N] >= 0) continue;
			const t = i[N];
			let n = 0, e = 0;
			for (M[n++] = N, m[N] = N, w.clear(), b.clear(); n > 0;) {
				const o = M[--n];
				x[e++] = o;
				const a = o % r, l = (o - a) / r, f = Math.min(c - 1, a * c / r | 0), y = Math.min(h - 1, l * h / s | 0) * c + f, p = u[y];
				b.set(p, (b.get(p) ?? 0) + 1), d[y] === t && w.set(p, (w.get(p) ?? 0) + 1), a > 0 && i[o - 1] === t && m[o - 1] < 0 && (m[o - 1] = N, M[n++] = o - 1), a + 1 < r && i[o + 1] === t && m[o + 1] < 0 && (m[o + 1] = N, M[n++] = o + 1), o >= r && i[o - r] === t && m[o - r] < 0 && (m[o - r] = N, M[n++] = o - r), o + r < i.length && i[o + r] === t && m[o + r] < 0 && (m[o + r] = N, M[n++] = o + r);
			}
			const o = w.size > 0 ? w : b;
			let a = t, l = 0;
			for (const [r, s] of o) (s > l || s === l && r < a) && (l = s, a = r);
			for (let r = 0; r < e; r++) g[x[r]] = a;
		}
		i.set(g);
		const A = r / c, k = s / h, v = (A + k) / 2, F = p.gradients.map((t) => function(t, n, e, o) {
			return null === t ? t : "linear" === t.kind ? {
				...t,
				x1: t.x1 * n,
				y1: t.y1 * e,
				x2: t.x2 * n,
				y2: t.y2 * e
			} : {
				...t,
				cx: t.cx * n,
				cy: t.cy * e,
				r: t.r * o
			};
		}(t, A, k, v)), I = p.labels.count;
		return {
			gradients: F,
			underlays: p.underlays,
			labels: I === a ? n : {
				width: r,
				height: s,
				data: i,
				count: I
			},
			parentLabel: p.parentLabel
		};
	}(t, n, e, a);
	const l = e?.minArea ?? 0, c = e?.maxBacktrack ?? .15, h = e?.minColorSpan ?? .05, f = e?.oklab ?? W(t);
	let u = e?.alpha ?? null;
	if (null !== u) {
		let t = !1;
		for (let n = 0; n < i.length && !t; n++) t = i[n] >= 0 && u[n] < 255;
		t || (u = null);
	}
	const d = new Int32Array(i.length).fill(-1), y = [], p = new Int32Array(s).fill(-1), g = new Int32Array(i.length), m = new Int32Array(i.length);
	for (let E = 0; E < i.length; E++) {
		if (i[E] < 0 || d[E] >= 0) continue;
		const t = i[E], n = y.length;
		y.push(t);
		let e = 0, r = 0;
		for (g[e++] = E, d[E] = n; e > 0;) {
			const s = g[--e];
			m[r++] = s;
			const a = s % o;
			a > 0 && i[s - 1] === t && d[s - 1] < 0 && (d[s - 1] = n, g[e++] = s - 1), a + 1 < o && i[s + 1] === t && d[s + 1] < 0 && (d[s + 1] = n, g[e++] = s + 1), s >= o && i[s - o] === t && d[s - o] < 0 && (d[s - o] = n, g[e++] = s - o), s + o < i.length && i[s + o] === t && d[s + o] < 0 && (d[s + o] = n, g[e++] = s + o);
		}
		if (!(r >= 16)) if (p[t] < 0) p[t] = n;
		else {
			for (let n = 0; n < r; n++) d[m[n]] = p[t];
			y.pop();
		}
	}
	const M = y.length, x = new Float64Array(28 * M), w = new Uint32Array(M);
	for (let E = 0; E < r; E++) for (let t = 0; t < o; t++) {
		const n = E * o + t, e = d[n];
		if (e < 0) continue;
		w[e]++;
		const r = t + .5, s = E + .5, i = r * r, a = s * s, l = i + a, c = 3 * n, h = f[c], u = f[c + 1], y = f[c + 2], p = 28 * e;
		x[p] += 1, x[p + 1] += r, x[p + 2] += s, x[p + 3] += i, x[p + 4] += r * s, x[p + 5] += a, x[p + 6] += h, x[p + 7] += u, x[p + 8] += y, x[p + 9] += h * h, x[p + 10] += u * u, x[p + 11] += y * y, x[p + 12] += h * r, x[p + 13] += h * s, x[p + 14] += u * r, x[p + 15] += u * s, x[p + 16] += y * r, x[p + 17] += y * s, x[p + 18] += i * r, x[p + 19] += i * s, x[p + 20] += r * a, x[p + 21] += a * s, x[p + 22] += i * i, x[p + 23] += i * a, x[p + 24] += a * a, x[p + 25] += h * l, x[p + 26] += u * l, x[p + 27] += y * l;
	}
	const b = new Int32Array(M + 1);
	for (let E = 0; E < M; E++) b[E + 1] = b[E] + w[E];
	const A = new Int32Array(b[M]), k = b.slice(0, M);
	for (let E = 0; E < i.length; E++) {
		const t = d[E];
		t >= 0 && (A[k[t]++] = E);
	}
	const v = Array.from({ length: M }, () => /* @__PURE__ */ new Set());
	for (let E = 0; E < r; E++) for (let t = 0; t < o; t++) {
		const n = E * o + t, e = d[n];
		if (!(e < 0)) {
			if (t + 1 < o) {
				const t = d[n + 1];
				t >= 0 && t !== e && (v[e].add(t), v[t].add(e));
			}
			if (E + 1 < r) {
				const t = d[n + o];
				t >= 0 && t !== e && (v[e].add(t), v[t].add(e));
			}
		}
	}
	const F = v.map((t) => [...t].toSorted((t, n) => t - n)), I = [];
	for (let E = 0; E < M; E++) w[E] > 0 && p[y[E]] !== E && I.push(E);
	I.sort((t, n) => w[n] - w[t] || t - n);
	const N = {
		width: o,
		ok: f,
		rgb: t.data,
		alpha: u,
		m: x,
		offset: b,
		bucket: A,
		maxBacktrack: c,
		minColorSpan: h,
		sacc: /* @__PURE__ */ new Float64Array(28),
		lab: /* @__PURE__ */ new Float64Array(3),
		sBc: new Float64Array(3 * (_ + M)),
		sPx: new Float64Array(_ + M),
		sPy: new Float64Array(_ + M),
		sAl: new Float64Array(_ + M)
	}, S = /* @__PURE__ */ new Map(), P = (t, n) => {
		if (1 !== t.length || !n) return Ct(N, t, n);
		let e = S.get(t[0]);
		return void 0 === e && (e = Ct(N, t, !0), S.set(t[0], e)), e;
	}, C = new Int32Array(M).fill(-1), U = new Int32Array(M).fill(-1), L = new Array(M).fill(null), R = new Int32Array(M).fill(-1), $ = Rt(x, F, I, C, l, (t, n) => {
		let e = 1 / 0;
		const o = V(t, 0);
		if (null !== o && o.directionality >= G) {
			const t = function(t, n, e, o) {
				const r = [];
				for (const l of n) {
					const n = 28 * l, s = t[n];
					s <= 0 || r.push([
						e * (t[n + 1] / s) + o * (t[n + 2] / s),
						l,
						[
							t[n + 6] / s,
							t[n + 7] / s,
							t[n + 8] / s
						]
					]);
				}
				r.sort((t, n) => t[0] - n[0] || t[1] - n[1]);
				const s = r.map((t) => t[2]), i = s.length;
				let a = 0;
				if (i >= 3) {
					const t = s[0], n = s[i - 1], e = Math.hypot(n[0] - t[0], n[1] - t[1], n[2] - t[2]);
					if (e > 1e-6) for (let o = 1; o < i - 1; o++) {
						const t = r[o - 1][0], n = r[o + 1][0], i = n - t > 1e-9 ? (r[o][0] - t) / (n - t) : .5, l = s[o - 1][0] + (s[o + 1][0] - s[o - 1][0]) * i, c = s[o - 1][1] + (s[o + 1][1] - s[o - 1][1]) * i, h = s[o - 1][2] + (s[o + 1][2] - s[o - 1][2]) * i, f = Math.hypot(s[o][0] - l, s[o][1] - c, s[o][2] - h) / e;
						f > a && (a = f);
					}
				}
				return {
					backtrack: J(s),
					outlier: a
				};
			}(x, n, o.dx, o.dy);
			t.backtrack <= c && t.outlier <= .35 && (e = t.backtrack + t.outlier);
		}
		const r = nt(t, 0);
		return et(r) && r.misfit < e && (e = r.misfit), e;
	}, P, M);
	for (const E of $) {
		L[E.rep] = E.built.paint;
		for (const t of E.members) U[t] = E.rep;
	}
	if (!1 !== e?.overlays) {
		const t = (t) => {
			let n = 0;
			for (const e of t.members) n += w[e];
			return n;
		}, n = $.toSorted((n, e) => t(e) - t(n) || n.rep - e.rep), e = new Map(n.map((t) => [t.rep, t])), o = /* @__PURE__ */ new Set(), r = [];
		for (const s of n) {
			if (s.built.translucent || o.has(s)) continue;
			const i = /* @__PURE__ */ new Set(), a = [], c = /* @__PURE__ */ new Set(), h = (t) => {
				for (const n of F[t]) {
					C[n] < 0 && !i.has(n) && (i.add(n), a.push(n));
					const t = U[n];
					if (t >= 0 && t !== s.rep) {
						const n = e.get(t);
						!n || n.built.translucent || o.has(n) || c.add(n);
					}
				}
			};
			for (const t of s.members) h(t);
			for (; a.length > 0;) h(a.pop());
			const f = 0 === i.size ? [] : Rt(x, F, I.filter((t) => i.has(t)), C, l, (t, n) => rt(x, n) >= Z ? 0 : 1 / 0, (t, n) => Ut(N, t, s.built, n), M);
			for (const n of c) {
				if (t(n) >= t(s) || n.built.residual < .01) continue;
				const e = Ut(N, n.members, s.built, !0);
				null === e || e.residual > .5 * n.built.residual || (n.built = e, f.push(n));
			}
			for (const e of f) {
				const i = new Set(e.members);
				for (let r = !0; r;) {
					r = !1;
					for (const a of n) {
						if (a === s || a === e || a.built.translucent) continue;
						if (o.has(a) || t(a) >= t(s)) continue;
						if (a.built.residual < .01) continue;
						if (!a.members.some((t) => F[t].some((t) => i.has(t)))) continue;
						const n = Ut(N, e.members.concat(a.members), s.built, !0);
						if (null === n) continue;
						const l = Math.max(e.built.residual, a.built.residual);
						if (!(n.residual > l + .002)) {
							for (const t of a.members) e.members.push(t), i.add(t);
							e.built = n, L[a.rep] = null, o.add(a), r = !0;
						}
					}
				}
				L[e.rep] = e.built.paint, R[e.rep] = s.rep;
				for (const t of e.members) U[t] = e.rep;
				r.push({
					overlay: e,
					base: s
				});
			}
		}
		for (const { overlay: s, base: i } of r) {
			if (o.has(i)) continue;
			const t = new Set(s.members);
			for (const e of n) {
				if (e === i || e.built.translucent || o.has(e)) continue;
				if (!e.members.some((n) => F[n].some((n) => t.has(n)))) continue;
				const n = P(i.members.concat(e.members), !0);
				if (null === n) continue;
				i.members.push(...e.members), i.built = n, L[i.rep] = n.paint, L[e.rep] = null;
				for (const t of e.members) U[t] = i.rep;
				o.add(e);
				const r = Ut(N, s.members, n, !0);
				r && (s.built = r, L[s.rep] = r.paint);
			}
		}
	}
	{
		const t = /* @__PURE__ */ new Map();
		for (const o of $) L[o.rep] && !o.built.translucent && t.set(o.rep, o);
		const n = /* @__PURE__ */ new Map();
		for (const [o, r] of t) {
			let t = 0;
			for (const n of r.members) t += w[n];
			n.set(o, t);
		}
		const e = N.lab;
		for (let r = 0; r < M; r++) {
			if (C[r] >= 0 || 0 === w[r]) continue;
			const s = /* @__PURE__ */ new Set();
			for (const n of F[r]) {
				const e = U[n];
				e >= 0 && t.has(e) && s.add(e);
			}
			const i = [...s].toSorted((t, e) => n.get(e) - n.get(t) || t - e);
			for (const a of i) {
				const s = t.get(a);
				if (w[r] > .1 * n.get(a)) continue;
				let i = 0;
				for (let t = b[r], n = b[r + 1]; t < n; t++) {
					const n = A[t], r = n % o + .5, a = (n - n % o) / o + .5;
					yt(s.built.fineLab, mt(s.built.paint, r, a), e), i += Math.sqrt(At(f, 3 * n, e));
				}
				if (!(i / w[r] > .045)) {
					C[r] = 1, U[r] = a, s.members.push(r), n.set(a, n.get(a) + w[r]);
					break;
				}
			}
		}
	}
	const q = new Int32Array(M).fill(-1), z = new Uint8Array(s), T = new Uint32Array(s);
	for (let E = 0; E < M; E++) p[y[E]] !== E && T[y[E]]++;
	const B = [];
	for (let E = 0; E < M; E++) U[E] === E && L[E] && B.push(E);
	const j = /* @__PURE__ */ new Map();
	for (let E = 0; E < M; E++) {
		const t = U[E];
		if (t < 0 || p[y[E]] === E) continue;
		let n = j.get(t);
		n || (n = /* @__PURE__ */ new Map(), j.set(t, n)), n.set(y[E], (n.get(y[E]) ?? 0) + 1);
	}
	const O = Array.from({ length: s }, (t, n) => n);
	for (const E of B) {
		const t = j.get(E) ?? /* @__PURE__ */ new Map(), n = y[E], e = [...t.keys()].filter((n) => !z[n] && t.get(n) === T[n]).toSorted((t, e) => t === n ? -1 : e === n ? 1 : t - e);
		e.length > 0 ? (q[E] = e[0], z[e[0]] = 1) : (q[E] = O.length, O.push(n));
	}
	const D = new Int32Array(M);
	let K = !1;
	for (let E = 0; E < M; E++) {
		const t = U[E], n = t >= 0 && q[t] >= 0 ? q[t] : y[E];
		D[E] = n, n !== y[E] && (K = !0);
	}
	const H = O.length, X = new Array(H).fill(null), Q = new Int32Array(H).fill(-1);
	for (const E of B) {
		const t = q[E];
		X[t] = L[E], R[E] >= 0 && (Q[t] = q[R[E]]);
	}
	if (K) for (let E = 0; E < i.length; E++) {
		const t = d[E];
		t >= 0 && (i[E] = D[t]);
	}
	return {
		gradients: X,
		underlays: Q,
		labels: H === s ? n : {
			width: o,
			height: r,
			data: i,
			count: H
		},
		parentLabel: Int32Array.from(O)
	};
}
function qt(t, n, e, o, r, s, i, a, l) {
	const c = o - i, h = r - a, f = s - l, u = c * c + h * h + f * f;
	if (u < 1) return {
		t: -1,
		resid2: 1 / 0
	};
	let d = ((t - i) * c + (n - a) * h + (e - l) * f) / u;
	d < 0 ? d = 0 : d > 1 && (d = 1);
	const y = t - (i + d * c), p = n - (a + d * h), g = e - (l + d * f);
	return {
		t: d,
		resid2: y * y + p * p + g * g
	};
}
function zt(t, n, e, o, r) {
	return qt(t[4 * n], t[4 * n + 1], t[4 * n + 2], e[3 * o], e[3 * o + 1], e[3 * o + 2], e[3 * r], e[3 * r + 1], e[3 * r + 2]);
}
function Tt(t, n, e, o) {
	return qt(t[3 * n], t[3 * n + 1], t[3 * n + 2], t[3 * e], t[3 * e + 1], t[3 * e + 2], t[3 * o], t[3 * o + 1], t[3 * o + 2]);
}
const Et = (t) => Math.max(400, .14 * .14 * t), Bt = (t) => Math.max(144, .2 * .2 * t);
function jt(t, n, e) {
	const o = t[3 * n] - t[3 * e], r = t[3 * n + 1] - t[3 * e + 1], s = t[3 * n + 2] - t[3 * e + 2];
	return o * o + r * r + s * s;
}
function Ot(t, n, e, o, r, s) {
	const { t: i } = zt(t, o, e, r, s);
	return Math.max(i, 1 - i) > .75 ? null : Dt(t, n, e, o, r, s);
}
function Dt(t, { width: n, height: e }, o, r, s, i) {
	const a = (n) => zt(t, n, o, s, i).t, l = r % n, c = (t, n, e) => n || e ? (a(n ? r - t : r) - a(e ? r + t : r)) / (Number(n) + Number(e)) : 0;
	return Math.hypot(c(1, l > 0, l + 1 < n), c(n, r >= n, r + n < n * e));
}
function Kt(t, n, e, o, r) {
	let s = 0;
	for (let i = 0; i < 3; i++) {
		const a = e[3 * o + i];
		s += (t[4 * n + i] - a) * (a - e[3 * r + i]);
	}
	return s / jt(e, o, r);
}
function Ht(t, n, e, o, r) {
	if (Kt(t, n, e, o, r) * Math.sqrt(jt(e, o, r)) > 24) return !0;
	let s = 0;
	for (let i = 0; i < 3; i++) {
		const r = t[4 * n + i] - e[3 * o + i];
		if (r > 8) return !1;
		s += r * r;
	}
	return s > 576;
}
const Xt = (t) => t.toSorted((t, n) => t - n)[t.length >> 1];
function Wt(t, n, e, o, r, s) {
	if (s === 1 / 0) return !0;
	const i = [], a = [];
	for (const l of o) {
		const [o, s] = r(l), { t: c } = zt(t, l, e, o, s), h = Math.max(c, 1 - c);
		if (h > .95) {
			(c > .5 ? Ht(t, l, e, o, s) : Ht(t, l, e, s, o)) && a.push(0);
			continue;
		}
		const f = Dt(t, n, e, l, o, s);
		a.push(f / (4 * c * (1 - c))), h <= .75 && i.push(f);
	}
	return !(i.length > 0 && Xt(i) < .4 * s) && (2 * i.length >= o.length || 0 === a.length || a.toSorted((t, n) => t - n)[a.length >> 2] >= .6 * s);
}
function Gt(t, n, e, o, r, s, i) {
	const { width: a, height: l, data: c } = n, h = n.count, u = a * l;
	if (h < 3 || 0 === u) return 0;
	const d = t.data, y = new Uint8Array(u), p = new Int32Array(u), g = new Float64Array(u), m = new Int32Array(u).fill(-1), M = new Uint32Array(h), x = new Int32Array(h), w = new Float64Array(h);
	for (let N = 0; N < h; N++) w[N] = f(e[3 * N], e[3 * N + 1], e[3 * N + 2]);
	const b = new Int32Array(u).fill(-1), A = new Uint8Array(h), k = Math.max(1, Math.round(s)), v = 6 * s, F = (t, n) => {
		const e = t % a, o = (t - e) / a;
		for (let r = -k; r <= k; r++) {
			const t = o + r;
			if (!(t < 0 || t >= l)) for (let o = -k; o <= k; o++) {
				const r = e + o;
				if (r >= 0 && r < a && c[t * a + r] !== n) return !1;
			}
		}
		return !0;
	};
	for (let f = 0; f < u; f++) {
		const t = c[f];
		if (t < 0 || 0 !== y[f]) continue;
		let s = 0, l = 0;
		p[s++] = f, y[f] = 1;
		let h = 0, k = 0;
		for (; l < s;) {
			const n = p[l++], e = n % a;
			for (let o = 0; o < 4; o++) {
				let r;
				if (r = 0 === o ? e > 0 ? n - 1 : -1 : 1 === o ? e < a - 1 ? n + 1 : -1 : 2 === o ? n >= a ? n - a : -1 : n < u - a ? n + a : -1, r >= 0 && c[r] === t) {
					0 === y[r] && (y[r] = 1, p[s++] = r);
					continue;
				}
				h++;
				const i = r >= 0 ? c[r] : -1;
				i < 0 || (0 === M[i] && (x[k++] = i), M[i]++);
			}
		}
		let I = -1, N = -1, S = 0;
		for (let n = 0; n < k; n++) {
			const t = x[n], e = M[t];
			S += e, I < 0 || e > M[I] || e === M[I] && t < I ? (N = I, I = t) : (N < 0 || e > M[N] || e === M[N] && t < N) && (N = t);
		}
		const P = I >= 0 ? M[I] : 0, C = N >= 0 ? M[N] : 0;
		let U = N >= 0 && S === h && 2 * s <= v * h && w[I] > w[t];
		for (let n = 0; n < k && U; n++) {
			const e = x[n];
			e !== I && (U = w[e] < w[t] && M[e] <= .25 * h);
		}
		U && Zt(n, d, e, w, M, x, k, p, s, t, I, F, b) || (A[t] = 1);
		for (let n = 0; n < k; n++) M[x[n]] = 0;
		if (2 * s > v * h || N < 0) continue;
		if (P + C < .7 * S || C < .25 * (P + C)) continue;
		const L = e[3 * I], R = e[3 * I + 1], $ = e[3 * I + 2], q = e[3 * N], z = e[3 * N + 1], T = e[3 * N + 2];
		let E = 0, B = 0, j = 0;
		for (let n = 0; n < s; n++) {
			const t = 4 * p[n];
			E += d[t], B += d[t + 1], j += d[t + 2];
		}
		const O = qt(E / s, B / s, j / s, L, R, $, q, z, T), D = jt(e, I, N);
		if (O.t < .1 || O.t > .9) continue;
		if (O.resid2 > Et(D)) continue;
		const K = Bt(D);
		let H = 0, X = 0, W = !0;
		for (let n = 0; n < s; n++) {
			const s = p[n], { t: i, resid2: a } = zt(d, s, e, I, N);
			g[n] = i, a <= K && H++, o[s] < r && X++, W && F(s, t) && (W = !1);
		}
		if (H < .7 * s) continue;
		if (!W) {
			if (X > .05 * s) continue;
			const t = g.subarray(0, s).toSorted();
			if (t[Math.floor(.8 * (s - 1))] - t[Math.floor(.2 * (s - 1))] < .2) continue;
		}
		const G = [I, N];
		if (Wt(d, n, e, p.subarray(0, s), () => G, i)) for (let n = 0; n < s; n++) m[p[n]] = g[n] >= .5 ? I : N;
	}
	for (let f = 0; f < u; f++) b[f] >= 0 && 0 === A[c[f]] && (m[f] = b[f]);
	let I = 0;
	for (let f = 0; f < u; f++) m[f] < 0 || (c[f] = m[f], I++);
	return I;
}
function Zt(t, n, e, o, r, s, i, a, l, c, h, u, d) {
	const { width: y, height: p, data: g } = t, m = y * p;
	let M = y, x = p, w = -1, b = -1, A = y, k = p, v = -1, F = -1, I = 1 / 0;
	for (let P = 0; P < l; P++) {
		const t = a[P], e = t % y, o = (t - e) / y;
		M = Math.min(M, e), w = Math.max(w, e), x = Math.min(x, o), b = Math.max(b, o), (e > 0 && g[t - 1] !== c && g[t - 1] !== h || e < y - 1 && g[t + 1] !== c && g[t + 1] !== h || o > 0 && g[t - y] !== c && g[t - y] !== h || o < p - 1 && g[t + y] !== c && g[t + y] !== h) && (A = Math.min(A, e), v = Math.max(v, e), k = Math.min(k, o), F = Math.max(F, o));
		const r = 4 * t;
		I = Math.min(I, f(n[r], n[r + 1], n[r + 2]));
	}
	if (v < 0 || Math.hypot(v - A, F - k) < .5 * Math.hypot(w - M, b - x)) return !1;
	const N = o[h];
	let S = -1;
	for (let f = 0; f < i; f++) {
		const t = s[f];
		t === h || (N - I) / (N - o[t]) < .9 || (S < 0 || r[t] > r[S] || r[t] === r[S] && t < S) && (S = t);
	}
	if (S < 0) return !1;
	for (let f = 0; f < l; f++) if (u(a[f], c)) return !1;
	for (let f = 0; f < l; f++) {
		const t = a[f], o = t % y;
		let r = -1, s = !1;
		for (let n = 0; n < 4; n++) {
			let e;
			e = 0 === n ? o > 0 ? t - 1 : -1 : 1 === n ? o < y - 1 ? t + 1 : -1 : 2 === n ? t >= y ? t - y : -1 : t < m - y ? t + y : -1;
			const i = e >= 0 ? g[e] : -1;
			i === S ? s = !0 : i >= 0 && i !== c && i !== h && r < 0 && (r = i);
		}
		if (s || r < 0) {
			d[t] = S;
			continue;
		}
		const i = 4 * t, { t: l } = qt(n[i], n[i + 1], n[i + 2], e[3 * r], e[3 * r + 1], e[3 * r + 2], e[3 * h], e[3 * h + 1], e[3 * h + 2]);
		d[t] = l >= .5 ? r : h;
	}
	return !0;
}
const Qt = .018 * .018, Yt = 144e-6;
function _t(t, n, e, o, r, s) {
	const i = n * n + e * e;
	if (i < Qt) return o;
	const a = r[3 * o + 1], l = r[3 * o + 2], c = a * a + l * l;
	if (c < Yt) return o;
	const h = n * a + e * l;
	if (h > 0 && h * h >= .5 * i * c) return o;
	let f = -1, u = .0081;
	for (let d = 0, y = 0; d < s; d++, y += 3) {
		if (d === o) continue;
		const s = r[y + 1], a = r[y + 2], l = s * s + a * a;
		let c = l < Yt;
		if (!c) {
			const t = n * s + e * a;
			c = t > 0 && t * t >= .5 * i * l;
		}
		if (!c) continue;
		const h = t - r[y], p = n - s, g = e - a, m = h * h + p * p + g * g;
		m < u && (u = m, f = d);
	}
	return f >= 0 ? f : o;
}
function Vt(t, n, e, o, r, s, i, a, l) {
	const c = new Uint32Array(e), h = /* @__PURE__ */ new Map();
	if (null !== r) for (let f = 0, u = 0, d = 0; f < i; f++, u += 3, d += 4) {
		if (null !== s && 0 === s[f]) {
			t[f] = -1;
			continue;
		}
		const i = o[d] << 16 | o[d + 1] << 8 | o[d + 2];
		let y = h.get(i);
		if (void 0 === y) {
			const t = r[u], o = r[u + 1], s = r[u + 2];
			y = 0;
			let a = 1 / 0;
			for (let r = 0, i = 0; r < e; r++, i += 3) {
				const e = t - n[i], l = o - n[i + 1], c = s - n[i + 2], h = e * e + l * l + c * c;
				h < a && (a = h, y = r);
			}
			l && (y = _t(t, o, s, y, n, e)), h.set(i, y);
		}
		if (t[f] = y, c[y]++, null !== a) {
			const t = 3 * y;
			a[t] += o[d], a[t + 1] += o[d + 1], a[t + 2] += o[d + 2];
		}
	}
	else for (let f = 0, u = 0; f < i; f++, u += 4) {
		if (null !== s && 0 === s[f]) {
			t[f] = -1;
			continue;
		}
		const r = o[u] << 16 | o[u + 1] << 8 | o[u + 2];
		let i = h.get(r);
		if (void 0 === i) {
			const t = o[u] / 255, s = o[u + 1] / 255, a = o[u + 2] / 255;
			i = 0;
			let l = 1 / 0;
			for (let o = 0, r = 0; o < e; o++, r += 3) {
				const e = t - n[r], c = s - n[r + 1], h = a - n[r + 2], f = e * e + c * c + h * h;
				f < l && (l = f, i = o);
			}
			h.set(r, i);
		}
		if (t[f] = i, c[i]++, null !== a) {
			const t = 3 * i;
			a[t] += o[u], a[t + 1] += o[u + 1], a[t + 2] += o[u + 2];
		}
	}
	return c;
}
function Jt(t, n) {
	const e = new Array(n);
	for (let o = 0; o < n; o++) e[o] = o;
	return e.sort((n, e) => t[e] - t[n] || n - e), e;
}
const tn = 8 / 16384, nn = .025;
function en(t, n, e) {
	let o = 1 / 0;
	for (let r = 0; r < e; r++) for (let s = r + 1; s < e; s++) {
		let e = 0, i = 0;
		for (let o = 0; o < 3; o++) {
			const a = n[3 * s + o] - n[3 * r + o];
			e += a * a, i += (t[o] - n[3 * r + o]) * a;
		}
		if (e < 1e-12) continue;
		const a = Math.min(1, Math.max(0, i / e));
		let l = 0;
		for (let o = 0; o < 3; o++) {
			const e = n[3 * r + o] + (n[3 * s + o] - n[3 * r + o]) * a;
			l += (t[o] - e) * (t[o] - e);
		}
		l < o && (o = l);
	}
	for (let r = 0; r < e; r++) for (let s = r + 1; s < e; s++) for (let i = s + 1; i < e; i++) {
		let e = 0, a = 0, l = 0, c = 0, h = 0;
		for (let o = 0; o < 3; o++) {
			const f = n[3 * r + o], u = n[3 * s + o] - f, d = n[3 * i + o] - f, y = t[o] - f;
			e += u * u, a += d * d, l += u * d, c += y * u, h += y * d;
		}
		const f = e * a - l * l;
		if (Math.abs(f) < 1e-12) continue;
		const u = (a * c - l * h) / f, d = (e * h - l * c) / f;
		if (u < 0 || d < 0 || u + d > 1) continue;
		let y = 0;
		for (let o = 0; o < 3; o++) {
			const e = n[3 * r + o], a = e + (n[3 * s + o] - e) * u + (n[3 * i + o] - e) * d;
			y += (t[o] - a) * (t[o] - a);
		}
		y < o && (o = y);
	}
	return Math.sqrt(o);
}
function on(t, n, e) {
	let o = 1 / 0;
	for (let r = 0; r < e; r++) for (let s = r + 1; s < e; s++) {
		let e = 0, i = 0;
		for (let o = 0; o < 3; o++) {
			const a = n[3 * s + o] - n[3 * r + o];
			e += a * a, i += (t[o] - n[3 * r + o]) * a;
		}
		if (e < 1e-12) continue;
		const a = Math.min(1.15, Math.max(-.15, i / e));
		let l = 0;
		for (let o = 0; o < 3; o++) {
			const e = n[3 * r + o] + (n[3 * s + o] - n[3 * r + o]) * a;
			l += (t[o] - e) * (t[o] - e);
		}
		l < o && (o = l);
	}
	for (let r = 0; r < e; r++) {
		let e = 0, s = 0;
		for (let o = 0; o < 3; o++) e += n[3 * r + o] * n[3 * r + o], s += t[o] * n[3 * r + o];
		if (e < 1e-12) continue;
		const i = Math.min(1.15, Math.max(1, s / e));
		let a = 0;
		for (let o = 0; o < 3; o++) {
			const e = n[3 * r + o] * i;
			a += (t[o] - e) * (t[o] - e);
		}
		a < o && (o = a);
	}
	return Math.sqrt(o);
}
const rn = (() => {
	const t = [];
	for (let n = -2; n <= 2; n++) for (let e = -2; e <= 2; e++) (e || n) && t.push([e, n]);
	return t;
})(), sn = (t, n, e) => jt(t, n, e) <= 1600, an = ({ smeared: t }, n) => t ? Bt(n) : 144;
function ln({ width: t, height: n }, e, o) {
	const r = e % t;
	r + 1 < t && o(e + 1), r > 0 && o(e - 1), e + t < t * n && o(e + t), e >= t && o(e - t);
}
function cn({ width: t, height: n, data: e }, o, r) {
	const s = o % t;
	return s + 1 < t && e[o + 1] === r || s > 0 && e[o - 1] === r || o + t < t * n && e[o + t] === r || o >= t && e[o - t] === r;
}
function hn(t) {
	const { width: n, height: e, data: o } = t, r = n * e, s = new Float32Array(r).fill(1 / 0), i = new Int32Array(r).fill(-1), a = new Int32Array(r).fill(-1), l = (t, n, e) => {
		let r = 0;
		for (; r < e;) {
			const l = o[t + r * n];
			let c = r + 1;
			for (; c < e && o[t + c * n] === l;) c++;
			const h = r > 0 && c < e ? c - r : 1 / 0;
			for (let e = r; e < c; e++) {
				const l = t + e * n;
				h >= s[l] || (s[l] = h, i[l] = o[t + (r - 1) * n], a[l] = o[t + c * n]);
			}
			r = c;
		}
	};
	for (let c = 0; c < e; c++) l(c * n, 1, n);
	for (let c = 0; c < n; c++) l(c, n, e);
	return {
		length: s,
		a: i,
		b: a
	};
}
function fn(t) {
	const { width: n, height: e, data: o } = t, r = n * e, s = new Int32Array(r).fill(-1), i = new Int32Array(r), a = [0], l = [];
	let c = 0;
	for (let h = 0; h < r; h++) {
		if (o[h] < 0 || s[h] >= 0) continue;
		const t = o[h], e = l.length;
		let f = 0, u = c;
		for (i[c++] = h, s[h] = e; u < c;) {
			const a = i[u++], l = a % n;
			for (let h = 0; h < 4; h++) {
				let u;
				u = 0 === h ? l < n - 1 ? a + 1 : -1 : 1 === h ? l > 0 ? a - 1 : -1 : 2 === h ? a < r - n ? a + n : -1 : a >= n ? a - n : -1, u < 0 || o[u] !== t ? f++ : s[u] < 0 && (s[u] = e, i[c++] = u);
			}
		}
		l.push(f), a.push(c);
	}
	return {
		of: s,
		members: i,
		start: a,
		border: l
	};
}
function un(t, n, e) {
	const { gradient: o, flatThreshold: r } = t, { members: s, start: i } = n;
	let a = 0;
	for (let l = i[e]; l < i[e + 1]; l++) o[s[l]] < r && a++;
	return a / (i[e + 1] - i[e]);
}
const dn = (t, n, e) => 2 * (t.start[n + 1] - t.start[n]) / (t.border[n] * e);
function yn({ labels: t, scale: n }, e) {
	const o = t.data[e[0]], r = Math.round(n);
	return e.filter((n) => Kn(t, n, r, (t) => t === o)).length <= .15 * e.length;
}
const pn = ({ px: t, paletteRgb: n }, e, o) => (t[4 * e] - n[3 * o]) ** 2 + (t[4 * e + 1] - n[3 * o + 1]) ** 2 + (t[4 * e + 2] - n[3 * o + 2]) ** 2;
function gn(t, n, e, o) {
	return e < 0 || o < 0 ? Math.max(e, o) : pn(t, n, e) <= pn(t, n, o) ? e : o;
}
function mn({ data: t }, n) {
	let e = 0;
	for (const [o, r] of n) r !== t[o] && (t[o] = r, e++);
	return e;
}
function Mn(t) {
	const { labels: n, paletteRgb: o, gradient: r, flatThreshold: s, scale: i } = t, { width: a, height: l, data: c, count: h } = n, f = a * l, u = Array.from({ length: h }, (t, n) => e(o[3 * n] / 255, o[3 * n + 1] / 255, o[3 * n + 2] / 255)[0]), d = u.map((t) => [...u.keys()].filter((n) => t - u[n] >= .125)), y = d.map((t, n) => Math.min(...t.map((t) => jt(o, n, t) / 4))), p = new Int32Array(f).fill(-1), g = new Uint8Array(f);
	for (let e = 0; e < f; e++) {
		const r = c[e];
		if (r < 0) continue;
		let s = pn(t, e, r);
		if (s <= y[r]) continue;
		let a = null;
		for (const l of d[r]) {
			const c = pn(t, e, l);
			if (c >= s) continue;
			a ??= bn(n, e, Math.round(2 * i));
			const h = a.filter((t) => t === r || !sn(o, t, l));
			h.some((n) => !d[n].includes(l) || pn(t, e, n) <= c) || h.some((n) => n !== r && xn(t, e, r, n)) || (p[e] = l, g[e] = h.every((n) => pn(t, e, n) >= 4 * c) ? 1 : 0, s = c);
		}
	}
	const m = /* @__PURE__ */ new Map(), M = new Uint8Array(f);
	for (let e = 0; e < f; e++) {
		if (p[e] < 0 || 1 === M[e]) continue;
		M[e] = 1;
		const t = [e];
		for (const r of t) ln(n, r, (n) => {
			1 !== M[n] && p[n] === p[e] && (M[n] = 1, t.push(n));
		});
		let o = 0, a = 0;
		for (const n of t) o += g[n], r[n] < s && a++;
		if (!(o < 8 * i * i || a > .05 * t.length)) for (const n of t) m.set(n, p[e]);
	}
	return function(t, n, e) {
		const { labels: o, scale: r } = t, { data: s } = o;
		let i = [...n.keys()];
		for (let a = 0; a < 2 * r; a++) {
			const r = [];
			for (const a of i) ln(o, a, (o) => {
				!n.has(o) && s[o] === s[a] && wn(t, o, e[a]) && (e[o] = e[a], n.set(o, e[a]), r.push(o));
			});
			i = r;
		}
	}(t, m, p), mn(n, m);
}
function xn(t, n, e, o) {
	const { px: r, paletteRgb: s, overshoot: i } = t, a = Kt(r, n, s, e, o);
	if (a <= 0 || a > 2 * i) return !1;
	let l = 0;
	for (let c = 0; c < 3; c++) {
		const t = s[3 * e + c];
		l += (r[4 * n + c] - S(t + a * (t - s[3 * o + c]), 0, 255)) ** 2;
	}
	return l <= an(t, jt(s, e, o));
}
function wn(t, n, e) {
	const { px: o, labels: r, paletteRgb: s, scale: i } = t, a = r.data[n], l = bn(r, n, Math.round(2 * i)).filter((t) => t !== a && t !== e), c = Math.min(...[e, ...l].map((t) => zt(o, n, s, a, t).resid2));
	return l.some((r) => {
		const { resid2: i } = zt(o, n, s, e, r);
		return 2 * i < c && i <= an(t, jt(s, e, r));
	});
}
function bn({ width: t, height: n, data: e }, o, r) {
	const s = o % t, i = (o - s) / t, a = [];
	for (let l = Math.max(0, i - r); l <= Math.min(n - 1, i + r); l++) for (let n = Math.max(0, s - r); n <= Math.min(t - 1, s + r); n++) {
		const o = e[l * t + n];
		o >= 0 && !a.includes(o) && a.push(o);
	}
	return a;
}
function An(t) {
	const { px: n, labels: e, paletteRgb: o, gradient: r, flatThreshold: s, scale: i } = t, { data: a } = e, l = a.length, c = hn(e), h = new Int32Array(l).fill(-1), f = new Uint8Array(l);
	for (let g = 0; g < l; g++) {
		const e = a[g];
		if (e < 0 || r[g] < s || c.length[g] > 6 * i) continue;
		const l = Math.min(c.a[g], c.b[g]), u = Math.max(c.a[g], c.b[g]);
		if (l < 0 || l === u) continue;
		const { t: d, resid2: y } = zt(n, g, o, l, u), p = an(t, jt(o, l, u));
		d < 0 || y > p || (h[g] = d >= .5 ? l : u, Math.min(jt(o, e, l), jt(o, e, u)) > p && Tt(o, e, l, u).resid2 <= p || Math.min(zt(n, g, o, e, l).resid2, zt(n, g, o, e, u).resid2) < 2 * y && (f[g] = 1));
	}
	const u = /* @__PURE__ */ new Map(), d = fn(e), { members: y, start: p } = d;
	for (let g = 0; g < d.border.length; g++) {
		const r = y.subarray(p[g], p[g + 1]), s = Array.from(r.filter((t) => h[t] >= 0));
		if (!(s.length < .8 * r.length) && !(un(t, d, g) > .05) && yn(t, r)) {
			Wt(n, e, o, s, (t) => [c.a[t], c.b[t]], t.slope) && vn(t, s, c, u);
			for (const t of s) h[t] = -1;
		}
	}
	return function(t, n, e, o, r) {
		const { labels: s, scale: i } = t, { width: a, data: l } = s, c = l.length, h = new Uint8Array(c), f = (t) => e[t] >= 0 && 0 === o[t] && n.length[t] <= 2 * i, u = [];
		for (let d = 0; d < c; d++) f(d) && cn(s, d, e[d]) && (h[d] = 1, u.push(d));
		for (const d of u) ln(s, d, (t) => {
			1 !== h[t] && l[t] === l[d] && f(t) && (h[t] = 1, u.push(t));
		});
		for (const d of u) {
			if (2 === h[d]) continue;
			h[d] = 2;
			const o = [d], i = /* @__PURE__ */ new Set();
			for (const t of o) ln(s, t, (t) => {
				l[t] === l[d] && 2 !== h[t] && (0 !== h[t] ? (h[t] = 2, o.push(t)) : i.add(t));
			});
			if (!(Sn(i, a) > 1) || Nn(t, o, n)) for (const t of o) r.set(t, e[t]);
		}
	}(t, c, h, f, u), mn(e, u);
}
const kn = ({ px: t, labels: n, paletteRgb: e }, o, r) => o.flatMap((o) => Ot(t, n, e, o, r.a[o], r.b[o]) ?? []);
function vn(t, n, e, o) {
	const { labels: r } = t, s = new Map(n.map((t) => [t, t]));
	for (const [i, a] of s) o.set(i, gn(t, i, e.a[a], e.b[a])), ln(r, i, (t) => {
		r.data[t] !== r.data[i] || s.has(t) || s.set(t, a);
	});
}
const Fn = 24, In = .8;
function Nn(t, n, e) {
	const { width: o } = t.labels, r = (t) => {
		let e = 1 / 0, o = -1 / 0;
		for (const r of n) e = Math.min(e, t(r)), o = Math.max(o, t(r));
		return o - e + 1;
	};
	if (Math.hypot(r((t) => t % o), r((t) => Math.floor(t / o))) < Fn * t.scale) return !1;
	const s = kn(t, n, e);
	return s.length > 0 && Xt(s) >= In * t.slope;
}
function Sn(t, n) {
	const e = new Set(t);
	let o = 0;
	for (const r of t) {
		if (!e.delete(r)) continue;
		o++;
		const t = [r];
		for (let o = t.pop(); void 0 !== o; o = t.pop()) {
			const r = o % n;
			for (let s = -1; s <= 1; s++) for (let i = -1; i <= 1; i++) {
				if (r + i < 0 || r + i >= n) continue;
				const a = o + s * n + i;
				e.delete(a) && t.push(a);
			}
		}
	}
	return o;
}
function Pn(t) {
	const { labels: n, scale: e } = t, o = hn(n), r = fn(n), s = /* @__PURE__ */ new Map(), i = new Int32Array(n.data.length).fill(-1);
	for (let a = 0; a < r.border.length; a++) {
		if (dn(r, a, e) > 6) continue;
		if (un(t, r, a) > .05) continue;
		const l = r.members.subarray(r.start[a], r.start[a + 1]);
		let c = null;
		for (const e of Cn(n, l)) {
			const n = Rn(t, o, l, e, i);
			if (null === n || null !== c && n.level <= c.level) continue;
			const s = n.level >= .75 && qn(t, r, l, e) && yn(t, l);
			(n.tapers || s) && (c = n);
		}
		if (null === c) continue;
		const { ink: h, cover: f, tapers: u } = c;
		for (let n = 0; n < l.length; n++) {
			const e = l[n], [r, i] = Un(o, e, h);
			s.set(e, !u || f[n] >= .5 ? h : gn(t, e, r, i));
		}
	}
	return mn(n, s);
}
function Cn(t, n) {
	const { data: e } = t, o = e[n[0]], r = /* @__PURE__ */ new Set();
	for (const s of n) ln(t, s, (t) => {
		e[t] >= 0 && e[t] !== o && r.add(e[t]);
	});
	return r;
}
function Un(t, n, e) {
	const o = t.a[n] === e ? -1 : t.a[n], r = t.b[n] === e ? -1 : t.b[n];
	return [o < 0 ? r : o, r < 0 ? o : r];
}
const Ln = (t) => t.reduce((t, n) => t + n, 0) / t.length;
function Rn(t, n, e, o, r) {
	const { px: s, labels: i, scale: a } = t, { width: l, data: c } = i, h = e.length, f = c[e[0]];
	let u = 0;
	for (const F of e) n.length[F] !== 1 / 0 && n.a[F] !== o && n.b[F] !== o || u++;
	if (u > .5 * h) return null;
	const d = new Float64Array(h), y = [
		0,
		0,
		0
	];
	let p = 0, g = 0;
	for (let F = 0; F < h; F++) {
		const r = e[F], [i, a] = Un(n, r, o), { t: l, resid2: c, apart2: f, color: u } = $n(t, r, o, i, a);
		if (d[F] = l, c <= an(t, f) && p++, p + h - 1 - F < .8 * h) return null;
		g += Math.sqrt(f) / h;
		for (let t = 0; t < 3; t++) y[t] += (s[4 * r + t] - u[t]) / h;
	}
	if (y[0] ** 2 + y[1] ** 2 + y[2] ** 2 > Et(g ** 2)) return null;
	const m = new Set(e.filter((t, n) => d[n] >= .5));
	let M = Array.from(e.filter((t) => cn(i, t, o)));
	for (const F of M) r[F] = 0;
	let x = 0, w = 0;
	for (; M.length > 0;) {
		x++;
		const t = M.filter((t) => m.has(t));
		1 === Sn(M, l) && Sn(t, l) <= 1 && w++;
		const n = [];
		for (const e of M) ln(i, e, (t) => {
			c[t] !== f || r[t] >= 0 || (r[t] = x, n.push(t));
		});
		M = n;
	}
	const b = new Float64Array(Math.floor((x - 1) / a) + 1);
	for (let F = 0; F < h; F++) {
		const t = Math.floor(r[e[F]] / a);
		b[t] = Math.max(b[t], d[F]), r[e[F]] = -1;
	}
	const A = Math.max(1, Math.floor(b.length / 3)), k = Ln(b.subarray(0, A)), v = Ln(b.subarray(b.length - A));
	return {
		ink: o,
		cover: d,
		level: b.toSorted()[b.length - 1 >> 1],
		tapers: w >= .9 * x && k - v >= .25 && Ln(d) >= .25
	};
}
function $n(t, n, e, o, r) {
	const { px: s, paletteRgb: i } = t, a = s[4 * n], l = s[4 * n + 1], c = s[4 * n + 2], h = i[3 * e], f = i[3 * e + 1], u = i[3 * e + 2], d = {
		t: 1,
		color: [
			h,
			f,
			u
		],
		resid2: pn(t, n, e),
		apart2: 0
	};
	if (o < 0) return d;
	d.resid2 = 1 / 0;
	for (let y = o === r ? 4 : 0; y <= 4; y++) {
		const t = y / 4, n = t * i[3 * o] + (1 - t) * i[3 * r], e = t * i[3 * o + 1] + (1 - t) * i[3 * r + 1], s = t * i[3 * o + 2] + (1 - t) * i[3 * r + 2], { t: p, resid2: g } = qt(a, l, c, h, f, u, n, e, s);
		p < 0 || g >= d.resid2 || (d.t = p, d.color = [
			n + p * (h - n),
			e + p * (f - e),
			s + p * (u - s)
		], d.resid2 = g, d.apart2 = (h - n) ** 2 + (f - e) ** 2 + (u - s) ** 2);
	}
	return d;
}
function qn({ labels: t, scale: n }, e, o, r) {
	const s = /* @__PURE__ */ new Set();
	for (const l of o) ln(t, l, (n) => {
		t.data[n] === r && s.add(e.of[n]);
	});
	let i = 0, a = 0;
	for (const l of s) i += e.start[l + 1] - e.start[l], a += e.border[l];
	return i >= 3 * o.length && 2 * i <= 12 * n * a;
}
function zn(t) {
	const { px: n, labels: e, paletteRgb: o } = t;
	return En(t, t.scale, (t, r, s, i) => {
		if (s.length < 3) return;
		const a = e.data[r], l = s.map((t, n) => ({
			label: t,
			n: i[n]
		})).filter(({ label: t }) => t !== a).toSorted((t, n) => n.n - t.n || t.label - n.label).slice(0, 3);
		let c = 1600, h = a;
		for (let e = 0; e < l.length; e++) for (let t = e + 1; t < l.length; t++) {
			const s = [
				a,
				l[e].label,
				l[t].label
			], i = On(n, r, o, s);
			null === i || i.resid2 >= c || (c = i.resid2, h = s[i.shares.indexOf(Math.max(...i.shares))]);
		}
		h !== a && cn(e, r, h) && t.set(r, h);
	});
}
function Tn(t) {
	const { px: n, labels: e, paletteRgb: o, scale: r, slope: s } = t, i = e.data.slice(), a = fn(e);
	return En(t, 2 * r, (r, i, a, l, c) => {
		if (2 !== a.length || c) return;
		const h = e.data[i], f = a[0] === h ? a[1] : a[0], { t: u, resid2: d } = zt(n, i, o, f, h);
		if (u <= .5 || d > an(t, jt(o, f, h))) return;
		const y = Ot(n, e, o, i, f, h);
		null !== y && s !== 1 / 0 && y < .25 * s || r.set(i, f);
	}) - function({ labels: t, minArea: n }, e, o) {
		const { data: r } = t, { members: s, start: i, border: a } = o;
		let l = 0;
		for (let c = 0; c < a.length; c++) {
			const o = s.subarray(i[c], i[c + 1]), a = e[o[0]], h = o.filter((t) => r[t] !== a);
			if (o.length < n || o.length - h.length >= n) continue;
			const f = /* @__PURE__ */ new Set();
			for (const n of o) ln(t, n, (t) => {
				e[t] !== a && f.add(e[t]);
			});
			if (!(f.size > 1)) {
				for (const t of h) r[t] = a;
				l += h.length;
			}
		}
		return l;
	}(t, i, a);
}
function En({ labels: t, gradient: n, flatThreshold: e, scale: o }, r, s) {
	const { width: i, height: a, data: l } = t, c = Math.round(o), h = [], f = [];
	let u = 0;
	for (let d = 0; d < r; d++) {
		const o = /* @__PURE__ */ new Map();
		for (let t = 0; t < a; t++) for (let r = 0; r < i; r++) {
			const u = t * i + r, d = l[u];
			if (d < 0 || n[u] < e) continue;
			if (!(0 !== r && l[u - 1] !== d || r !== i - 1 && l[u + 1] !== d || 0 !== t && l[u - i] !== d || t !== a - 1 && l[u + i] !== d)) continue;
			h.length = 0, f.length = 0;
			let y = !1;
			for (let n = Math.max(0, t - c); n <= Math.min(a - 1, t + c); n++) for (let t = Math.max(0, r - c); t <= Math.min(i - 1, r + c); t++) {
				const e = l[n * i + t];
				if (e < 0) {
					y = !0;
					continue;
				}
				const o = h.indexOf(e);
				o >= 0 ? f[o]++ : (h.push(e), f.push(1));
			}
			s(o, u, h, f, y);
		}
		const r = mn(t, o);
		if (0 === r) break;
		u += r;
	}
	return u;
}
const Bn = ({ width: t, height: n, data: e }, o, r) => o >= 0 && r >= 0 && o < t && r < n ? e[r * t + o] : -1;
function jn({ data: t }, n, e, o, r, s = 1) {
	let i = 0, a = 0;
	const l = [], c = [], h = Math.round(s);
	return En({
		labels: n,
		gradient: o,
		flatThreshold: r,
		scale: s
	}, 1, (o, r, s, f, u) => {
		if (2 !== s.length || u) return;
		const [d, y] = s;
		if (sn(e, d, y)) return;
		const { resid2: p } = zt(t, r, e, d, y);
		i++, p > 1e-4 * jt(e, d, y) && a++;
		const g = Ot(t, n, e, r, d, y);
		null !== g && l.push(g);
		const m = n.data[r], M = m === d ? y : d;
		(function(t, n, e) {
			for (let o = 0; o < 3; o++) {
				const r = t[3 * n + o], s = r + .1 * (r - t[3 * e + o]);
				if (s < 0 || s > 255) return !1;
			}
			return !0;
		})(e, m, M) && c.push(function(t, n, e, o, r, s, i) {
			const { width: a } = n, l = o % a, c = (o - l) / a, h = Kt(t, o, e, r, s);
			let f = h, u = 0;
			for (let d = 0; d < 4; d++) {
				const y = 0 === d ? 1 : 1 === d ? -1 : 0, p = 2 === d ? 1 : 3 === d ? -1 : 0;
				if (Bn(n, l - y, c - p) !== s) continue;
				if (Bn(n, l + i * y, c + i * p) !== r) continue;
				const g = i * (p * a + y), m = Kt(t, o + g, e, r, s);
				m <= f ? f === h && (u = Math.max(u, m)) : (f = m, u = Bn(n, l + 2 * i * y, c + 2 * i * p) === r ? Kt(t, o + 2 * g, e, r, s) : 0);
			}
			return u >= .9 * f ? 0 : f;
		}(t, n, e, r, m, M, h));
	}), {
		smeared: 2 * a > i,
		slope: l.length > 0 ? Xt(l) : 1 / 0,
		overshoot: c.length > 0 ? Math.max(0, Xt(c)) : 0
	};
}
function On(t, n, e, [o, r, s]) {
	let i = 0, a = 0, l = 0, c = 0, h = 0;
	for (let g = 0; g < 3; g++) {
		const f = e[3 * s + g], u = e[3 * o + g] - f, d = e[3 * r + g] - f, y = t[4 * n + g] - f;
		i += u * u, a += d * d, l += u * d, c += u * y, h += d * y;
	}
	const f = i * a - l * l;
	if (f <= .1 * i * a) return null;
	const u = (c * a - h * l) / f, d = (h * i - c * l) / f, y = (i, a) => {
		let l = 0;
		for (let c = 0; c < 3; c++) {
			const h = e[3 * s + c], f = h + i * (e[3 * o + c] - h) + a * (e[3 * r + c] - h);
			l += (t[4 * n + c] - f) ** 2;
		}
		return {
			shares: [
				i,
				a,
				1 - i - a
			],
			resid2: l
		};
	};
	if (u >= 0 && d >= 0 && u + d <= 1) return y(u, d);
	const p = S((c - h - l + a) / (i + a - 2 * l), 0, 1);
	return [
		y(S(c / i, 0, 1), 0),
		y(0, S(h / a, 0, 1)),
		y(p, 1 - p)
	].reduce((t, n) => n.resid2 < t.resid2 ? n : t);
}
function Dn(t) {
	const { px: n, labels: e, paletteRgb: o, gradient: r, flatThreshold: s, scale: i } = t, { width: a, height: l, data: c, count: h } = e, f = a * l, u = Math.round(i), d = /* @__PURE__ */ new Map();
	for (let m = 0; m < f; m++) {
		const t = c[m];
		if (!(t < 0)) for (const n of [m % a < a - 1 ? m + 1 : -1, m + a < f ? m + a : -1]) {
			const e = n < 0 ? -1 : c[n];
			if (e < 0 || e === t || !sn(o, t, e)) continue;
			const r = Math.min(t, e) * h + Math.max(t, e), s = d.get(r);
			s ? s.push(m, n) : d.set(r, [m, n]);
		}
	}
	const y = new Int32Array(f).fill(-1), p = new Float32Array(f).fill(-1);
	let g = 0;
	for (const m of [...d.keys()].toSorted((t, n) => t - n)) {
		const t = Math.floor(m / h), M = m % h, x = (n) => n === t || n === M, w = [];
		for (const n of d.get(m) ?? []) 0 !== y[n] && x(c[n]) && (y[n] = 0, w.push(n));
		for (let n = 0; n < w.length; n++) {
			const t = w[n];
			y[t] >= 6 * i || ln(e, t, (n) => {
				y[n] >= 0 || !x(c[n]) || (y[n] = y[t] + 1, w.push(n));
			});
		}
		for (const r of w) Kn(e, r, u, x) && (p[r] = zt(n, r, o, t, M).t);
		let b = 0, A = 0;
		const k = (t) => p[t] >= 0 && r[t] < s;
		for (const n of w) if (k(n)) for (const t of [n % a + u < a ? n + u : -1, n + u * a < f ? n + u * a : -1]) t < 0 || c[t] !== c[n] || !k(t) || (b += (p[n] - p[t]) ** 2, A++);
		const v = 0 === A ? 0 : Math.sqrt(b / A / 2) / .1, F = /* @__PURE__ */ new Map();
		for (const e of w) {
			const r = c[e] === t, s = zt(n, e, o, t, M).t;
			if ((r ? s : 1 - s) > v) continue;
			const h = Hn(p, a, l, e, 3 * i);
			h >= 0 && h >= .5 !== r && F.set(e, r ? M : t);
		}
		g += mn(e, F);
		for (const n of w) y[n] = -1, p[n] = -1;
	}
	return g;
}
function Kn({ width: t, height: n, data: e }, o, r, s) {
	const i = o % t, a = (o - i) / t;
	for (let l = Math.max(0, a - r); l <= Math.min(n - 1, a + r); l++) for (let n = Math.max(0, i - r); n <= Math.min(t - 1, i + r); n++) if (!s(e[l * t + n])) return !1;
	return !0;
}
function Hn(t, n, e, o, r) {
	const s = o % n, i = (o - s) / n;
	let a = 0, l = 0;
	for (let c = Math.max(0, Math.ceil(i - r)); c <= Math.min(e - 1, i + r); c++) for (let e = Math.max(0, Math.ceil(s - r)); e <= Math.min(n - 1, s + r); e++) {
		const o = t[c * n + e];
		o < 0 || (e - s) ** 2 + (c - i) ** 2 > r * r || (a += o, l++);
	}
	return 0 === l ? -1 : a / l;
}
const Xn = [
	[
		1,
		0,
		1
	],
	[
		-1,
		0,
		1
	],
	[
		0,
		1,
		1
	],
	[
		0,
		-1,
		1
	],
	[
		1,
		1,
		Math.SQRT2
	],
	[
		-1,
		1,
		Math.SQRT2
	],
	[
		1,
		-1,
		Math.SQRT2
	],
	[
		-1,
		-1,
		Math.SQRT2
	]
];
function Wn(t, n) {
	return Math.hypot(t[0] - n[0], t[1] - n[1], t[2] - n[2]);
}
const Gn = -2, Zn = function(t) {
	const n = F.find((n) => n.id === t);
	if (!n) throw new Error(`unknown profile: ${t}`);
	return n;
}("illustration").patch.paletteSize ?? 1 / 0, Qn = 1.5;
function Yn(t, n, e) {
	return t >= 4 * e && t >= .05 * n;
}
const _n = [
	{
		coherence: .1,
		diagonal: !1
	},
	{
		coherence: .2,
		diagonal: !1
	},
	{
		coherence: .2,
		diagonal: !0
	}
];
function Vn(t, n, e, o, r) {
	const s = 3 * n, i = t[s] - e, a = t[s + 1] - o, l = t[s + 2] - r;
	return Math.sqrt(i * i + a * a + l * l);
}
function Jn(t, n, e, o) {
	const r = n.length, s = (n, e, o) => {
		const r = t[3 * n] - t[3 * e], s = t[3 * n + 1] - t[3 * e + 1], i = t[3 * n + 2] - t[3 * e + 2];
		return r * r + s * s + i * i < o * o;
	}, i = Float64Array.from(n);
	for (let f = 0; f < r; f++) for (let t = f + 1; t < r; t++) s(f, t, e / 2) && (i[f] += n[t], i[t] += n[f]);
	const a = Array.from(n, (t, n) => n).toSorted((t, e) => i[e] - i[t] || n[e] - n[t] || t - e), l = new Int32Array(r);
	for (let f = 0; f < r; f++) l[a[f]] = f;
	const c = new Int32Array(r).fill(-1), h = (t) => {
		let n = t;
		for (; c[n] !== n;) n = c[n];
		return c[t] = n, n;
	};
	for (let f = 0; f < r; f++) {
		const t = a[f];
		c[t] = t;
		let n = t;
		for (let r = 0; r < f; r++) {
			const f = a[r];
			if (!s(t, f, e)) continue;
			const u = h(f);
			if (n === t) {
				c[t] = u, n = u;
				continue;
			}
			if (n = h(n), u === n) continue;
			const [d, y] = l[n] > l[u] ? [n, u] : [u, n];
			i[t] >= o * i[d] && (c[d] = y);
		}
	}
	for (let f = 0; f < r; f++) c[f] = h(f);
	return c;
}
function te(t, n = {}) {
	const { width: r, height: s } = t, i = r * s, a = n.flatThreshold ?? .02, l = Math.max(1, n.scale ?? 1), h = n.mergeThreshold ?? .1, f = Math.min(1, Math.max(0, n.mergeSizeBias ?? 0)), u = Math.max(0, n.minRegionArea ?? 16), y = Math.max(0, n.maxRegions ?? 0), g = !0 === n.keepVisibleColors, m = n.mask?.data ?? null, M = W(t), x = Math.max(1, Math.round(l)), w = new Float32Array(i);
	for (let e = 0; e < s; e++) for (let t = 0; t < r; t++) {
		const n = e * r + t;
		if (t + x < r) {
			const t = n + x, e = Vn(M, n, M[3 * t], M[3 * t + 1], M[3 * t + 2]);
			e > w[n] && (w[n] = e), e > w[t] && (w[t] = e);
		}
		if (e + x < s) {
			const t = n + x * r, e = Vn(M, n, M[3 * t], M[3 * t + 1], M[3 * t + 2]);
			e > w[n] && (w[n] = e), e > w[t] && (w[t] = e);
		}
	}
	let b = 0, A = 0;
	for (let e = 0; e < i; e++) null !== m && 0 === m[e] || (b++, 0 === w[e] && A++);
	const k = b > 0 && A >= .85 * b ? .005 : .03, v = new Int32Array(i).fill(-1), F = new Int32Array(i);
	let I = 0, N = /* @__PURE__ */ new Float64Array(64), S = /* @__PURE__ */ new Float64Array(64), P = /* @__PURE__ */ new Float64Array(64), C = /* @__PURE__ */ new Float64Array(64);
	const U = (t) => {
		if (t < N.length) return;
		const n = 2 * N.length, e = new Float64Array(n);
		e.set(N), N = e;
		const o = new Float64Array(n);
		o.set(S), S = o;
		const r = new Float64Array(n);
		r.set(P), P = r;
		const s = new Float64Array(n);
		s.set(C), C = s;
	};
	for (let e = 0; e < i; e++) {
		if (-1 !== v[e] || null !== m && 0 === m[e] || w[e] >= a) continue;
		const t = I++;
		U(t);
		let n = 0;
		F[n++] = e, v[e] = t;
		let o = 0, s = 0, l = 0, c = 0;
		for (; n > 0;) {
			const e = F[--n];
			o += M[3 * e], s += M[3 * e + 1], l += M[3 * e + 2], c++;
			const h = e - (e / r | 0) * r;
			h > 0 && -1 === v[e - 1] && (null === m || 0 !== m[e - 1]) && w[e - 1] < a && (v[e - 1] = t, F[n++] = e - 1), h < r - 1 && -1 === v[e + 1] && (null === m || 0 !== m[e + 1]) && w[e + 1] < a && (v[e + 1] = t, F[n++] = e + 1), e >= r && -1 === v[e - r] && (null === m || 0 !== m[e - r]) && w[e - r] < a && (v[e - r] = t, F[n++] = e - r), e < i - r && -1 === v[e + r] && (null === m || 0 !== m[e + r]) && w[e + r] < a && (v[e + r] = t, F[n++] = e + r);
		}
		N[t] = o / c, S[t] = s / c, P[t] = l / c, C[t] = c;
	}
	if (0 === I) return function(t, n, e) {
		const { data: o } = t;
		let r = 0, s = 0, i = 0, a = 0;
		const l = (h = t.width, f = t.height, {
			width: h,
			height: f,
			data: new Int32Array(h * f),
			count: 1
		});
		var h, f;
		for (let c = 0; c < e; c++) null === n || 0 !== n[c] ? (l.data[c] = 0, r += o[4 * c], s += o[4 * c + 1], i += o[4 * c + 2], a++) : l.data[c] = -1;
		const u = a > 0 ? Math.round(r / a) : 0, d = a > 0 ? Math.round(s / a) : 0, y = a > 0 ? Math.round(i / a) : 0;
		return {
			labels: l,
			paletteHex: [c(u, d, y)],
			paletteRgb: new Uint8Array([
				u,
				d,
				y
			]),
			counts: new Uint32Array([a])
		};
	}(t, m, i);
	const L = function(t, n, o, r, s, i, a, l, c, h) {
		const f = i * a, u = new Float32Array(3 * l).fill(1 / 0), d = new Float32Array(3 * l).fill(-1 / 0);
		for (let e = 0; e < f; e++) {
			const t = r[e];
			if (!(t < 0 || 0 !== o[e])) for (let o = 0; o < 3; o++) {
				const r = n[3 * e + o];
				r < u[3 * t + o] && (u[3 * t + o] = r), r > d[3 * t + o] && (d[3 * t + o] = r);
			}
		}
		const y = new Int32Array(l).fill(-1);
		let p = 0;
		for (let e = 0; e < l; e++) u[3 * e] > d[3 * e] || Math.hypot(d[3 * e] - u[3 * e], d[3 * e + 1] - u[3 * e + 1], d[3 * e + 2] - u[3 * e + 2]) >= c && (y[e] = p++);
		if (0 === p) return [];
		const g = Array.from({ length: p }, () => /* @__PURE__ */ new Map());
		let m = -1, M = -1, x = 0;
		const w = () => {
			x > 0 && g[m].set(M, (g[m].get(M) ?? 0) + x), x = 0;
		};
		for (let e = 0; e < f; e++) {
			const n = r[e], s = n < 0 || 0 !== o[e] ? -1 : y[n], i = s < 0 ? -1 : t[4 * e] << 16 | t[4 * e + 1] << 8 | t[4 * e + 2];
			s === m && i === M || (w(), m = s, M = i), s >= 0 && x++;
		}
		w();
		const b = [], A = 64 * h * h, k = c / 2;
		let v = !1;
		for (let E = 0; E < p; E++) {
			b.push([]);
			const t = [...g[E].keys()];
			if (t.length < 2 || t.length > 512) continue;
			const n = new Float64Array(3 * t.length), o = new Float64Array(t.length);
			for (let a = 0; a < t.length; a++) {
				o[a] = g[E].get(t[a]);
				const [r, s, i] = e((t[a] >> 16 & 255) / 255, (t[a] >> 8 & 255) / 255, (255 & t[a]) / 255);
				n[3 * a] = r, n[3 * a + 1] = s, n[3 * a + 2] = i;
			}
			const r = Jn(n, o, k, .1), s = /* @__PURE__ */ new Map();
			for (let e = 0; e < t.length; e++) {
				const t = s.get(r[e]) ?? [
					0,
					0,
					0,
					0
				];
				t[0] += o[e], t[1] += o[e] * n[3 * e], t[2] += o[e] * n[3 * e + 1], t[3] += o[e] * n[3 * e + 2], s.set(r[e], t);
			}
			const i = [...s.entries()].filter(([, t]) => t[0] >= A).toSorted((t, n) => n[1][0] - t[1][0] || t[0] - n[0]);
			for (const [, e] of i) {
				const t = e[1] / e[0], n = e[2] / e[0], o = e[3] / e[0], r = b[E];
				let s = !0;
				for (let e = 0; e < r.length; e += 3) Math.hypot(r[e] - t, r[e + 1] - n, r[e + 2] - o) < c && (s = !1);
				s && r.length < 765 && r.push(t, n, o);
			}
			b[E].length < 6 ? b[E] = [] : v = !0;
		}
		if (!v) return [];
		const F = new Uint8Array(f), I = b.map(() => /* @__PURE__ */ new Map()), N = new Int32Array(p), S = new Int32Array(p);
		for (let e = 0; e < f; e++) {
			const o = r[e], s = o < 0 ? -1 : y[o];
			if (s < 0 || 0 === b[s].length) continue;
			const i = t[4 * e] << 16 | t[4 * e + 1] << 8 | t[4 * e + 2];
			let a = I[s].get(i);
			if (void 0 === a) {
				a = 0;
				const t = b[s];
				for (let o = 0; o < t.length && 0 === a; o += 3) Math.hypot(n[3 * e] - t[o], n[3 * e + 1] - t[o + 1], n[3 * e + 2] - t[o + 2]) < k && (a = o / 3 + 1);
				I[s].set(i, a);
			}
			F[e] = a, S[s]++, 0 !== a && N[s]++;
		}
		const P = Array.from({ length: p }, () => []), C = (t, e, i) => {
			let a = e, l = 0;
			for (let c = 0, f = e; c < t; c++, f += i) {
				const t = r[f];
				if (t < 0) null !== s && 0 === s[f] && (l = 0);
				else if ((y[t] < 0 || 0 === b[y[t]].length || t !== r[a]) && (l = 0), 0 === o[f]) if (0 !== F[f]) {
					if (0 !== l && F[f] !== l) {
						const e = b[y[t]], o = 3 * (l - 1), s = 3 * (F[f] - 1), c = e[s] - e[o], u = e[s + 1] - e[o + 1], d = e[s + 2] - e[o + 2], p = (c * c + u * u + d * d) / 4;
						let g = 0, m = !1, M = !1;
						for (let t = a + i; t < f; t += i) {
							const s = n[3 * t] - e[o], i = n[3 * t + 1] - e[o + 1], a = n[3 * t + 2] - e[o + 2], l = s * c + i * u + a * d;
							l > p && l < 3 * p && g++, r[t] >= 0 || (m = !0, s * s + i * i + a * a - l + p > 4 * p && (M = !0));
						}
						(!m || !M && g <= 3 * h) && P[y[t]].push(g);
					}
					a = f, l = F[f];
				} else l = 0;
			}
		};
		for (let e = 0; e < a; e++) C(i, e * i, 1);
		for (let e = 0; e < i; e++) C(a, e, i);
		const U = new Uint8Array(p);
		for (let e = 0; e < p; e++) {
			const t = P[e];
			0 === t.length || N[e] < .5 * S[e] || (t.sort((t, n) => t - n), t[t.length >> 1] <= 3 * h && (U[e] = 1));
		}
		const L = [], R = new Uint8Array(l), $ = new Int32Array(f);
		let q = l;
		const z = -3;
		for (let e = 0; e < f; e++) {
			const t = r[e];
			t >= 0 && y[t] >= 0 && 1 === U[y[t]] && (r[e] = 0 === F[e] ? z : -4 - t);
		}
		for (let e = 0; e < f; e++) {
			if (r[e] > -4) continue;
			const t = r[e], s = -4 - t, a = F[e];
			let l = 0, c = 0;
			$[c++] = e, r[e] = z;
			let h = 0, u = 0, d = 0, y = !1;
			for (; l < c;) {
				const e = $[l++];
				h += n[3 * e], u += n[3 * e + 1], d += n[3 * e + 2], 0 === o[e] && (y = !0);
				const s = e % i;
				s > 0 && r[e - 1] === t && F[e - 1] === a && (r[e - 1] = z, $[c++] = e - 1), s < i - 1 && r[e + 1] === t && F[e + 1] === a && (r[e + 1] = z, $[c++] = e + 1), e >= i && r[e - i] === t && F[e - i] === a && (r[e - i] = z, $[c++] = e - i), e < f - i && r[e + i] === t && F[e + i] === a && (r[e + i] = z, $[c++] = e + i);
			}
			if (!y) continue;
			const p = 0 === R[s] ? s : q++;
			R[s] = 1;
			for (let n = 0; n < c; n++) r[$[n]] = p;
			L.push({
				id: p,
				from: s,
				mL: h / c,
				mA: u / c,
				mB: d / c
			});
		}
		const T = 64 * h * h;
		for (let e = 0; e < f; e++) {
			if (r[e] !== z) continue;
			let t = 0, n = 0;
			for ($[n++] = e, r[e] = Gn; t < n;) {
				const e = $[t++], o = e % i;
				o > 0 && r[e - 1] === z && (r[e - 1] = Gn, $[n++] = e - 1), o < i - 1 && r[e + 1] === z && (r[e + 1] = Gn, $[n++] = e + 1), e >= i && r[e - i] === z && (r[e - i] = Gn, $[n++] = e - i), e < f - i && r[e + i] === z && (r[e + i] = Gn, $[n++] = e + i);
			}
			if (n < T) for (let e = 0; e < n; e++) r[$[e]] = -1;
		}
		return L;
	}(t.data, M, w, v, m, r, s, I, a, l);
	for (const e of L) I = Math.max(I, e.id + 1), U(e.id), N[e.id] = e.mL, S[e.id] = e.mA, P[e.id] = e.mB;
	for (const { coherence: e, diagonal: o } of _n) {
		const t = se(M, v, r, s, i, m, N, S, P, I, Math.max(1, u), e, o, l);
		for (const n of t) {
			const t = I++;
			U(t), N[t] = n.mL, S[t] = n.mA, P[t] = n.mB, C[t] = n.size;
		}
	}
	if (L.length > 0) for (let e = 0; e < i; e++) v[e] === Gn && (v[e] = -1);
	re(M, v, r, i, m, N, S, P);
	const R = new Float64Array(I), $ = new Float64Array(I), q = new Float64Array(I), z = new Float64Array(I), T = new Float64Array(I), E = new Float64Array(I), B = new Int32Array(I), j = new Int32Array(I), O = new Uint8Array(I);
	for (const e of L) O[e.id] = 1;
	const D = () => {
		C.fill(0, 0, I), R.fill(0), $.fill(0), q.fill(0), z.fill(0), T.fill(0), E.fill(0), B.fill(0), j.fill(0);
		for (let t = 0; t < i; t++) {
			const n = v[t];
			n < 0 || (R[n] += M[3 * t], $[n] += M[3 * t + 1], q[n] += M[3 * t + 2], C[n]++, w[t] < a && (z[n] += M[3 * t], T[n] += M[3 * t + 1], E[n] += M[3 * t + 2], B[n]++, 0 !== w[t] && 1 !== O[n] || j[n]++));
		}
	};
	D();
	const K = new Uint8Array(I);
	for (let e = 0; e < I; e++) Yn(B[e], C[e], l * l) ? (N[e] = z[e] / B[e], S[e] = T[e] / B[e], P[e] = E[e] / B[e]) : C[e] > 0 && (N[e] = R[e] / C[e], S[e] = $[e] / C[e], P[e] = q[e] / C[e], K[e] = 1);
	const H = function(t, n, r, s, i, a, l, c, h, f, u) {
		const d = r * s, y = new Float64Array(3 * i), p = new Uint8Array(i), g = new Uint8Array(i), m = new Float64Array(i);
		for (let e = 0; e < d; e++) {
			const t = n[e];
			if (t < 0 || 0 === a[t]) continue;
			const o = e % r;
			0 !== o && n[e - 1] === t || m[t]++, o !== r - 1 && n[e + 1] === t || m[t]++, (e < r || n[e - r] !== t) && m[t]++, (e >= d - r || n[e + r] !== t) && m[t]++;
		}
		const M = new Uint8Array(i);
		let x = !1;
		for (let e = 0; e < i; e++) 0 !== a[e] && 0 !== l[e] && 2 * l[e] <= 6 * u * m[e] && (M[e] = 1, x = !0);
		if (!x) return {
			ink: y,
			unmixed: p,
			band: g
		};
		const w = new Int32Array(i + 1);
		for (let e = 0; e < d; e++) {
			const t = n[e];
			t >= 0 && 1 === M[t] && w[t + 1]++;
		}
		for (let e = 0; e < i; e++) w[e + 1] += w[e];
		const b = new Int32Array(w[i]), A = w.slice(0, i);
		for (let e = 0; e < d; e++) {
			const t = n[e];
			t >= 0 && 1 === M[t] && (b[A[t]++] = e);
		}
		const k = new Float64Array(3 * i);
		for (let e = 0; e < i; e++) {
			const [t, n, r] = o(c[e], h[e], f[e]);
			k[3 * e] = t, k[3 * e + 1] = n, k[3 * e + 2] = r;
		}
		const v = /* @__PURE__ */ new Float64Array(3), F = (t, n) => {
			n[0] = -2 === t ? 1 : k[3 * t], n[1] = -2 === t ? 1 : k[3 * t + 1], n[2] = -2 === t ? 1 : k[3 * t + 2];
		}, I = (t, n) => {
			const e = k[3 * t] - k[3 * n], o = k[3 * t + 1] - k[3 * n + 1], r = k[3 * t + 2] - k[3 * n + 2];
			return e * e + o * o + r * r < .1 * .1;
		}, N = Math.max(1, Math.round(6 * u)), S = new Int32Array(b.length), P = () => {
			for (let t = 0; t < i; t++) if (0 !== M[t]) for (let e = w[t]; e < w[t + 1]; e++) {
				const o = b[e], i = o % r, a = (o - i) / r;
				let l = 1 / 0, c = -1;
				for (const [e, h, f] of Xn) for (let o = 1; o <= N && o * f < l; o++) {
					const u = i + e * o, d = a + h * o;
					if (u < 0 || d < 0 || u >= r || d >= s) break;
					const y = n[d * r + u];
					if (!(y === t || y >= 0 && I(y, t))) {
						l = o * f, c = y < 0 ? -2 : y;
						break;
					}
				}
				S[e] = c;
			}
		}, C = new Float64Array(b.length), U = new Float64Array(b.length), L = /* @__PURE__ */ new Float64Array(7), R = (n) => {
			const e = w[n], o = w[n + 1];
			let r = k[3 * n], s = k[3 * n + 1], i = k[3 * n + 2], a = 0;
			for (let f = 0; f < 3; f++) {
				let n = 0;
				for (let a = e; a < o; a++) {
					if (C[a] = NaN, -1 === S[a]) continue;
					F(S[a], v);
					const e = r - v[0], o = s - v[1], l = i - v[2], c = e * e + o * o + l * l;
					if (c < 1e-9) continue;
					const h = 4 * b[a];
					C[a] = ((t[h] / 255 - v[0]) * e + (t[h + 1] / 255 - v[1]) * o + (t[h + 2] / 255 - v[2]) * l) / c, U[n++] = C[a];
				}
				if (0 === n) return !1;
				const l = U.subarray(0, n).toSorted()[Math.min(n - 1, Math.floor(.75 * n))];
				a = l;
				let c = 0, h = 0, f = 0, u = 0;
				for (let r = e; r < o; r++) {
					if (!(C[r] >= l)) continue;
					const n = 4 * b[r];
					c += t[n], h += t[n + 1], f += t[n + 2], u++;
				}
				r = c / u / 255, s = h / u / 255, i = f / u / 255;
			}
			let l = 0, c = 0, h = 0;
			for (let f = e; f < o; f++) {
				if (-1 === S[f]) continue;
				F(S[f], v);
				const n = r - v[0], e = s - v[1], o = i - v[2], a = n * n + e * e + o * o;
				c += a;
				const u = 4 * b[f], d = t[u] / 255 - v[0], y = t[u + 1] / 255 - v[1], p = t[u + 2] / 255 - v[2], g = a < 1e-9 ? 0 : Math.min(1, Math.max(0, (d * n + y * e + p * o) / a)), m = d - g * n, M = y - g * e, x = p - g * o;
				l += m * m + M * M + x * x, U[h++] = g;
			}
			return L[0] = r, L[1] = s, L[2] = i, L[3] = Math.sqrt(l / h), L[4] = Math.sqrt(c / h), L[5] = U.subarray(0, h).toSorted()[h - 1 >> 1], L[6] = a, !0;
		};
		P();
		const $ = new Float64Array(3 * i), q = new Uint8Array(i);
		for (let e = 0; e < i; e++) 0 !== M[e] && R(e) && ($[3 * e] = L[0], $[3 * e + 1] = L[1], $[3 * e + 2] = L[2], q[e] = 1);
		for (let e = 0; e < i; e++) 0 !== q[e] && (k[3 * e] = $[3 * e], k[3 * e + 1] = $[3 * e + 1], k[3 * e + 2] = $[3 * e + 2]);
		P();
		const z = new Float64Array(b.length), T = (n, e, o) => {
			const r = e[0];
			let s = 1;
			for (; s < e.length && I(e[s], r);) s++;
			if (s === e.length) return !1;
			const i = e[s];
			let a = 0, l = 0;
			for (let t = 0; t < e.length; t++) I(e[t], r) ? a += o[t] : I(e[t], i) && (l += o[t]);
			if (Math.min(a, l) < .25 * (a + l)) return !1;
			const c = k[3 * r], h = k[3 * r + 1], f = k[3 * r + 2], u = k[3 * i] - c, d = k[3 * i + 1] - h, y = k[3 * i + 2] - f, p = u * u + d * d + y * y, g = .2 * .2 * p, m = w[n], M = w[n + 1];
			let x = 0;
			for (let w = m; w < M; w++) {
				const n = 4 * b[w], e = t[n] / 255 - c, o = t[n + 1] / 255 - h, r = t[n + 2] / 255 - f, s = (e * u + o * d + r * y) / p;
				z[w - m] = s;
				const i = e - s * u, a = o - s * d, l = r - s * y;
				s >= 0 && s <= 1 && i * i + a * a + l * l <= g && x++;
			}
			const A = M - m;
			if (x < .7 * A) return !1;
			const v = z.subarray(0, A).toSorted(), F = v[Math.floor(.5 * (A - 1))], N = v[Math.floor(.8 * (A - 1))] - v[Math.floor(.2 * (A - 1))];
			return F >= .1 && F <= .9 && N >= .2;
		}, E = [];
		for (let e = 0; e < i; e++) 0 === a[e] && l[e] >= 64 * u * u && E.push(e);
		const B = (t, n, o, r) => {
			const s = Math.max(o.length > 0 ? o[0] : 0, r), i = [];
			for (let c = 0; c < Math.min(n.length, 4) && !(o[c] < .25 * s); c++) {
				const t = n[c];
				i.push(e(k[3 * t], k[3 * t + 1], k[3 * t + 2]));
			}
			if (r >= .25 * s && i.push(e(1, 1, 1)), 0 === i.length) return !0;
			let a = !0;
			for (let e = 0; e < i.length && a; e++) for (let t = e + 1; t < i.length; t++) if (Wn(i[e], i[t]) >= .1) {
				a = !1;
				break;
			}
			const l = e(t[0], t[1], t[2]), u = a || ((t) => E.some((n) => Wn(t, [
				c[n],
				h[n],
				f[n]
			]) < .06))(l) ? .125 : .25;
			for (const e of i) if (Wn(l, e) < u) return !1;
			return !0;
		}, j = /* @__PURE__ */ new Float64Array(15), O = (t, n) => Math.min(1 === n ? Math.hypot(t[0] - j[0], t[1] - j[1], t[2] - j[2]) : en(t, j, n), on(t, j, n)), D = /* @__PURE__ */ new Float64Array(3), K = (n, e) => {
			let o = 0, r = 0, s = 0;
			for (let a = w[n]; a < w[n + 1]; a++) {
				if (!(C[a] >= L[6])) continue;
				const n = 4 * b[a];
				D[0] = t[n] / 255, D[1] = t[n + 1] / 255, D[2] = t[n + 2] / 255;
				const i = O(D, e);
				o += i, r += i * i, s++;
			}
			const i = o / s;
			return Math.sqrt(Math.max(0, r / s - i * i) / s);
		}, H = new Int32Array(i), X = new Int32Array(i), W = /* @__PURE__ */ new Float64Array(3);
		for (let o = 0; o < i; o++) {
			if (0 === M[o]) continue;
			const t = R(o) && L[3] <= .1 * L[4];
			let n = 0, r = !1, s = 0;
			for (let e = w[o]; e < w[o + 1]; e++) {
				const t = S[e];
				-1 !== t && (-2 !== t ? 0 === H[t]++ && (X[n++] = t) : (r = !0, s++));
			}
			const i = Array.from(X.subarray(0, n)).toSorted((t, n) => H[n] - H[t] || t - n), a = i.map((t) => H[t]);
			for (let e = 0; e < n; e++) H[X[e]] = 0;
			let l = !1;
			if (t) {
				let t = 0;
				for (let o = 0; o < Math.min(n, 4); o++) j[3 * t] = k[3 * i[o]], j[3 * t + 1] = k[3 * i[o] + 1], j[3 * t + 2] = k[3 * i[o] + 2], t++;
				r && (j[3 * t] = 1, j[3 * t + 1] = 1, j[3 * t + 2] = 1, t++), W[0] = L[0], W[1] = L[1], W[2] = L[2];
				const e = O(W, t);
				l = e > nn, l && e < 1 / 0 && L[5] < .5 && (l = e - nn > K(o, t)), l && (l = B(L, i, a, s));
			}
			if (l) {
				const [t, n, r] = e(L[0], L[1], L[2]);
				y[3 * o] = t, y[3 * o + 1] = n, y[3 * o + 2] = r, p[o] = 1;
			} else n >= 2 && T(o, i, a) && (g[o] = 1);
		}
		return {
			ink: y,
			unmixed: p,
			band: g
		};
	}(t.data, v, r, s, I, K, C, N, S, P, l);
	for (let e = 0; e < I; e++) 0 !== H.unmixed[e] && (N[e] = H.ink[3 * e], S[e] = H.ink[3 * e + 1], P[e] = H.ink[3 * e + 2]);
	let X = !1;
	for (let e = 0; e < i; e++) {
		const t = v[e];
		t >= 0 && 1 === H.band[t] && (v[e] = -1, X = !0);
	}
	X && (re(M, v, r, i, m, N, S, P), D());
	const G = Float64Array.from(R), Z = Float64Array.from($), Q = Float64Array.from(q), Y = new Uint8Array(I);
	for (let e = 0; e < I; e++) 0 !== C[e] && (Yn(B[e], C[e], l * l) ? (N[e] = z[e] / B[e], S[e] = T[e] / B[e], P[e] = E[e] / B[e]) : 1 === H.unmixed[e] ? (N[e] = H.ink[3 * e], S[e] = H.ink[3 * e + 1], P[e] = H.ink[3 * e + 2], G[e] = N[e] * C[e], Z[e] = S[e] * C[e], Q[e] = P[e] * C[e]) : (N[e] = R[e] / C[e], S[e] = $[e] / C[e], P[e] = q[e] / C[e], Y[e] = 1));
	const _ = new Uint8Array(I), V = new Float64Array(3 * I);
	if (f > 0) {
		const n = (.5 * f * l / k) ** 2, e = new Uint8Array(I);
		let i = !1;
		for (let t = 0; t < I; t++) C[t] >= Math.max(1, u) && C[t] <= n && (e[t] = 1, i = !0);
		if (i) {
			const n = new Float64Array(3 * I);
			for (let t = 0; t < I; t++) {
				const [e, r, s] = o(N[t], S[t], P[t]);
				n[3 * t] = e, n[3 * t + 1] = r, n[3 * t + 2] = s;
			}
			const i = function(t, n, e, o, r, s, i) {
				const a = e * o, l = s.length, c = new Float64Array(l), h = new Float64Array(l), f = new Float64Array(3 * l), u = new Int32Array(rn.length), d = new Int32Array(rn.length), y = /* @__PURE__ */ new Float64Array(15), p = /* @__PURE__ */ new Float64Array(3), g = (t, n) => {
					const e = r[3 * t] - r[3 * n], o = r[3 * t + 1] - r[3 * n + 1], s = r[3 * t + 2] - r[3 * n + 2];
					return e * e + o * o + s * s < .05 * .05;
				};
				for (let x = 0; x < a; x++) {
					const i = n[x];
					if (i < 0 || 0 === s[i]) continue;
					h[i]++;
					const a = t[4 * x] / 255 - r[3 * i], l = t[4 * x + 1] / 255 - r[3 * i + 1], m = t[4 * x + 2] / 255 - r[3 * i + 2];
					if (a * a + l * l + m * m > .05 * .05) continue;
					const M = x / e | 0, w = x - M * e;
					let b = 0, A = !1;
					for (const [t, r] of rn) {
						const s = w + t, a = M + r;
						if (s < 0 || a < 0 || s >= e || a >= o) continue;
						const l = n[a * e + s];
						if (l === i) continue;
						if (l < 0) {
							A = !0;
							continue;
						}
						if (g(l, i)) continue;
						let c = !1;
						for (let t = 0; t < b; t++) if (u[t] === l) {
							d[t]++, c = !0;
							break;
						}
						c || (u[b] = l, d[b] = 1, b++);
					}
					for (let t = 1; t < b; t++) {
						const n = u[t], e = d[t];
						let o = t - 1;
						for (; o >= 0 && (d[o] < e || d[o] === e && u[o] > n);) u[o + 1] = u[o], d[o + 1] = d[o], o--;
						u[o + 1] = n, d[o + 1] = e;
					}
					const k = Math.min(b, 4);
					for (let t = 0; t < k; t++) y[3 * t] = r[3 * u[t]], y[3 * t + 1] = r[3 * u[t] + 1], y[3 * t + 2] = r[3 * u[t] + 2];
					let v, F = k;
					A && (y[3 * F] = 1, y[3 * F + 1] = 1, y[3 * F + 2] = 1, F++), p[0] = t[4 * x] / 255, p[1] = t[4 * x + 1] / 255, p[2] = t[4 * x + 2] / 255, v = 0 === F ? 1 / 0 : 1 === F ? Math.hypot(p[0] - y[0], p[1] - y[1], p[2] - y[2]) : en(p, y, F), v > .025 && on(p, y, F) > .025 && (c[i]++, f[3 * i] += p[0], f[3 * i + 1] += p[1], f[3 * i + 2] += p[2]);
				}
				const m = i * i, M = new Uint8Array(l);
				for (let x = 0; x < l; x++) {
					c[x] > 0 && (f[3 * x] /= c[x], f[3 * x + 1] /= c[x], f[3 * x + 2] /= c[x]);
					const t = c[x] / m;
					t >= Math.max(8, .00048828125 * a / m) ? M[x] = 1 : t >= Math.max(8, .5 * h[x] / m) && (M[x] = 2);
				}
				return {
					represented: M,
					evidence: f
				};
			}(t.data, v, r, s, n, e, l);
			_.set(i.represented);
			for (let t = 0; t < I; t++) {
				if (0 === _[t]) continue;
				const [n, e, o] = d(i.evidence[3 * t], i.evidence[3 * t + 1], i.evidence[3 * t + 2]);
				V[3 * t] = n, V[3 * t + 1] = e, V[3 * t + 2] = o;
			}
		}
	}
	const J = function(t, n, e, r, s, i, a, l, c, h, f, u, y, g, m, M, x, w, b, A, k, v, F, I, N, S, P, C, U, L, R) {
		const $ = new Int32Array(r);
		for (let o = 0; o < r; o++) $[o] = o;
		const q = (t) => {
			let n = t;
			for (; $[n] !== n;) n = $[n];
			for (; $[t] !== n;) {
				const e = $[t];
				$[t] = n, t = e;
			}
			return n;
		}, z = (t, n) => {
			const e = s[t] - s[n], o = i[t] - i[n], r = a[t] - a[n];
			return Math.sqrt(e * e + o * o + r * r);
		}, T = 64 * R * R, E = (t) => A[t] >= T && A[t] >= .25 * b[t] && Yn(b[t], l[t], R * R), B = (t, n) => N > 0 && E(t) && E(n), j = Math.min(S, .015), O = (t, n) => {
			if (B(t, n)) return z(t, n);
			const e = 0 === u[t] && 0 === u[n], o = e ? c[t] / l[t] - c[n] / l[n] : y[t] / l[t] - y[n] / l[n], r = e ? h[t] / l[t] - h[n] / l[n] : g[t] / l[t] - g[n] / l[n], s = e ? f[t] / l[t] - f[n] / l[n] : m[t] / l[t] - m[n] / l[n];
			return Math.sqrt(o * o + r * r + s * s);
		}, D = (t, n) => N <= 0 ? I : B(t, n) ? j : S + .5 * N * R * (1 / Math.sqrt(l[t]) + 1 / Math.sqrt(l[n])), K = /* @__PURE__ */ new Float64Array(3), H = (t, n) => {
			const e = l[t] + l[n], o = b[t] + b[n];
			Yn(o, e, R * R) ? (K[0] = (M[t] + M[n]) / o, K[1] = (x[t] + x[n]) / o, K[2] = (w[t] + w[n]) / o) : (K[0] = (c[t] + c[n]) / e, K[1] = (h[t] + h[n]) / e, K[2] = (f[t] + f[n]) / e);
		}, X = (t, n) => {
			const e = l[t] >= l[n] ? t : n;
			return H(t, n), ie(s[e], i[e], a[e], K[0], K[1], K[2]) >= Qn;
		}, W = (t, n) => b[l[t] < l[n] ? t : n] >= T, G = (t, n) => {
			const e = l[t] >= l[n] ? t : n, o = e === t ? n : t, r = l[t] + l[n];
			r > 0 && (H(e, o), s[e] = K[0], i[e] = K[1], a[e] = K[2]), y[e] += y[o], g[e] += g[o], m[e] += m[o], c[e] += c[o], h[e] += h[o], f[e] += f[o], u[e] &= u[o], M[e] += M[o], x[e] += x[o], w[e] += w[o], b[e] += b[o], A[e] += A[o], l[e] = r, $[o] = e, k[o] > 0 && (0 === k[e] || k[o] < k[e]) && (k[e] = k[o], v[3 * e] = v[3 * o], v[3 * e + 1] = v[3 * o + 1], v[3 * e + 2] = v[3 * o + 2]);
		}, Z = (t, n) => ie(s[t], i[t], a[t], s[n], i[n], a[n]), Q = (t, n) => {
			const [e, r, l] = o(s[n], i[n], a[n]), [c, h, f] = d(e, r, l);
			return p(v[3 * t], v[3 * t + 1], v[3 * t + 2], c, h, f);
		}, Y = (t, n, e) => {
			const o = l[t] <= l[n] ? t : n, r = o === t ? n : t;
			return k[o] > 0 && l[t] >= P && l[n] >= P && e >= S && Q(o, r) >= (1 === k[o] ? Qn : 10);
		}, _ = () => {
			const o = /* @__PURE__ */ new Set(), s = [];
			for (let i = 0; i < e; i++) for (let a = 0; a < n; a++) {
				const l = i * n + a, c = t[l];
				if (c < 0) continue;
				const h = q(c);
				if (a + 1 < n) {
					const n = t[l + 1];
					if (n >= 0) {
						const t = q(n);
						if (h !== t) {
							const n = h < t ? h * r + t : t * r + h;
							o.has(n) || (o.add(n), s.push(h < t ? [h, t] : [t, h]));
						}
					}
				}
				if (i + 1 < e) {
					const e = t[l + n];
					if (e >= 0) {
						const t = q(e);
						if (h !== t) {
							const n = h < t ? h * r + t : t * r + h;
							o.has(n) || (o.add(n), s.push(h < t ? [h, t] : [t, h]));
						}
					}
				}
			}
			return s;
		};
		let V = 0;
		for (let o = 0; o < r; o++) l[o] > 0 && V++;
		for (let o = 0; o < 64; o++) {
			const t = _().map(([t, n]) => [
				t,
				n,
				O(t, n)
			]).toSorted((t, n) => t[2] - n[2] || t[0] - n[0] || t[1] - n[1]);
			let n = !1;
			for (const [e, o, r] of t) {
				const t = q(e), s = q(o);
				if (t === s) continue;
				const i = D(t, s), a = l[t] < P || l[s] < P;
				(r < i || a) && !Y(t, s, r) && (!a && O(t, s) >= i && (X(t, s) || N > 0 && W(t, s)) || (G(t, s), V--, n = !0));
			}
			if (!n) break;
		}
		const J = N > 0 ? S : I, tt = [];
		for (let o = 0; o < r; o++) q(o) === o && l[o] > 0 && tt.push(o);
		tt.sort((t, n) => l[n] - l[t] || t - n);
		const nt = [];
		for (const o of tt) {
			let t = -1, n = 1 / 0;
			if (k[o] > 0 && !Yn(b[o], l[o], R * R)) for (const e of nt) {
				const r = Q(o, e);
				r >= Qn || r >= n || (t = e, n = r);
			}
			if (-1 === t) for (const e of nt) {
				const r = z(o, e);
				if (r >= n) continue;
				const s = B(o, e);
				(r < (s ? j : J) || Z(o, e) < (s ? 1 : Qn)) && (t = e, n = r);
			}
			-1 === t ? nt.push(o) : (G(t, o), V--);
		}
		const et = function(t) {
			return t >= Zn ? Math.max(t, 64) : Math.min(2 * t, 64);
		}(C), ot = C > 0 && U ? Math.min(C + function(t, n) {
			const e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = (t) => {
				let n = t;
				for (; o.get(n) !== n;) n = o.get(n);
				return n;
			};
			for (const i of t) {
				const t = n(i.id);
				o.has(t) || o.set(t, t);
				const s = e.get(i.from);
				void 0 === s ? e.set(i.from, t) : o.set(r(s), r(t));
			}
			let s = 0;
			for (const [i, a] of o) a === i && s++;
			return o.size - s;
		}(L, q), et) : C;
		if (ot > 0 && V > ot) {
			const t = [];
			for (let h = 0; h < r; h++) q(h) === h && l[h] > 0 && t.push(h);
			const n = new Uint8Array(r);
			for (const r of t) n[r] = 1;
			const e = new Int32Array(r).fill(-1), o = new Float64Array(r).fill(1 / 0), s = 16 * R * R, i = (t, n) => {
				const e = z(t, n);
				return l[t] * l[n] / (l[t] + l[n]) * e * e;
			}, a = (t, n) => l[t] >= s && l[n] >= s && (Z(t, n) >= 10 || B(t, n) && z(t, n) >= F), c = (r) => {
				let s = -1, a = 1 / 0;
				for (const e of t) {
					if (e === r || 0 === n[e]) continue;
					const t = i(r, e);
					(t < a || t === a && e < s) && (a = t, s = e);
				}
				e[r] = s, o[r] = a;
			};
			for (const r of t) c(r);
			for (; V > ot;) {
				let r = -1;
				for (const i of t) 0 === n[i] || e[i] < 0 || (-1 === r || o[i] < o[r]) && (r = i);
				if (-1 === r) break;
				const s = e[r];
				if (U && V <= et && a(r, s)) break;
				G(r, s), V--;
				const l = q(r), h = l === r ? s : r;
				n[h] = 0, c(l);
				for (const a of t) if (0 !== n[a] && a !== l) if (e[a] === l || e[a] === h) c(a);
				else {
					const t = i(a, l);
					(t < o[a] || t === o[a] && l < e[a]) && (e[a] = l, o[a] = t);
				}
			}
		}
		for (let o = 0; o < r; o++) $[o] = q(o);
		return $;
	}(v, r, s, I, N, S, P, C, G, Z, Q, Y, R, $, q, z, T, E, B, j, _, V, a, h, f, k, u, y, g, L, l), tt = new Int32Array(I).fill(-1), nt = new Float64Array(I);
	let et = 0;
	const ot = new Int32Array(i);
	for (let e = 0; e < i; e++) {
		const t = v[e];
		if (t < 0) {
			ot[e] = -1;
			continue;
		}
		const n = J[t];
		let o = tt[n];
		-1 === o && (o = et++, tt[n] = o), ot[e] = o, nt[o] += H.unmixed[t];
	}
	const rt = {
		width: r,
		height: s,
		data: ot,
		count: et
	}, st = new Uint8Array(3 * et), it = new Array(et), at = new Uint32Array(et), lt = new Uint8Array(et);
	for (let e = 0; e < I; e++) {
		const t = tt[J[e]];
		if (t < 0 || void 0 !== it[t]) continue;
		lt[t] = nt[t] >= C[J[e]] / 2 ? 1 : 0;
		const [n, r, s] = o(N[J[e]], S[J[e]], P[J[e]]), i = Math.round(255 * n), a = Math.round(255 * r), l = Math.round(255 * s);
		st[3 * t] = i, st[3 * t + 1] = a, st[3 * t + 2] = l, it[t] = c(i, a, l);
	}
	(function(t, n, e, o = 1) {
		const { width: r, height: s, data: i } = n, a = r * s;
		if (n.count < 3 || 0 === a) return 0;
		const l = t.data, c = Math.max(2, Math.round(2 * o)), h = new Int32Array(a).fill(-1), f = new Float64Array(c), u = (t, n, o, r) => {
			const s = 4 * t, { t: i, resid2: a } = zt(l, t, e, n, o);
			if (i < .1 || i > .9 || a > 144) return -1;
			const c = l[s] - e[3 * r], h = l[s + 1] - e[3 * r + 1], f = l[s + 2] - e[3 * r + 2];
			return c * c + h * h + f * f >= 1296 ? i : -1;
		}, d = (t, n, o) => Tt(e, o, t, n).resid2 >= 1296;
		for (const [y, p, g] of [[
			1,
			r,
			s
		], [
			r,
			s,
			r
		]]) for (let t = 0; t < g; t++) {
			const n = 1 === y ? t * r : t;
			for (let t = 1; t + 1 < p; t++) {
				const e = n + t * y, o = i[e], r = i[e - y];
				if (!(o < 0 || r < 0 || r === o)) for (let n = 1; n <= c && t + n < p; n++) {
					const t = e + (n - 1) * y;
					if (i[t] !== o) break;
					const s = i[t + y];
					if (s === o) continue;
					if (s < 0 || s === r || !d(r, s, o)) break;
					let a = !0;
					for (let i = 0; i < n && a; i++) f[i] = u(e + i * y, r, s, o), a = f[i] >= 0;
					if (!a) break;
					let l = 0;
					for (let e = 0; e < n; e++) l += f[e];
					const c = Math.round(l);
					for (let o = 0; o < n; o++) {
						const t = e + o * y;
						h[t] < 0 && (h[t] = o < c ? r : s);
					}
					break;
				}
			}
		}
		for (let y = 0; y < a; y++) h[y] < 0 || (i[y] = h[y]);
	})(t, rt, st, l);
	const ct = jn(t, rt, st, w, a, l);
	(function(t, n, e, o, r, s = 1, i = 1 / 0) {
		let a = 0;
		for (let l = 0; l < 2; l++) {
			const l = Gt(t, n, e, o, r, s, i);
			if (0 === l) break;
			a += l;
		}
	})(t, rt, st, w, a, l, ct.slope), function(t, n, e, o, r, s = 1, i = 1, a = jn(t, n, e, o, r, s)) {
		const l = {
			px: t.data,
			labels: n,
			paletteRgb: e,
			gradient: o,
			flatThreshold: r,
			scale: s,
			minArea: Math.max(1, i),
			...a
		};
		let c = 0;
		for (const h of [
			Mn,
			An,
			Pn,
			zn,
			Tn,
			Dn
		]) c += h(l);
	}(t, rt, st, w, a, l, u, ct);
	for (let e = 0; e < i; e++) ot[e] >= 0 && at[ot[e]]++;
	const ht = {
		labels: rt,
		paletteHex: it,
		paletteRgb: st,
		counts: at
	};
	return function(t, { labels: n, paletteRgb: r, paletteHex: s, counts: i }, a, l, h, f) {
		const { width: u, data: d, count: y } = n, p = f * f, g = new Float64Array(y);
		for (let e = 0; e < d.length; e++) d[e] >= 0 && l[e] < h && g[d[e]]++;
		const m = new Float64Array(y), M = new Float64Array(3 * y), x = Math.round(f);
		for (let e = 0; e < d.length; e++) {
			const o = d[e];
			if (!(o < 0 || Yn(g[o], i[o], p)) && Kn(n, e, x, (t) => t === o)) {
				m[o]++;
				for (let n = 0; n < 3; n++) M[3 * o + n] += t[3 * e + n];
			}
		}
		const w = new Float64Array(3 * y);
		for (let o = 0; o < y; o++) {
			const [t, n, s] = r.subarray(3 * o, 3 * o + 3);
			w.set(e(t / 255, n / 255, s / 255), 3 * o);
		}
		const b = new Float64Array(3 * y), A = new Float64Array(y), k = (t, n) => {
			if (!(t === n || t < 0 || n < 0)) {
				A[t]++, A[n]++;
				for (let e = 0; e < 3; e++) b[3 * t + e] += w[3 * n + e], b[3 * n + e] += w[3 * t + e];
			}
		};
		for (let e = 0; e < d.length; e++) e % u < u - 1 && k(d[e], d[e + 1]), e + u < d.length && k(d[e], d[e + u]);
		for (let e = 0; e < y; e++) {
			const t = m[e];
			if (!Yn(t, i[e], p)) continue;
			if (1 === a[e] && t < ne * i[e]) continue;
			const n = [
				0,
				1,
				2
			].map((n) => M[3 * e + n] / t), l = (t) => Math.sqrt([
				0,
				1,
				2
			].reduce((n, o) => n + (t[o] - b[3 * e + o] / A[e]) ** 2, 0));
			if ((0 === A[e] ? 0 : l(w.subarray(3 * e, 3 * e + 3)) - l(n)) > (1 === a[e] ? ee : 0)) continue;
			const h = o(n[0], n[1], n[2]).map((t) => Math.round(255 * t));
			r.set(h, 3 * e), s[e] = c(h[0], h[1], h[2]);
		}
	}(M, ht, lt, w, a, l), function(t, n, e, o, r, s, i) {
		const { data: a, count: l } = n, h = (n) => t[4 * n] << 16 | t[4 * n + 1] << 8 | t[4 * n + 2], f = new Int32Array(l), u = new Float64Array(l), d = new Float64Array(l);
		for (let c = 0; c < a.length; c++) {
			const t = a[c];
			t < 0 || e[c] >= o || (d[t]++, 0 === u[t] && (f[t] = h(c)), u[t] += f[t] === h(c) ? 1 : -1);
		}
		u.fill(0);
		for (let c = 0; c < a.length; c++) {
			const t = a[c];
			t >= 0 && e[c] < o && h(c) === f[t] && u[t]++;
		}
		for (let y = 0; y < l; y++) {
			if (2 * u[y] <= d[y] || u[y] < 64 * i * i) continue;
			const t = [
				f[y] >> 16,
				f[y] >> 8 & 255,
				255 & f[y]
			];
			oe(r.subarray(3 * y, 3 * y + 3), t) >= Qn || (r.set(t, 3 * y), s[y] = c(t[0], t[1], t[2]));
		}
	}(t.data, rt, w, a, st, it, l), function(t) {
		const { labels: n, paletteHex: e, paletteRgb: o, counts: r } = t, s = new Int32Array(n.count).fill(-1), i = /* @__PURE__ */ new Map(), a = [];
		for (let u = 0; u < n.count; u++) {
			if (0 === r[u]) continue;
			let t = i.get(e[u]);
			void 0 === t && (t = a.length, i.set(e[u], t), a.push(e[u])), s[u] = t;
		}
		const l = a.length;
		if (l === n.count) return t;
		const c = n.data;
		for (let u = 0; u < c.length; u++) c[u] >= 0 && (c[u] = s[c[u]]);
		const h = new Uint8Array(3 * l), f = new Uint32Array(l);
		for (let u = 0; u < n.count; u++) {
			const t = s[u];
			t < 0 || (h.set(o.subarray(3 * u, 3 * u + 3), 3 * t), f[t] += r[u]);
		}
		return {
			labels: {
				width: n.width,
				height: n.height,
				data: c,
				count: l
			},
			paletteHex: a,
			paletteRgb: h,
			counts: f
		};
	}(ht);
}
const ne = 1 / 3, ee = .03;
function oe(t, n) {
	const [e, o, r] = d(t[0] / 255, t[1] / 255, t[2] / 255), [s, i, a] = d(n[0] / 255, n[1] / 255, n[2] / 255);
	return p(e, o, r, s, i, a);
}
function re(t, n, e, o, r, s, i, a) {
	let l = Math.max(1024, o), c = new Float64Array(l), h = new Int32Array(l), f = new Int32Array(l), u = 0;
	const d = (t, n) => {
		const e = c[t];
		c[t] = c[n], c[n] = e;
		const o = h[t];
		h[t] = h[n], h[n] = o;
		const r = f[t];
		f[t] = f[n], f[n] = r;
	}, y = (t, n) => c[t] < c[n] || c[t] === c[n] && h[t] < h[n], p = () => {
		if (u--, u > 0) {
			c[0] = c[u], h[0] = h[u], f[0] = f[u];
			let t = 0;
			for (;;) {
				const n = 2 * t + 1, e = 2 * t + 2;
				let o = t;
				if (n < u && y(n, o) && (o = n), e < u && y(e, o) && (o = e), o === t) break;
				d(t, o), t = o;
			}
		}
	}, g = (t, n) => {
		const r = t - (t / e | 0) * e;
		r > 0 && m(t - 1, n), r < e - 1 && m(t + 1, n), t >= e && m(t - e, n), t < o - e && m(t + e, n);
	}, m = (e, o) => {
		-1 !== n[e] || null !== r && 0 === r[e] || ((t, n, e) => {
			(() => {
				if (u < l) return;
				l *= 2;
				const t = new Float64Array(l);
				t.set(c), c = t;
				const n = new Int32Array(l);
				n.set(h), h = n;
				const e = new Int32Array(l);
				e.set(f), f = e;
			})();
			let o = u++;
			for (c[o] = t, h[o] = n, f[o] = e; o > 0;) {
				const t = o - 1 >> 1;
				if (c[t] < c[o] || c[t] === c[o] && h[t] <= h[o]) break;
				d(o, t), o = t;
			}
		})(Vn(t, e, s[o], i[o], a[o]), e, o);
	};
	for (let M = 0; M < o; M++) n[M] >= 0 && g(M, n[M]);
	for (; u > 0;) {
		const t = h[0], e = f[0];
		p(), -1 === n[t] && (n[t] = e, g(t, e));
	}
	for (let M = 0; M < o; M++) -1 !== n[M] || null !== r && 0 === r[M] || (n[M] = 0);
}
function se(t, n, e, o, r, s, i, a, l, c, h, f, u, d) {
	const y = f * f, p = Math.round(24 * d), g = Math.round(3 * d), m = new Int32Array(r).fill(-1), M = (e, o, r, i) => {
		if (-1 !== m[e] || -1 !== n[e] || null !== s && 0 === s[e]) return !1;
		const a = t[3 * e] - o, l = t[3 * e + 1] - r, c = t[3 * e + 2] - i;
		return a * a + l * l + c * c < y;
	}, x = new Int32Array(r), w = new Int32Array(r);
	let b = 64, A = new Int32Array(b), k = new Int32Array(b), v = 0, F = 0;
	for (let j = 0; j < r; j++) {
		if (-1 !== m[j] || -1 !== n[j] || null !== s && 0 === s[j]) continue;
		if (v === b) {
			b *= 2;
			const t = new Int32Array(b);
			t.set(A), A = t;
			const n = new Int32Array(b);
			n.set(k), k = n;
		}
		const o = v++, i = F;
		let a = 0, l = 0, c = 0, h = 0;
		for (w[h++] = j, m[j] = o; h > 0;) {
			const n = w[--h];
			x[F++] = n, a += t[3 * n], l += t[3 * n + 1], c += t[3 * n + 2];
			const s = F - i, f = a / s, d = l / s, y = c / s, p = n - (n / e | 0) * e;
			if (p > 0 && M(n - 1, f, d, y) && (m[n - 1] = o, w[h++] = n - 1), p < e - 1 && M(n + 1, f, d, y) && (m[n + 1] = o, w[h++] = n + 1), n >= e && M(n - e, f, d, y) && (m[n - e] = o, w[h++] = n - e), n < r - e && M(n + e, f, d, y) && (m[n + e] = o, w[h++] = n + e), u) {
				const t = n >= e, s = n < r - e, i = p > 0, a = p < e - 1;
				t && i && M(n - e - 1, f, d, y) && (m[n - e - 1] = o, w[h++] = n - e - 1), t && a && M(n - e + 1, f, d, y) && (m[n - e + 1] = o, w[h++] = n - e + 1), s && i && M(n + e - 1, f, d, y) && (m[n + e - 1] = o, w[h++] = n + e - 1), s && a && M(n + e + 1, f, d, y) && (m[n + e + 1] = o, w[h++] = n + e + 1);
			}
		}
		A[o] = i, k[o] = F - i;
	}
	const I = [];
	for (let j = 0; j < v; j++) k[j] >= h && I.push(j);
	if (0 === I.length) return [];
	const N = new Float64Array(v), S = new Float64Array(v), P = new Float64Array(v);
	for (const j of I) {
		const n = A[j], e = n + k[j];
		let o = 0, r = 0, s = 0;
		for (let i = n; i < e; i++) {
			const n = 3 * x[i];
			o += t[n], r += t[n + 1], s += t[n + 2];
		}
		N[j] = o / k[j], S[j] = r / k[j], P[j] = s / k[j];
	}
	const C = (t, n, e) => t < c ? e[t] : n[t - c], U = new Float64Array(I.length), L = new Float64Array(I.length), R = new Float64Array(I.length);
	let $ = 0;
	const q = (t, r, s, i) => {
		for (let a = 1; a <= p; a++) {
			const l = t + s * a, c = r + i * a;
			if (l < 0 || c < 0 || l >= e || c >= o) return -1;
			const h = n[c * e + l];
			if (h >= 0) return $ = a, h;
		}
		return -1;
	}, z = (n, o, r, s, c, h, f) => {
		const u = C(f, U, i), d = C(f, L, a), y = C(f, R, l);
		for (let i = 1; i < h; i++) {
			const a = (r + c * i) * e + o + s * i;
			if (m[a] !== n && Vn(t, a, u, d, y) < .1) return i;
		}
		return 0;
	}, T = (t, n) => {
		const o = A[t], r = k[t], s = N[t], c = S[t], h = P[t], f = (t) => {
			const n = C(t, U, i) - s, e = C(t, L, a) - c, o = C(t, R, l) - h;
			return Math.sqrt(n * n + e * e + o * o);
		}, u = (t, n) => {
			const e = C(t, U, i) - C(n, U, i), o = C(t, L, a) - C(n, L, a), r = C(t, R, l) - C(n, R, l);
			return Math.sqrt(e * e + o * o + r * r);
		};
		let d = 0, y = 0, p = 0;
		for (let i = 0; i < r && !((d + r - i) / r < n); i++) {
			const n = x[o + i], r = n - (n / e | 0) * e, s = n / e | 0;
			let a = 0, l = 0, c = !1;
			for (let e = 0; e < 2; e++) {
				const n = 0 === e ? 1 : 0, o = 0 === e ? 0 : 1;
				let i = q(r, s, -n, -o), h = $, d = q(r, s, n, o), m = $;
				if (i < 0 || d < 0) continue;
				if (i !== d) {
					const e = i, a = d, l = z(t, r, s, -n, -o, h, a), c = z(t, r, s, n, o, m, e);
					l > 0 && (i = a, h = l), c > 0 && (d = e, m = c);
				}
				const M = f(i), x = f(d), w = M < x ? M : x;
				y += w, p++;
				const b = u(i, d);
				w < (b < .1 ? .125 : .25) ? (M <= x ? h : m) <= g && (c = !0) : (a++, M + x - b >= .25 && l++);
			}
			!c && a > 0 && l === a && d++;
		}
		return {
			extreme: d / r,
			contrast: p > 0 ? y / p : 0
		};
	}, E = new Float64Array(v);
	for (const j of I) E[j] = T(j, 0).contrast;
	I.sort((t, n) => E[n] - E[t] || t - n);
	const B = [];
	for (const j of I) {
		if (T(j, .7).extreme < .7) continue;
		const t = c + B.length, e = A[j], o = e + k[j];
		for (let r = e; r < o; r++) n[x[r]] = t;
		U[B.length] = N[j], L[B.length] = S[j], R[B.length] = P[j], B.push({
			mL: N[j],
			mA: S[j],
			mB: P[j],
			size: k[j]
		});
	}
	return B;
}
function ie(t, n, e, r, s, i) {
	const [a, l, c] = o(t, n, e), [h, f, u] = o(r, s, i), [y, g, m] = d(a, l, c), [M, x, w] = d(h, f, u);
	return p(y, g, m, M, x, w);
}
function ae(t) {
	return t <= 0 ? 0 : t >= 1 ? 255 : 256 * t | 0;
}
function le(t, n, e) {
	if (n <= 1) return t;
	const o = e?.keepContrast ? e.keepContrast * e.keepContrast : 0, r = e?.protect?.data ?? null, i = e?.oklab, { width: a, height: l, data: c } = t, h = a * l;
	if (0 === h) return t;
	let f = t.count;
	for (let s = 0; s < h; s++) c[s] >= f && (f = c[s] + 1);
	const u = new Int32Array(f), d = new Int32Array(f), y = new Uint8Array(h), p = new Int32Array(h), g = new Int32Array(h);
	let m = /* @__PURE__ */ new Int32Array(64), M = /* @__PURE__ */ new Int32Array(64), x = /* @__PURE__ */ new Int32Array(64), w = /* @__PURE__ */ new Int32Array(64), b = 0, A = 0, k = 0;
	const v = (t, e) => {
		const o = c[t], r = k;
		let s = r, i = t, l = 0, f = !1;
		for (p[l++] = t, y[t] = 1; l > 0;) {
			const t = p[--l];
			if (g[s++] = t, t < i && (i = t), e && s - r >= n) {
				f = !0;
				break;
			}
			const u = t - (t / a | 0) * a;
			if (u > 0) {
				const n = y[t - 1];
				if (1 !== n && c[t - 1] === o) {
					if (2 === n) {
						f = !0;
						break;
					}
					y[t - 1] = 1, p[l++] = t - 1;
				}
			}
			if (u < a - 1) {
				const n = y[t + 1];
				if (1 !== n && c[t + 1] === o) {
					if (2 === n) {
						f = !0;
						break;
					}
					y[t + 1] = 1, p[l++] = t + 1;
				}
			}
			if (t >= a) {
				const n = y[t - a];
				if (1 !== n && c[t - a] === o) {
					if (2 === n) {
						f = !0;
						break;
					}
					y[t - a] = 1, p[l++] = t - a;
				}
			}
			if (t < h - a) {
				const n = y[t + a];
				if (1 !== n && c[t + a] === o) {
					if (2 === n) {
						f = !0;
						break;
					}
					y[t + a] = 1, p[l++] = t + a;
				}
			}
		}
		if (f) {
			for (let t = r; t < s; t++) y[g[t]] = 2;
			for (let t = 0; t < l; t++) y[p[t]] = 2;
			return -1;
		}
		const u = s - r;
		return u >= n ? -1 : (k = s, b === m.length && (m = ce(m), M = ce(M), x = ce(x)), m[b] = r, M[b] = u, x[b] = i, b++);
	}, F = (t) => {
		if (t < 0) return;
		A === w.length && (w = ce(w));
		const n = x[t];
		let e = A++;
		for (; e > 0;) {
			const t = e - 1 >> 1;
			if (x[w[t]] <= n) break;
			w[e] = w[t], e = t;
		}
		w[e] = t;
	}, I = () => {
		if (0 === A) return -1;
		const t = w[0], n = w[--A];
		if (A > 0) {
			const t = x[n];
			let e = 0;
			for (;;) {
				let n = 2 * e + 1;
				if (n >= A) break;
				if (n + 1 < A && x[w[n + 1]] < x[w[n]] && n++, x[w[n]] >= t) break;
				w[e] = w[n], e = n;
			}
			w[e] = n;
		}
		return t;
	}, N = (t) => {
		const n = m[t], e = n + M[t], l = c[g[n]];
		let f = !1, y = 0;
		for (let o = n; o < e; o++) {
			const t = g[o];
			null !== r && 0 !== r[t] && (f = !0);
			const n = t - (t / a | 0) * a;
			if (n > 0) {
				const n = c[t - 1];
				-1 !== n && n !== l && 0 === u[n]++ && (d[y++] = n);
			}
			if (n < a - 1) {
				const n = c[t + 1];
				-1 !== n && n !== l && 0 === u[n]++ && (d[y++] = n);
			}
			if (t >= a) {
				const n = c[t - a];
				-1 !== n && n !== l && 0 === u[n]++ && (d[y++] = n);
			}
			if (t < h - a) {
				const n = c[t + a];
				-1 !== n && n !== l && 0 === u[n]++ && (d[y++] = n);
			}
		}
		let p = -1, x = 0;
		for (let o = 0; o < y; o++) {
			const t = d[o], n = u[t];
			u[t] = 0, (n > x || n === x && t < p) && (x = n, p = t);
		}
		if (f) return !1;
		if (-1 === p) return !1;
		if (i && function(t, n, e, o) {
			const r = 3 * n, i = 3 * e;
			return s(t[r], t[r + 1], t[r + 2], t[i], t[i + 1], t[i + 2]) >= o;
		}(i, l, p, o)) return !1;
		for (let o = n; o < e; o++) c[g[o]] = p;
		return !0;
	}, S = (t, n) => {
		if (0 !== y[t] || -1 === c[t]) return;
		const e = v(t, !0);
		e >= 0 && x[e] > n && F(e);
	}, P = Math.max(4096, h >> 3);
	let C = new Int32Array(Math.min(1024, P)), U = 0, L = !0;
	const R = (t) => {
		if (L) return;
		const n = m[t], e = M[t];
		if (U + e > P) L = !0;
		else {
			for (; U + e > C.length;) C = ce(C);
			for (let t = n; t < n + e; t++) C[U++] = g[t];
		}
	};
	for (let s = 0; s < 8; s++) {
		y.fill(0), b = 0, A = 0, k = 0;
		const t = !L;
		if (t) for (let e = 0; e < U; e++) {
			const t = C[e], n = t - (t / a | 0) * a;
			0 === y[t] && -1 !== c[t] && F(v(t, !0)), n > 0 && 0 === y[t - 1] && -1 !== c[t - 1] && F(v(t - 1, !0)), n < a - 1 && 0 === y[t + 1] && -1 !== c[t + 1] && F(v(t + 1, !0)), t >= a && 0 === y[t - a] && -1 !== c[t - a] && F(v(t - a, !0)), t < h - a && 0 === y[t + a] && -1 !== c[t + a] && F(v(t + a, !0));
		}
		else for (let e = 0; e < h; e++) 0 === y[e] && -1 !== c[e] && v(e, !1);
		U = 0, L = !1;
		let n = !1;
		if (t) for (let e = I(); e >= 0; e = I()) {
			if (!N(e)) continue;
			n = !0, R(e);
			const t = x[e], o = m[e], r = o + M[e];
			for (let n = o; n < r; n++) {
				const e = g[n], o = e - (e / a | 0) * a;
				o > 0 && S(e - 1, t), o < a - 1 && S(e + 1, t), e >= a && S(e - a, t), e < h - a && S(e + a, t);
			}
		}
		else for (let e = 0; e < b; e++) N(e) && (n = !0, R(e));
		if (!n) break;
	}
	return t;
}
function ce(t) {
	const n = new Int32Array(2 * t.length);
	return n.set(t), n;
}
function he(t, n) {
	if (n < 0) return 0;
	const { width: e, height: o, data: r } = t, s = e * o, i = new Int32Array(s);
	let a = 0;
	const l = (t) => {
		r[t] === n && (r[t] = -1, i[a++] = t);
	};
	for (let h = 0; h < e; h++) l(h), l((o - 1) * e + h);
	for (let h = 0; h < o; h++) l(h * e), l(h * e + (e - 1));
	let c = 0;
	for (; a > 0;) {
		const t = i[--a];
		c++;
		const n = t - (t / e | 0) * e;
		n > 0 && l(t - 1), n < e - 1 && l(t + 1), t >= e && l(t - e), t < s - e && l(t + e);
	}
	return c;
}
function fe(t) {
	const { width: n, height: e, data: o } = t, r = n * e, s = new Uint8Array(r), i = new Int32Array(r), a = new Int32Array(r), l = [];
	for (let c = 0; c < r; c++) {
		if (1 === s[c] || o[c] < 0) continue;
		const t = o[c];
		let e = 0, h = 0;
		i[e++] = c, s[c] = 1;
		let f = !0, u = -2;
		for (; e > 0;) {
			const l = i[--e];
			a[h++] = l;
			const c = l - (l / n | 0) * n;
			if (0 === c) f = !1;
			else {
				const n = l - 1;
				o[n] === t ? 0 === s[n] && (s[n] = 1, i[e++] = n) : o[n] < 0 ? f = !1 : -2 === u ? u = o[n] : u !== o[n] && (f = !1);
			}
			if (c === n - 1) f = !1;
			else {
				const n = l + 1;
				o[n] === t ? 0 === s[n] && (s[n] = 1, i[e++] = n) : o[n] < 0 ? f = !1 : -2 === u ? u = o[n] : u !== o[n] && (f = !1);
			}
			if (l < n) f = !1;
			else {
				const r = l - n;
				o[r] === t ? 0 === s[r] && (s[r] = 1, i[e++] = r) : o[r] < 0 ? f = !1 : -2 === u ? u = o[r] : u !== o[r] && (f = !1);
			}
			if (l >= r - n) f = !1;
			else {
				const r = l + n;
				o[r] === t ? 0 === s[r] && (s[r] = 1, i[e++] = r) : o[r] < 0 ? f = !1 : -2 === u ? u = o[r] : u !== o[r] && (f = !1);
			}
		}
		f && u >= 0 && l.push({
			label: t,
			surround: u,
			pixels: a.slice(0, h)
		});
	}
	return l;
}
function ue(t) {
	const { width: n, height: e, data: o } = t, r = n * e, s = new Float32Array(r);
	for (let i = 0; i < r; i++) s[i] = 0 !== o[i] ? 1e9 : 0;
	for (let i = 0; i < e; i++) for (let t = 0; t < n; t++) {
		const e = i * n + t;
		let o = s[e];
		0 !== o && (t > 0 && s[e - 1] + 3 < o && (o = s[e - 1] + 3), i > 0 && (s[e - n] + 3 < o && (o = s[e - n] + 3), t > 0 && s[e - n - 1] + 4 < o && (o = s[e - n - 1] + 4), t < n - 1 && s[e - n + 1] + 4 < o && (o = s[e - n + 1] + 4)), s[e] = o);
	}
	for (let i = e - 1; i >= 0; i--) for (let t = n - 1; t >= 0; t--) {
		const o = i * n + t;
		let r = s[o];
		0 !== r && (t < n - 1 && s[o + 1] + 3 < r && (r = s[o + 1] + 3), i < e - 1 && (s[o + n] + 3 < r && (r = s[o + n] + 3), t < n - 1 && s[o + n + 1] + 4 < r && (r = s[o + n + 1] + 4), t > 0 && s[o + n - 1] + 4 < r && (r = s[o + n - 1] + 4)), s[o] = r);
	}
	for (let i = 0; i < r; i++) s[i] /= 3;
	return s;
}
const de = Math.fround, ye = /* @__PURE__ */ new Float32Array(1), pe = new Uint32Array(ye.buffer);
var ge = class {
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
		for (let o = 0; o < this.size; o++) {
			pe[0] = this.base + o << 15;
			const n = ye[0];
			this.start[o] = n, this.inv[o] = 1 / n, this.at[o] = Math.pow(n, t);
		}
		this.c1 = t, this.c2 = this.c1 * (t - 1) / 2, this.c3 = this.c2 * (t - 2) / 3, this.c4 = this.c3 * (t - 3) / 4, this.c5 = this.c4 * (t - 4) / 5;
	}
	of(t) {
		ye[0] = t;
		const n = (pe[0] >>> 15) - this.base;
		if (n >= 0 && n < this.size) {
			const e = (t - this.start[n]) * this.inv[n], o = this.at[n] * (1 + e * (this.c1 + e * (this.c2 + e * (this.c3 + e * (this.c4 + e * this.c5))))), r = de(.9999999999999 * o);
			if (r === de(1.0000000000001 * o)) return r;
		}
		return de(Math.pow(t, this.a));
	}
};
const me = ["linearRgb", "srgb"], Me = Math.fround, xe = Me(.04045), we = Me(.0031308), be = Me(12.92), Ae = Me(.055), ke = Me(1.055), ve = Me(2.4), Fe = Me(1 / ve), Ie = new ge(ve, -4, 1), Ne = new ge(Fe, -9, 1);
function Se(t) {
	const n = Math.round(255 * t);
	return n > 0 && n <= 255 && Ce[n] === t ? Ue[n] : Pe(t);
}
function Pe(t) {
	return t <= xe ? Me(t / be) : Ie.of(Me(Me(t + Ae) / ke));
}
const Ce = Float64Array.from({ length: 256 }, (t, n) => Me(n / 255)), Ue = Ce.map(Pe);
function Le(t, n, e) {
	return t < n ? n : t > e ? e : t;
}
function Re(t) {
	return n = Me(Le(t, 0, 1)), Me(n <= we ? n * be : Me(ke * Ne.of(n)) - Ae);
	var n;
}
function $e(t, n) {
	return "linearRgb" === n ? function(t) {
		return [
			Re(t[0]),
			Re(t[1]),
			Re(t[2])
		];
	}(t) : [
		Me(Le(t[0], 0, 1)),
		Me(Le(t[1], 0, 1)),
		Me(Le(t[2], 0, 1))
	];
}
function qe(t) {
	return "flat" !== t.kind;
}
function ze(t, n, e, o) {
	const r = o[0] - e[0], s = o[1] - e[1], i = r * r + s * s;
	return i <= 0 ? 0 : Le(((t - e[0]) * r + (n - e[1]) * s) / i, 0, 1);
}
function Te(t, n, e, o, r, s, i) {
	if (o <= 0) return 0;
	const a = t - e[0], l = n - e[1];
	let c;
	if (1 === r) c = Math.sqrt(a * a + l * l);
	else {
		const t = a * i + l * s, n = (-a * s + l * i) * r;
		c = Math.sqrt(t * t + n * n);
	}
	return Le(c / o, 0, 1);
}
var Ee = class {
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
			const o = t.mids.length;
			this.offsets = new Float64Array(o), this.stops = new Float64Array(3 * (o + 2)), this.stops.set(t.c0, 0);
			for (let n = 0; n < o; n++) this.offsets[n] = t.mids[n].offset, this.stops.set(t.mids[n].color, 3 * (n + 1));
			if (this.stops.set(t.c1, 3 * (o + 1)), "linearRgb" === t.interp) {
				this.lin = new Float64Array(this.stops.length);
				for (let t = 0; t < this.stops.length; t++) this.lin[t] = Se(this.stops[t]);
			} else this.lin = /* @__PURE__ */ new Float64Array(0);
			"radial" === t.kind && 1 !== t.aspect && (n = Math.sin(t.angle), e = Math.cos(t.angle));
		}
		this.sn = n, this.cs = e;
	}
	tAt(t, n) {
		const e = this.model;
		return "flat" === e.kind ? 0 : "linear" === e.kind ? ze(t, n, e.p0, e.p1) : Te(t, n, e.c, e.r, e.aspect, this.sn, this.cs);
	}
	colorAt(t, n, e, o) {
		const r = this.model;
		if ("flat" === r.kind) return e[o] = this.stops[0], e[o + 1] = this.stops[1], void (e[o + 2] = this.stops[2]);
		const s = "linear" === r.kind ? ze(t, n, r.p0, r.p1) : Te(t, n, r.c, r.r, r.aspect, this.sn, this.cs);
		this.colorAtT(s, e, o);
	}
	colorAtT(t, n, e) {
		const o = this.stops;
		if ("flat" === this.model.kind) return n[e] = o[0], n[e + 1] = o[1], void (n[e + 2] = o[2]);
		const r = this.offsets;
		let s = r.length, i = t;
		if (s > 0) {
			let n = 0;
			for (let e = 0; e < r.length; e++) {
				const o = r[e];
				if (t <= o) {
					s = e, i = o > n ? (t - n) / (o - n) : 0;
					break;
				}
				n = o;
			}
			s === r.length && (i = n < 1 ? (t - n) / (1 - n) : 1);
		}
		const a = 3 * s;
		if ("linearRgb" === this.model.interp) {
			const t = this.lin;
			n[e] = Re(t[a] + (t[a + 3] - t[a]) * i), n[e + 1] = Re(t[a + 1] + (t[a + 4] - t[a + 1]) * i), n[e + 2] = Re(t[a + 2] + (t[a + 5] - t[a + 2]) * i);
		} else {
			const t = Me(i);
			n[e] = Me(o[a] + Me(Me(o[a + 3] - o[a]) * t)), n[e + 1] = Me(o[a + 1] + Me(Me(o[a + 4] - o[a + 1]) * t)), n[e + 2] = Me(o[a + 2] + Me(Me(o[a + 5] - o[a + 2]) * t));
		}
	}
};
function Be(t) {
	if ("flat" === t.kind) return t.color;
	const { c0: n, c1: e } = t;
	return [
		Me(Me(.5) * Me(n[0] + e[0])),
		Me(Me(.5) * Me(n[1] + e[1])),
		Me(Me(.5) * Me(n[2] + e[2]))
	];
}
function je(t, n, e, o) {
	return "flat" === t.kind ? t : {
		...t,
		c0: n,
		mids: e,
		c1: o
	};
}
function Oe(t, n) {
	return {
		model: {
			kind: "flat",
			color: [
				Me(t[0]),
				Me(t[1]),
				Me(t[2])
			]
		},
		chi2: 0,
		params: 3,
		cost: 3 * n
	};
}
function De(t) {
	return Ke(t, -.5);
}
function Ke(t, n) {
	return "flat" === t.kind ? t : "linear" === t.kind ? {
		...t,
		p0: [t.p0[0] + n, t.p0[1] + n],
		p1: [t.p1[0] + n, t.p1[1] + n]
	} : {
		...t,
		c: [t.c[0] + n, t.c[1] + n]
	};
}
const He = 4096;
function Xe(t) {
	return Math.max(Math.floor(t / He), 1);
}
function We(t, n, e, o) {
	const r = t % n, s = (t - r) / n;
	return r > 0 && r + 1 < n && s > 0 && s + 1 < e && o(t - 1) && o(t + 1) && o(t - n) && o(t + n);
}
function Ge(t, n, e, o) {
	let r = 0;
	for (let s = 0; s < t.length; s++) We(t[s], n, e, o) && r++;
	return r;
}
function Ze(t, n, e, o, r, s, i) {
	const a = new Int32Array(o.length);
	let l = 0;
	for (let d = 0; d < o.length; d++) {
		const t = o[d];
		(null === s || s(t)) && (i && !We(t, n, e, r) || (a[l++] = t));
	}
	const c = function(t) {
		const n = t.length;
		let e = [0];
		for (let s = 1; s < n; s++) if (t[s] < t[s - 1] && (e.push(s), e.length > Qe)) return t.toSorted();
		let o = t.slice();
		if (1 === e.length) return o;
		let r = new Int32Array(n);
		for (; e.length > 1;) {
			const t = [];
			for (let i = 0; i < e.length; i += 2) {
				const s = e[i], a = i + 1 < e.length ? e[i + 1] : n, l = i + 2 < e.length ? e[i + 2] : n;
				let c = s, h = a, f = s;
				for (; c < a && h < l;) r[f++] = o[c] <= o[h] ? o[c++] : o[h++];
				for (; c < a;) r[f++] = o[c++];
				for (; h < l;) r[f++] = o[h++];
				t.push(s);
			}
			e = t;
			const s = o;
			o = r, r = s;
		}
		return o;
	}(a.subarray(0, l)), h = new Float64Array(l), f = new Float64Array(l), u = new Float32Array(3 * l);
	for (let d = 0; d < l; d++) {
		const e = c[d], o = e % n;
		h[d] = o, f[d] = (e - o) / n, u[3 * d] = t[3 * e], u[3 * d + 1] = t[3 * e + 1], u[3 * d + 2] = t[3 * e + 2];
	}
	return new Ye(c, h, f, u);
}
const Qe = 64;
var Ye = class {
	px;
	x;
	y;
	srgb;
	n;
	linear = null;
	wide = null;
	constructor(t, n, e, o) {
		this.px = t, this.x = n, this.y = e, this.srgb = o, this.n = t.length;
	}
	get lin() {
		if (null === this.linear) {
			const t = new Float64Array(this.srgb.length);
			for (let n = 0; n < t.length; n++) t[n] = Se(this.srgb[n]);
			this.linear = t;
		}
		return this.linear;
	}
	get srgbWide() {
		return this.wide ??= Float64Array.from(this.srgb), this.wide;
	}
};
function _e(t, n) {
	let e = 0, o = t.n - 1;
	const r = t.px;
	for (; e <= o;) {
		const t = e + o >>> 1, s = r[t];
		if (s === n) return t;
		s < n ? e = t + 1 : o = t - 1;
	}
	return -1;
}
function Ve(t) {
	const n = Math.max(t.n, 1);
	let e = 0, o = 0;
	for (let r = 0; r < t.n; r++) e += t.x[r];
	for (let r = 0; r < t.n; r++) o += t.y[r];
	return [e / n, o / n];
}
function Je(t, n) {
	return "linearRgb" === n ? t.lin : t.srgbWide;
}
function to(t, n) {
	const e = Math.max(n, 1);
	let o = 0, r = 0, s = 0;
	for (let i = 0; i < n; i++) o += t[3 * i], r += t[3 * i + 1], s += t[3 * i + 2];
	return [
		o / e,
		r / e,
		s / e
	];
}
const no = Math.PI / 180;
function eo(t, n) {
	return t > n || Number.isNaN(n) ? t : n;
}
function oo(t, n) {
	return t < n || Number.isNaN(n) ? t : n;
}
function ro(t, n, e) {
	let o = 0;
	for (let b = 0; b < e; b++) o += n[b];
	const r = o / e, s = to(t, e), [i, a, l] = s;
	let c = 0, h = 0, f = 0, u = 0, d = 0, y = 0, p = 0;
	for (let b = 0; b < e; b++) {
		const e = n[b] - r;
		c += e * e;
		const o = t[3 * b] - i, s = t[3 * b + 1] - a, g = t[3 * b + 2] - l;
		h += e * o, d += o * o, f += e * s, y += s * s, u += e * g, p += g * g;
	}
	const g = [
		h,
		f,
		u
	], m = [
		d,
		y,
		p
	], M = [
		0,
		0,
		0
	], x = [
		0,
		0,
		0
	];
	let w = 0;
	for (let b = 0; b < 3; b++) x[b] = c > 1e-12 ? g[b] / c : 0, M[b] = s[b] - x[b] * r, w += eo(m[b] - x[b] * x[b] * c, 0);
	return {
		resid: w,
		a: M,
		g: x
	};
}
var so = class {
	xs;
	ys;
	cols;
	cbar;
	scc;
	t;
	constructor(t, n, e) {
		const o = n.length;
		this.cols = e, this.cbar = to(e, o);
		const r = [
			0,
			0,
			0
		];
		for (let s = 0; s < o; s++) for (let t = 0; t < 3; t++) {
			const n = e[3 * s + t] - this.cbar[t];
			r[t] += n * n;
		}
		this.scc = r, this.xs = new Float64Array(o), this.ys = new Float64Array(o);
		for (let s = 0; s < o; s++) this.xs[s] = t.x[n[s]], this.ys[s] = t.y[n[s]];
		this.t = new Float64Array(o);
	}
	radial(t, n) {
		const e = this.t;
		let o = 0;
		for (let r = 0; r < e.length; r++) {
			const s = this.xs[r] - t, i = this.ys[r] - n;
			e[r] = Math.sqrt(s * s + i * i), o += e[r];
		}
		return this.finish(o);
	}
	elliptic(t, n, e, o, r) {
		const s = this.t;
		let i = 0;
		for (let a = 0; a < s.length; a++) {
			const l = this.xs[a] - t, c = this.ys[a] - n, h = l * o + c * e, f = (-l * e + c * o) * r;
			s[a] = Math.sqrt(h * h + f * f), i += s[a];
		}
		return this.finish(i);
	}
	ellipticT(t, n, e, o, r) {
		const s = this.t;
		for (let i = 0; i < s.length; i++) {
			const a = this.xs[i] - t, l = this.ys[i] - n, c = a * o + l * e, h = (-a * e + l * o) * r;
			s[i] = Math.sqrt(c * c + h * h);
		}
	}
	finish(t) {
		const n = this.t, e = n.length, o = t / e;
		let r = 0, s = 0, i = 0, a = 0;
		const l = this.cols, [c, h, f] = this.cbar;
		for (let y = 0; y < e; y++) {
			const t = n[y] - o;
			r += t * t, s += t * (l[3 * y] - c), i += t * (l[3 * y + 1] - h), a += t * (l[3 * y + 2] - f);
		}
		const u = [
			s,
			i,
			a
		];
		let d = 0;
		for (let y = 0; y < 3; y++) {
			const t = r > 1e-12 ? u[y] / r : 0;
			d += eo(this.scc[y] - t * t * r, 0);
		}
		return d;
	}
	finishSpline() {
		const t = this.scc[0] + this.scc[1] + this.scc[2], n = this.t;
		let e = Number.MAX_VALUE, o = -Number.MAX_VALUE;
		for (let p = 0; p < n.length; p++) e = oo(e, n[p]), o = eo(o, n[p]);
		if (o - e <= 1e-9) return t;
		const r = (o - e) / 7, s = 7 - 1e-12, i = /* @__PURE__ */ new Float64Array(8), a = /* @__PURE__ */ new Float64Array(8), l = /* @__PURE__ */ new Float64Array(24), c = this.cols;
		for (let p = 0; p < n.length; p++) {
			const t = oo((n[p] - e) / r, s), o = t > 0 ? Math.floor(t) : 0, h = t - o, f = 1 - h, u = h;
			i[o] += f * f, i[o + 1] += u * u, a[o] += f * u;
			for (let n = 0; n < 3; n++) {
				const t = c[3 * p + n] - this.cbar[n];
				l[3 * o + n] += f * t, l[3 * (o + 1) + n] += u * t;
			}
		}
		for (let p = 0; p < 8; p++) i[p] += 1e-9;
		const h = /* @__PURE__ */ new Float64Array(8), f = /* @__PURE__ */ new Float64Array(8);
		f[0] = i[0], h[0] = a[0] / f[0];
		for (let p = 1; p < 8; p++) f[p] = i[p] - a[p - 1] * h[p - 1], h[p] = p + 1 < 8 ? a[p] / f[p] : 0;
		let u = 0;
		const d = /* @__PURE__ */ new Float64Array(8), y = /* @__PURE__ */ new Float64Array(8);
		for (let p = 0; p < 3; p++) {
			d[0] = l[p] / f[0];
			for (let t = 1; t < 8; t++) d[t] = (l[3 * t + p] - a[t - 1] * d[t - 1]) / f[t];
			y[7] = d[7];
			for (let t = 6; t >= 0; t--) y[t] = d[t] - h[t] * y[t + 1];
			for (let t = 0; t < 8; t++) u += y[t] * l[3 * t + p];
		}
		return eo(t - u, 0);
	}
};
function io(t, n) {
	const [e, o, r] = to(t, n);
	let s = 0, i = 0, a = 0, l = 0, c = 0, h = 0;
	for (let y = 0; y < n; y++) {
		const n = t[3 * y] - e, f = t[3 * y + 1] - o, u = t[3 * y + 2] - r;
		s += n * n, i += n * f, a += n * u, l += f * f, c += f * u, h += u * u;
	}
	const f = [
		[
			s,
			i,
			a
		],
		[
			i,
			l,
			c
		],
		[
			a,
			c,
			h
		]
	];
	if (f[0][0] + f[1][1] + f[2][2] <= 1e-12) return null;
	const u = 1 / Math.sqrt(3);
	let d = [
		u,
		u,
		u
	];
	for (let y = 0; y < 30; y++) {
		const t = [
			0,
			0,
			0
		];
		for (let e = 0; e < 3; e++) for (let n = 0; n < 3; n++) t[e] += f[e][n] * d[n];
		const n = Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]);
		if (n <= 1e-15) return null;
		d = [
			t[0] / n,
			t[1] / n,
			t[2] / n
		];
	}
	return d;
}
function ao(t, n, e) {
	const o = t.n;
	let r = 0, s = 0, i = 0, a = 0, l = 0;
	const c = Xe(o);
	for (let u = 0; u < o; u += c) {
		const o = t.px[u];
		if (o % e === 0 || o < e) continue;
		const c = _e(t, o - 1), h = _e(t, o + 1), f = _e(t, o - e), d = _e(t, o + e);
		if (c < 0 || h < 0 || f < 0 || d < 0) continue;
		const y = .5 * (n[h] - n[c]), p = .5 * (n[d] - n[f]), g = Math.sqrt(y * y + p * p);
		if (g <= 1e-9) continue;
		const m = -p / g, M = y / g, x = m * t.x[u] + M * t.y[u];
		r += g * m * m, s += g * m * M, i += g * M * M, a += g * m * x, l += g * M * x;
	}
	const h = r * i - s * s, f = r + i;
	return h > f * f * 1e-9 ? [(i * a - s * l) / h, (r * l - s * a) / h] : null;
}
function lo(t) {
	let n = Number.MAX_VALUE, e = -Number.MAX_VALUE, o = Number.MAX_VALUE, r = -Number.MAX_VALUE;
	for (let s = 0; s < t.n; s++) n = oo(n, t.x[s]);
	for (let s = 0; s < t.n; s++) e = eo(e, t.x[s]);
	for (let s = 0; s < t.n; s++) o = oo(o, t.y[s]);
	for (let s = 0; s < t.n; s++) r = eo(r, t.y[s]);
	return {
		xmin: n,
		xmax: e,
		ymin: o,
		ymax: r,
		bw: eo(e - n, 4),
		bh: eo(r - o, 4)
	};
}
function co(t, n, e) {
	return t < n ? n : t > e ? e : t;
}
function ho(t, n, e) {
	return [co(n, t.xmin - t.bw, t.xmax + t.bw), co(e, t.ymin - t.bh, t.ymax + t.bh)];
}
function fo(t, n) {
	const e = Math.max(Math.floor(t / 1024), 1), o = t > 0 ? Math.ceil(t / e) : 0, r = new Int32Array(o), s = new Float64Array(3 * o);
	for (let i = 0; i < o; i++) {
		const t = i * e;
		r[i] = t, s[3 * i] = n[3 * t], s[3 * i + 1] = n[3 * t + 1], s[3 * i + 2] = n[3 * t + 2];
	}
	return {
		idx: r,
		cols: s
	};
}
function uo(t, n, e) {
	const o = new Float64Array(n);
	for (let r = 0; r < n; r++) o[r] = t[3 * r] * e[0] + t[3 * r + 1] * e[1] + t[3 * r + 2] * e[2];
	return o;
}
const yo = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1],
	[1, 1],
	[1, -1],
	[-1, 1],
	[-1, -1]
];
function po(t, n, e, o, r, s) {
	const i = new Float64Array(t.n);
	let a = -Number.MAX_VALUE;
	for (let l = 0; l < t.n; l++) {
		const c = t.x[l] - n, h = t.y[l] - e;
		if (1 === o) i[l] = Math.sqrt(c * c + h * h);
		else {
			const t = c * s + h * r, n = (-c * r + h * s) * o;
			i[l] = Math.sqrt(t * t + n * n);
		}
		a = eo(a, i[l]);
	}
	return {
		rho: i,
		r: a
	};
}
function go(t, n, e, o, r, s, i, a) {
	const { a: l, g: c } = ro(t, r, n);
	return {
		kind: "radial",
		c: [o[0], o[1]],
		r: s,
		c0: $e(l, e),
		c1: $e([
			l[0] + c[0] * s,
			l[1] + c[1] * s,
			l[2] + c[2] * s
		], e),
		interp: e,
		aspect: i,
		angle: a,
		mids: []
	};
}
function mo(t, n, e, o) {
	if ("radial" !== o.kind) return null;
	const { c: r, aspect: s, angle: i } = o, a = 1 === s ? 0 : Math.sin(i), l = 1 === s ? 1 : Math.cos(i), { rho: c, r: h } = po(t, r[0], r[1], s, a, l);
	return h < .5 ? null : go(n, t.n, e, r, c, h, s, i);
}
const Mo = [
	.01,
	.01,
	.001,
	.001
];
function xo(t) {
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
function wo(t, n, e) {
	const o = 7 - 1e-12, r = (t - n) / e;
	return r < o ? r : o;
}
function bo(t) {
	return t > 0 ? Math.floor(t) : 0;
}
function Ao(t, n) {
	const e = /* @__PURE__ */ new Float64Array(8);
	e[0] = n[0] / t.m[0];
	for (let r = 1; r < 8; r++) e[r] = (n[r] - t.e[r - 1] * e[r - 1]) / t.m[r];
	const o = /* @__PURE__ */ new Float64Array(8);
	o[7] = e[7];
	for (let r = 6; r >= 0; r--) o[r] = e[r] - t.cp[r] * o[r + 1];
	return o;
}
function ko(t, n) {
	return !!Number.isNaN(t) || !Number.isNaN(n) && t >= n;
}
function vo(t, n, e) {
	const o = t.map((t) => t.slice()), r = n.slice();
	let s = 0;
	for (let a = 0; a < e; a++) s = eo(s, Math.abs(o[a][a]));
	if (s <= 0 || !Number.isFinite(s)) return null;
	for (let a = 0; a < e; a++) {
		let t = a;
		for (let r = a + 1; r < e; r++) ko(Math.abs(o[r][a]), Math.abs(o[t][a])) && (t = r);
		if (Math.abs(o[t][a]) <= 1e-14 * s) return null;
		const n = o[a];
		o[a] = o[t], o[t] = n;
		const i = r[a];
		r[a] = r[t], r[t] = i;
		for (let s = a + 1; s < e; s++) {
			const t = o[s][a] / o[a][a];
			for (let n = a; n < e; n++) o[s][n] -= t * o[a][n];
			r[s] -= t * r[a];
		}
	}
	const i = [
		0,
		0,
		0,
		0
	];
	for (let a = e - 1; a >= 0; a--) {
		let t = r[a];
		for (let n = a + 1; n < e; n++) t -= o[a][n] * i[n];
		i[a] = t / o[a][a];
	}
	for (let a = 0; a < e; a++) if (!Number.isFinite(i[a])) return null;
	return i;
}
function Fo(t, n) {
	return t.ellipticT(n[0], n[1], Math.sin(n[2]), Math.cos(n[2]), Math.exp(n[3])), t.finishSpline();
}
function Io(t, n, e, o, r, s, i, a) {
	const l = t.xs[n] - e[0], c = t.ys[n] - e[1], h = l * r + c * o, f = (-l * o + c * r) * s, u = Math.sqrt(h * h + f * f);
	u <= 1e-12 ? a.fill(0) : (a[0] = i > 0 ? (-h * r + f * s * o) / u : 0, a[1] = i > 1 ? (-h * o - f * s * r) / u : 0, a[2] = i > 2 ? h * f * (1 / s - s) / u : 0, a[3] = i > 3 ? f * f / u : 0);
}
function No(t, n, e) {
	const o = function(t) {
		const n = t.t;
		let e = Number.MAX_VALUE, o = 0, r = -Number.MAX_VALUE, s = 0;
		for (let p = 0; p < n.length; p++) n[p] < e && (e = n[p], o = p), n[p] > r && (r = n[p], s = p);
		if (r - e <= 1e-9) return null;
		const i = (r - e) / 7, a = /* @__PURE__ */ new Float64Array(8), l = /* @__PURE__ */ new Float64Array(8), c = /* @__PURE__ */ new Float64Array(24), h = t.cols;
		for (let p = 0; p < n.length; p++) {
			const o = wo(n[p], e, i), r = bo(o), s = o - r, f = 1 - s, u = s;
			a[r] += f * f, a[r + 1] += u * u, l[r] += f * u;
			for (let n = 0; n < 3; n++) {
				const e = h[3 * p + n] - t.cbar[n];
				c[3 * r + n] += f * e, c[3 * (r + 1) + n] += u * e;
			}
		}
		const f = /* @__PURE__ */ new Float64Array(8), u = /* @__PURE__ */ new Float64Array(8);
		f[0] = a[0] + 1e-9, u[0] = l[0] / f[0];
		for (let p = 1; p < 8; p++) f[p] = a[p] + 1e-9 - l[p - 1] * u[p - 1], u[p] = p + 1 < 8 ? l[p] / f[p] : 0;
		const d = {
			lo: e,
			loAt: o,
			hi: r,
			hiAt: s,
			h: i,
			x: /* @__PURE__ */ new Float64Array(24),
			m: f,
			cp: u,
			e: l
		}, y = /* @__PURE__ */ new Float64Array(8);
		for (let p = 0; p < 3; p++) {
			for (let n = 0; n < 8; n++) y[n] = c[3 * n + p];
			const t = Ao(d, y);
			for (let n = 0; n < 8; n++) d.x[3 * n + p] = t[n];
		}
		return d;
	}(t);
	if (null === o) return null;
	const r = Math.sin(n[2]), s = Math.cos(n[2]), i = Math.exp(n[3]), a = [
		0,
		0,
		0,
		0
	], l = [
		0,
		0,
		0,
		0
	], c = [
		0,
		0,
		0,
		0
	];
	Io(t, o.loAt, n, r, s, i, e, a), Io(t, o.hiAt, n, r, s, i, e, l);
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
	], f = [
		0,
		0,
		0,
		0
	], u = /* @__PURE__ */ new Float64Array(96), d = [
		0,
		0,
		0,
		0
	], y = t.t, p = t.cols, g = o.x;
	for (let m = 0; m < y.length; m++) {
		const M = wo(y[m], o.lo, o.h), x = bo(M), w = M - x;
		Io(t, m, n, r, s, i, e, c);
		for (let t = 0; t < 4; t++) d[t] = (c[t] - a[t] - M * (l[t] - a[t]) / 7) / o.h;
		for (let n = 0; n < 3; n++) {
			const o = g[3 * x + n], r = g[3 * (x + 1) + n], s = r - o, i = (1 - w) * o + w * r, a = p[3 * m + n] - t.cbar[n] - i;
			for (let t = 0; t < e; t++) {
				const e = s * d[t];
				f[t] += e * a;
				const o = 8 * (4 * n + t);
				u[o + x] += (1 - w) * e, u[o + x + 1] += w * e;
				for (let n = 0; n <= t; n++) h[t][n] += e * s * d[n];
			}
		}
	}
	for (let m = 0; m < 3; m++) {
		const t = [];
		for (let n = 0; n < e; n++) t.push(Ao(o, u.subarray(8 * (4 * m + n), 8 * (4 * m + n + 1))));
		for (let n = 0; n < e; n++) for (let e = 0; e <= n; e++) {
			let o = 0;
			const r = 8 * (4 * m + n);
			for (let n = 0; n < 8; n++) o += u[r + n] * t[e][n];
			h[n][e] -= o;
		}
	}
	for (let m = 0; m < e; m++) for (let t = m + 1; t < e; t++) h[m][t] = h[t][m];
	return {
		a: h,
		b: f
	};
}
function So(t, n, e, o) {
	let r = o(n), s = Fo(t, r), i = 1, a = .001;
	for (; i < 60;) {
		const n = No(t, r, e);
		if (null === n) break;
		const { a: l, b: c } = n;
		let h = 0;
		for (let t = 0; t < e; t++) h = eo(h, l[t][t]);
		const f = 1e-12 * h;
		let u = !1;
		for (; i < 60 && a <= 1e10;) {
			const n = l.map((t) => t.slice());
			for (let t = 0; t < e; t++) n[t][t] += a * (l[t][t] + f);
			const h = vo(n, c, e);
			if (null === h) {
				a *= 4;
				continue;
			}
			const d = r.slice();
			for (let t = 0; t < e; t++) d[t] += h[t];
			const y = o(d), p = Fo(t, y);
			if (i++, p < s) {
				const t = s - p;
				let n = 0;
				for (let o = 0; o < e; o++) n = eo(n, Math.abs(y[o] - r[o]) / Mo[o]);
				if (r = y, s = p, a = Math.max(.3 * a, 1e-12), u = !0, t <= 1e-9 * Math.max(s, 22250738585072014e-324) || n < 1) return {
					g: r,
					score: s
				};
				break;
			}
			a *= 4;
		}
		if (!u) break;
	}
	return {
		g: r,
		score: s
	};
}
const Po = .5 / 255, Co = Math.fround, Uo = 34028234663852886e22;
var Lo = class {
	p;
	m;
	stride;
	constructor(t, n) {
		const e = Xe(n.n), o = n.n > 0 ? Math.ceil(n.n / e) : 0, r = new Float32Array(3 * o), s = new Ee(t);
		for (let i = 0; i < o; i++) s.colorAt(n.x[i * e], n.y[i * e], r, 3 * i);
		this.p = r, this.m = o, this.stride = e;
	}
	chi2(t, n) {
		const e = 1 / (n * n), o = this.p;
		let r = 0;
		for (let s = 0; s < this.m; s++) {
			const n = 3 * s * this.stride;
			for (let e = 0; e < 3; e++) {
				const i = Math.max(Math.abs(Co(t.srgb[n + e] - o[3 * s + e])) - Po, 0);
				r += i * i;
			}
		}
		return 0 === this.m ? 0 : r * e * (t.n / this.m);
	}
	support(t, n) {
		const e = Co(.25 * n), o = Co(e * e), r = this.p;
		let s = 0;
		for (let i = 0; i < this.m; i++) {
			const n = Co(r[3 * i] - t[0]), e = Co(r[3 * i + 1] - t[1]), a = Co(r[3 * i + 2] - t[2]);
			Co(Co(Co(n * n) + Co(e * e)) + Co(a * a)) > o && s++;
		}
		return 0 === this.m ? 0 : s / this.m;
	}
	contrast() {
		const t = [
			Uo,
			Uo,
			Uo
		], n = [
			-34028234663852886e22,
			-34028234663852886e22,
			-34028234663852886e22
		], e = this.p;
		for (let r = 0; r < this.m; r++) for (let o = 0; o < 3; o++) {
			const s = e[3 * r + o];
			s < t[o] && (t[o] = s), s > n[o] && (n[o] = s);
		}
		let o = 0;
		for (let r = 0; r < 3; r++) {
			const e = Co(n[r] - t[r]);
			e > o && (o = e);
		}
		return o;
	}
};
const Ro = 1e3;
function $o(t, n) {
	return !!Number.isNaN(t) || !Number.isNaN(n) && t >= n;
}
function qo(t, n, e) {
	const o = t.map((t) => t.slice()), r = n.map((t) => t.slice());
	for (let i = 0; i < e; i++) {
		let t = i;
		for (let r = i + 1; r < e; r++) $o(Math.abs(o[r][i]), Math.abs(o[t][i])) && (t = r);
		if (Math.abs(o[t][i]) < 1e-12) return null;
		const n = o[i];
		o[i] = o[t], o[t] = n;
		const s = r[i];
		r[i] = r[t], r[t] = s;
		const a = o[i], l = r[i];
		for (let c = i + 1; c < e; c++) {
			const t = o[c][i] / a[i];
			if (0 !== t) {
				for (let n = i; n < e; n++) o[c][n] -= t * a[n];
				for (let n = 0; n < 3; n++) r[c][n] -= t * l[n];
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
		let n = r[i][t];
		for (let r = i + 1; r < e; r++) n -= o[i][r] * s[r][t];
		s[i][t] = n / o[i][i];
	}
	return s;
}
function zo(t) {
	const n = t * Ro, e = n > 0 ? Math.floor(n) : 0;
	return e < 1e3 ? e : Ro;
}
function To(t) {
	return Math.min(t, Ro) / Ro;
}
const Eo = Float64Array.from({ length: 1002 }, (t, n) => To(n));
var Bo = class {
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
		const o = t.length;
		let r = 0;
		const s = [
			0,
			0,
			0
		];
		for (let a = 0; a < o; a++) {
			const t = e[a];
			r += t;
			for (let e = 0; e < 3; e++) s[e] += t * n[3 * a + e];
		}
		this.mean = r > 0 ? [
			s[0] / r,
			s[1] / r,
			s[2] / r
		] : [
			0,
			0,
			0
		];
		const i = /* @__PURE__ */ new Float64Array(10020);
		for (let a = 0; a < o; a++) {
			const o = t[a], r = e[a], s = 10 * (zo(o) + 1), l = n[3 * a] - this.mean[0], c = n[3 * a + 1] - this.mean[1], h = n[3 * a + 2] - this.mean[2];
			i[s] += r, i[s + 1] += r * o, i[s + 2] += r * o * o, i[s + 3] += r * l, i[s + 4] += r * c, i[s + 5] += r * h, i[s + 6] += r * o * l, i[s + 7] += r * o * c, i[s + 8] += r * o * h, i[s + 9] += r * (l * l + c * c + h * h);
		}
		for (let a = 10; a < i.length; a++) i[a] = i[a - 10] + i[a];
		this.prefix = i;
	}
	solve(t) {
		const n = t.length, e = this.fit(t, n);
		if (!Number.isFinite(e)) return null;
		const o = [];
		for (let r = 0; r < n; r++) o.push([
			this.sol[3 * r] + this.mean[0],
			this.sol[3 * r + 1] + this.mean[1],
			this.sol[3 * r + 2] + this.mean[2]
		]);
		return {
			sse: e,
			x: o
		};
	}
	fit(t, n) {
		const e = this.sysA, o = this.sysB, r = this.prefix;
		for (let c = 0; c < n; c++) {
			for (let t = 0; t < n; t++) e[4 * c + t] = 0;
			o[3 * c] = 0, o[3 * c + 1] = 0, o[3 * c + 2] = 0;
		}
		for (let c = 0; c < n - 1; c++) {
			const n = 10 * t[c], s = 10 * t[c + 1], i = r[s] - r[n], a = r[s + 1] - r[n + 1], l = r[s + 2] - r[n + 2], h = Eo[t[c]], f = Eo[t[c + 1]], u = f - h, d = u * u;
			e[4 * c + c] += (f * f * i - 2 * f * a + l) / d;
			const y = ((h + f) * a - h * f * i - l) / d;
			e[4 * c + c + 1] += y, e[4 * (c + 1) + c] += y, e[4 * (c + 1) + c + 1] += (h * h * i - 2 * h * a + l) / d;
			for (let t = 0; t < 3; t++) {
				const e = r[s + 3 + t] - r[n + 3 + t], i = r[s + 6 + t] - r[n + 6 + t];
				o[3 * c + t] += (f * e - i) / u, o[3 * (c + 1) + t] += (i - h * e) / u;
			}
		}
		for (let c = 0; c < n; c++) e[4 * c + c] += 1e-9;
		const s = this.elimA, i = this.elimB;
		for (let c = 0; c < n; c++) {
			for (let t = 0; t < n; t++) s[4 * c + t] = e[4 * c + t];
			i[3 * c] = o[3 * c], i[3 * c + 1] = o[3 * c + 1], i[3 * c + 2] = o[3 * c + 2];
		}
		for (let c = 0; c < n; c++) {
			let t = c;
			for (let e = c + 1; e < n; e++) $o(Math.abs(s[4 * e + c]), Math.abs(s[4 * t + c])) && (t = e);
			if (Math.abs(s[4 * t + c]) < 1e-12) return NaN;
			if (t !== c) {
				for (let e = 0; e < n; e++) {
					const n = s[4 * c + e];
					s[4 * c + e] = s[4 * t + e], s[4 * t + e] = n;
				}
				for (let n = 0; n < 3; n++) {
					const e = i[3 * c + n];
					i[3 * c + n] = i[3 * t + n], i[3 * t + n] = e;
				}
			}
			for (let e = c + 1; e < n; e++) {
				const t = s[4 * e + c] / s[4 * c + c];
				if (0 !== t) {
					for (let o = c; o < n; o++) s[4 * e + o] -= t * s[4 * c + o];
					for (let n = 0; n < 3; n++) i[3 * e + n] -= t * i[3 * c + n];
				}
			}
		}
		const a = this.sol;
		for (let c = n - 1; c >= 0; c--) for (let t = 0; t < 3; t++) {
			let e = i[3 * c + t];
			for (let o = c + 1; o < n; o++) e -= s[4 * c + o] * a[3 * o + t];
			a[3 * c + t] = e / s[4 * c + c];
		}
		let l = 0;
		for (let c = 0; c < n; c++) l += a[3 * c] * o[3 * c] + a[3 * c + 1] * o[3 * c + 1] + a[3 * c + 2] * o[3 * c + 2];
		return r[10019] - l;
	}
	scan(t, n, e) {
		const o = t.toSorted((t, n) => t - n), r = this.coarse;
		let s = 0;
		for (let h = n;; h += 16) {
			const t = Math.min(h, e);
			if (r[s++] = this.price(o, t), t === e) break;
		}
		const i = (t) => t + 1 < s ? n + 16 * t : e, a = [];
		for (let h = 0; h < s; h++) {
			const t = r[h];
			t !== 1 / 0 && (h > 0 && r[h - 1] < t || h + 1 < s && r[h + 1] < t || a.push(h));
		}
		if (0 === a.length) return this.best(o, n, e, -1, 0);
		a.sort((t, n) => r[t] - r[n] || t - n);
		let l = -1, c = 0;
		for (let h = 0; h < s; h++) r[h] !== 1 / 0 && (l < 0 || r[h] < c) && (l = i(h), c = r[h]);
		for (let h = 0; h < Math.min(a.length, 3); h++) {
			const t = a[h], r = t > 0 ? i(t - 1) + 1 : n, f = t + 1 < s ? i(t + 1) - 1 : e;
			for (let n = r; n <= f; n++) {
				const t = this.price(o, n);
				(t < c || t === c && n < l) && (l = n, c = t);
			}
		}
		return this.answer(o, l);
	}
	best(t, n, e, o, r) {
		for (let s = n; s <= e; s++) {
			const n = this.price(t, s);
			n !== 1 / 0 && (o < 0 || n < r) && (o = s, r = n);
		}
		return this.answer(t, o);
	}
	answer(t, n) {
		if (n < 0) return null;
		const e = [
			0,
			...t,
			n,
			1001
		].toSorted((t, n) => t - n), o = this.solve(e);
		return null === o ? null : {
			j: n,
			nodes: e,
			x: o.x
		};
	}
	price(t, n) {
		if (t.includes(n)) return 1 / 0;
		const e = this.nodeBuf;
		let o = 0;
		e[o++] = 0;
		let r = !1;
		for (const i of t) !r && n < i && (e[o++] = n, r = !0), e[o++] = i;
		r || (e[o++] = n), e[o++] = 1001, this.priced++;
		const s = this.fit(e, t.length + 3);
		return Number.isFinite(s) ? s : 1 / 0;
	}
};
function jo(t, n, e, o, r) {
	const s = e.map(To), i = s.length, a = new Float64Array(t.length);
	for (let l = 0; l < t.length; l++) {
		const e = t[l];
		let c = 0;
		for (; c < i && s[c] < e;) c++;
		c = Math.min(Math.max(c, 1), i - 1);
		const h = s[c - 1], f = s[c], u = f > h ? Math.min(Math.max((e - h) / (f - h), 0), 1) : 1;
		let d = 0;
		for (let t = 0; t < 3; t++) {
			const e = n[3 * l + t] - (o[c - 1][t] + (o[c][t] - o[c - 1][t]) * u);
			d += e * e;
		}
		const y = Math.sqrt(d);
		a[l] = y > r ? r / y : 1;
	}
	return a;
}
function Oo(t, n) {
	if (t.length !== n.length) return !1;
	for (let e = 0; e < t.length; e++) if (!Object.is(t[e], n[e])) return !1;
	return !0;
}
const Do = Math.fround;
function Ko(t, n, e, o) {
	const r = [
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
	for (let l = 0; l < e.length; l++) {
		const o = n.j[l], a = n.u[l], c = e[l], h = 1 - a, f = a;
		r[o - 1] += c * h * h, s[o] += c * h * f, r[o] += c * f * f;
		for (let n = 0; n < 3; n++) i[o - 1][n] += c * h * t[3 * l + n], i[o][n] += c * f * t[3 * l + n];
	}
	const a = function() {
		const t = [];
		for (let n = 0; n < 4; n++) t.push([
			0,
			0,
			0,
			0
		]);
		return t;
	}();
	for (let l = 0; l < o; l++) a[l][l] = r[l] + 1e-9, l > 0 && (a[l][l - 1] = s[l]), l + 1 < o && (a[l][l + 1] = s[l + 1]);
	return {
		a,
		b: i
	};
}
function Ho(t, n, e, o, r) {
	let s = 0;
	for (let i = 0; i < 3; i++) {
		const a = t[3 * n + i] - (e[i] + (o[i] - e[i]) * r);
		s += a * a;
	}
	return Math.sqrt(s);
}
var Xo = class t {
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
	constructor(t, n, e, o, r, s, i, a, l) {
		this.s = t, this.idx = n, this.t = e, this.c = o, this.weight = r, this.delta = s, this.span = i, this.kLo = a, this.kHi = l;
	}
	static of(n, e, o, r, s) {
		const i = e.n, a = Xe(i), l = i > 0 ? Math.ceil(i / a) : 0;
		if (l < 64) return null;
		const c = new Int32Array(l);
		for (let t = 0; t < l; t++) c[t] = t * a;
		const h = new Ee(n), f = new Float64Array(l), u = new Float64Array(3 * l), d = new Float64Array(l), y = [
			0,
			0,
			0
		];
		for (let t = 0; t < l; t++) {
			const n = c[t];
			f[t] = h.tAt(e.x[n], e.y[n]), u[3 * t] = o[3 * n], u[3 * t + 1] = o[3 * n + 1], u[3 * t + 2] = o[3 * n + 2], void 0 !== s ? (y[0] = s.p[3 * t], y[1] = s.p[3 * t + 1], y[2] = s.p[3 * t + 2]) : h.colorAt(e.x[n], e.y[n], y, 0);
			let i = 0;
			for (let t = 0; t < 3; t++) {
				const e = "linearRgb" === r ? Se(y[t]) : y[t], s = o[3 * n + t] - e;
				i += s * s;
			}
			d[t] = Math.sqrt(i);
		}
		const p = Math.max(4.4478 * Go(d.slice(), l >> 1), 1 / 255), g = new Float64Array(l);
		for (let t = 0; t < l; t++) g[t] = d[t] > p ? p / d[t] : 1;
		const m = f.slice(), M = (t) => Go(m, Math.round((l - 1) * t)), x = M(.02), w = M(.98), b = w - x;
		return b < .1 ? null : new t(e, c, f, u, g, p, b, x + .05 * b, w - .05 * b);
	}
	bestKnot(t) {
		const n = t.join(","), e = this.scanned.get(n);
		if (void 0 !== e) return e;
		const o = this.scanKnot(t);
		return this.scanned.set(n, o), o;
	}
	scanKnot(t) {
		const n = Ro, e = t.map((t) => Zo(Math.round(t * n))), o = Zo(Math.max(Math.ceil(this.kLo * n - 1e-9), 1)), r = Math.min(Zo(Math.floor(this.kHi * n + 1e-9)), 999);
		if (o > r) return null;
		const s = function(t, n, e, o, r, s, i) {
			let a = e, l = null;
			for (let c = 0; c < 3; c++) {
				const e = new Bo(t, n, a).scan(r, s, i);
				if (null === e) break;
				if (l = e.j, c + 1 < 3) {
					const r = jo(t, n, e.nodes, e.x, o);
					if (Oo(r, a)) break;
					a = r;
				}
			}
			return l;
		}(this.t, this.c, this.weight, this.delta, e, o, r);
		return null === s ? null : s / n;
	}
	cutsAMisfitSliver(t, n, e, o) {
		const r = this.s, s = n.indexOf(e), i = 0 === s ? -1 / 0 : n[s - 1], a = s + 1 < n.length ? n[s + 1] : 1 / 0, l = [[], []], c = new Ee(t), h = [
			0,
			0,
			0
		];
		for (let p = 0; p < this.idx.length; p++) {
			const t = this.t[p];
			if (t < i || t > a) continue;
			const n = this.idx[p];
			void 0 !== o ? (h[0] = o.p[3 * p], h[1] = o.p[3 * p + 1], h[2] = o.p[3 * p + 2]) : c.colorAt(r.x[n], r.y[n], h, 0);
			const s = Do(h[0] - r.srgb[3 * n]), f = Do(h[1] - r.srgb[3 * n + 1]), u = Do(h[2] - r.srgb[3 * n + 2]);
			l[t >= e ? 1 : 0].push(Do(Math.sqrt(Do(Do(Do(s * s) + Do(f * f)) + Do(u * u)))));
		}
		const f = l[1].length < l[0].length ? 1 : 0, u = l[f].length < Math.floor(this.t.length / 10), d = Wo(l[f]), y = Wo(l[1 - f]);
		return u && d > 4 * Math.max(y, 1 / 255);
	}
};
function Wo(t) {
	return 0 === t.length ? 0 : Go(Float64Array.from(t), t.length >> 1);
}
function Go(t, n) {
	for (let r = 0; r < t.length; r++) if (Number.isNaN(t[r])) return t.toSorted()[n];
	let e = 0, o = t.length - 1;
	for (; e < o;) {
		const r = t[e + o >> 1];
		let s = e, i = o;
		for (; s <= i;) {
			for (; t[s] < r;) s++;
			for (; t[i] > r;) i--;
			if (s <= i) {
				const n = t[s];
				t[s] = t[i], t[i] = n, s++, i--;
			}
		}
		if (n <= i) o = i;
		else {
			if (!(n >= s)) break;
			e = s;
		}
	}
	return t[n];
}
function Zo(t) {
	return t > 0 ? t : 0;
}
var Qo = class {
	model;
	space;
	p;
	knots = [];
	ended;
	constructor(t, n, e, o, r) {
		this.model = t, this.space = o, this.p = Xo.of(t, n, e, o, r), this.ended = null === this.p;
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
			for (let e = 0; e < 1; e++) for (let o = 0; o < 2; o++) {
				const e = n[1 - o], r = t.bestKnot([e]);
				null !== r && (Math.abs(r - e) < .05 * t.span || (n[o] = r, n.sort((t, n) => t - n)));
			}
		}(t, n);
		const o = function(t, n, e, o, r, s) {
			const i = [
				0,
				...e,
				1
			], a = i.length, l = function(t, n) {
				const e = n.length, o = new Int32Array(t.length), r = new Float64Array(t.length);
				for (let s = 0; s < t.length; s++) {
					const i = t[s];
					let a = 0;
					for (; a < e && n[a] < i;) a++;
					a = Math.min(Math.max(a, 1), e - 1);
					const l = n[a - 1], c = n[a];
					o[s] = a, r[s] = c > l ? Math.min(Math.max((i - l) / (c - l), 0), 1) : 1;
				}
				return {
					j: o,
					u: r
				};
			}(n, i);
			let c = o, h = [];
			for (let u = 0; u <= s; u++) {
				if (u > 0) {
					c === o && (c = new Float64Array(o.length));
					for (let e = 0; e < n.length; e++) {
						const n = l.j[e], o = Ho(t, e, h[n - 1], h[n], l.u[e]);
						c[e] = o > r ? r / o : 1;
					}
				}
				const { a: e, b: s } = Ko(t, l, c, a), i = qo(e, s, a);
				if (null === i) return null;
				h = i;
			}
			let f = 0;
			for (let u = 0; u < n.length; u++) {
				const n = l.j[u], e = Ho(t, u, h[n - 1], h[n], l.u[u]);
				f += e > r ? r * (2 * e - r) : e * e;
			}
			return {
				objective: f,
				x: h
			};
		}(t.c, t.t, n, t.weight, t.delta, 2);
		if (null === o) return this.end();
		const r = o.x, s = r.length, i = this.space, a = n.map((t, n) => ({
			offset: t,
			color: $e(r[n + 1], i)
		})), l = je(this.model, $e(r[0], i), a, $e(r[s - 1], i)), c = 2 === n.length ? n.slice() : [e], h = new Lo(l, t.s);
		return c.some((e) => t.cutsAMisfitSliver(l, n, e, h)) ? this.end() : {
			model: l,
			preds: h
		};
	}
	end() {
		return this.ended = !0, null;
	}
};
const Yo = {
	stopGeometries: 3,
	radialsPerSpace: !1
}, _o = 1.5 / 255;
function Vo(t, n = 1) {
	const e = n * n;
	return .5 * e * Math.log(Math.max(t / e, 2));
}
function Jo(t, n, o, r, s, i = 16, a = Yo) {
	const l = r > 0 ? r : .5 / 255, c = (n, e) => {
		const o = e.chi2(t, l), r = function(t) {
			switch (t.kind) {
				case "flat": return 3;
				case "linear": return 10 + 4 * t.mids.length;
				case "radial": return (1 === t.aspect ? 9 : 11) + 4 * t.mids.length;
			}
		}(n);
		return {
			model: n,
			chi2: o,
			params: r,
			cost: .5 * o + s * r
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
		const e = Xe(n), o = Math.ceil(n / e), r = new Float32Array(o), s = [
			0,
			0,
			0
		];
		for (let i = 0; i < 3; i++) {
			for (let n = 0; n < o; n++) r[n] = t.srgb[3 * n * e + i];
			r.sort(), s[i] = r[o >> 1];
		}
		return {
			kind: "flat",
			color: s
		};
	}(t), f = "flat" === h.kind ? h.color : [
		0,
		0,
		0
	], u = [c(h, new Lo(h, t))];
	if (!o || t.n < i) return u;
	if (u[0].cost <= 9 * s) return u;
	const d = Math.max(3 * l, _o), y = (t, n) => {
		const o = n.contrast();
		return o >= d && n.support(f, o) >= .1 && !function(t) {
			if ("flat" === t.kind) return !1;
			const n = [
				t.c0,
				t.c1,
				...t.mids.map((t) => t.color)
			].map((t) => e(t[0], t[1], t[2]));
			for (let e = 0; e < n.length; e++) for (let t = e + 1; t < n.length; t++) {
				const o = n[e][0] - n[t][0], r = n[e][1] - n[t][1], s = n[e][2] - n[t][2];
				if (Math.sqrt(o * o + r * r + s * s) >= .02) return !1;
			}
			return !0;
		}(t);
	}, p = [];
	for (const { space: e, cols: A, cands: k } of function(t, n, e) {
		const o = (e, o) => {
			const r = function(t, n, e, o) {
				const r = t.n;
				if (r < 16) return null;
				const s = io(n, r);
				if (null === s) return null;
				const i = uo(n, r, s), a = lo(t);
				let l = ao(t, i, o) ?? Ve(t);
				l = ho(a, l[0], l[1]);
				const c = fo(r, n), h = new so(t, c.idx, c.cols);
				let f = h.radial(l[0], l[1]), u = 4, d = 0;
				for (; u > .03 && d < 600;) {
					let t = !1;
					for (const [n, e] of yo) {
						const o = ho(a, l[0] + n * u, l[1] + e * u), r = h.radial(o[0], o[1]);
						if (d++, r < f - 1e-12) {
							f = r, l = o, t = !0;
							break;
						}
					}
					t || (u *= .5);
				}
				const { rho: y, r: p } = po(t, l[0], l[1], 1, 0, 1);
				return p < .5 ? null : go(n, r, e, l, y, p, 1, 0);
			}(t, e, o, n), s = null === r ? null : function(t, n, e, o) {
				if ("radial" !== o.kind) return null;
				const r = t.n;
				if (r < 32) return null;
				const s = fo(r, n), i = new so(t, s.idx, s.cols), a = lo(t), l = Math.log(8), c = (t) => {
					const [n, e] = ho(a, t[0], t[1]);
					return [
						n,
						e,
						t[2],
						co(t[3], 0, l)
					];
				}, h = (t) => i.elliptic(t[0], t[1], Math.sin(t[2]), Math.cos(t[2]), Math.exp(t[3]));
				let f = [
					o.c[0],
					o.c[1],
					0,
					0
				], u = h(f);
				for (let x = 0; x < 180; x += 15) for (const t of [Math.log(2), Math.log(3)]) {
					const n = c([
						f[0],
						f[1],
						x * no,
						t
					]), e = h(n);
					e < u - 1e-12 && (u = e, f = n);
				}
				const d = [
					1,
					1,
					10 * no,
					.25
				];
				let y = 4, p = 0;
				for (; y > .03 && p < 800;) {
					let t = !1;
					t: for (let n = 0; n < 4; n++) for (const e of [1, -1]) {
						const o = f.slice();
						o[n] += e * y * d[n];
						const r = c(o), s = h(r);
						if (p++, s < u - 1e-12) {
							u = s, f = r, t = !0;
							break t;
						}
					}
					t || (y *= .5);
				}
				const g = Math.exp(f[3]);
				if (g < 1.02) return null;
				const { rho: m, r: M } = po(t, f[0], f[1], g, Math.sin(f[2]), Math.cos(f[2]));
				return M < .5 ? null : go(n, r, e, [f[0], f[1]], m, M, g, f[2]);
			}(t, e, o, r), i = [];
			for (const t of [r, s]) null !== t && i.push(t);
			return i;
		}, r = e ? [] : o(Je(t, "linearRgb"), "linearRgb"), s = function(t, n, e) {
			const o = t.n;
			if (o < 16) return [];
			const r = io(n, o);
			if (null === r) return [];
			const s = ao(t, uo(n, o, r), e) ?? Ve(t), i = lo(t), a = Math.log(8), l = (t) => {
				const [n, e] = ho(i, t[0], t[1]);
				return [
					n,
					e,
					t[2],
					t[3] < 0 ? 0 : t[3] > a ? a : t[3]
				];
			}, c = fo(o, n), h = new so(t, c.idx, c.cols), f = (n) => {
				const e = Math.sin(n[2]), r = Math.cos(n[2]), s = Math.exp(n[3]);
				let i = -Number.MAX_VALUE;
				for (let a = 0; a < o; a++) {
					const o = t.x[a] - n[0], l = t.y[a] - n[1], c = o * r + l * e, h = (-o * e + l * r) * s;
					i = eo(i, Math.sqrt(c * c + h * h));
				}
				return i;
			}, u = So(h, l([
				s[0],
				s[1],
				0,
				0
			]), 2, (t) => {
				const n = l(t);
				return [
					n[0],
					n[1],
					0,
					0
				];
			}).g;
			if (f(u) < .5) return [];
			const d = [xo(u)];
			if (o < 32) return d;
			let y = l(u), p = Fo(h, y);
			for (let m = 0; m < 180; m += 15) for (const t of [Math.log(2), Math.log(3)]) {
				const n = l([
					y[0],
					y[1],
					m * no,
					t
				]), e = Fo(h, n);
				e < p - 1e-12 && (p = e, y = n);
			}
			const g = So(h, y, 4, l).g;
			return Math.exp(g[3]) >= 1.02 && f(g) >= .5 && d.push(xo(g)), d;
		}(t, Je(t, "srgb"), n);
		return me.map((n) => {
			const i = Je(t, n), a = [], l = function(t, n, e) {
				const o = t.n;
				if (o < 16) return null;
				const [r, s] = Ve(t), [i, a, l] = to(n, o);
				let c = 0, h = 0, f = 0, u = 0, d = 0, y = 0, p = 0, g = 0, m = 0, M = 0, x = 0, w = 0;
				for (let Y = 0; Y < o; Y++) {
					const e = t.x[Y] - r, o = t.y[Y] - s;
					c += e * e, h += e * o, f += o * o;
					const b = n[3 * Y] - i, A = n[3 * Y + 1] - a, k = n[3 * Y + 2] - l;
					u += e * b, p += o * b, M += b * b, d += e * A, g += o * A, x += A * A, y += e * k, m += o * k, w += k * k;
				}
				const b = [
					u,
					d,
					y
				], A = [
					p,
					g,
					m
				], k = [
					M,
					x,
					w
				], v = c * f - h * h, F = c + f;
				if (v <= F * F * 1e-9) return null;
				let I = 0, N = 0, S = 0;
				for (let Y = 0; Y < 3; Y++) {
					const t = (f * b[Y] - h * A[Y]) / v, n = (c * A[Y] - h * b[Y]) / v;
					I += t * t, N += t * n, S += n * n;
				}
				const P = .5 * Math.atan2(2 * N, I - S), C = k[0] + k[1] + k[2], U = (t) => {
					const n = Math.cos(t), e = Math.sin(t), o = n * n * c + 2 * n * e * h + e * e * f;
					if (o <= 1e-12) return Number.MAX_VALUE;
					let r = 0;
					for (let s = 0; s < 3; s++) {
						const t = n * b[s] + e * A[s];
						r += t * t / o;
					}
					return C - r;
				}, L = no;
				let R = P, $ = U(P);
				for (let Y = -45; Y <= 45; Y++) {
					const t = P + Y * L, n = U(t);
					n < $ && (R = t, $ = n);
				}
				let q = R - L, z = R + L;
				const T = .5 * (Math.sqrt(5) - 1);
				let E = z - T * (z - q), B = q + T * (z - q), j = U(E), O = U(B);
				for (let Y = 0; Y < 40; Y++) j < O ? (z = B, B = E, O = j, E = z - T * (z - q), j = U(E)) : (q = E, E = B, j = O, B = q + T * (z - q), O = U(B));
				const D = .5 * (q + z), K = Math.cos(D), H = Math.sin(D), X = new Float64Array(o);
				let W = Number.MAX_VALUE, G = -Number.MAX_VALUE;
				for (let Y = 0; Y < o; Y++) X[Y] = (t.x[Y] - r) * K + (t.y[Y] - s) * H, W = oo(W, X[Y]), G = eo(G, X[Y]);
				if (G - W < 1e-6) return null;
				const Z = ro(n, X, o), Q = (t) => [
					Z.a[0] + Z.g[0] * t,
					Z.a[1] + Z.g[1] * t,
					Z.a[2] + Z.g[2] * t
				];
				return {
					kind: "linear",
					p0: [r + W * K, s + W * H],
					p1: [r + G * K, s + G * H],
					c0: $e(Q(W), e),
					c1: $e(Q(G), e),
					interp: e,
					mids: []
				};
			}(t, i, n);
			null !== l && a.push(l), e && a.push(...o(i, n));
			for (const e of [...r, ...s]) {
				const o = "linearRgb" === n && r.includes(e) ? e : mo(t, i, n, e);
				null !== o && a.push(o);
			}
			return {
				space: n,
				cols: i,
				cands: a
			};
		});
	}(t, n, a.radialsPerSpace)) for (const n of k) {
		const o = new Lo(n, t);
		if (!y(n, o)) continue;
		const r = new Qo(n, t, A, e, o), s = [c(n, o)], i = r.next();
		null !== i && y(i.model, i.preds) && s.push(c(i.model, i.preds));
		let a = s[0].cost;
		for (const t of s) a = oo(a, t.cost);
		p.push({
			i: p.length,
			fits: s,
			stops: r,
			best: a
		});
	}
	if (0 === p.length) return u;
	const g = (t) => {
		for (let n = t.stops.next(); null !== n; n = t.stops.next()) y(n.model, n.preds) && t.fits.push(c(n.model, n.preds));
	}, m = () => {
		let t = 1 / 0;
		for (const n of p) for (const e of n.fits) t = oo(t, e.chi2);
		return t;
	}, M = function(t, n) {
		const e = t.n;
		if (e < 2) return 1 / 0;
		const o = Xe(e), r = Math.ceil(e / o);
		if (r < 4) return 1 / 0;
		const s = new Int32Array(r);
		for (let m = 0; m < r; m++) s[m] = m * o;
		const i = t.srgb, a = [
			0,
			0,
			0
		];
		for (let m = 0; m < r; m++) for (let t = 0; t < 3; t++) a[t] += i[3 * s[m] + t];
		for (let m = 0; m < 3; m++) a[m] /= r;
		const l = function(t, n, e) {
			let o = [
				1,
				1,
				1
			];
			const r = t.srgb;
			for (let s = 0; s < 8; s++) {
				let t = 0, s = 0, i = 0;
				for (let l = 0; l < n.length; l++) {
					const a = n[l], c = r[3 * a] - e[0], h = r[3 * a + 1] - e[1], f = r[3 * a + 2] - e[2], u = c * o[0] + h * o[1] + f * o[2];
					t += u * c, s += u * h, i += u * f;
				}
				const a = Math.sqrt(t * t + s * s + i * i);
				if (a < 1e-12) return null;
				o = [
					t / a,
					s / a,
					i / a
				];
			}
			return o;
		}(t, s, a);
		if (null === l) return 1 / 0;
		const c = new Float64Array(r);
		let h = Number.MAX_VALUE, f = -Number.MAX_VALUE;
		for (let m = 0; m < r; m++) {
			const t = s[m];
			c[m] = (i[3 * t] - a[0]) * l[0] + (i[3 * t + 1] - a[1]) * l[1] + (i[3 * t + 2] - a[2]) * l[2], h = oo(h, c[m]), f = eo(f, c[m]);
		}
		if (f - h < 1e-12) return 1 / 0;
		let u = .5 * (h + f);
		for (let m = 0; m < 24; m++) {
			let t = 0, n = 0, e = 0, o = 0;
			for (let s = 0; s < r; s++) c[s] < u ? (t += c[s], n++) : (e += c[s], o++);
			if (0 === n || 0 === o) return 1 / 0;
			u = .5 * (t / n + e / o);
		}
		const d = [[
			0,
			0,
			0
		], [
			0,
			0,
			0
		]], y = [0, 0];
		for (let m = 0; m < r; m++) {
			const t = c[m] < u ? 0 : 1;
			y[t]++;
			for (let n = 0; n < 3; n++) d[t][n] += i[3 * s[m] + n];
		}
		if (0 === y[0] || 0 === y[1]) return 1 / 0;
		const p = [[
			d[0][0] / y[0],
			d[0][1] / y[0],
			d[0][2] / y[0]
		], [
			d[1][0] / y[1],
			d[1][1] / y[1],
			d[1][2] / y[1]
		]];
		let g = 0;
		for (let m = 0; m < r; m++) {
			const t = c[m] < u ? 0 : 1;
			for (let n = 0; n < 3; n++) {
				const e = Math.max(Math.abs(i[3 * s[m] + n] - p[t][n]) - Po, 0);
				g += e * e;
			}
		}
		return g / (n * n) * (e / r);
	}(t, l), x = (t) => Number.isFinite(M) && Number.isFinite(t) && M < .85 * t, w = p.filter((t) => t.stops.open);
	w.sort((t, n) => t.best - n.best || t.i - n.i);
	const b = a.stopGeometries;
	for (const e of w.slice(0, b)) g(e);
	if (w.length > b && x(m())) for (const e of w.slice(b)) g(e);
	if (x(m())) return u;
	for (const e of p) u.push(...e.fits);
	return u;
}
function tr(t) {
	let n = 0;
	for (let e = 1; e < t.length; e++) t[e].cost < t[n].cost && (n = e);
	return t[n];
}
function nr(t, n, e, o, r, s, i, a, l = !0, c = 16, h = Yo) {
	if (0 === o.length) return [Oe([
		0,
		0,
		0
	], a)];
	let f;
	const u = Ze(t, n, e, o, r, s, !0);
	if (u.n > 0) f = Jo(u, n, l, i, a, c, h);
	else {
		const l = Ze(t, n, e, o, r, s, !1);
		f = l.n > 0 ? Jo(l, n, !1, i, a) : Jo(Ze(t, n, e, o, r, null, !1), n, !1, i, a);
	}
	return f.map((t) => {
		return {
			model: (n = t.model, Ke(n, .5)),
			chi2: t.chi2,
			params: t.params,
			cost: t.cost
		};
		var n;
	});
}
function er(t, n) {
	let e = 0;
	for (let s = 0; s < t.length; s++) t[s] === n && e++;
	const o = new Int32Array(e);
	let r = 0;
	for (let s = 0; s < t.length; s++) t[s] === n && (o[r++] = s);
	return o;
}
const or = .12, rr = Object.freeze({
	sigmaNoise: 0,
	lambda: 0,
	noiseSigmas: 0,
	sameInkDe00: 0
});
function sr(t, n, e, o = 1) {
	return {
		sigmaNoise: t,
		lambda: Vo(n, o),
		noiseSigmas: e ? 3 : 0,
		sameInkDe00: e ? 5 : 1.5
	};
}
const ir = Math.fround, ar = ir(.04045), lr = ir(.0031308), cr = ir(12.92), hr = ir(.055), fr = ir(1.055), ur = ir(2.4), dr = ir(1 / ur), yr = [
	.41222147,
	.53633255,
	.051445995,
	.2119035,
	.6806995,
	.10739696,
	.08830246,
	.28171885,
	.6299787
].map(ir), pr = [
	.21045426,
	.7936178,
	-.004072047,
	1.9779985,
	-2.4285922,
	.4505937,
	.025904037,
	.78277177,
	-.80867577
].map(ir), gr = [
	.39633778,
	.21580376,
	-.105561346,
	-.06385417,
	-.08948418,
	-1.2914855
].map(ir), mr = [
	4.0767417,
	-3.3077116,
	.23096994,
	-1.268438,
	2.6097574,
	-.34131938,
	-.004196086,
	-.7034186,
	1.7076147
].map(ir);
function Mr(t) {
	return ir(t <= ar ? t / cr : Math.pow(ir(ir(t + hr) / fr), ur));
}
function xr(t) {
	return ir(t <= lr ? t * cr : ir(fr * ir(Math.pow(t, dr))) - hr);
}
function wr(t, n, e, o, r) {
	return ir(ir(ir(t[n] * e) + ir(t[n + 1] * o)) + ir(t[n + 2] * r));
}
function br(t, n, e) {
	const o = Mr(ir(t)), r = Mr(ir(n)), s = Mr(ir(e)), i = ir(Math.cbrt(wr(yr, 0, o, r, s))), a = ir(Math.cbrt(wr(yr, 3, o, r, s))), l = ir(Math.cbrt(wr(yr, 6, o, r, s)));
	return [
		wr(pr, 0, i, a, l),
		wr(pr, 3, i, a, l),
		wr(pr, 6, i, a, l)
	];
}
function Ar(t, n, e) {
	const o = ir(t), r = ir(n), s = ir(e), i = ir(ir(o + ir(gr[0] * r)) + ir(gr[1] * s)), a = ir(ir(o - ir(-gr[2] * r)) - ir(-gr[3] * s)), l = ir(ir(o - ir(-gr[4] * r)) - ir(-gr[5] * s)), c = ir(ir(i * i) * i), h = ir(ir(a * a) * a), f = ir(ir(l * l) * l);
	return [
		Cr(xr(wr(mr, 0, c, h, f))),
		Cr(xr(wr(mr, 3, c, h, f))),
		Cr(xr(wr(mr, 6, c, h, f)))
	];
}
function kr(t, n, e, o, r, s) {
	const i = t - o, a = n - r, l = e - s;
	return Math.sqrt(i * i + a * a + l * l);
}
function vr(t, n, e, o, r, s) {
	const i = ir(t - o), a = ir(n - r), l = ir(e - s);
	return ir(Math.sqrt(ir(ir(ir(i * i) + ir(a * a)) + ir(l * l))));
}
function Fr(t, n, e, o) {
	const r = t.inkLab;
	let s = 0, i = 1 / 0;
	for (let a = 0; a < t.count; a++) {
		const t = vr(r[3 * a], r[3 * a + 1], r[3 * a + 2], n, e, o);
		t < i && (s = a, i = t);
	}
	return [s, i];
}
function Ir(t, n, e, o, r, s) {
	const [i, a, l] = d(t, n, e), [c, h, f] = d(o, r, s), u = p(i, a, l, c, h, f);
	return Number.isNaN(u) ? 0 : u;
}
function Nr(t, n, e) {
	return t && !n && e < .25;
}
function Sr(t, n, e) {
	return [
		Mr(t),
		Mr(n),
		Mr(e)
	];
}
var Pr = class t {
	lin = [];
	srgb = [];
	get count() {
		return this.srgb.length / 3;
	}
	push(t, n, e) {
		const o = Ar(t, n, e);
		this.srgb.push(o[0], o[1], o[2]), this.lin.push(...Sr(o[0], o[1], o[2]));
	}
	static of(n) {
		const e = new t();
		for (let t = 0; t + 2 < n.length; t += 3) e.push(n[t], n[t + 1], n[t + 2]);
		return e;
	}
};
function Cr(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
function Ur(t, n) {
	for (; 0 !== n;) {
		const e = t % n;
		t = n, n = e;
	}
	return t;
}
function Lr(t, n, e, o) {
	let r = Math.imul(2654435769 ^ t, 2246822507);
	return r = Math.imul(r ^ r >>> 15 ^ n, 3266489909), r = Math.imul(r ^ r >>> 13 ^ e, 668265263), r ^= r >>> 16, r & o;
}
function Rr(t) {
	const n = Math.floor(t.length / 3), e = new Uint32Array(t.buffer, t.byteOffset, 3 * n), o = new Int32Array(n);
	let r = 1024, s = r - 1, i = new Int32Array(r).fill(-1), a = new Uint32Array(3 * r), l = new Int32Array(r), c = 0, h = -1;
	for (let f = 0; f < n; f++) {
		const t = e[3 * f], n = e[3 * f + 1], u = e[3 * f + 2];
		if (h >= 0 && a[3 * h] === t && a[3 * h + 1] === n && a[3 * h + 2] === u) {
			o[f] = h;
			continue;
		}
		let d = Lr(t, n, u, s), y = i[d];
		for (; y >= 0 && (a[3 * y] !== t || a[3 * y + 1] !== n || a[3 * y + 2] !== u);) d = d + 1 & s, y = i[d];
		if (y < 0) {
			if (y = c++, y >= l.length) {
				const t = new Uint32Array(2 * a.length);
				t.set(a), a = t;
				const n = new Int32Array(2 * l.length);
				n.set(l), l = n;
			}
			if (a[3 * y] = t, a[3 * y + 1] = n, a[3 * y + 2] = u, l[y] = f, i[d] = y, 2 * c > r) {
				r *= 2, s = r - 1, i = new Int32Array(r).fill(-1);
				for (let t = 0; t < c; t++) {
					let n = Lr(a[3 * t], a[3 * t + 1], a[3 * t + 2], s);
					for (; i[n] >= 0;) n = n + 1 & s;
					i[n] = t;
				}
			}
		}
		o[f] = y, h = y;
	}
	return {
		cid: o,
		reps: l.slice(0, c),
		count: c
	};
}
function $r(t) {
	return {
		claimed: new Uint8Array(t),
		dist: new Float64Array(t)
	};
}
ir(.05), ir(.15), ir(.06), ir(.02);
var qr = class {
	ids;
	colors;
	outside;
	geometry;
	constructor(t, n, e, o) {
		this.ids = t, this.colors = n, this.outside = e, this.geometry = o;
	}
	straddle(t, n) {
		const e = this.ids.length / 9;
		if (0 === e) return 1;
		for (let s = 0; s < this.colors.length; s++) n[this.colors[s]] = t(this.colors[s]);
		n[this.outside] = 0;
		const o = this.ids;
		let r = 0;
		for (let s = 0; s < o.length; s += 9) {
			let t = 0;
			for (let e = 0; e < 9; e++) t |= n[o[s + e]];
			3 === t && r++;
		}
		return r / e;
	}
}, zr = class {
	cid;
	width;
	height;
	n;
	stride;
	count;
	off;
	px;
	spreadCount;
	constructor(t, n, e, o) {
		const r = t.cid.length, s = Math.max(1, o ?? function(t, n) {
			if (t <= 65536 || 0 === n) return 1;
			let e = Math.ceil(t / 65536);
			for (; e > 1 && 1 !== Ur(e, n);) e++;
			return e;
		}(r, n)), i = t.count, a = Math.max(1, Math.floor(r / 8192)), l = new Int32Array(i), c = new Int32Array(i);
		for (let d = 0; d < r; d += s) {
			const n = t.cid[d];
			l[n]++, d % a === 0 && c[n]++;
		}
		const h = new Int32Array(i + 1);
		for (let d = 0; d < i; d++) h[d + 1] = h[d] + l[d];
		const f = h.slice(0, i), u = new Int32Array(h[i]);
		for (let d = 0; d < r; d += s) u[f[t.cid[d]]++] = d;
		this.cid = t.cid, this.width = n, this.height = e, this.n = r, this.stride = s, this.count = l, this.off = h, this.px = u, this.spreadCount = c;
	}
	get colors() {
		return this.count.length;
	}
	hasGeometry() {
		return 0 !== this.width && 0 !== this.height && this.n >= this.width * this.height;
	}
	claim(t, n, e, o, r, s) {
		let i = 0;
		for (let a = 0; a < this.count.length; a++) {
			const l = e[3 * a] - o, c = e[3 * a + 1] - r, h = e[3 * a + 2] - s, f = Math.sqrt(l * l + c * c + h * h);
			t.dist[a] = f;
			const u = f < n[a];
			t.claimed[a] = u ? 1 : 0, u && (i += this.count[a]);
		}
		return i * this.stride;
	}
	spread(t, n) {
		const e = [], o = [];
		for (let r = 0; r < this.count.length; r++) t.claimed[r] && t.dist[r] < n && this.spreadCount[r] > 0 && (e.push(t.dist[r]), o.push(this.spreadCount[r]));
		return function(t, n) {
			let e = 0;
			for (let i = 0; i < n.length; i++) e += n[i];
			if (0 === e) return 0;
			const o = Array.from({ length: t.length }, (t, n) => n);
			o.sort((n, e) => t[n] - t[e]);
			const r = Math.floor(e / 2);
			let s = 0;
			for (const i of o) if (s += n[i], s > r) return t[i];
			return t[o[o.length - 1]];
		}(e, o);
	}
	claimedPixels(t) {
		if (!this.hasGeometry()) return /* @__PURE__ */ new Int32Array(0);
		const n = this.width * this.height;
		let e = 0;
		for (let s = 0; s < this.count.length; s++) t.claimed[s] && (e += this.count[s]);
		const o = new Int32Array(e);
		let r = 0;
		for (let s = 0; s < this.count.length; s++) if (t.claimed[s]) for (let t = this.off[s]; t < this.off[s + 1]; t++) {
			const e = this.px[t];
			if (e >= n) break;
			o[r++] = e;
		}
		return r === e ? o : o.subarray(0, r);
	}
	interior(t, n) {
		if (!this.hasGeometry()) return 1;
		const e = this.width, o = this.height, r = this.cid, s = t.claimed;
		let i = 0;
		for (let a = 0; a < n.length; a++) {
			const t = n[a], l = t / e | 0, c = t - l * e;
			0 !== c && !s[r[t - 1]] || c + 1 !== e && !s[r[t + 1]] || 0 !== l && !s[r[t - e]] || l + 1 !== o && !s[r[t + e]] || i++;
		}
		return 0 === n.length ? 0 : i / n.length;
	}
	neighborhoods(t) {
		const n = this.count.length;
		if (!this.hasGeometry()) return new qr(/* @__PURE__ */ new Int32Array(0), /* @__PURE__ */ new Int32Array(0), n, !1);
		const e = this.width, o = this.height, r = new Int32Array(9 * t.length), s = new Uint8Array(n + 1);
		s[n] = 1;
		const i = [];
		let a = 0;
		for (let l = 0; l < t.length; l++) {
			const c = t[l], h = c / e | 0, f = c - h * e;
			for (let t = h - 1; t <= h + 1; t++) for (let l = f - 1; l <= f + 1; l++) {
				const c = l >= 0 && t >= 0 && l < e && t < o ? this.cid[t * e + l] : n;
				s[c] || (s[c] = 1, i.push(c)), r[a++] = c;
			}
		}
		return new qr(r, Int32Array.from(i), n, !0);
	}
}, Tr = class {
	img;
	lab;
	srgb;
	lin;
	constructor(t, n, e, o) {
		const r = n.count;
		this.lab = new Float64Array(3 * r), this.srgb = new Float64Array(3 * r), this.lin = new Float64Array(3 * r);
		for (let s = 0; s < r; s++) {
			const e = 3 * n.reps[s], o = br(t[e], t[e + 1], t[e + 2]), r = Ar(o[0], o[1], o[2]);
			for (let t = 0; t < 3; t++) this.lab[3 * s + t] = o[t], this.srgb[3 * s + t] = r[t], this.lin[3 * s + t] = Mr(r[t]);
		}
		this.img = new zr(n, e, o);
	}
};
const Er = Math.fround, Br = Er(.4), jr = Er(.8);
function Or(t, n) {
	const e = 0 === n ? t : Er(Er(t + n) / jr);
	return Math.min(Math.round(Er(23 * ((o = e) < 0 ? 0 : o > 1 ? 1 : o))), 23);
	var o;
}
function Dr(t, n) {
	return t >= Math.max(8, tn * n);
}
const Kr = [
	-1,
	-1,
	0,
	-1,
	1,
	-1,
	-1,
	0,
	1,
	0,
	-1,
	1,
	0,
	1,
	1,
	1
];
function Hr(t, n, e, o, r, s, i, a) {
	if (!n.geometry) return 0;
	const l = i.linear ? s.lin : s.srgb, c = l[3 * i.i], h = l[3 * i.i + 1], f = l[3 * i.i + 2], u = l[3 * i.j] - c, d = l[3 * i.j + 1] - h, y = l[3 * i.j + 2] - f, p = u * u + d * d + y * y;
	if (p < 1e-9) return 0;
	const g = Ar(e, o, r);
	i.linear && (g[0] = Mr(g[0]), g[1] = Mr(g[1]), g[2] = Mr(g[2]));
	const m = ((g[0] - c) * u + (g[1] - h) * d + (g[2] - f) * y) / p, M = Math.max(Math.min(or, .5 * m), .02), x = Math.max(Math.min(or, .5 * (1 - m)), .02), w = m - M, b = m + x, A = i.linear ? t.lin : t.srgb;
	return n.straddle((t) => function(t, n, e) {
		return (t < n ? 1 : 0) | (t > e ? 2 : 0);
	}(((A[3 * t] - c) * u + (A[3 * t + 1] - h) * d + (A[3 * t + 2] - f) * y) / p, w, b), a);
}
var Xr = class {
	view;
	ev;
	mergeDistance;
	inks = [];
	axes = new Pr();
	nearest;
	nearestInk;
	claim;
	scratch;
	totalPx;
	constructor(t, n, e) {
		this.view = t, this.ev = n, this.mergeDistance = e;
		const o = t.img.colors;
		this.nearest = new Float64Array(o).fill(1 / 0), this.nearestInk = new Int32Array(o).fill(-1), this.claim = $r(o), this.scratch = new Uint8Array(o + 1), this.totalPx = Math.max(t.img.n, 1);
	}
	get count() {
		return this.inks.length / 3;
	}
	accepts(t, n, e) {
		const { sigmaNoise: o, lambda: r, noiseSigmas: s, sameInkDe00: i } = this.ev, a = this.view, l = a.img.claim(this.claim, this.nearest, a.lab, t, n, e), c = 0 === s ? 0 : a.img.spread(this.claim, this.mergeDistance), h = l / this.totalPx < .004 && this.count > 0;
		let f = 1 / 0;
		for (let M = 0; M < this.count; M++) {
			const o = kr(this.inks[3 * M], this.inks[3 * M + 1], this.inks[3 * M + 2], t, n, e);
			o < f && (f = o);
		}
		const u = s * c;
		if (function(t, n, e, o, r, s) {
			if (0 === r) return !1;
			let i = 0, a = 1 / 0;
			for (let h = 0; h < r; h++) {
				const r = kr(o[3 * h], o[3 * h + 1], o[3 * h + 2], t, n, e);
				r < a && (i = h, a = r);
			}
			const l = Ar(t, n, e), c = Ar(o[3 * i], o[3 * i + 1], o[3 * i + 2]);
			return Ir(l[0], l[1], l[2], c[0], c[1], c[2]) < s;
		}(t, n, e, this.inks, this.count, i)) return !1;
		const d = f <= Math.max(this.mergeDistance, u);
		if (d && !(o > 0 && f > .012 && f > u && .5 * l * (f / o) ** 2 > 3 * r)) return !1;
		let y = null;
		const p = () => y ??= a.img.claimedPixels(this.claim);
		if (h && !Dr(function(t, n, e, o, r, s, i, a) {
			const l = t.width, c = t.height, h = t.cid, f = /* @__PURE__ */ new Int32Array(8), u = /* @__PURE__ */ new Int32Array(8), d = /* @__PURE__ */ new Float64Array(12), y = /* @__PURE__ */ new Float64Array(3);
			let p = 0;
			for (let g = 0; g < e.length; g++) {
				const t = e[g], m = t / l | 0, M = t - m * l;
				let x = 0;
				for (let e = 0; e < 16; e += 2) {
					const t = M + Kr[e], r = m + Kr[e + 1];
					if (t < 0 || r < 0 || t >= l || r >= c) continue;
					const s = h[r * l + t];
					if (n.claimed[s]) continue;
					const a = o[s];
					if (a < 0 || a >= i) continue;
					let d = 0;
					for (; d < x && f[d] !== a;) d++;
					d < x ? u[d]++ : (f[x] = a, u[x] = 1, x++);
				}
				for (let n = 1; n < x; n++) {
					const t = f[n], e = u[n];
					let o = n - 1;
					for (; o >= 0 && (u[o] < e || u[o] === e && f[o] > t);) f[o + 1] = f[o], u[o + 1] = u[o], o--;
					f[o + 1] = t, u[o + 1] = e;
				}
				const w = Math.min(x, 4);
				for (let n = 0; n < w; n++) {
					const t = f[n];
					d[3 * n] = s[3 * t], d[3 * n + 1] = s[3 * t + 1], d[3 * n + 2] = s[3 * t + 2];
				}
				const b = h[t];
				let A;
				y[0] = r[3 * b], y[1] = r[3 * b + 1], y[2] = r[3 * b + 2], A = 0 === w ? 1 / 0 : 1 === w ? kr(y[0], y[1], y[2], d[0], d[1], d[2]) : en(y, d, w), A > a && on(y, d, w) > a && p++;
			}
			return p * t.stride;
		}(a.img, this.claim, p(), this.nearestInk, a.srgb, this.axes.srgb, this.count, function(t) {
			return Math.max(3 * t, nn);
		}(o)), this.totalPx)) return !1;
		const g = this.measure(t, n, e, d, p), m = g.blend && g.interior < .25 && g.straddle >= .5;
		return !Nr(g.escaped, g.blend, g.interior) && !m;
	}
	measure(t, n, e, o, r) {
		const s = function(t, n, e, o, r) {
			const s = [], i = o.count;
			if (i < 2) return s;
			const a = Ar(t, n, e);
			for (let l = 0; l < 2; l++) {
				const c = 0 === l, h = c ? o.lin : o.srgb, f = c ? Sr(a[0], a[1], a[2]) : a;
				for (let o = 0; o < i; o++) for (let a = o + 1; a < i; a++) {
					const i = h[3 * o], l = h[3 * o + 1], u = h[3 * o + 2], d = h[3 * a] - i, y = h[3 * a + 1] - l, p = h[3 * a + 2] - u, g = d * d + y * y + p * p;
					if (g < 1e-9) continue;
					const m = ((f[0] - i) * d + (f[1] - l) * y + (f[2] - u) * p) / g;
					if (!(m >= .04 && m <= .96)) continue;
					const M = Cr(i + d * m), x = Cr(l + y * m), w = Cr(u + p * m), b = c ? br(xr(M), xr(x), xr(w)) : br(M, x, w), A = kr(t, n, e, b[0], b[1], b[2]);
					A <= r && s.push({
						i: o,
						j: a,
						linear: c,
						off: A
					});
				}
			}
			return s;
		}(t, n, e, this.axes, 1.6 * this.mergeDistance), i = s.length > 0, a = this.view.img, l = i || o ? a.interior(this.claim, r()) : 1;
		let c = 0;
		if (i && l < .25) {
			const o = a.neighborhoods(r());
			for (const r of s) c = Math.max(c, Hr(this.view, o, t, n, e, this.axes, r, this.scratch));
		}
		return {
			blend: i,
			escaped: o,
			interior: l,
			straddle: c
		};
	}
	accept(t, n, e) {
		const o = this.view.lab, r = this.count;
		for (let s = 0; s < this.nearest.length; s++) {
			const i = kr(o[3 * s], o[3 * s + 1], o[3 * s + 2], t, n, e);
			i < this.nearest[s] && (this.nearest[s] = i, this.nearestInk[s] = r);
		}
		this.axes.push(t, n, e), this.inks.push(t, n, e);
	}
};
function Wr(t, n, e, o = .035, r = 64, s = rr, i = Rr(t)) {
	const a = new Tr(t, i, n, e), l = function(t) {
		const n = t.img.colors, e = t.lab, o = new Int32Array(n);
		for (let u = 0; u < n; u++) o[u] = 24 * Or(e[3 * u], 0) * 24 + 24 * Or(e[3 * u + 1], Br) + Or(e[3 * u + 2], Br);
		const r = /* @__PURE__ */ new Int32Array(13824), s = /* @__PURE__ */ new Float64Array(41472), i = t.img.cid;
		for (let u = 0; u < i.length; u++) {
			const t = i[u], n = o[t];
			r[n]++, s[3 * n] += e[3 * t], s[3 * n + 1] += e[3 * t + 1], s[3 * n + 2] += e[3 * t + 2];
		}
		const a = [];
		for (let u = 0; u < 13824; u++) r[u] > 0 && a.push(u);
		a.sort((t, n) => r[n] - r[t] || t - n);
		const l = a.length, c = new Int32Array(l), h = new Int32Array(l), f = new Float64Array(3 * l);
		for (let u = 0; u < l; u++) {
			const t = a[u];
			c[u] = r[t], h[u] = t, f[3 * u] = Er(s[3 * t] / r[t]), f[3 * u + 1] = Er(s[3 * t + 1] / r[t]), f[3 * u + 2] = Er(s[3 * t + 2] / r[t]);
		}
		return {
			count: l,
			n: c,
			key: h,
			lab: f
		};
	}(a), c = new Xr(a, s, o);
	for (let p = 0; p < l.count && !(c.count >= r); p++) {
		const t = l.lab[3 * p], n = l.lab[3 * p + 1], e = l.lab[3 * p + 2];
		c.accepts(t, n, e) && c.accept(t, n, e);
	}
	let h = c.inks;
	0 === h.length && (h = l.count > 0 ? [
		l.lab[0],
		l.lab[1],
		l.lab[2]
	] : [
		1,
		0,
		0
	]);
	const f = h.length / 3, u = Float64Array.from(h), d = function(t, n, e, o, r) {
		const s = t.img.colors, i = t.lab, a = new Int32Array(s);
		for (let u = 0; u < s; u++) {
			let t = 0, r = 1 / 0;
			for (let o = 0; o < e; o++) {
				const e = kr(i[3 * u], i[3 * u + 1], i[3 * u + 2], n[3 * o], n[3 * o + 1], n[3 * o + 2]);
				e < r && (t = o, r = e);
			}
			a[u] = r <= o ? t : -1;
		}
		const l = new Float64Array(3 * e), c = new Float64Array(e), h = t.img.cid;
		for (let u = 0; u < h.length; u++) {
			const t = h[u], n = a[t];
			n < 0 || (l[3 * n] += i[3 * t], l[3 * n + 1] += i[3 * t + 1], l[3 * n + 2] += i[3 * t + 2], c[n]++);
		}
		const f = new Float64Array(e);
		for (let u = 0; u < e; u++) c[u] > 0 && (n[3 * u] = Er(l[3 * u] / c[u]), n[3 * u + 1] = Er(l[3 * u + 1] / c[u]), n[3 * u + 2] = Er(l[3 * u + 2] / c[u])), f[u] = c[u] / r;
		return f;
	}(a, u, f, o, c.totalPx), y = new Float64Array(3 * f);
	for (let p = 0; p < f; p++) {
		const t = Ar(u[3 * p], u[3 * p + 1], u[3 * p + 2]);
		y[3 * p] = t[0], y[3 * p + 1] = t[1], y[3 * p + 2] = t[2];
	}
	return {
		count: f,
		inkLab: u,
		inkRgb: y,
		weight: d,
		alpha: new Float64Array(f).fill(1)
	};
}
function Gr(t, n, e = Rr(t)) {
	const o = new Int32Array(e.count);
	for (let s = 0; s < e.count; s++) {
		const r = 3 * e.reps[s], i = br(t[r], t[r + 1], t[r + 2]);
		o[s] = Fr(n, i[0], i[1], i[2])[0];
	}
	const r = new Int32Array(e.cid.length);
	for (let s = 0; s < r.length; s++) r[s] = o[e.cid[s]];
	return r;
}
function Zr(t, n) {
	for (; t[n] !== n;) {
		const e = t[n];
		t[n] = t[e], n = e;
	}
	return n;
}
function Qr(t, n, e) {
	const o = n * e;
	let r = 0;
	if (n > 0) for (let p = 0; p < e; p++) {
		const e = p * n;
		r++;
		for (let o = 1; o < n; o++) t[e + o] !== t[e + o - 1] && r++;
	}
	const s = new Int32Array(r), i = new Int32Array(r), a = new Int32Array(r), l = new Int32Array(r);
	let c = 0, h = 0, f = 0;
	for (let p = 0; p < e; p++) {
		const e = p * n, o = e - n, r = c;
		let a = h, u = 0;
		for (; u < n;) {
			const r = t[e + u], h = u;
			for (; u < n && t[e + u] === r;) u++;
			for (l[c] = c; a < f && s[a] - o + i[a] <= h;) a++;
			for (let n = a; n < f && s[n] - o < u; n++) {
				if (t[s[n]] !== r) continue;
				const e = Zr(l, c), o = Zr(l, n);
				e < o ? l[o] = e : l[e] = o;
			}
			s[c] = e + h, i[c] = u - h, c++;
		}
		h = r, f = c;
	}
	let u = 0;
	for (let p = 0; p < r; p++) a[p] = l[p] === p ? u++ : a[l[p]];
	const d = new Int32Array(o), y = new Int32Array(u);
	for (let p = 0; p < r; p++) {
		const t = a[p];
		d.fill(t, s[p], s[p] + i[p]), y[t] += i[p];
	}
	return {
		comp: d,
		size: y,
		count: u,
		runStart: s,
		runLength: i,
		runComp: a
	};
}
function Yr(t, n, e, o, r, s) {
	const i = r * n + o, a = t[i];
	for (let l = 1; l <= s; l++) {
		if (o - l >= 0 && t[i - l] !== a) return !1;
		if (o + l < n && t[i + l] !== a) return !1;
		if (r - l >= 0 && t[i - l * n] !== a) return !1;
		if (r + l < e && t[i + l * n] !== a) return !1;
	}
	return !0;
}
function _r(t, n) {
	const e = new Int32Array(t.count + 1);
	for (let s = 0; s < t.count; s++) e[s + 1] = e[s] + (n(s) ? t.size[s] : 0);
	const o = e.slice(0, t.count), r = new Int32Array(e[t.count]);
	for (let s = 0; s < t.runStart.length; s++) {
		const n = t.runComp[s];
		if (e[n + 1] === e[n]) continue;
		const i = t.runStart[s], a = t.runLength[s], l = o[n];
		for (let t = 0; t < a; t++) r[l + t] = i + t;
		o[n] = l + a;
	}
	return {
		offset: e,
		pixels: r
	};
}
const Vr = 65535, Jr = [
	1,
	1,
	1
], ts = Math.fround, ns = ts(1e-12);
function es(t) {
	return ts(Math.max(3 * t, nn));
}
function os(t, n, e, o, r, s) {
	if (o < 2) return !1;
	let i = 1 / 0, a = -1;
	for (let l = 0; l < o; l++) for (let s = l + 1; s < o; s++) {
		const o = l * r, c = s * r;
		let h = 0, f = 0;
		for (let s = 0; s < r; s++) {
			const r = ts(e[o + s]), i = ts(ts(e[c + s]) - r);
			h = ts(h + ts(i * i)), f = ts(f + ts(ts(t[n + s] - r) * i));
		}
		if (h < ns) continue;
		const u = Math.min(1, Math.max(0, ts(f / h)));
		let d = 0;
		for (let s = 0; s < r; s++) {
			const r = ts(e[o + s]), i = ts(ts(e[c + s]) - r), a = ts(t[n + s] - ts(r + ts(i * u)));
			d = ts(d + ts(a * a));
		}
		(a < 0 || d < i) && (i = d, a = u < .5 ? l : s);
	}
	for (let l = 0; l < o; l++) for (let s = l + 1; s < o; s++) for (let c = s + 1; c < o; c++) {
		const o = l * r, h = s * r, f = c * r;
		let u = 0, d = 0, y = 0, p = 0, g = 0;
		for (let s = 0; s < r; s++) {
			const r = ts(e[o + s]), i = ts(ts(e[h + s]) - r), a = ts(ts(e[f + s]) - r), l = ts(t[n + s] - r);
			u = ts(u + ts(i * i)), d = ts(d + ts(a * a)), y = ts(y + ts(i * a)), p = ts(p + ts(l * i)), g = ts(g + ts(l * a));
		}
		const m = ts(ts(u * d) - ts(y * y));
		if (Math.abs(m) < ns) continue;
		const M = ts(ts(ts(d * p) - ts(y * g)) / m), x = ts(ts(ts(u * g) - ts(y * p)) / m);
		if (M < 0 || x < 0 || ts(M + x) > 1) continue;
		let w = 0;
		for (let s = 0; s < r; s++) {
			const i = ts(e[o + s]), a = ts(ts(ts(e[h + s]) - i) * M), l = ts(ts(ts(e[f + s]) - i) * x), c = ts(3 === r ? ts(i + a) + l : i + ts(a + l)), u = ts(t[n + s] - c);
			w = ts(w + ts(u * u));
		}
		if (a < 0 || w < i) {
			i = w;
			const t = ts(ts(1 - M) - x);
			a = t >= M && t >= x ? l : M >= x ? s : c;
		}
	}
	return !(a < 0 || (s.r = ts(Math.sqrt(i)), s.who = a, 0));
}
var rs = class {
	count;
	touched;
	size = 0;
	constructor(t) {
		this.count = new Int32Array(t), this.touched = new Int32Array(t);
	}
	add(t) {
		0 === this.count[t]++ && (this.touched[this.size++] = t);
	}
	clear() {
		for (let t = 0; t < this.size; t++) this.count[this.touched[t]] = 0;
		this.size = 0;
	}
	commonest() {
		let t = -1;
		for (let n = 0; n < this.size; n++) {
			const e = this.touched[n], o = this.count[e];
			(t < 0 || o > this.count[t] || o === this.count[t] && e < t) && (t = e);
		}
		return t;
	}
	top(t, n) {
		let e = 0;
		for (let o = 0; o < this.size; o++) {
			const r = this.touched[o], s = this.count[r];
			let i = e < t ? e : t;
			for (; i > 0;) {
				const e = n[i - 1], o = this.count[e];
				if (o > s || o === s && e < r) break;
				i < t && (n[i] = e), i--;
			}
			i < t && (n[i] = r), e < t && e++;
		}
		return e;
	}
};
function ss(t, n) {
	let e = -1;
	for (let o = 0; o < t.length; o++) t[o] > e && (e = t[o]);
	return Math.max(e + 1, n, 1);
}
function is(t, n, e, o, r, s, i, a, l) {
	l.clear();
	let c = 0, h = 0;
	for (let f = n; f < e; f++) {
		const n = t[f], e = n / i | 0, u = n - e * i;
		let d = !0;
		u > 0 && r[n - 1] !== o && (d = !1, l.add(s[n - 1]), h++), u + 1 < i && r[n + 1] !== o && (d = !1, l.add(s[n + 1]), h++), e > 0 && r[n - i] !== o && (d = !1, l.add(s[n - i]), h++), e + 1 < a && r[n + i] !== o && (d = !1, l.add(s[n + i]), h++), d && c++;
	}
	return {
		interior: c,
		foreign: h
	};
}
function as(t, n, e, o = 1) {
	const r = Qr(t, n, e), { interior: s, foreign: i } = function(t, n, e, o = 1) {
		const r = new Int32Array(t.count), s = new Int32Array(t.count), i = t.comp;
		for (let a = 0; a < e; a++) for (let t = 0; t < n; t++) {
			const l = a * n + t, c = i[l];
			let h = 0;
			t > 0 && i[l - 1] !== c && h++, t + 1 < n && i[l + 1] !== c && h++, a > 0 && i[l - n] !== c && h++, a + 1 < e && i[l + n] !== c && h++, s[c] += h, 0 === h && (o <= 1 || Yr(i, n, e, t, a, o)) && r[c]++;
		}
		return {
			interior: r,
			foreign: s
		};
	}(r, n, e, o);
	return {
		comps: r,
		thin: _r(r, (t) => 5 * s[t] < r.size[t] && i[t] > 0)
	};
}
function ls(t, n, e, o, r, s, i) {
	let a = 0;
	for (let l = n; l < e; l++) {
		const n = t[l], e = n / r | 0;
		Yr(o, r, s, n - e * r, e, i) && a++;
	}
	return a;
}
function cs(t, n, e, o, r, s) {
	const i = o - e;
	if (0 === i) return !1;
	const a = is(n, e, o, r[n[e]], r, s, t.w, t.h, t.tally), { foreign: l } = a;
	if (5 * (t.reach > 1 ? ls(n, e, o, r, t.w, t.h, t.reach) : a.interior) >= i || 0 === l) return !1;
	const c = t.tally.top(3, t.top);
	let h = 0;
	for (let w = 0; w < c; w++) h += t.tally.count[t.top[w]];
	if (5 * h < 4 * l) return !1;
	for (let w = 0; w < c; w++) if (t.top[w] >= t.inkCount) return !1;
	if (c < 2) return !1;
	const { cols: f, inkRgb: u } = t;
	let d = !1;
	for (let w = 0; w < c; w++) {
		const n = t.top[w];
		f[3 * w] = ts(u[3 * n]), f[3 * w + 1] = ts(u[3 * n + 1]), f[3 * w + 2] = ts(u[3 * n + 2]), f[3 * w] === Jr[0] && f[3 * w + 1] === Jr[1] && f[3 * w + 2] === Jr[2] && (d = !0);
	}
	let y = c, p = -1;
	if (!d && null !== t.alpha) {
		let r = !1;
		for (let s = e; s < o; s++) if (t.alpha[n[s]] < .99) {
			r = !0;
			break;
		}
		r && (f[3 * y] = Jr[0], f[3 * y + 1] = Jr[1], f[3 * y + 2] = Jr[2], p = y++);
	}
	const { mix: g, dest: m, rgb: M } = t;
	let x = 0;
	for (let w = e; w < o; w++) {
		const o = n[w];
		os(M, 3 * o, f, y, 3, g) ? (g.r <= t.tol && x++, g.who !== p ? m[w - e] = t.top[g.who] : m[w - e] = os(M, 3 * o, f, y - 1, 3, g) ? t.top[g.who] : t.top[0]) : m[w - e] = s[o];
	}
	if (5 * x < 4 * i) return !1;
	for (let w = e; w < o; w++) s[n[w]] = m[w - e];
	return !0;
}
function hs(t, n, e, o, r) {
	const s = n * e, i = new Int32Array(s), a = new Int32Array(s);
	let l = null, c = 0, h = null, f = 0;
	for (let u = 0; u < o; u++) {
		let d = 0;
		const y = null === l ? s : c;
		for (let n = 0; n < y; n++) {
			const e = null === l ? n : l[n], o = r(t, e);
			o < 0 || (i[d] = e, a[d] = o, d++);
		}
		if (0 === d) break;
		for (let n = 0; n < d; n++) t[i[n]] = a[n];
		if (f += d, u + 1 < o) {
			null === h && (h = new Int32Array(s).fill(-1)), null === l && (l = new Int32Array(s)), c = 0;
			for (let t = 0; t < d; t++) {
				const o = i[t], r = o / n | 0, s = o - r * n;
				for (let t = Math.max(r - 1, 0); t < Math.min(r + 2, e); t++) for (let e = Math.max(s - 1, 0); e < Math.min(s + 2, n); e++) {
					const o = t * n + e;
					h[o] !== u && (h[o] = u, l[c++] = o);
				}
			}
		}
	}
	return f;
}
const fs = [
	-1,
	0,
	1,
	-1,
	1,
	-1,
	0,
	1
], us = [
	-1,
	-1,
	-1,
	0,
	0,
	1,
	1,
	1
];
function ds(t, n, e, o, r) {
	const s = n / e | 0, i = n - s * e;
	r[0] = t[n];
	let a = 1;
	for (let l = 0; l < 8; l++) {
		const n = i + fs[l], c = s + us[l];
		if (n < 0 || c < 0 || n >= e || c >= o) continue;
		const h = t[c * e + n];
		let f = !1;
		for (let t = 0; t < a; t++) r[t] === h && (f = !0);
		!f && a < 4 && (r[a++] = h);
	}
	return a;
}
function ys(t, n, e, o, r = null) {
	if (o <= 1) return;
	const s = Qr(t, n, e), i = _r(s, (t) => s.size[t] < o), a = ss(t, 0), l = new rs(a), c = null === r ? null : new ps(r, a);
	for (let h = 0; h < s.count; h++) {
		const o = i.offset[h], r = i.offset[h + 1];
		if (o === r) continue;
		const a = null === c ? gs(i.pixels, o, r, h, s.comp, t, n, e, l) : c.target(i.pixels, o, r, h, s.comp, t, n, e, l);
		if (!(a < 0)) for (let n = o; n < r; n++) t[i.pixels[n]] = a;
	}
}
var ps = class {
	px;
	inks;
	channels;
	inkCount;
	weight;
	mean;
	constructor(t, n) {
		this.px = t.px, this.inks = t.inks, this.channels = t.channels, this.inkCount = Math.floor(t.inks.length / t.channels), this.weight = new Float64Array(n), this.mean = new Float64Array(t.channels);
	}
	target(t, n, e, o, r, s, i, a, l) {
		if (is(t, n, e, o, r, s, i, a, l), 0 === l.size) return -1;
		const { px: c, channels: h, weight: f, mean: u } = this;
		for (let g = 0; g < l.size; g++) f[l.touched[g]] = 0;
		u.fill(0);
		for (let g = n; g < e; g++) {
			const n = t[g];
			for (let t = 0; t < h; t++) u[t] += c[n * h + t];
			const e = n / i | 0, l = n - e * i;
			l > 0 && r[n - 1] !== o && this.contact(n, n - 1, s), l + 1 < i && r[n + 1] !== o && this.contact(n, n + 1, s), e > 0 && r[n - i] !== o && this.contact(n, n - i, s), e + 1 < a && r[n + i] !== o && this.contact(n, n + i, s);
		}
		const d = e - n;
		for (let g = 0; g < h; g++) u[g] /= d;
		let y = -1, p = 1 / 0;
		for (let g = 0; g < l.size; g++) {
			const t = l.touched[g];
			if (t >= this.inkCount) continue;
			let n = 0;
			for (let o = 0; o < h; o++) {
				const e = u[o] - this.inks[t * h + o];
				n += e * e;
			}
			const e = d * n - .5 * f[t];
			(e < p || e === p && t < y) && (y = t, p = e);
		}
		return y >= 0 ? y : l.commonest();
	}
	contact(t, n, e) {
		const { px: o, channels: r } = this;
		let s = 0;
		for (let i = 0; i < r; i++) {
			const e = o[t * r + i] - o[n * r + i];
			s += e * e;
		}
		this.weight[e[n]] += Math.exp(-s);
	}
};
function gs(t, n, e, o, r, s, i, a, l) {
	return is(t, n, e, o, r, s, i, a, l), l.commonest();
}
function ms(t, n, e, o) {
	const r = Math.max(o, 1);
	let s = 0;
	for (;;) {
		const o = Qr(t, n, e), i = o.count;
		if (i <= r) return s;
		const a = o.size, l = new Int32Array(i);
		for (let t = 0; t < i; t++) l[t] = t;
		l.sort((t, n) => a[t] - a[n] || t - n);
		const c = i - r, h = new Uint8Array(i);
		for (let t = 0; t < c; t++) h[l[t]] = 1;
		const f = _r(o, (t) => 1 === h[t]), u = o.comp, d = new rs(ss(t, 0)), y = new Uint8Array(i);
		let p = 0;
		for (let r = 0; r < c; r++) {
			const o = l[r];
			if (0 !== y[o]) continue;
			const s = f.offset[o], i = f.offset[o + 1];
			d.clear();
			let a = !1;
			for (let r = s; r < i && !a; r++) {
				const s = f.pixels[r], i = s / n | 0, l = s - i * n;
				for (let r = 0; r < 4; r++) {
					const c = Ms(s, l, i, n, e, r);
					if (c < 0) continue;
					const h = u[c];
					if (h !== o) {
						if (1 === y[h]) {
							a = !0;
							break;
						}
						d.add(t[c]);
					}
				}
			}
			const c = d.commonest();
			if (!(a || c < 0)) {
				for (let n = s; n < i; n++) t[f.pixels[n]] = c;
				y[o] = 1;
				for (let r = s; r < i; r++) {
					const s = f.pixels[r], i = s / n | 0, a = s - i * n;
					for (let r = 0; r < 4; r++) {
						const l = Ms(s, a, i, n, e, r);
						if (l < 0) continue;
						const h = u[l];
						h !== o && t[l] === c && 0 === y[h] && (y[h] = 2);
					}
				}
				p++;
			}
		}
		if (s += p, 0 === p) return s;
	}
}
function Ms(t, n, e, o, r, s) {
	return 0 === s ? n > 0 ? t - 1 : -1 : 1 === s ? n + 1 < o ? t + 1 : -1 : 2 === s ? e > 0 ? t - o : -1 : e + 1 < r ? t + o : -1;
}
const xs = 8 / 255;
function ws(t) {
	const n = Float64Array.from(t).toSorted();
	return n[n.length >> 1];
}
function bs(t, n, e, o, r) {
	if (e < 3 || o < 3) return R;
	const { interior: s, boundary: i } = As(t, n, e, o, r), a = s.length >= 32 ? ws(s) : R, l = i.length >= 32 ? ws(i) : R;
	return Math.min(Math.max(a, l, R), xs);
}
function As(t, n, e, o, r) {
	const s = [], i = [], a = .5 / 255 * (.5 / 255), l = /* @__PURE__ */ new Int32Array(4);
	for (let c = 1; c < o - 1; c++) for (let o = 1; o < e - 1; o++) {
		const h = c * e + o, f = n[h], u = t[3 * h] - r[3 * f], d = t[3 * h + 1] - r[3 * f + 1], y = t[3 * h + 2] - r[3 * f + 2];
		if (l[0] = h - 1, l[1] = h + 1, l[2] = h - e, l[3] = h + e, n[h - 1] === f && n[h + 1] === f && n[h - e] === f && n[h + e] === f) {
			const t = (u * u + d * d + y * y) / 3;
			t > a && s.push(Math.sqrt(t));
			continue;
		}
		let p = 1 / 0;
		for (let t = 0; t < 4; t++) {
			const e = n[l[t]];
			if (e === f) continue;
			const o = r[3 * e] - r[3 * f], s = r[3 * e + 1] - r[3 * f + 1], i = r[3 * e + 2] - r[3 * f + 2], a = o * o + s * s + i * i;
			if (a < 1e-8) continue;
			const c = Math.min(1, Math.max(0, (u * o + d * s + y * i) / a)), h = u - c * o, g = d - c * s, m = y - c * i;
			p = Math.min(p, Math.sqrt((h * h + g * g + m * m) / 2));
		}
		Number.isFinite(p) && i.push(p);
	}
	return {
		interior: s,
		boundary: i
	};
}
const ks = Math.fround, vs = Float32Array.from({ length: 256 }, (t, n) => n / 255);
function Fs(t) {
	const n = t.width * t.height, e = t.data, o = new Float32Array(3 * n);
	for (let r = 0; r < n; r++) {
		const t = e[4 * r + 3];
		if (1 === t) {
			o[3 * r] = e[4 * r], o[3 * r + 1] = e[4 * r + 1], o[3 * r + 2] = e[4 * r + 2];
			continue;
		}
		const n = ks(1 - t);
		o[3 * r] = ks(e[4 * r] * t) + n, o[3 * r + 1] = ks(e[4 * r + 1] * t) + n, o[3 * r + 2] = ks(e[4 * r + 2] * t) + n;
	}
	return o;
}
function Is(t) {
	const n = function(t) {
		const n = t.width * t.height * 4, e = new Float32Array(n);
		for (let o = 0; o < n; o++) e[o] = vs[t.data[o]];
		return {
			width: t.width,
			height: t.height,
			data: e
		};
	}(t), e = t.width * t.height;
	let o = !0;
	for (let s = 0; s < e; s++) if (255 !== t.data[4 * s + 3]) {
		o = !1;
		break;
	}
	let r = null;
	if (!o) {
		r = new Float32Array(e);
		for (let t = 0; t < e; t++) r[t] = n.data[4 * t + 3];
	}
	return {
		rgb: Fs(n),
		alpha: r
	};
}
const Ns = ks(.2126), Ss = ks(.7152), Ps = ks(.0722);
function Cs(t, n) {
	let e = 0, o = t.length - 1;
	for (; e < o;) {
		const r = t[e], s = t[e + o >>> 1], i = t[o], a = r < s ? s < i ? s : r < i ? i : r : r < i ? r : s < i ? i : s;
		let l = e, c = o;
		for (; l <= c;) {
			for (; t[l] < a;) l++;
			for (; t[c] > a;) c--;
			if (l <= c) {
				const n = t[l];
				t[l] = t[c], t[c] = n, l++, c--;
			}
		}
		if (n <= c) o = c;
		else {
			if (!(n >= l)) return t[n];
			e = l;
		}
	}
	return t[n];
}
const Us = ks(2 / 255), Ls = ks(1e-6);
function Rs(t, n, e, o, r) {
	const s = ks(n - t), i = ks(e - n), a = Math.max(Math.abs(s), Math.abs(i)), l = Math.abs(ks(i - s));
	if (a > Us && l > Ls) {
		const t = ks(a / l);
		if (Number.isFinite(t)) return o[r] = t < .25 ? .25 : t > 64 ? 64 : t, r + 1;
	}
	return r;
}
const $s = ks(24 / 255);
function qs(t, n) {
	return Math.round((t - 1) * n);
}
function zs(t, n, e) {
	return ks(ks(ks(ks(4 * t[n] - t[n - 1]) - t[n + 1]) - t[n - e]) - t[n + e]);
}
function Ts(t, n, e, o) {
	const r = function(t) {
		const n = Math.floor(t.length / 3), e = new Float32Array(n);
		for (let o = 0; o < n; o++) e[o] = ks(ks(Ns * t[3 * o]) + ks(Ss * t[3 * o + 1])) + ks(Ps * t[3 * o + 2]);
		return e;
	}(t), s = q(r, n, e), i = function(t, n, e) {
		if (n < 3 || e < 3 || t.length < n * e * 3) return 1;
		const o = n * e, r = new Float32Array(o);
		for (let a = 0; a < o; a++) r[a] = ks(ks(ks(t[3 * a] + t[3 * a + 1]) + t[3 * a + 2]) / 3);
		const s = new Float32Array(e * (n - 2) + n * (e - 2));
		let i = 0;
		for (let a = 0; a < e; a++) for (let t = 0; t + 2 < n; t++) {
			const e = a * n + t;
			i = Rs(r[e], r[e + 1], r[e + 2], s, i);
		}
		for (let a = 0; a + 2 < e; a++) for (let t = 0; t < n; t++) {
			const e = a * n + t;
			i = Rs(r[e], r[e + n], r[e + 2 * n], s, i);
		}
		return i < 16 ? 1 : Math.max(Cs(s.subarray(0, i), i >>> 1), 1);
	}(t, n, e), a = function(t, n, e) {
		if (n < 9 || e < 9 || t.length < n * e) return 0;
		const o = function(t, n, e) {
			const o = new Uint16Array(n * e).fill(32767);
			let r = !1;
			for (let s = 1; s < e - 1; s++) for (let e = 1; e < n - 1; e++) {
				const i = s * n + e, a = ks(t[i + 1] - t[i - 1]), l = ks(t[i + n] - t[i - n]);
				ks(Math.sqrt(ks(ks(a * a) + ks(l * l)))) > $s && (o[i] = 0, r = !0);
			}
			if (!r) return null;
			for (let s = 0; s < e; s++) for (let t = 0; t < n; t++) {
				const e = s * n + t;
				let r = o[e];
				s > 0 && (r = Math.min(r, o[e - n] + 3), t > 0 && (r = Math.min(r, o[e - n - 1] + 4)), t + 1 < n && (r = Math.min(r, o[e - n + 1] + 4))), t > 0 && (r = Math.min(r, o[e - 1] + 3)), o[e] = r;
			}
			for (let s = e - 1; s >= 0; s--) for (let t = n - 1; t >= 0; t--) {
				const r = s * n + t;
				let i = o[r];
				s + 1 < e && (i = Math.min(i, o[r + n] + 3), t > 0 && (i = Math.min(i, o[r + n - 1] + 4)), t + 1 < n && (i = Math.min(i, o[r + n + 1] + 4))), t + 1 < n && (i = Math.min(i, o[r + 1] + 3)), o[r] = i;
			}
			return o;
		}(t, n, e);
		if (null === o) return 0;
		let r = 0, s = 0;
		for (let x = 1; x < e - 1; x++) for (let t = 1; t < n - 1; t++) {
			const e = o[x * n + t];
			e <= 3 ? r++ : e > 9 && e <= 21 && s++;
		}
		if (r < 64 || s < 64) return 0;
		const i = new Float32Array(r), a = new Float32Array(s), l = new Int32Array(s);
		let c = 0, h = 0;
		for (let x = 1; x < e - 1; x++) for (let e = 1; e < n - 1; e++) {
			const r = x * n + e, s = o[r];
			s <= 3 ? i[c++] = Math.abs(zs(t, r, n)) : s > 9 && s <= 21 && (a[h] = Math.abs(zs(t, r, n)), l[h++] = r);
		}
		const f = Math.max(Cs(i, qs(r, .5)), 1e-9), u = a.slice(), d = Cs(u, qs(s, .9)), y = Math.max(Cs(u, qs(s, .6)), 1e-9), p = d / f;
		if (p <= 0) return 0;
		const g = new Uint8Array(n * e);
		for (let x = 0; x < s; x++) a[x] > y && (g[l[x]] = 1);
		let m = 0, M = 0;
		for (let x = 0; x < s; x++) {
			const e = l[x];
			if (0 === g[e]) continue;
			const o = zs(t, e, n), r = e + 1, s = e + n;
			1 === g[r] && (M++, ks(o * zs(t, r, n)) < 0 && m++), 1 === g[s] && (M++, ks(o * zs(t, s, n)) < 0 && m++);
		}
		return M < 64 ? 0 : p * (m / M);
	}(r, n, e), l = Math.min(n, e) >= 256 ? .05 : .12, c = function(t, n, e, o, r) {
		return t > 1.75 || e || n > (Math.min(o, r) >= 256 ? .05 : .12);
	}(i, a, o, n, e);
	return {
		sigmaNoise: s,
		edgeWidth: i,
		ringing: a,
		ringingGate: l,
		lossy: o,
		soft: c,
		noiseSigmas: c ? 3 : 0,
		sameInkDe00: c ? 5 : 1.5
	};
}
Object.freeze({
	edges: 0,
	softFraction: 0,
	width: 1,
	featureP10: 1 / 0,
	cores: 0,
	sharpFraction: 0
});
const Es = 4294967295, Bs = Math.fround, js = Bs(1e-9);
function Os(t, n, e) {
	return Bs(Bs(Bs(t * t) + Bs(n * n)) + Bs(e * e));
}
function Ds(t, n, e, o, r, s, i) {
	const a = n * e, l = Math.floor(r.length / 3), c = Float32Array.from(r), h = Bs(Math.max(3 * s * Math.sqrt(3), 2 / 255)), f = Bs(h * h), u = new Uint32Array(3 * a).fill(Es), d = /* @__PURE__ */ new Int32Array(8), y = /* @__PURE__ */ new Uint32Array(3);
	for (let p = 0; p < a; p++) {
		const r = o[p];
		if (r < 0 || r >= l) continue;
		const s = c[3 * r], a = c[3 * r + 1], h = c[3 * r + 2], g = Bs(t[3 * p] - s), m = Bs(t[3 * p + 1] - a), M = Bs(t[3 * p + 2] - h);
		if (Os(g, m, M) <= f) continue;
		const x = p % n, w = (p - x) / n, b = Math.max(x - 2, 0), A = Math.min(x + 2, n - 1), k = Math.max(w - 2, 0), v = Math.min(w + 2, e - 1);
		let F = 0;
		y.fill(Es);
		let I = 0;
		t: for (let t = k; t <= v; t++) for (let e = b; e <= A; e++) {
			const u = o[t * n + e];
			if (u === r || u < 0 || u >= l) continue;
			let p = !1;
			for (let t = 0; t < F; t++) if (d[t] === u) {
				p = !0;
				break;
			}
			if (p) continue;
			F < d.length && (d[F++] = u);
			const x = Bs(c[3 * u] - s), w = Bs(c[3 * u + 1] - a), b = Bs(c[3 * u + 2] - h), A = Os(x, w, b);
			if (A <= js) continue;
			const k = Bs(Bs(Bs(Bs(g * x) + Bs(m * w)) + Bs(M * b)) / A);
			if (!(k <= 0 || k >= 1) && Os(Bs(g - Bs(k * x)), Bs(m - Bs(k * w)), Bs(M - Bs(k * b))) <= f) {
				if (3 === I) {
					y.fill(4294967294);
					break t;
				}
				if (y[I++] = t * n + e, !i) break t;
			}
		}
		u[3 * p] = y[0], u[3 * p + 1] = y[1], u[3 * p + 2] = y[2];
	}
	return u;
}
function Ks(t, n, e, o, r, s) {
	const i = Ds(t, n, e, o, r, s, !1), a = new Uint8Array(n * e);
	for (let l = 0; l < a.length; l++) a[l] = 4294967295 === i[3 * l] ? 1 : 0;
	return a;
}
function Hs(t, n, e) {
	if (4294967294 === t[3 * n]) return !1;
	for (let o = 0; o < 3; o++) {
		const r = t[3 * n + o];
		if (4294967295 === r) break;
		if (!e(r)) return !1;
	}
	return !0;
}
const Xs = Math.fround, Ws = [
	.41222147,
	.53633255,
	.051445995,
	.2119035,
	.6806995,
	.10739696,
	.08830246,
	.28171885,
	.6299787
].map(Xs), Gs = [
	.21045426,
	.7936178,
	-.004072047,
	1.9779985,
	-2.4285922,
	.4505937,
	.025904037,
	.78277177,
	-.80867577
].map(Xs);
function Zs(t, n, e, o, r) {
	return Xs(Xs(Xs(t[n] * e) + Xs(t[n + 1] * o)) + Xs(t[n + 2] * r));
}
function Qs(t, n, e, o) {
	const r = Se(Xs(t)), s = Se(Xs(n)), i = Se(Xs(e)), a = Xs(Math.cbrt(Zs(Ws, 0, r, s, i))), l = Xs(Math.cbrt(Zs(Ws, 3, r, s, i))), c = Xs(Math.cbrt(Zs(Ws, 6, r, s, i)));
	o[0] = Zs(Gs, 0, a, l, c), o[1] = Zs(Gs, 3, a, l, c), o[2] = Zs(Gs, 6, a, l, c);
}
function Ys(t) {
	return t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
}
function _s(t, n, e, o) {
	const r = Se(Xs(t)), s = Se(Xs(n)), i = Se(Xs(e)), a = .2126729 * r + .7151522 * s + .072175 * i, l = (.0193339 * r + .119192 * s + .9503041 * i) / 1.08883, c = Ys((.4124564 * r + .3575761 * s + .1804375 * i) / .95047), h = Ys(a), f = Ys(l);
	o[0] = Xs(116 * h - 16), o[1] = Xs(500 * (c - h)), o[2] = Xs(200 * (h - f));
}
const Vs = /* @__PURE__ */ new Float64Array(3), Js = /* @__PURE__ */ new Float64Array(3);
function ti(t) {
	const n = Xs(Xs(Vs[0] * t) - Xs(Js[0] * t)), e = Xs(Xs(Vs[1] * t) - Xs(Js[1] * t)), o = Xs(Xs(Vs[2] * t) - Xs(Js[2] * t));
	return Xs(Xs(Xs(n * n) + Xs(e * e)) + Xs(o * o));
}
function ni(t, n, e) {
	const o = [...t[e]].toSorted((t, n) => t[0] - n[0]);
	t[e] = /* @__PURE__ */ new Map();
	for (const [r, s] of o) {
		if (r === n) continue;
		t[n].set(r, (t[n].get(r) ?? 0) + s);
		const o = t[r];
		o.delete(e), o.set(n, (o.get(n) ?? 0) + s);
	}
	t[n].delete(e);
}
function ei(t) {
	let n = t;
	if (t > 65536) {
		const e = Math.floor(t / 65536), o = t % e;
		n = (t - o) / e + (o > 0 ? 1 : 0);
	}
	return n + 13 * Math.min(n, He);
}
function oi(t) {
	return t + Math.min(t, He);
}
var ri = class {
	cap;
	spent = 0;
	stopped = !1;
	constructor(t, n, e) {
		this.cap = e ?? function(t, n, e = 16777216) {
			return Math.max(e, 32 * t * n);
		}(t, n);
	}
	charge(t) {
		const n = this.spent + t;
		return n > this.cap ? (this.stopped = !0, !1) : (this.spent = n, !0);
	}
};
const si = /* @__PURE__ */ new Int32Array(0);
var ii = class {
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
		const { labels: n, rgb: e, w: o, h: r, inkRgb: s, sigmaNoise: i, lambda: a, regionRecovery: l } = t;
		this.nInk = Math.floor(s.length / 3);
		let c = this.nInk;
		for (let g = 0; g < n.length; g++) n[g] + 1 > c && (c = n[g] + 1);
		this.nPal = c;
		const { comp: h, members: f, compLabel: u } = function(t, n, e) {
			const o = n * e, r = new Int32Array(o).fill(-1), s = new Int32Array(o), i = new Int32Array(o), a = [], l = [];
			for (let c = 0; c < o; c++) {
				if (-1 !== r[c]) continue;
				const e = a.length, h = t[c];
				let f = 0, u = 0;
				for (s[f++] = c, r[c] = e; f > 0;) {
					const a = s[--f];
					i[u++] = a;
					const l = a % n;
					l > 0 && -1 === r[a - 1] && t[a - 1] === h && (r[a - 1] = e, s[f++] = a - 1), l + 1 < n && -1 === r[a + 1] && t[a + 1] === h && (r[a + 1] = e, s[f++] = a + 1), a >= n && -1 === r[a - n] && t[a - n] === h && (r[a - n] = e, s[f++] = a - n), a + n < o && -1 === r[a + n] && t[a + n] === h && (r[a + n] = e, s[f++] = a + n);
				}
				a.push(i.slice(0, u)), l.push(h);
			}
			return {
				comp: r,
				members: a,
				compLabel: l
			};
		}(n, o, r);
		this.group = h, this.buf = f, this.size = Int32Array.from(f, (t) => t.length), this.compLabel = u, this.ink = new Float32Array(3 * c);
		for (let g = 0; g < 3 * this.nInk; g++) this.ink[g] = s[g];
		const d = Ds(e, o, r, n, this.ink, i, l), y = new Uint8Array(o * r);
		for (let g = 0; g < y.length; g++) y[g] = 4294967295 === d[3 * g] ? 1 : 0;
		const p = t.scale;
		this.fitter = {
			rgb: e,
			w: o,
			h: r,
			sigmaNoise: i,
			lambda: a,
			pure: y,
			partner: d,
			gradients: t.gradients,
			minPixels: 16 * p * p,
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
		for (let r = 0; r < e.length; r++) this.group[e[r]] = t;
		const o = this.size[t] + e.length;
		if (o > this.buf[t].length) {
			const n = new Int32Array(Math.max(o, 2 * this.buf[t].length));
			n.set(this.members(t), 0), this.buf[t] = n;
		}
		this.buf[t].set(e, this.size[t]), this.size[t] = o, this.buf[n] = si, this.size[n] = 0;
	}
	apply(t) {
		for (let n = 0; n + 1 < t.length; n += 2) this.absorb(t[n], t[n + 1]);
	}
	fit(t, n, e) {
		const { rgb: o, w: r, h: s, sigmaNoise: i, lambda: a, pure: l, partner: c, gradients: h, minPixels: f } = this.fitter, u = this.group, d = (e) => u[e] === t || u[e] === n;
		return function(t, n, e, o, r, s, i, a, l, c = !0, h = 16, f = Yo) {
			const u = o.length + r.length, d = function(t, n) {
				const e = t.length, o = e + n.length, r = o <= 65536 ? 1 : Math.floor(o / 65536), s = new Int32Array(Math.ceil(o / r));
				let i = 0;
				for (let a = 0; a < o; a += r) s[i++] = a < e ? t[a] : n[a - e];
				return s;
			}(o, r), y = tr(nr(t, n, e, d, s, i, a, l, c, h, f));
			if (d.length >= u) return y;
			const p = u / d.length, g = y.cost - .5 * y.chi2, m = y.chi2 * p;
			return {
				model: y.model,
				params: y.params,
				chi2: m,
				cost: g + .5 * m
			};
		}(o, r, s, this.members(t), t === n ? si : this.members(n), d, (t) => 1 === l[t] || e && Hs(c, t, d), i, a, h, f, this.fitter.search);
	}
};
function ai(t, n, e) {
	t[n].set(e, (t[n].get(e) ?? 0) + 1), t[e].set(n, (t[e].get(n) ?? 0) + 1);
}
var li = class {
	parts;
	adj;
	smooth;
	sharp;
	innerBlends;
	budget;
	minShared;
	nComp;
	size;
	group;
	compLabel;
	ink;
	fits = [];
	alive;
	cache = /* @__PURE__ */ new Map();
	gains = /* @__PURE__ */ new Map();
	rampSteps = /* @__PURE__ */ new Map();
	merged = [];
	constructor(t, n, e, o, r, s, i) {
		this.parts = t, this.adj = n, this.smooth = e, this.sharp = o, this.innerBlends = r, this.budget = s, this.minShared = i, this.nComp = t.count, this.size = t.size, this.group = t.group, this.compLabel = t.compLabel, this.ink = t.ink, this.alive = new Uint8Array(this.nComp).fill(1);
	}
	members(t) {
		return this.parts.members(t);
	}
	batch(t, n, e) {
		const o = this.parts, r = Int32Array.from(t), s = Int32Array.from(n), i = Uint8Array.from(e, (t) => t ? 1 : 0), a = new Float64Array(r.length);
		for (let c = 0; c < r.length; c++) a[c] = ei(this.size[r[c]] + (s[c] === r[c] ? 0 : this.size[s[c]]));
		const l = Int32Array.from(this.merged);
		return this.merged = [], {
			source: o.source,
			merges: l,
			a: r,
			b: s,
			inner: i,
			work: a,
			fit: (t) => o.fit(r[t], s[t], 1 === i[t])
		};
	}
	*fitComponents() {
		const t = Array.from({ length: this.nComp }, (t, n) => n);
		this.fits = yield this.batch(t, t, t.map(() => this.innerBlends));
	}
	key(t, n) {
		return t * this.nComp + n;
	}
	smoothPair(t, n) {
		return this.innerBlends && function(t, n, e, o) {
			const r = t[e].get(o) ?? 0, s = n[e].get(o) ?? 0;
			return r > 0 && s >= .5 * r;
		}(this.adj, this.smooth, t, n);
	}
	rampStep(t, n) {
		if (!this.smoothPair(t, n)) return !1;
		const e = this.compLabel[t], o = this.compLabel[n], r = e * (this.ink.length / 3) + o;
		let s = this.rampSteps.get(r);
		if (void 0 === s) {
			const t = this.ink, n = 3 * e, i = 3 * o;
			s = function(t, n, e, o, r, s) {
				_s(t, n, e, Vs), _s(o, r, s, Js);
				const i = p(Vs[0], Vs[1], Vs[2], Js[0], Js[1], Js[2]);
				return Number.isNaN(i) ? 0 : Xs(i);
			}(t[n], t[n + 1], t[n + 2], t[i], t[i + 1], t[i + 2]) < 15, this.rampSteps.set(r, s);
		}
		return s;
	}
	worthAUnion(t, n) {
		return (qe(this.fits[t].model) || qe(this.fits[n].model) || this.rampStep(t, n)) && !this.acrossEdge(t, n);
	}
	acrossEdge(t, n) {
		const { minPixels: e } = this.parts.fitter;
		return this.size[t] >= e && this.size[n] >= e && function(t, n, e, o) {
			const r = t[e].get(o) ?? 0;
			return 2 * (n[e].get(o) ?? 0) > r;
		}(this.adj, this.sharp, t, n);
	}
	*run() {
		for (;;) {
			const t = this.missingUnions();
			if (t.length > 0) {
				let n = 0;
				for (const e of t) {
					const t = Math.floor(e / this.nComp);
					n += ei(this.size[t] + this.size[e - t * this.nComp]);
				}
				if (!this.budget.charge(n)) break;
				yield* this.fitWave(t);
			}
			const n = yield* this.pickMerge();
			if (null === n) break;
			this.applyMerge(n.a, n.b);
		}
	}
	missingUnions() {
		const t = [];
		for (let n = 0; n < this.nComp; n++) if (0 !== this.alive[n]) for (const [e, o] of this.adj[n]) {
			if (e <= n || o < this.minShared) continue;
			if (!this.worthAUnion(n, e)) continue;
			const r = this.key(n, e);
			this.cache.has(r) || t.push(r);
		}
		return t.toSorted((t, n) => t - n);
	}
	*fitWave(t) {
		const n = t.map((t) => Math.floor(t / this.nComp)), e = t.map((t, e) => t - n[e] * this.nComp), o = yield this.batch(n, e, n.map((t, n) => this.smoothPair(t, e[n])));
		for (let r = 0; r < t.length; r++) {
			const s = t[r];
			this.gains.delete(s), this.cache.set(s, {
				a: n[r],
				b: e[r],
				fit: o[r],
				stale: !1
			});
		}
	}
	*pickMerge() {
		for (;;) {
			if (!this.budget.charge(this.pendingGainWork())) return null;
			const t = this.bestGain();
			if (null === t) return null;
			const { a: n, b: e } = t, o = this.key(n, e);
			if (!this.cache.get(o).stale) return t;
			if (!this.budget.charge(ei(this.size[n] + this.size[e]))) return null;
			const [r] = yield this.batch([n], [e], [this.smoothPair(n, e)]);
			this.cache.set(o, {
				a: n,
				b: e,
				fit: r,
				stale: !1
			}), this.gains.delete(o);
		}
	}
	pendingGainWork() {
		let t = 0;
		for (let n = 0; n < this.nComp; n++) if (0 !== this.alive[n]) for (const [e, o] of this.adj[n]) {
			if (e <= n || o < this.minShared) continue;
			const r = this.key(n, e);
			if (!this.worthAUnion(n, e) || this.gains.has(r)) continue;
			const s = this.cache.get(r);
			void 0 !== s && qe(s.fit.model) && this.smoothPair(n, e) && (t += oi(this.size[n] + this.size[e]));
		}
		return t;
	}
	bestGain() {
		let t = null;
		for (let n = 0; n < this.nComp; n++) if (0 !== this.alive[n]) for (const [e, o] of this.adj[n]) {
			if (e <= n || o < this.minShared) continue;
			if (!this.worthAUnion(n, e)) continue;
			const r = this.pairGain(n, e);
			null !== r && (null === t ? r > 0 : r > t.gain || r === t.gain && (n < t.a || n === t.a && e < t.b)) && (t = {
				gain: r,
				a: n,
				b: e
			});
		}
		return t;
	}
	pairGain(t, n) {
		const e = this.key(t, n), o = this.cache.get(e);
		if (void 0 === o) return null;
		const r = o.fit;
		if (!qe(r.model)) return null;
		if (!this.smoothPair(t, n)) return this.fits[t].cost + this.fits[n].cost - r.cost;
		const s = this.gains.get(e);
		if (void 0 !== s) return s;
		const { rgb: i, w: a, h: l, sigmaNoise: c, lambda: h, pure: f, partner: u } = this.parts.fitter, d = this.group, y = this.members(t), p = new Int32Array(y.length + this.size[n]);
		p.set(y, 0), p.set(this.members(n), y.length);
		const g = (e) => d[e] === t || d[e] === n, m = function(t, n, e, o, r, s, i, a, l, c, h, f) {
			const u = Ze(t, n, e, o, r, i, !0);
			if (0 === u.n) return null;
			const d = Xe(u.n), y = new Ee(De(a.model)), p = new Ee(De(l.model)), g = new Ee(De(c.model)), m = /* @__PURE__ */ new Float32Array(3), M = /* @__PURE__ */ new Float32Array(3);
			let x = 0, w = 0;
			for (let A = 0; A < u.n; A += d) {
				(s(u.px[A]) ? y : p).colorAt(u.x[A], u.y[A], m, 0), g.colorAt(u.x[A], u.y[A], M, 0);
				for (let t = 0; t < 3; t++) {
					const n = u.srgb[3 * A + t], e = Math.max(Math.abs(Math.fround(n - m[t])) - Po, 0), o = Math.max(Math.abs(Math.fround(n - M[t])) - Po, 0);
					x += e * e - o * o;
				}
				w++;
			}
			const b = .5 * x / (h * h) * u.n / w + f * (a.params + l.params - c.params);
			return Number.isFinite(b) ? b : null;
		}(i, a, l, p, g, (n) => d[n] === t, (t) => 1 === f[t] || Hs(u, t, g), this.fits[t], this.fits[n], r, c, h) ?? -1 / 0;
		return this.gains.set(e, m), m;
	}
	applyMerge(t, n) {
		const e = this.key(t, n);
		this.fits[t] = this.cache.get(e).fit, this.cache.delete(e), this.parts.absorb(t, n), this.merged.push(t, n), this.alive[n] = 0, ni(this.adj, t, n), ni(this.smooth, t, n), ni(this.sharp, t, n);
		for (const o of this.gains.keys()) {
			const e = Math.floor(o / this.nComp), r = o - e * this.nComp;
			e !== t && r !== t && e !== n && r !== n || this.gains.delete(o);
		}
		for (const [o, r] of this.cache) {
			const { a: e, b: s } = r, i = e === t || s === t;
			e === n || s === n || !qe(r.fit.model) && i || this.innerBlends && i ? this.cache.delete(o) : i && (r.stale = !0);
		}
	}
	writeBack(t, n, e) {
		const { rgb: o, w: r, h: s, sigmaNoise: i, lambda: a, pure: l, minPixels: c } = this.parts.fitter, h = this.group, f = [], u = [];
		for (let g = 0; g < e; g++) {
			const t = 3 * g, e = g < n ? [
				this.ink[t],
				this.ink[t + 1],
				this.ink[t + 2]
			] : [
				0,
				0,
				0
			];
			f.push(Oe(e, a)), u.push(g);
		}
		const d = Array.from({ length: e }, () => []), y = new Uint8Array(e);
		for (let g = 0; g < this.nComp; g++) {
			if (0 === this.alive[g]) continue;
			const n = this.members(g), e = qe(this.fits[g].model), o = f.length < Vr, i = !e && o && Ge(n, r, s, (t) => h[t] === g) >= c, a = o && (e || i);
			if (a) {
				const e = f.length;
				for (let o = 0; o < n.length; o++) t[n[o]] = e;
				f.push(this.fits[g]), u.push(this.compLabel[g]);
			} else y[this.compLabel[g]] = 1;
			e && a || d[this.compLabel[g]].push(g);
		}
		const p = new Int32Array(r * s).fill(-1);
		for (let g = 0; g < e; g++) {
			if (0 === y[g]) continue;
			let t = 0;
			for (const e of d[g]) t += this.size[e];
			const n = new Int32Array(t);
			t = 0;
			for (const e of d[g]) {
				const o = this.members(e);
				for (let t = 0; t < o.length; t++) p[o[t]] = g;
				n.set(o, t), t += o.length;
			}
			f[g] = nr(o, r, s, n, (t) => p[t] === g, (t) => 1 === l[t], i, a)[0];
		}
		return {
			fills: f,
			inks: u
		};
	}
};
const ci = Math.fround;
function hi(t, n) {
	const e = Math.floor(t.length / 3), o = new Float64Array(3 * n.length);
	for (let r = 0; r < n.length; r++) {
		const s = r < e ? [
			t[3 * r],
			t[3 * r + 1],
			t[3 * r + 2]
		] : Be(n[r].model);
		o[3 * r] = s[0], o[3 * r + 1] = s[1], o[3 * r + 2] = s[2];
	}
	return o;
}
function fi(t, n, e, o) {
	const r = t[o], s = o % n;
	return s > 0 && s + 1 < n && o >= n && o + n < n * e && t[o - 1] === r && t[o + 1] === r && t[o - n] === r && t[o + n] === r;
}
function ui(t, n, e, o, r, s) {
	if (o < 3 || r < 3 || o + 3 >= n || r + 3 >= e) return !1;
	for (let i = r - 3; i <= r + 3; i++) for (let e = o - 3; e <= o + 3; e++) if (t[i * n + e] !== s) return !1;
	return !0;
}
function di(t, n, e, o, r, s, i, a) {
	const l = e[s], c = o * r;
	let h = 0, f = 0;
	i[h++] = s, n[s] = 1;
	const u = (o) => {
		1 === t[o] && 0 === n[o] && e[o] === l && (n[o] = 1, i[h++] = o);
	};
	for (; h > 0;) {
		const t = i[--h];
		a[f++] = t;
		const n = t % o;
		n > 0 && u(t - 1), n + 1 < o && u(t + 1), t >= o && u(t - o), t + o < c && u(t + o);
	}
	return f;
}
function yi(t, n) {
	const e = new Float32Array(n.length), o = [
		0,
		0,
		0
	];
	for (let r = 0; r < 3; r++) {
		for (let o = 0; o < n.length; o++) e[o] = t[3 * n[o] + r];
		e.sort(), o[r] = e[n.length >> 1];
	}
	return o;
}
function pi(t, n, e) {
	let o = e, r = 1 / 0;
	for (let s = 0; 3 * s < t.length; s++) {
		const e = ci(t[3 * s] - n[0]), i = ci(t[3 * s + 1] - n[1]), a = ci(t[3 * s + 2] - n[2]), l = ci(ci(ci(e * e) + ci(i * i)) + ci(a * a));
		l < r && (o = s, r = l);
	}
	return o;
}
const gi = Math.fround;
function mi(t) {
	let n = "#";
	for (let e = 0; e < 3; e++) n += Math.min(Math.max(Math.round(gi(255 * t[e])), 0), 255).toString(16).padStart(2, "0");
	return n;
}
function Mi(t) {
	return "flat" === t.kind ? [t.color] : [
		t.c0,
		...t.mids.map((t) => t.color),
		t.c1
	];
}
const xi = 1 / 255;
function wi(t, n = xi) {
	if ("flat" === t.kind) return null;
	const e = [
		0,
		...t.mids.map((t) => t.offset),
		1
	], o = Mi(t), r = [{
		offset: 0,
		color: mi(o[0])
	}], s = new Ee(t), i = (t, e) => {
		const o = Math.round((t + e) / 2 * 1e3) / 1e3;
		o <= t || o >= e || function(t, n, e) {
			const o = Ai(t, n), r = Ai(t, e);
			let s = 0;
			for (let i = 1; i < 8; i++) {
				const a = i / 8, l = Ai(t, n + (e - n) * a);
				for (let t = 0; t < 3; t++) s = Math.max(s, Math.abs(o[t] + (r[t] - o[t]) * a - l[t]));
			}
			return s;
		}(s, t, e) <= n || (i(t, o), r.push({
			offset: o,
			color: mi(Ai(s, o))
		}), i(o, e));
	};
	for (let l = 0; l + 1 < e.length; l++) "linearRgb" === t.interp && i(e[l], e[l + 1]), r.push({
		offset: e[l + 1],
		color: mi(o[l + 1])
	});
	if ("linear" === t.kind) return {
		kind: "linear",
		x1: t.p0[0],
		y1: t.p0[1],
		x2: t.p1[0],
		y2: t.p1[1],
		stops: r
	};
	const a = {
		kind: "radial",
		cx: t.c[0],
		cy: t.c[1],
		r: t.r,
		stops: r
	};
	return 1 === t.aspect ? a : {
		...a,
		aspect: t.aspect,
		angle: t.angle
	};
}
function bi(t, n, e = xi) {
	if (!qe(t)) return null;
	const o = wi("flat" === n.kind ? {
		...t,
		interp: "srgb",
		c0: n.color,
		c1: n.color,
		mids: t.mids.map((t) => ({
			offset: t.offset,
			color: n.color
		}))
	} : n, e);
	if (null === o) return null;
	const r = [
		0,
		...t.mids.map((t) => t.offset),
		1
	], s = Mi(t).map((t) => Math.min(Math.max(t[0], 0), 1)), i = o.stops.map((t) => {
		const n = Math.round(1e3 * ((t) => {
			for (let n = 1; n < r.length; n++) if (t <= r[n] || n === r.length - 1) {
				const e = r[n] - r[n - 1], o = e > 0 ? Math.min(Math.max((t - r[n - 1]) / e, 0), 1) : 1;
				return s[n - 1] + (s[n] - s[n - 1]) * o;
			}
			return s[0];
		})(t.offset)) / 1e3;
		return n < 1 ? {
			...t,
			opacity: n
		} : t;
	});
	return {
		...o,
		stops: i
	};
}
function Ai(t, n) {
	const e = [
		0,
		0,
		0
	];
	return t.colorAtT(n, e, 0), e;
}
const ki = Math.fround, vi = ki(.999), Fi = ki(.02), Ii = ki(.5), Ni = ki(.05), Si = ki(.995), Pi = ki(.005), Ci = ki(.5), Ui = ki(.4), Li = ki(.8);
function Ri(t, n, e, o, r, s) {
	const i = ki(ki(1 - (o < 0 ? 0 : o > 1 ? 1 : o)) * Ci);
	r[s] = Math.max(ki(t - i), 0), r[s + 1] = Math.max(ki(n - i), 0), r[s + 2] = Math.max(ki(e - i), 0);
}
function $i(t, n, e, o, r, s) {
	const i = br(t, n, e);
	if (r[s] = i[0], r[s + 1] = i[1], r[s + 2] = i[2], o >= vi) return r[s + 3] = i[0], r[s + 4] = i[1], void (r[s + 5] = i[2]);
	const a = [
		0,
		0,
		0
	];
	Ri(t, n, e, o, a, 0);
	const l = br(a[0], a[1], a[2]);
	r[s + 3] = l[0], r[s + 4] = l[1], r[s + 5] = l[2];
}
function qi(t) {
	const n = new Float64Array(6 * t.count), e = [
		0,
		0,
		0
	];
	for (let o = 0; o < t.count; o++) {
		const r = 6 * o, s = o < t.alpha.length ? t.alpha[o] : 1;
		if (n[r] = t.inkLab[3 * o], n[r + 1] = t.inkLab[3 * o + 1], n[r + 2] = t.inkLab[3 * o + 2], s >= vi) {
			n[r + 3] = n[r], n[r + 4] = n[r + 1], n[r + 5] = n[r + 2];
			continue;
		}
		Ri(t.inkRgb[3 * o], t.inkRgb[3 * o + 1], t.inkRgb[3 * o + 2], s, e, 0);
		const i = br(e[0], e[1], e[2]);
		n[r + 3] = i[0], n[r + 4] = i[1], n[r + 5] = i[2];
	}
	return n;
}
function zi(t, n, e, o) {
	const r = Ti(t, n, e, o), s = Ti(t, n + 3, e, o + 3);
	return s > r ? s : r;
}
function Ti(t, n, e, o) {
	const r = ki(t[n] - e[o]), s = ki(t[n + 1] - e[o + 1]), i = ki(t[n + 2] - e[o + 2]);
	return ki(Math.sqrt(ki(ki(ki(r * r) + ki(s * s)) + ki(i * i))));
}
function Ei(t, n) {
	const e = Ar(t[n], t[n + 1], t[n + 2]), o = Ar(t[n + 3], t[n + 4], t[n + 5]), r = ki(ki(ki(ki(e[0] - o[0]) + ki(e[1] - o[1])) + ki(e[2] - o[2])) / 3);
	return function(t) {
		const n = t < 0 ? 0 : t > 1 ? 1 : t;
		return n > Si ? 1 : n < Pi ? 0 : ki(n);
	}(ki(1 - ki(r / Ci)));
}
function Bi(t, n, e) {
	return 24 * Math.min(Math.round(ki(23 * Xi(t))), 23) * 24 + 24 * Math.round(ki(23 * Xi(ki(ki(n + Ui) / Li)))) + Math.round(ki(23 * Xi(ki(ki(e + Ui) / Li))));
}
function ji(t, n, e, o, r) {
	const s = Ar(t[n], t[n + 1], t[n + 2]), i = Ar(t[n + 3], t[n + 4], t[n + 5]);
	e ? (o[r] = Mr(s[0]), o[r + 1] = Mr(s[1]), o[r + 2] = Mr(s[2]), o[r + 3] = Mr(i[0]), o[r + 4] = Mr(i[1]), o[r + 5] = Mr(i[2])) : (o[r] = s[0], o[r + 1] = s[1], o[r + 2] = s[2], o[r + 3] = i[0], o[r + 4] = i[1], o[r + 5] = i[2]);
}
function Oi(t, n, e, o, r) {
	const s = (t) => {
		const n = t < 0 ? 0 : t > 1 ? 1 : t;
		return e ? xr(n) : n;
	}, i = br(s(t[n]), s(t[n + 1]), s(t[n + 2])), a = br(s(t[n + 3]), s(t[n + 4]), s(t[n + 5]));
	o[r] = i[0], o[r + 1] = i[1], o[r + 2] = i[2], o[r + 3] = a[0], o[r + 4] = a[1], o[r + 5] = a[2];
}
function Di(t) {
	const n = t.alpha;
	return (t, e) => {
		const o = t >= 0 && t < n.length ? n[t] : 1, r = e >= 0 && e < n.length ? n[e] : 1;
		return Math.abs(ki(o - r)) < Ni;
	};
}
function Ki(t, n, e, o, r) {
	let s = Math.imul(2654435769 ^ t, 2246822507);
	return s = Math.imul(s ^ s >>> 15 ^ n, 3266489909), s = Math.imul(s ^ s >>> 13 ^ e, 668265263), s = Math.imul(s ^ s >>> 16 ^ o, 374761393), s ^= s >>> 15, s & r;
}
function Hi(t, n) {
	const e = Math.min(Math.floor(t.length / 3), n.length), o = new Uint32Array(t.buffer, t.byteOffset, 3 * Math.floor(t.length / 3)), r = new Uint32Array(n.buffer, n.byteOffset, n.length), s = new Int32Array(e);
	let i = 1024, a = i - 1, l = new Int32Array(i).fill(-1), c = new Uint32Array(4 * i), h = new Int32Array(i), f = 0, u = -1;
	for (let d = 0; d < e; d++) {
		const t = o[3 * d], n = o[3 * d + 1], e = o[3 * d + 2], y = r[d];
		if (u >= 0 && c[4 * u] === t && c[4 * u + 1] === n && c[4 * u + 2] === e && c[4 * u + 3] === y) {
			s[d] = u;
			continue;
		}
		let p = Ki(t, n, e, y, a), g = l[p];
		for (; g >= 0 && (c[4 * g] !== t || c[4 * g + 1] !== n || c[4 * g + 2] !== e || c[4 * g + 3] !== y);) p = p + 1 & a, g = l[p];
		if (g < 0) {
			if (g = f++, g >= h.length) {
				const t = new Uint32Array(2 * c.length);
				t.set(c), c = t;
				const n = new Int32Array(2 * h.length);
				n.set(h), h = n;
			}
			if (c[4 * g] = t, c[4 * g + 1] = n, c[4 * g + 2] = e, c[4 * g + 3] = y, h[g] = d, l[p] = g, 2 * f > i) {
				i *= 2, a = i - 1, l = new Int32Array(i).fill(-1);
				for (let t = 0; t < f; t++) {
					let n = Ki(c[4 * t], c[4 * t + 1], c[4 * t + 2], c[4 * t + 3], a);
					for (; l[n] >= 0;) n = n + 1 & a;
					l[n] = t;
				}
			}
		}
		s[d] = g, u = g;
	}
	return {
		cid: s,
		reps: h.slice(0, f),
		count: f
	};
}
function Xi(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
const Wi = Math.fround, Gi = [
	1,
	1,
	1,
	0
];
function Zi(t, n, e, o) {
	for (let r = 0; r < 4; r++) t[4 * n + r] = Wi(e[4 * o + r]);
}
const Qi = Math.fround, Yi = Qi(.02), _i = Qi(.004), Vi = Qi(.012), Ji = Qi(1.6), ta = Qi(.04), na = Qi(or), ea = Qi(.02), oa = Qi(1e-9), ra = Qi(1e-12), sa = Qi(.15), ia = Qi(1 + sa), aa = 34028234663852886e22, la = [
	1,
	1,
	1,
	.5,
	.5,
	.5
];
var ca = class {
	img;
	pts;
	sixSrgb;
	sixLin;
	constructor(t, n, e, o, r) {
		const s = e.count;
		this.pts = new Float64Array(6 * s), this.sixSrgb = new Float64Array(6 * s), this.sixLin = new Float64Array(6 * s);
		for (let i = 0; i < s; i++) {
			const o = e.reps[i], r = 6 * i;
			$i(t[3 * o], t[3 * o + 1], t[3 * o + 2], n[o], this.pts, r), ji(this.pts, r, !1, this.sixSrgb, r), ji(this.pts, r, !0, this.sixLin, r);
		}
		this.img = new zr(e, o, r);
	}
	get points() {
		return this.img.colors;
	}
}, ha = class t {
	srgb = [];
	lin = [];
	scratch = /* @__PURE__ */ new Float64Array(6);
	get count() {
		return this.srgb.length / 6;
	}
	push(t, n) {
		const e = this.scratch;
		ji(t, n, !1, e, 0);
		for (let o = 0; o < 6; o++) this.srgb.push(e[o]);
		ji(t, n, !0, e, 0);
		for (let o = 0; o < 6; o++) this.lin.push(e[o]);
	}
	static of(n) {
		const e = new t();
		for (let t = 0; t + 6 <= n.length; t += 6) e.push(n, t);
		return e;
	}
};
function fa(t, n, e, o) {
	let r = 0;
	for (let s = 0; s < 6; s++) {
		const i = Qi(t[n + s] - e[o + s]);
		r = Qi(r + Qi(i * i));
	}
	return Qi(Math.sqrt(r));
}
function ua(t, n, e, o, r) {
	let s = 1 / 0;
	for (let i = 0; i < o; i++) for (let a = i + 1; a < o; a++) {
		const o = 6 * i, l = 6 * a;
		let c = 0, h = 0;
		for (let r = 0; r < 6; r++) {
			const s = Qi(e[l + r] - e[o + r]);
			c = Qi(c + Qi(s * s)), h = Qi(h + Qi(Qi(t[n + r] - e[o + r]) * s));
		}
		if (c < ra) continue;
		const f = Math.min(ia, Math.max(-sa, Qi(h / c)));
		for (let t = 0; t < 6; t++) r[t] = Qi(e[o + t] + Qi(Qi(e[l + t] - e[o + t]) * f));
		s = Math.min(s, fa(t, n, r, 0));
	}
	for (let i = 0; i < o - 1; i++) {
		const o = 6 * i;
		let a = 0, l = 0;
		for (let r = 0; r < 6; r++) a = Qi(a + Qi(e[o + r] * e[o + r])), l = Qi(l + Qi(t[n + r] * e[o + r]));
		if (a < ra) continue;
		const c = Math.min(ia, Math.max(1, Qi(l / a)));
		for (let t = 0; t < 6; t++) r[t] = Qi(e[o + t] * c);
		s = Math.min(s, fa(t, n, r, 0));
	}
	return s;
}
const da = [
	-1,
	-1,
	0,
	-1,
	1,
	-1,
	-1,
	0,
	1,
	0,
	-1,
	1,
	0,
	1,
	1,
	1
];
function ya(t, n, e, o, r, s) {
	let i = 0;
	for (let a = 0; a < 6; a++) i = Qi(i + Qi(Qi(t[n + a] - e[o + a]) * r[a]));
	return Qi(i / s);
}
function pa(t, n, e, o, r, s, i, a, l) {
	if (!n.geometry) return !1;
	const c = a ? i.lin : i.srgb, h = 6 * r, f = 6 * s, u = /* @__PURE__ */ new Float64Array(6);
	let d = 0;
	for (let F = 0; F < 6; F++) u[F] = Qi(c[f + F] - c[h + F]), d = Qi(d + Qi(u[F] * u[F]));
	if (d < oa) return !1;
	const y = /* @__PURE__ */ new Float64Array(6);
	ji(e, o, a, y, 0);
	const p = ya(y, 0, c, h, u, d), g = Math.max(Math.min(na, Qi(.5 * p)), ea), m = Math.max(Math.min(na, Qi(.5 * Qi(1 - p))), ea), M = Qi(p - g), x = Qi(p + m), w = a ? t.sixLin : t.sixSrgb, b = n.colors;
	for (let F = 0; F < b.length; F++) {
		const t = ya(w, 6 * b[F], c, h, u, d);
		l[b[F]] = (t < M ? 1 : 0) | (t > x ? 2 : 0);
	}
	l[n.outside] = 0;
	const A = n.ids, k = A.length / 9 * .5;
	let v = 0;
	for (let F = 0; F < A.length; F += 9) {
		let t = 0;
		for (let n = 0; n < 9; n++) t |= l[A[F + n]];
		if (3 === t && v++, v >= k) return !0;
		if (v + (A.length - F - 9) / 9 < k) return !1;
	}
	return v >= k;
}
var ga = class {
	view;
	ev;
	inks = [];
	clear = [];
	six = new ha();
	nearest;
	nearestInk;
	claim;
	scratch;
	totalPx;
	merge;
	constructor(t, n, e) {
		this.view = t, this.ev = n;
		const o = t.points;
		this.nearest = new Float64Array(o).fill(1 / 0), this.nearestInk = new Int32Array(o).fill(-1), this.claim = $r(o), this.scratch = new Uint8Array(o + 1), this.totalPx = Math.max(t.img.n, 1), this.merge = Qi(e);
	}
	get count() {
		return this.clear.length;
	}
	visibleCount() {
		let t = 0;
		for (const n of this.clear) n || t++;
		return t;
	}
	claimOf(t, n) {
		const e = this.view.img, o = this.view.pts, r = this.claim;
		let s = 0;
		for (let i = 0; i < e.colors; i++) {
			const a = zi(o, 6 * i, t, n);
			r.dist[i] = a;
			const l = a < this.nearest[i];
			r.claimed[i] = l ? 1 : 0, l && (s += e.count[i]);
		}
		return s * e.stride;
	}
	accepts(t, n, e) {
		const { sigmaNoise: o, lambda: r, noiseSigmas: s, sameInkDe00: i } = this.ev, a = this.view, l = this.claimOf(t, n), c = 0 === s ? 0 : a.img.spread(this.claim, this.merge), h = Qi(Qi(l) / Qi(this.totalPx)) < _i && !function(t, n) {
			if (0 === t.length) return !0;
			if (n) return !1;
			for (const e of t) if (!e) return !1;
			return !0;
		}(this.clear, e);
		let f = 1 / 0;
		for (let M = 0; M < this.count; M++) {
			const e = zi(this.inks, 6 * M, t, n);
			e < f && (f = e);
		}
		const u = Qi(Qi(s) * c);
		if (function(t, n, e, o, r) {
			if (0 === o) return !1;
			let s = 0, i = zi(e, 0, t, n);
			for (let a = 1; a < o; a++) {
				const o = zi(e, 6 * a, t, n);
				o < i && (s = a, i = o);
			}
			return function(t, n, e, o) {
				const r = Ar(t[n], t[n + 1], t[n + 2]), s = Ar(e[o], e[o + 1], e[o + 2]), i = Ar(t[n + 3], t[n + 4], t[n + 5]), a = Ar(e[o + 3], e[o + 4], e[o + 5]);
				return Math.max(Ir(r[0], r[1], r[2], s[0], s[1], s[2]), Ir(i[0], i[1], i[2], a[0], a[1], a[2]));
			}(t, n, e, 6 * s) < r;
		}(t, n, this.inks, this.count, i)) return !1;
		const d = f <= Math.max(this.merge, u);
		if (d) {
			const t = f / o;
			if (!(o > 0 && f > Vi && f > u && .5 * l * (t * t) > 3 * r)) return !1;
		}
		let y = null;
		const p = () => y ??= a.img.claimedPixels(this.claim);
		if (h) {
			if (!Dr(function(t, n, e, o, r, s, i) {
				const a = t.img, l = a.width, c = a.height, h = a.cid, f = /* @__PURE__ */ new Int32Array(8), u = /* @__PURE__ */ new Int32Array(8), d = /* @__PURE__ */ new Float64Array(30), y = /* @__PURE__ */ new Float64Array(6), p = {
					r: 0,
					who: -1
				}, g = t.sixSrgb;
				let m = 0;
				for (let M = 0; M < e.length; M++) {
					const t = e[M], a = t / l | 0, x = t - a * l;
					let w = 0;
					for (let e = 0; e < 16; e += 2) {
						const t = x + da[e], r = a + da[e + 1];
						if (t < 0 || r < 0 || t >= l || r >= c) continue;
						const i = h[r * l + t];
						if (n.claimed[i]) continue;
						const d = o[i];
						if (d < 0 || d >= s) continue;
						let y = 0;
						for (; y < w && f[y] !== d;) y++;
						y < w ? u[y]++ : (f[w] = d, u[w] = 1, w++);
					}
					for (let n = 1; n < w; n++) {
						const t = f[n], e = u[n];
						let o = n - 1;
						for (; o >= 0 && (u[o] < e || u[o] === e && f[o] > t);) f[o + 1] = f[o], u[o + 1] = u[o], o--;
						f[o + 1] = t, u[o + 1] = e;
					}
					const b = Math.min(w, 4);
					for (let n = 0; n < b; n++) for (let t = 0; t < 6; t++) d[6 * n + t] = r[6 * f[n] + t];
					for (let n = 0; n < 6; n++) d[6 * b + n] = la[n];
					const A = b + 1, k = 6 * h[t];
					let v;
					v = 1 === A ? fa(g, k, d, 0) : os(g, k, d, A, 6, p) ? p.r : 1 / 0, v > i && ua(g, k, d, A, y) > i && m++;
				}
				return m * a.stride;
			}(a, this.claim, p(), this.nearestInk, this.six.srgb, this.count, es(o)), this.totalPx)) return !1;
		}
		const g = this.measure(t, n, d, p);
		if (null === g) return !1;
		const m = g.blend && g.interior < .25 && g.straddles;
		return !Nr(g.escaped, g.blend, g.interior) && !m;
	}
	measure(t, n, e, o) {
		const r = function(t, n, e, o, r) {
			const s = [], i = e.count;
			if (i < 2) return s;
			const a = /* @__PURE__ */ new Float64Array(6), l = /* @__PURE__ */ new Float64Array(6), c = /* @__PURE__ */ new Float64Array(6), h = Qi(1 - r);
			for (let f = 0; f < 2; f++) {
				const u = 0 === f;
				ji(t, n, u, a, 0);
				const d = u ? e.lin : e.srgb;
				for (let e = 0; e < i; e++) for (let f = e + 1; f < i; f++) {
					const i = 6 * e, y = 6 * f;
					let p = 0, g = 0;
					for (let t = 0; t < 6; t++) {
						const n = Qi(d[y + t] - d[i + t]);
						p = Qi(p + Qi(n * n)), g = Qi(g + Qi(Qi(a[t] - d[i + t]) * n));
					}
					if (p < oa) continue;
					const m = Qi(g / p);
					if (!(m >= r && m <= h)) continue;
					for (let t = 0; t < 6; t++) l[t] = Qi(d[i + t] + Qi(Qi(d[y + t] - d[i + t]) * m));
					Oi(l, 0, u, c, 0);
					const M = zi(t, n, c, 0);
					M <= o && s.push({
						i: e,
						j: f,
						linear: u,
						off: M
					});
				}
			}
			return s;
		}(t, n, this.six, Qi(this.merge * Ji), ta), s = r.length > 0, i = Ei(t, n), a = i > 0 && i < 1, l = this.view.img, c = s || a || e ? l.interior(this.claim, o()) : 1;
		if (a && !s && c < .25) return null;
		let h = !1;
		if (s && c < .25) {
			const e = l.neighborhoods(o());
			for (const o of r) {
				const { i: r, j: s, linear: i } = o;
				if (h = pa(this.view, e, t, n, r, s, this.six, i, this.scratch), h) break;
			}
		}
		return {
			blend: s,
			escaped: e,
			interior: c,
			straddles: h
		};
	}
	accept(t, n, e) {
		const o = this.view.pts, r = this.count;
		for (let s = 0; s < this.nearest.length; s++) {
			const e = zi(o, 6 * s, t, n);
			e < this.nearest[s] && (this.nearest[s] = e, this.nearestInk[s] = r);
		}
		this.six.push(t, n);
		for (let s = 0; s < 6; s++) this.inks.push(t[n + s]);
		this.clear.push(e);
	}
};
function ma(t, n, e, o, r, s = {}) {
	const i = s.mergeDistance ?? .035, a = s.maxColors ?? 64, l = s.minRegion ?? 2, c = s.scale ?? 1, h = e * o, f = sr(r.sigmaNoise, h, r.soft, c), u = Hi(t, n), d = function(t, n, e, o, r = .035, s = 64, i = rr, a = Hi(t, n)) {
		const l = new ca(t, n, a, e, o), c = function(t) {
			const n = t.points, e = t.pts, o = /* @__PURE__ */ new Map(), r = [], s = new Int32Array(n);
			for (let y = 0; y < n; y++) {
				const t = 6 * y, n = 13824 * Bi(e[t], e[t + 1], e[t + 2]) + Bi(e[t + 3], e[t + 4], e[t + 5]);
				let i = o.get(n);
				void 0 === i && (i = r.length, r.push(n), o.set(n, i)), s[y] = i;
			}
			const i = new Int32Array(r.length), a = new Float64Array(6 * r.length), l = t.img.cid;
			for (let y = 0; y < l.length; y++) {
				const t = l[y], n = s[t];
				i[n]++;
				for (let o = 0; o < 6; o++) a[6 * n + o] += e[6 * t + o];
			}
			const c = Array.from({ length: r.length }, (t, n) => n).toSorted((t, n) => i[n] - i[t] || r[t] - r[n]), h = c.length, f = new Int32Array(h), u = new Float64Array(h), d = new Float64Array(6 * h);
			for (let y = 0; y < h; y++) {
				const t = c[y];
				f[y] = i[t], u[y] = r[t];
				for (let n = 0; n < 6; n++) d[6 * y + n] = Qi(a[6 * t + n] / i[t]);
			}
			return {
				count: h,
				n: f,
				key: u,
				pts: d
			};
		}(l), h = new ga(l, i, r);
		let f = !1;
		for (let x = 0; x < c.count; x++) {
			const t = 6 * x, n = Ei(c.pts, t) <= Yi, e = h.visibleCount() >= s;
			if (e && f) break;
			e && !n || h.accepts(c.pts, t, n) && (h.accept(c.pts, t, n), n && (f = !0));
		}
		let u = h.inks;
		0 === u.length && (u = c.count > 0 ? Array.from(c.pts.subarray(0, 6)) : [
			1,
			0,
			0,
			1,
			0,
			0
		]);
		const d = u.length / 6, y = Float64Array.from(u), p = function(t, n, e, o) {
			const r = t.points, s = t.pts, i = Qi(o), a = new Int32Array(r);
			for (let d = 0; d < r; d++) {
				let t = 0, o = aa;
				for (let r = 0; r < e; r++) {
					const e = zi(s, 6 * d, n, 6 * r);
					e < o && (t = r, o = e);
				}
				a[d] = o <= i ? t : -1;
			}
			const l = new Float64Array(6 * e), c = new Float64Array(e), h = t.img.cid;
			for (let d = 0; d < h.length; d++) {
				const t = h[d], n = a[t];
				if (!(n < 0)) {
					for (let e = 0; e < 6; e++) l[6 * n + e] += s[6 * t + e];
					c[n]++;
				}
			}
			const f = Qi(Math.max(t.img.n, 1)), u = new Float64Array(e);
			for (let d = 0; d < e; d++) {
				if (c[d] > 0) for (let t = 0; t < 6; t++) n[6 * d + t] = Qi(l[6 * d + t] / c[d]);
				u[d] = Qi(Qi(c[d]) / f);
			}
			return u;
		}(l, y, d, r), g = new Float64Array(3 * d), m = new Float64Array(3 * d), M = new Float64Array(d);
		for (let x = 0; x < d; x++) {
			const t = 6 * x;
			g[3 * x] = y[t], g[3 * x + 1] = y[t + 1], g[3 * x + 2] = y[t + 2];
			const n = Ar(y[t], y[t + 1], y[t + 2]);
			m[3 * x] = n[0], m[3 * x + 1] = n[1], m[3 * x + 2] = n[2], M[x] = Ei(y, t);
		}
		return {
			count: d,
			inkLab: g,
			inkRgb: m,
			weight: p,
			alpha: M
		};
	}(t, n, e, o, i, a, f, u), y = function(t, n, e, o = Hi(t, n)) {
		const r = qi(e), s = /* @__PURE__ */ new Float64Array(6), i = new Int32Array(o.count);
		for (let l = 0; l < o.count; l++) {
			const a = o.reps[l];
			$i(t[3 * a], t[3 * a + 1], t[3 * a + 2], n[a], s, 0);
			let c = 0, h = aa;
			for (let t = 0; t < e.count; t++) {
				const n = zi(s, 0, r, 6 * t);
				n < h && (c = t, h = n);
			}
			i[l] = c;
		}
		const a = new Int32Array(o.cid.length);
		for (let l = 0; l < a.length; l++) a[l] = i[o.cid[l]];
		return a;
	}(t, n, d, u);
	let p = r.sigmaNoise;
	if (r.soft) {
		const s = r.edgeNoise ?? Math.min(1 * bs(t, y, e, o, d.inkRgb), 8 / 255);
		p = Math.max(p, s);
	}
	const g = function(t, n, e) {
		const o = new Float32Array(4 * e);
		for (let r = 0; r < e; r++) o[4 * r] = t[3 * r], o[4 * r + 1] = t[3 * r + 1], o[4 * r + 2] = t[3 * r + 2], o[4 * r + 3] = null === n ? 1 : Math.min(1, Math.max(0, n[r]));
		return o;
	}(t, n, h), m = function(t, n) {
		const e = Math.floor(t.length / 3), o = new Float64Array(4 * e);
		for (let r = 0; r < e; r++) o[4 * r] = t[3 * r], o[4 * r + 1] = t[3 * r + 1], o[4 * r + 2] = t[3 * r + 2], o[4 * r + 3] = null !== n && r < n.length ? n[r] : 1;
		return o;
	}(d.inkRgb, d.alpha), M = s.colorFold ?? !0 ? {
		px: g,
		inks: m,
		channels: 4
	} : null;
	ys(y, e, o, l, M);
	let x = 0, w = 0;
	return (s.absorbBlends ?? !0) && (x = function(t, n, e, o, r, s, i = 1) {
		const a = Math.max(1, Math.round(i)), l = Math.floor(r.length / 4), c = es(s), h = /* @__PURE__ */ new Int32Array(3), f = /* @__PURE__ */ new Float64Array(16), u = new Int32Array(e * o), d = {
			r: 0,
			who: -1
		};
		let y = 0;
		for (let p = 0; p < 2; p++) {
			const { comps: s, thin: i } = as(t, e, o, a), p = new rs(ss(t, l));
			let g = 0;
			for (let y = 0; y < s.count; y++) {
				const m = i.offset[y], M = i.offset[y + 1];
				if (m === M) continue;
				const x = i.pixels, w = M - m, b = is(x, m, M, y, s.comp, t, e, o, p), { foreign: A } = b;
				if (5 * (a > 1 ? ls(x, m, M, s.comp, e, o, a) : b.interior) >= w || 0 === A) continue;
				const k = p.top(3, h);
				let v = 0;
				for (let t = 0; t < k; t++) v += p.count[h[t]];
				if (5 * v < 4 * A) continue;
				let F = k >= 2;
				for (let t = 0; t < k; t++) h[t] >= l && (F = !1);
				if (!F) continue;
				let I = !1;
				for (let t = 0; t < k; t++) Zi(f, t, r, h[t]), f[4 * t + 3] < Wi(.005) && (I = !0);
				let N = k, S = -1;
				if (!I) {
					let t = !1;
					for (let e = m; e < M; e++) if (n[4 * x[e] + 3] < .99) {
						t = !0;
						break;
					}
					t && (Zi(f, N, Gi, 0), S = N++);
				}
				let P = 0;
				for (let e = m; e < M; e++) {
					const o = x[e];
					os(n, 4 * o, f, N, 4, d) ? (d.r <= c && P++, u[e - m] = d.who !== S || os(n, 4 * o, f, N - 1, 4, d) ? h[d.who] : h[0]) : u[e - m] = t[o];
				}
				if (!(5 * P < 4 * w)) {
					for (let n = m; n < M; n++) t[x[n]] = u[n - m];
					g++;
				}
			}
			if (y += g, 0 === g) break;
		}
		return y;
	}(y, g, e, o, m, p, c), w = function(t, n, e, o, r, s) {
		const i = Math.floor(r.length / 4), a = es(s), l = /* @__PURE__ */ new Int32Array(4), c = /* @__PURE__ */ new Int32Array(5), h = /* @__PURE__ */ new Float64Array(20), f = {
			r: 0,
			who: -1
		};
		return hs(t, e, o, 4, (t, s) => {
			const u = t[s], d = ds(t, s, e, o, l);
			if (d < 2 || u >= i) return -1;
			const y = 4 * s;
			let p = 0;
			for (let e = 0; e < 4; e++) {
				const t = Wi(n[y + e] - Wi(r[4 * u + e]));
				p = Wi(p + Wi(t * t));
			}
			const g = Wi(Math.sqrt(p));
			let m = 0, M = !1;
			for (let n = 0; n < d; n++) {
				const t = l[n];
				t >= i || (Zi(h, m, r, t), h[4 * m + 3] < Wi(.005) && (M = !0), c[m++] = t);
			}
			if (n[y + 3] < .99 && !M && (Zi(h, m, Gi, 0), c[m++] = -1), !os(n, y, h, m, 4, f)) return -1;
			const x = f.r;
			let w = c[f.who];
			if (w < 0) {
				if (!os(n, y, h, m - 1, 4, f)) return -1;
				w = c[f.who];
			}
			return w !== u && x <= a && x < .5 * g ? w : -1;
		});
	}(y, g, e, o, m, p), (x > 0 || w > 0) && ys(y, e, o, l, M)), {
		palette: d,
		labels: y,
		sigmaNoise: p,
		lambda: f.lambda,
		sameClass: Di(d),
		absorbed: x,
		moved: w
	};
}
const Ma = Math.fround, xa = .5 / 255, wa = Ma(.98), ba = Ma(.05);
function Aa(t) {
	return "flat" === t.kind ? [{
		offset: 0,
		color: t.color
	}] : [
		{
			offset: 0,
			color: t.c0
		},
		...t.mids.map((t) => ({
			offset: t.offset,
			color: t.color
		})),
		{
			offset: 1,
			color: t.c1
		}
	];
}
function ka(t, n) {
	if ("flat" === t.kind) return {
		kind: "flat",
		color: n[0]
	};
	const e = t.mids.length, o = t.mids.map((t, e) => ({
		offset: t.offset,
		color: n[e + 1]
	}));
	return je(t, n[0], o, n[e + 1]);
}
function va(t) {
	const n = Aa(t.alpha), e = Aa(t.color), o = n.map((t, n) => {
		const o = t.color[0], r = o < 0 ? 0 : o > 1 ? 1 : o, s = n < e.length ? e[n].color : e.length > 0 ? e[e.length - 1].color : [
			1,
			1,
			1
		];
		return [
			Ma(Ma(Ma(s[0] * r) + 1) - r),
			Ma(Ma(Ma(s[1] * r) + 1) - r),
			Ma(Ma(Ma(s[2] * r) + 1) - r)
		];
	});
	return ka(t.alpha, o);
}
function Fa(t, n, e, o, r) {
	const s = Aa(t).map((t) => t.offset), i = s.length, a = Array.from({ length: i }, () => new Array(i).fill(0)), l = Array.from({ length: i }, () => [
		0,
		0,
		0
	]), c = [
		0,
		0,
		0
	];
	let h = 0;
	const f = new Ee(De(t));
	for (let p = 0; p < n.length; p++) {
		const t = n[p], u = o[t];
		if (u < .001) continue;
		const d = e[3 * t] - (1 - u), y = e[3 * t + 1] - (1 - u), g = e[3 * t + 2] - (1 - u);
		if (c[0] += d, c[1] += y, c[2] += g, h += u, i < 2) continue;
		const m = t % r, M = f.tAt(m, (t - m) / r);
		let x = 0;
		for (let n = i - 2; n >= 0; n--) if (M >= s[n]) {
			x = n;
			break;
		}
		const w = Math.max(s[x + 1] - s[x], 1e-9), b = Math.min(1, Math.max(0, (M - s[x]) / w)), A = u * (1 - b), k = u * b;
		a[x][x] += A * A, a[x][x + 1] += A * k, a[x + 1][x] += A * k, a[x + 1][x + 1] += k * k, l[x][0] += A * d, l[x][1] += A * y, l[x][2] += A * g, l[x + 1][0] += k * d, l[x + 1][1] += k * y, l[x + 1][2] += k * g;
	}
	const u = h > 1e-9 ? [
		c[0] / h,
		c[1] / h,
		c[2] / h
	] : [
		1,
		1,
		1
	];
	let d = 0;
	for (let p = 0; p < i; p++) d += a[p][p];
	const y = 1e-6 + .001 * d / i;
	for (let p = 0; p < i; p++) {
		a[p][p] += y;
		for (let t = 0; t < 3; t++) l[p][t] += y * u[t];
	}
	return ka(t, ((i < 2 ? null : function(t, n) {
		const e = n.length;
		for (let r = 0; r < e; r++) {
			let o = r;
			for (let n = r + 1; n < e; n++) Math.abs(t[n][r]) >= Math.abs(t[o][r]) && (o = n);
			if (Math.abs(t[o][r]) < 1e-12) return null;
			[t[r], t[o]] = [t[o], t[r]], [n[r], n[o]] = [n[o], n[r]];
			for (let s = r + 1; s < e; s++) {
				const o = t[s][r] / t[r][r];
				for (let n = r; n < e; n++) t[s][n] -= o * t[r][n];
				for (let t = 0; t < 3; t++) n[s][t] -= o * n[r][t];
			}
		}
		const o = Array.from({ length: e }, () => [
			0,
			0,
			0
		]);
		for (let r = e - 1; r >= 0; r--) for (let s = 0; s < 3; s++) {
			let i = n[r][s];
			for (let n = r + 1; n < e; n++) i -= t[r][n] * o[n][s];
			o[r][s] = i / t[r][r];
		}
		return o;
	}(a, l)) ?? Array.from({ length: i }, () => u)).map((t) => [
		Ma(La(t[0])),
		Ma(La(t[1])),
		Ma(La(t[2]))
	]));
}
function Ia(t, n, e, o, r) {
	const s = (t) => {
		const n = Math.max(Math.abs(t) - xa, 0) / o;
		return n * n;
	}, i = /* @__PURE__ */ new Float64Array(3);
	let a = 0;
	for (let l = 0; l < t.length; l++) {
		const o = t[l], c = r(o, i), h = e[o];
		let f = s(h - c);
		for (let t = 0; t < 3; t++) f += s(n[3 * o + t] - (1 - h) - i[t] * c);
		a += f;
	}
	return a;
}
function Na(t) {
	return "flat" === t.kind ? 1 : "linear" === t.kind ? 6 + 2 * t.mids.length : 2 + (1 === t.aspect ? 3 : 5) + 2 * t.mids.length;
}
function Sa(t, n, e, o, r, s, i, a) {
	let l = null;
	for (const c of nr(t, n, e, o, r, null, s, i)) {
		if ("flat" !== c.model.kind && (a || "srgb" !== c.model.interp)) continue;
		const t = .5 * c.chi2 / 3 + i * Na(c.model);
		(null === l || t < l.cost) && (l = {
			model: c.model,
			cost: t
		});
	}
	return l ?? {
		model: {
			kind: "flat",
			color: [
				1,
				1,
				1
			]
		},
		cost: 1 / 0
	};
}
function Pa(t, n) {
	const e = t[4 * n + 3];
	return e > 1e-6 ? [
		Ma(La(t[4 * n] / e)),
		Ma(La(t[4 * n + 1] / e)),
		Ma(La(t[4 * n + 2] / e))
	] : null;
}
function Ca(t) {
	return {
		model: {
			kind: "flat",
			color: t
		},
		chi2: 0,
		params: 3,
		cost: 0
	};
}
function Ua(t, n) {
	return n >= t.count ? [
		1,
		1,
		1
	] : [
		t.inkRgb[3 * n],
		t.inkRgb[3 * n + 1],
		t.inkRgb[3 * n + 2]
	];
}
function La(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
const Ra = 1024;
function $a(t, n, e) {
	const o = Math.min(1, e / Math.max(t, n));
	return {
		w: Math.max(1, Math.round(t * o)),
		h: Math.max(1, Math.round(n * o))
	};
}
function qa(t, n, e) {
	return Math.min(e - 1, Math.floor(t * e / n));
}
function za(t, n) {
	const e = E(t, Ra);
	return {
		kind: "rgba",
		width: e.width,
		height: e.height,
		data: new Uint8ClampedArray(e.data),
		caption: n
	};
}
function Ta(t, n, e) {
	const { w: o, h: r } = $a(t.width, t.height, Ra), s = new Uint16Array(o * r), { data: i, width: a, height: l } = t;
	for (let c = 0; c < r; c++) {
		const t = qa(c, r, l);
		for (let n = 0; n < o; n++) {
			const e = i[t * a + qa(n, o, a)];
			s[c * o + n] = e < 0 ? 65535 : e;
		}
	}
	return {
		kind: "labels",
		width: o,
		height: r,
		data: s,
		palette: n.slice(),
		caption: e
	};
}
function Ea(t, n) {
	const { w: e, h: o } = $a(t.width, t.height, Ra), r = new Uint8Array(e * o), { data: s, width: i, height: a } = t;
	for (let l = 0; l < o; l++) {
		const t = qa(l, o, a);
		for (let n = 0; n < e; n++) r[l * e + n] = s[t * i + qa(n, e, i)] ? 1 : 0;
	}
	return {
		kind: "mask",
		width: e,
		height: o,
		data: r,
		caption: n
	};
}
function Ba(t, n = 48) {
	const e = new Array(n).fill(0), { data: o } = t;
	for (let r = 0; r < o.length; r += 4) {
		if (o[r + 3] < 8) continue;
		const t = .2126 * o[r] + .7152 * o[r + 1] + .0722 * o[r + 2];
		e[Math.min(n - 1, Math.floor(t / 256 * n))]++;
	}
	return {
		kind: "histogram",
		label: "Luminance",
		values: e,
		min: 0,
		max: 255,
		xLabel: "0–255"
	};
}
function ja(t, n) {
	const e = [], o = [], r = [];
	for (let s = 0; s < t.length; s++) e.push(n[s] ?? 0), o.push(t[s]), r.push(t[s]);
	return {
		kind: "bars",
		label: "Palette population",
		values: e,
		colors: o,
		barLabels: r,
		yLabel: "pixels"
	};
}
function Oa(t) {
	const n = t.fill && "none" !== t.fill ? t.fill : t.stroke;
	return n && "none" !== n ? n : "#888888";
}
function Da(t, n = 24) {
	const e = /* @__PURE__ */ new Map();
	for (const r of t) e.set(Oa(r), (e.get(Oa(r)) ?? 0) + r.commands.length);
	const o = [...e.entries()].toSorted((t, n) => n[1] - t[1]).slice(0, n);
	return {
		kind: "bars",
		label: "Nodes per color",
		values: o.map((t) => t[1]),
		colors: o.map((t) => t[0]),
		barLabels: o.map((t) => t[0]),
		yLabel: "nodes"
	};
}
function Ka(t, n = 24) {
	const e = t.map((t) => t.commands.length);
	let o = 0;
	for (const s of e) s > o && (o = s);
	o = Math.max(1, o);
	const r = new Array(n).fill(0);
	for (const s of e) r[Math.min(n - 1, Math.floor(s / (o + 1) * n))]++;
	return {
		kind: "histogram",
		label: "Nodes per shape",
		values: r,
		min: 0,
		max: o,
		xLabel: "nodes"
	};
}
function Ha(t) {
	let n = 0;
	for (const e of t) n += e.commands.length;
	return n;
}
function Xa(t) {
	let n = 0;
	for (const e of t.data) e && n++;
	return t.data.length > 0 ? n / t.data.length : 0;
}
function Wa(t) {
	let n = 0;
	for (const e of t) e > 0 && n++;
	return n;
}
const Ga = [
	[1, 0],
	[0, 1],
	[-1, 0],
	[0, -1]
];
function Za(t, n, e) {
	const { width: o, height: r } = t, s = new Uint8Array(t.data), i = (t, n) => t >= 0 && t < o && n >= 0 && n < r ? s[n * o + t] : 0, a = [], l = new Int32Array(o * r);
	let c = /* @__PURE__ */ new Int32Array(64);
	const h = new Int32Array(r), f = new Int32Array(r);
	for (let g = 0; g < r; g++) {
		const n = g * o;
		for (let r = 0; r < o; r++) {
			if (1 !== s[n + r]) continue;
			const o = u(r, g), i = Math.abs(m(o)), c = 1 === t.data[n + r], h = i >= e, f = l[n + r];
			p(o, c ? h ? a.length + 1 : f : -1), h && a.push({
				points: o,
				area: c ? i : -i,
				interiorX: r,
				interiorY: g,
				parent: f - 1
			});
		}
	}
	return a;
	function u(t, n) {
		const e = [];
		let o = t, r = n, s = 0;
		do {
			e.push(o, r);
			const [t, n] = Ga[s], a = i(o + (t + n - 1) / 2, r + (n - t - 1) / 2), l = i(o + (t - n - 1) / 2, r + (n + t - 1) / 2);
			1 === l && 0 === a || (s = 1 === l && 1 === a ? s + 3 & 3 : 0 === l && 0 === a ? s + 1 & 3 : d(o, r, s));
			const [c, h] = Ga[s];
			o += c, r += h;
		} while (o !== t || r !== n);
		return e;
	}
	function d(t, e, o) {
		const r = o + 3 & 3, s = o + 1 & 3;
		switch (n) {
			case "left":
			case "black": return r;
			case "right":
			case "white": return s;
			case "majority": return y(t, e) ? r : s;
			case "minority": return y(t, e) ? s : r;
		}
	}
	function y(t, n) {
		for (let e = 2; e < 5; e++) {
			let o = 0;
			for (let r = 1 - e; r <= e - 1; r++) o += i(t + r, n + e - 1) ? 1 : -1, o += i(t + e - 1, n + r - 1) ? 1 : -1, o += i(t + r - 1, n - e) ? 1 : -1, o += i(t - e, n + r) ? 1 : -1;
			if (o > 0) return !0;
			if (o < 0) return !1;
		}
		return !1;
	}
	function p(t, n) {
		const e = t.length;
		let i = 0, a = r, u = -1;
		for (let o = 0; o < e; o += 2) {
			const n = t[o + 1], r = t[(o + 3) % e];
			if (r === n) continue;
			const s = r < n ? r : n;
			h[s]++, s < a && (a = s), s > u && (u = s), i++;
		}
		if (0 === i) return;
		if (i > c.length) {
			let t = c.length;
			for (; t < i;) t *= 2;
			c = new Int32Array(t);
		}
		let d = 0;
		for (let o = a; o <= u; o++) f[o] = d, d += h[o];
		for (let o = 0; o < e; o += 2) {
			const n = t[o + 1], r = t[(o + 3) % e];
			r !== n && (c[f[r < n ? r : n]++] = t[o]);
		}
		for (let r = a; r <= u; r++) {
			const t = f[r], e = t - h[r];
			h[r] = 0;
			for (let n = e + 1; n < t; n++) {
				const t = c[n];
				let o = n - 1;
				for (; o >= e && c[o] > t;) c[o + 1] = c[o], o--;
				c[o + 1] = t;
			}
			const i = r * o;
			for (let o = e; o + 1 < t; o += 2) {
				const t = c[o], e = c[o + 1];
				for (let n = t; n < e; n++) s[i + n] ^= 1;
				if (n >= 0) for (let o = t; o < e; o++) l[i + o] = n;
			}
		}
	}
}
function Qa(t) {
	const n = t.length >> 1, e = t[0], o = t[1], r = new Float64Array(n + 1), s = new Float64Array(n + 1), i = new Float64Array(n + 1), a = new Float64Array(n + 1), l = new Float64Array(n + 1);
	for (let c = 0; c < n; c++) {
		const n = t[2 * c] - e, h = t[2 * c + 1] - o;
		r[c + 1] = r[c] + n, s[c + 1] = s[c] + h, i[c + 1] = i[c] + n * n, a[c + 1] = a[c] + n * h, l[c + 1] = l[c] + h * h;
	}
	return {
		x: r,
		y: s,
		x2: i,
		xy: a,
		y2: l,
		ox: e,
		oy: o
	};
}
function Ya(t, n, e, o) {
	const { x: r, y: s, x2: i, xy: a, y2: l, ox: c, oy: h } = n, f = o + 1 - e, u = r[o + 1] - r[e], d = s[o + 1] - s[e], y = i[o + 1] - i[e], p = a[o + 1] - a[e], g = l[o + 1] - l[e], m = (t[2 * e] + t[2 * o]) / 2 - c, M = (t[2 * e + 1] + t[2 * o + 1]) / 2 - h, x = t[2 * o] - t[2 * e], w = t[2 * o + 1] - t[2 * e + 1], b = w * w * ((y - 2 * u * m) / f + m * m) - 2 * x * w * ((p - u * M - d * m) / f + m * M) + x * x * ((g - 2 * d * M) / f + M * M);
	return Math.sqrt(Math.max(0, b));
}
function _a(t, n, e, o) {
	const { x: r, y: s, x2: i, xy: a, y2: l, ox: c, oy: h } = n, f = o + 1 - e, u = (r[o + 1] - r[e]) / f, d = (s[o + 1] - s[e]) / f, y = (i[o + 1] - i[e]) / f - u * u, p = (a[o + 1] - a[e]) / f - u * d, g = (l[o + 1] - l[e]) / f - d * d, m = (y + g + Math.sqrt((y - g) * (y - g) + 4 * p * p)) / 2;
	let M = 0, x = 0;
	Math.abs(y - m) >= Math.abs(g - m) ? (M = -p, x = y - m) : (M = g - m, x = -p);
	const w = Math.hypot(M, x);
	if (w < 1e-12) {
		M = t[2 * o] - t[2 * e], x = t[2 * o + 1] - t[2 * e + 1];
		const n = Math.hypot(M, x);
		return n < 1e-12 ? {
			cx: u + c,
			cy: d + h,
			dx: 1,
			dy: 0
		} : {
			cx: u + c,
			cy: d + h,
			dx: M / n,
			dy: x / n
		};
	}
	return {
		cx: u + c,
		cy: d + h,
		dx: M / w,
		dy: x / w
	};
}
function Va(t, n, e, o) {
	const r = -e, s = -(o * t + r * n);
	return [
		o * o,
		o * r,
		o * s,
		o * r,
		r * r,
		r * s,
		o * s,
		r * s,
		s * s
	];
}
function Ja(t, n) {
	const e = new Array(9);
	for (let o = 0; o < 9; o++) e[o] = t[o] + n[o];
	return e;
}
function tl(t, n, e) {
	return t[0] * n * n + (t[1] + t[3]) * n * e + t[4] * e * e + (t[2] + t[6]) * n + (t[5] + t[7]) * e + t[8];
}
function nl(t, n, e, o, r) {
	const s = e.length, i = new Array(2 * s), a = s - 1, l = new Array(a);
	for (let h = 0; h < a; h++) {
		const { cx: o, cy: r, dx: s, dy: i } = _a(t, n, e[h], e[h + 1]);
		l[h] = Va(o, r, s, i);
	}
	const c = (t, n = 1 / 0) => void 0 !== r && (t <= 0 || t >= n);
	for (let h = 0; h < s; h++) {
		const n = t[2 * e[h]], s = t[2 * e[h] + 1];
		let f = null, u = null;
		if (h > 0 ? f = l[h - 1] : o && (f = l[a - 1]), h < a ? u = l[h] : o && (u = l[0]), !f || !u) {
			i[2 * h] = n, i[2 * h + 1] = s;
			continue;
		}
		const d = Ja(f, u), y = c(n, r?.width), p = c(s, r?.height), g = y || p ? 1 : .5, [m, M] = el(d, n, s, y ? 0 : g, p ? 0 : g);
		i[2 * h] = m, i[2 * h + 1] = M;
	}
	return o && (i[2 * (s - 1)] = i[0], i[2 * (s - 1) + 1] = i[1]), i;
}
function el(t, n, e, o, r) {
	const s = 2 * t[0], i = t[1] + t[3], a = t[2] + t[6], l = i, c = 2 * t[4], h = t[5] + t[7], f = s * c - i * l;
	if (Math.abs(f) > 1e-9) {
		const t = (-a * c + h * i) / f, u = (-s * h + a * l) / f;
		if (Math.abs(t - n) <= o && Math.abs(u - e) <= r) return [t, u];
	}
	let u = n, d = e, y = tl(t, n, e);
	const p = (n, e) => {
		const o = tl(t, n, e);
		o < y && (y = o, u = n, d = e);
	};
	for (const g of [n - o, n + o]) Math.abs(c) > 1e-12 && p(g, ol((-i * g - h) / c, e - r, e + r)), p(g, e - r), p(g, e + r);
	for (const g of [e - r, e + r]) Math.abs(s) > 1e-12 && p(ol((-l * g - a) / s, n - o, n + o), g), p(n - o, g), p(n + o, g);
	return [u, d];
}
function ol(t, n, e) {
	return t < n ? n : t > e ? e : t;
}
function rl(t, n) {
	const e = t.length >> 1;
	if (e <= 2) return 2 === e ? [0, 1] : [0];
	const o = function(t) {
		const n = t.length >> 1, e = (n) => t[2 * n], o = (n) => t[2 * n + 1], r = new Int8Array(Math.max(0, n - 1));
		for (let f = 0; f < n - 1; f++) r[f] = sl(e(f + 1) - e(f), o(f + 1) - o(f));
		const s = new Int32Array(Math.max(0, n - 1));
		if (n >= 2) {
			s[n - 2] = n - 1;
			for (let t = n - 3; t >= 0; t--) s[t] = r[t + 1] !== r[t] ? t + 1 : s[t + 1];
		}
		const i = new Int32Array(n);
		i[n - 1] = n - 1;
		const a = /* @__PURE__ */ new Int32Array(4);
		for (let f = n - 2; f >= 0; f--) {
			a[0] = a[1] = a[2] = a[3] = 0, a[r[f]]++;
			let t = 0, l = 0, c = 0, h = 0, u = f, d = s[f], y = !1, p = !1;
			for (;;) {
				if (a[sl(Math.sign(e(d) - e(u)), Math.sign(o(d) - o(u)))]++, 0 !== a[0] && 0 !== a[1] && 0 !== a[2] && 0 !== a[3]) {
					i[f] = u, y = !0;
					break;
				}
				const r = e(d) - e(f), g = o(d) - o(f);
				if (t * g - l * r < 0 || c * g - h * r > 0) {
					p = !0;
					break;
				}
				if (Math.abs(r) > 1 || Math.abs(g) > 1) {
					const n = r + (g >= 0 && (g > 0 || r < 0) ? 1 : -1), e = g + (r <= 0 && (r < 0 || g < 0) ? 1 : -1);
					t * e - l * n >= 0 && (t = n, l = e);
					const o = r + (g <= 0 && (g < 0 || r < 0) ? 1 : -1), s = g + (r >= 0 && (r > 0 || g < 0) ? 1 : -1);
					c * s - h * o <= 0 && (c = o, h = s);
				}
				if (u = d, u === n - 1) {
					i[f] = n - 1, y = !0;
					break;
				}
				d = s[u];
			}
			if (!y && p) {
				const r = Math.sign(e(d) - e(u)), s = Math.sign(o(d) - o(u)), a = e(u) - e(f), y = o(u) - o(f), p = t * y - l * a, g = t * s - l * r, m = c * y - h * a, M = c * s - h * r;
				let x = 1e7;
				g < 0 && (x = Math.floor(p / -g)), M > 0 && (x = Math.min(x, Math.floor(-m / M))), i[f] = Math.min(n - 1, Math.max(u, u + x));
			}
		}
		const l = new Int32Array(n);
		l[n - 1] = n - 1;
		let c = i[n - 1];
		for (let f = n - 2; f >= 0; f--) i[f] >= f + 1 && i[f] <= c && (c = i[f]), l[f] = c;
		const h = new Int32Array(n);
		for (let f = 0; f < n; f++) {
			const t = 0 === f ? l[0] : l[f - 1];
			h[f] = t >= n - 1 ? n - 1 : Math.min(n - 1, Math.max(f + 1, t - 1));
		}
		return h[n - 1] = n - 1, h;
	}(t);
	if (n) for (let y = 0; y < e; y++) o[y] = Math.min(o[y], n[y]);
	const r = Qa(t);
	let s = 0;
	{
		let t = 0;
		for (; t < e - 1;) t = o[t], s++;
	}
	const i = new Int32Array(s + 1);
	{
		let t = 0;
		for (let n = 1; n <= s; n++) t = o[t], i[n] = t;
	}
	const a = new Int32Array(e);
	{
		let t = 0;
		for (let n = 1; n < e; n++) {
			for (; o[t] < n;) t++;
			a[n] = t;
		}
	}
	const l = new Int32Array(s + 1);
	l[s] = e - 1;
	for (let y = s - 1; y >= 0; y--) l[y] = a[l[y + 1]];
	let c = new Float64Array(e).fill(1 / 0), h = new Float64Array(e).fill(1 / 0);
	c[0] = 0;
	const f = [];
	for (let y = 1; y <= s; y++) {
		const n = l[y], a = y === s ? e - 1 : i[y], u = l[y - 1], d = i[y - 1], p = new Int32Array(a - n + 1).fill(-1);
		h.fill(1 / 0, n, a + 1);
		for (let i = Math.max(n, y === s ? e - 1 : n); i <= a; i++) {
			let e = 1 / 0, s = -1;
			const a = Math.min(d, i - 1);
			for (let n = u; n <= a; n++) {
				if (o[n] < i) continue;
				const a = c[n];
				if (a === 1 / 0) continue;
				const l = a + Ya(t, r, n, i);
				l < e && (e = l, s = n);
			}
			h[i] = e, p[i - n] = s;
		}
		f.push(p);
		const g = c;
		c = h, h = g;
	}
	const u = [e - 1];
	let d = e - 1;
	for (let y = s; y >= 1; y--) {
		const t = l[y], n = f[y - 1][d - t];
		if (n < 0) {
			u.push(0);
			break;
		}
		u.push(n), d = n;
	}
	return u.reverse(), 0 !== u[0] && u.unshift(0), u;
}
function sl(t, n) {
	return (3 + 3 * Math.sign(t) + Math.sign(n)) / 2;
}
function il(t) {
	let n = 0;
	for (let e = 2; e + 1 < t.length; e += 2) {
		const o = Math.hypot(t[e] - t[e - 2], t[e + 1] - t[e - 1]);
		o > n && (n = o);
	}
	return n;
}
function al(t) {
	const n = t.length > 0 && "Z" === t[t.length - 1].type, e = n ? t.slice(0, -1) : t.slice();
	if (0 === e.length) return [];
	const o = [], r = e[e.length - 1];
	if ("Z" === r.type || "M" !== e[0].type) throw new Error("reverseCommands: malformed subpath");
	const s = (r.type, r.x), i = (r.type, r.y);
	o.push({
		type: "M",
		x: s,
		y: i
	});
	for (let a = e.length - 1; a >= 1; a--) {
		const t = e[a], n = e[a - 1];
		switch (t.type) {
			case "L":
				o.push({
					type: "L",
					x: n.x,
					y: n.y
				});
				break;
			case "Q":
				o.push({
					type: "Q",
					x1: t.x1,
					y1: t.y1,
					x: n.x,
					y: n.y
				});
				break;
			case "C":
				o.push({
					type: "C",
					x1: t.x2,
					y1: t.y2,
					x2: t.x1,
					y2: t.y1,
					x: n.x,
					y: n.y
				});
				break;
			case "A": o.push({
				type: "A",
				rx: t.rx,
				ry: t.ry,
				rotation: t.rotation,
				largeArc: t.largeArc,
				sweep: !t.sweep,
				x: n.x,
				y: n.y
			});
		}
	}
	return n && o.push({ type: "Z" }), o;
}
function ll(t, n, e, o, r, s, i, a, l) {
	const c = 1 - l, h = c * c * c, f = 3 * c * c * l, u = 3 * c * l * l, d = l * l * l;
	return [h * t + f * e + u * r + d * i, h * n + f * o + u * s + d * a];
}
function cl(t) {
	for (const n of t.edges) {
		if (n.closed) continue;
		const e = n.points.length, o = t.nodes[n.start], r = t.nodes[n.end];
		n.points[0] = o.x, n.points[1] = o.y, n.points[e - 2] = r.x, n.points[e - 1] = r.y;
	}
}
const hl = [
	-1,
	-.5,
	0,
	.5,
	1
];
function fl(t, n, e) {
	const o = t >= .5, r = o ? t : 1 - t, s = r - .5 <= .5 * (n - e) / n ? (r - .5) * n : .5 * (n + e) - Math.sqrt(Math.max(2 * n * e * (1 - r), 0));
	return o ? s : -s;
}
function ul(t, n, e, o) {
	const r = t + n;
	return o ? (r % e + e) % e : r < 0 ? 0 : r >= e ? e - 1 : r;
}
function dl(t, n, e, o) {
	const r = t.length >> 1;
	if (r < 9) return e;
	let s = 0, i = 0;
	for (let x = -3; x <= 3; x++) {
		const e = ul(n, x, r, o);
		s += t[2 * e], i += t[2 * e + 1];
	}
	s /= 7, i /= 7;
	let a = 0, l = 0, c = 0;
	for (let x = -3; x <= 3; x++) {
		const e = ul(n, x, r, o), h = t[2 * e] - s, f = t[2 * e + 1] - i;
		a += h * h, l += f * f, c += h * f;
	}
	const h = a - l, f = .5 * (a + l + Math.sqrt(Math.max(h * h + 4 * c * c, 0)));
	let u, d;
	Math.abs(c) > 1e-12 ? (u = f - l, d = c) : a >= l ? (u = 1, d = 0) : (u = 0, d = 1);
	const y = Math.hypot(u, d);
	if (y <= 1e-12) return e;
	u /= y, d /= y;
	const p = Math.abs((t[2 * n] - s) * d - (t[2 * n + 1] - i) * u);
	let g = 0, m = 0;
	for (let x = -2; x <= 2; x++) {
		const e = ul(n, x - 1, r, o), s = ul(n, x, r, o), i = ul(n, x + 1, r, o), a = t[2 * s], l = t[2 * s + 1], c = (a - t[2 * e]) * (t[2 * i + 1] - l) - (l - t[2 * e + 1]) * (t[2 * i] - a);
		g += c, m += Math.abs(c);
	}
	const M = p * (1 - (m > 1e-12 ? Math.min(Math.max(Math.abs(g) / m, 0), 1) : 0));
	return Math.hypot(e, Math.min(.35 * M, .354));
}
function yl(t, n) {
	const e = t[0] - n[0], o = t[1] - n[1], r = t[2] - n[2], s = t[3] - n[3];
	return Math.sqrt(e * e + o * o + r * r + s * s);
}
function pl(t, n, e, o) {
	void 0 === t.at ? gl(t, o) : t.at(n, e, o);
}
function gl(t, n) {
	n[0] = t.r, n[1] = t.g, n[2] = t.b, n[3] = t.a;
}
function ml(t) {
	return t < 0 ? -Math.round(-t) : Math.round(t);
}
var Ml = class {
	w;
	h;
	data;
	sigmaNoise;
	minContrast;
	simplifyFaint;
	ca = /* @__PURE__ */ new Float64Array(4);
	cb = /* @__PURE__ */ new Float64Array(4);
	ra = /* @__PURE__ */ new Float64Array(4);
	rb = /* @__PURE__ */ new Float64Array(4);
	d = /* @__PURE__ */ new Float64Array(4);
	dd = 0;
	contrast = 0;
	probeS = new Float64Array(hl.length);
	probeA = new Float64Array(hl.length);
	probeCount = 0;
	outX = 0;
	outY = 0;
	outSigma = 0;
	constructor(t, n, e) {
		this.w = t.width, this.h = t.height, this.data = t.data, this.sigmaNoise = n, this.minContrast = Math.max(3 * n, .02), this.simplifyFaint = e;
	}
	axisAt(t, n, e, o) {
		const { ca: r, cb: s, d: i } = this;
		pl(t, e, o, r), pl(n, e, o, s);
		let a = yl(r, s);
		if (void 0 !== t.at || void 0 !== n.at) {
			const { ra: e, rb: o } = this;
			gl(t, e), gl(n, o);
			const i = yl(e, o);
			i > a && (r.set(e), s.set(o), a = i);
		}
		i[0] = r[0] - s[0], i[1] = r[1] - s[1], i[2] = r[2] - s[2], i[3] = r[3] - s[3], this.dd = i[0] * i[0] + i[1] * i[1] + i[2] * i[2] + i[3] * i[3], this.contrast = a;
	}
	project(t, n, e, o) {
		const { cb: r, d: s } = this, i = ((t - r[0]) * s[0] + (n - r[1]) * s[1] + (e - r[2]) * s[2] + (o - r[3]) * s[3]) / this.dd;
		return i < 0 ? 0 : i > 1 ? 1 : i;
	}
	pixelCoverage(t, n) {
		const e = 4 * (n * this.w + t), o = this.data;
		return this.project(o[e], o[e + 1], o[e + 2], o[e + 3]);
	}
	coverageAt(t, n) {
		const e = t - .5, o = n - .5, r = Math.floor(e), s = Math.floor(o), i = e - r, a = o - s, { w: l, h: c, data: h } = this;
		let f = 0, u = 0, d = 0, y = 0, p = 0;
		for (let g = 0; g < 4; g++) {
			const t = 1 & g, n = g >> 1, e = r + t, o = s + n;
			if (e < 0 || o < 0 || e >= l || o >= c) continue;
			const m = (1 === t ? i : 1 - i) * (1 === n ? a : 1 - a), M = 4 * (o * l + e);
			f += h[M] * m, u += h[M + 1] * m, d += h[M + 2] * m, y += h[M + 3] * m, p += m;
		}
		return p <= 1e-6 ? -1 : this.project(f / p, u / p, d / p, y / p);
	}
	probe(t, n, e, o) {
		const { probeS: r, probeA: s, w: i, h: a } = this;
		let l = 0;
		for (const c of hl) {
			const h = ml(t + e * c - .5), f = ml(n + o * c - .5);
			if (h < 0 || f < 0 || h >= i || f >= a) continue;
			const u = (h + .5 - t) * e + (f + .5 - n) * o;
			let d = !1;
			for (let t = 0; t < l; t++) if (Math.abs(r[t] - u) < 1e-9) {
				d = !0;
				break;
			}
			if (d) continue;
			const y = this.pixelCoverage(h, f);
			let p = l;
			for (; p > 0 && r[p - 1] > u;) r[p] = r[p - 1], s[p] = s[p - 1], p--;
			r[p] = u, s[p] = y, l++;
		}
		this.probeCount = l;
	}
	invertStep(t, n, e) {
		const o = Math.abs(n), r = Math.abs(e), s = o >= r ? o : r, i = o >= r ? r : o, { probeS: a, probeA: l, probeCount: c } = this;
		let h = -1;
		if (0 !== t) {
			for (let d = 0; d + 1 < c; d++) if ((l[d] - .5) * (l[d + 1] - .5) <= 0 && Math.abs(l[d + 1] - l[d]) > 1e-9) {
				h = d;
				break;
			}
		}
		let f = 0, u = 0;
		if (h >= 0) {
			const n = a[h], e = l[h], o = a[h + 1], r = l[h + 1], c = e > .03 && e < .97, d = r > .03 && r < .97;
			f = c && d ? n + (o - n) * (.5 - e) / (r - e) : c ? n - t * fl(e, s, i) : d ? o - t * fl(r, s, i) : .5 * (n + o), u = 1;
		} else if (0 !== t) for (let d = 0; d < c; d++) {
			const n = l[d];
			if (n > .03 && n < .97) {
				const e = 1 - 2 * Math.abs(n - .5);
				f += e * (a[d] - t * fl(n, s, i)), u += e;
			}
		}
		return u > 1e-9 ? f / u : NaN;
	}
	isStepLike(t, n) {
		const { probeA: e, probeCount: o } = this;
		let r = !0, s = !0, i = 1, a = 0;
		for (let l = 0; l < o; l++) l > 0 && (e[l] >= e[l - 1] - .05 || (r = !1), e[l] <= e[l - 1] + .05 || (s = !1)), i = Math.min(i, e[l]), a = Math.max(a, e[l]);
		return !t && o >= 3 && n && (r || s) && i < .12 && a > .88 && this.contrast >= 2 * this.minContrast;
	}
	rootFindHalf(t, n, e, o) {
		let r = !1, s = 0, i = 0;
		for (let a = 0; a <= 9; a++) {
			const l = 2 * a / 9 - 1, c = this.coverageAt(t + e * l, n + o * l);
			if (-1 !== c) {
				if (r && (i - .5) * (c - .5) <= 0 && Math.abs(c - i) > 1e-9) return s + (l - s) * (.5 - i) / (c - i);
				s = l, i = c, r = !0;
			}
		}
		return NaN;
	}
	vertexSigma(t, n, e, o) {
		let r = this.coverageAt(t - .5 * e, n - .5 * o);
		-1 === r && (r = 0);
		let s = this.coverageAt(t + .5 * e, n + .5 * o);
		-1 === s && (s = 1);
		const i = Math.max(Math.abs(s - r), .001), a = this.contrast, l = this.sigmaNoise / a / i, c = this.simplifyFaint ? Math.min(Math.max(.25 / Math.max(a, 1e-6), 1), 4) : 1;
		let h = Math.hypot(l, .05) * c;
		return h >= 0 || (h = 0), Math.min(Math.max(h, .02), 2);
	}
	measurePoint(t, n, e, o, r) {
		const s = t[2 * e], i = t[2 * e + 1];
		let a = Math.max(e - 1, 0), l = Math.min(e + 1, n - 1);
		const c = t[2 * l] - t[2 * a], h = t[2 * l + 1] - t[2 * a + 1], f = Math.hypot(c, h);
		if (this.axisAt(o, r, s, i), f < 1e-9 || this.contrast < this.minContrast) return this.outX = s, this.outY = i, void (this.outSigma = .5);
		const u = -h / f, d = c / f;
		this.probe(s, i, u, d);
		const y = this.probeCount;
		let p = 0;
		if (y > 0) {
			const t = this.probeA[0], n = this.probeA[y - 1];
			this.probeS[y - 1] > this.probeS[0] && Math.abs(n - t) > .05 && (p = n > t ? 1 : -1);
		}
		let g = this.invertStep(p, u, d);
		const m = void 0 === o.at && void 0 === r.at;
		this.isStepLike(!1, m) || (g = this.rootFindHalf(s, i, u, d));
		const M = Number.isNaN(g) ? 0 : Math.min(Math.max(g, -1), 1);
		this.outX = s + u * M, this.outY = i + d * M, this.outSigma = this.vertexSigma(s, i, u, d);
	}
	measureEdge(t, n, e) {
		const o = t.points, r = o.length >> 1, s = new Float64Array(2 * r), i = new Float64Array(r);
		for (let l = 0; l < r; l++) this.measurePoint(o, r, l, n, e), s[2 * l] = this.outX, s[2 * l + 1] = this.outY, i[l] = this.outSigma;
		const a = new Float64Array(r);
		for (let l = 0; l < r; l++) a[l] = dl(s, l, i[l], t.closed);
		for (let l = 0; l < r; l++) 0 !== t.fixed[l] && (s[2 * l] = o[2 * l], s[2 * l + 1] = o[2 * l + 1], a[l] = t.sigma[l]);
		return {
			points: s,
			sigma: a
		};
	}
};
function xl(t, n, e, o = {}) {
	(function(t, n) {
		const { edges: e } = n;
		if (e.length !== t.edges.length) throw new Error("applySubpixel: the measurement is not of this map");
		for (let o = 0; o < e.length; o++) {
			const n = e[o];
			if (null === n) continue;
			const r = t.edges[o];
			r.points = n.points, r.sigma = n.sigma;
		}
	})(t, function(t, n, e, o = {}) {
		if (n.width !== t.width || n.height !== t.height) throw new Error("measureSubpixel: the image is not the size of the map");
		const s = new Ml(n, o.sigmaNoise ?? function(t) {
			const { width: n, height: e, data: o } = t, r = n * e, s = new Float32Array(r);
			for (let i = 0, a = 0; i < r; i++, a += 4) {
				const t = 1 - o[a + 3];
				s[i] = .2126 * (o[a] + t) + .7152 * (o[a + 1] + t) + .0722 * (o[a + 2] + t);
			}
			return q(s, n, e);
		}(n), o.simplifyFaint ?? !1), i = [];
		for (const a of t.edges) {
			const t = -1 === a.left ? void 0 : e[a.left], n = -1 === a.right ? void 0 : e[a.right];
			i.push(void 0 === t || void 0 === n ? null : s.measureEdge(a, t, n));
		}
		return { edges: i };
	}(t, n, e, o));
}
const wl = .4999, bl = .03, Al = .97, kl = Math.cos(Math.PI / 4), vl = 1e-6;
function Fl(t, n, e, o, r) {
	const s = n.width, i = n.height, a = "data" in n ? n.data : null, l = null === a ? n : void 0, c = l?.uncertainty?.bind(l), h = l?.along?.bind(l), f = l?.underlaid?.bind(l), u = c ? {
		uncertainty: c,
		along: h,
		sigma: NaN,
		refused: !1,
		beyond: !1
	} : void 0, d = (t, e) => {
		const o = t < 0 ? 0 : t >= s ? s - 1 : t, r = e < 0 ? 0 : e >= i ? i - 1 : e;
		return null !== a ? a[r * s + o] : n.at(o, r);
	}, y = (t, n) => {
		const e = t - .5, o = n - .5, r = Math.floor(e), s = Math.floor(o), i = e - r, a = o - s, l = d(r, s) * (1 - i) * (1 - a) + d(r + 1, s) * i * (1 - a) + d(r, s + 1) * (1 - i) * a + d(r + 1, s + 1) * i * a + .5;
		return l < 0 ? 0 : l > 1 ? 1 : l;
	}, p = t.length >> 1, g = p > 2 && t[0] === t[2 * (p - 1)] && t[1] === t[2 * (p - 1) + 1], m = g ? p - 1 : p, M = (t) => g ? (t % m + m) % m : t < 0 ? 0 : t >= p ? p - 1 : t, x = e && e.length >= 2 ? new Int32Array(p) : null, w = [];
	if (null !== x && e) {
		const n = e.length - 1;
		for (let o = 0; o < n; o++) {
			const n = e[o], r = e[o + 1], s = t[2 * r] - t[2 * n], i = t[2 * r + 1] - t[2 * n + 1], a = Math.hypot(s, i) || 1;
			w.push(s / a, i / a);
			for (let t = n; t < r && t < p; t++) x[t] = o;
		}
		for (let t = e[n]; t < p; t++) x[t] = n - 1;
	}
	const b = w.length >> 1, A = (t) => {
		const n = 0 === t ? g ? b - 1 : -1 : t - 1, e = t === b ? g ? 0 : -1 : t;
		if (n < 0 || e < 0) return null;
		const o = w[2 * n], r = w[2 * n + 1], s = w[2 * e], i = w[2 * e + 1];
		if (o * s + r * i < kl) return null;
		const a = o + s, l = r + i, c = Math.hypot(a, l);
		return c < 1e-12 ? null : [a / c, l / c];
	}, k = (t, n, e) => {
		const o = e[t], r = w[2 * o], s = w[2 * o + 1];
		if (b < 2) return [r, s];
		const i = n[o], a = n[o + 1], l = a > i ? (t - i) / (a - i) : 0, c = A(o) ?? [r, s], h = A(o + 1) ?? [r, s], f = Math.atan2(c[1], c[0]);
		let u = Math.atan2(h[1], h[0]) - f;
		for (; u > Math.PI;) u -= 2 * Math.PI;
		for (; u < -Math.PI;) u += 2 * Math.PI;
		const d = f + u * l;
		return [Math.cos(d), Math.sin(d)];
	}, v = new Array(t.length);
	r && (r.length = p);
	const F = new Uint8Array(p), I = new Uint8Array(p), N = new Uint8Array(p);
	let S = !1;
	for (let P = 0; P < p; P++) {
		const n = t[2 * P], a = t[2 * P + 1];
		if (v[2 * P] = n, v[2 * P + 1] = a, r && (r[P] = NaN), n <= 0 || a <= 0 || n >= s || a >= i) continue;
		let l, c;
		if (null !== x && e) [l, c] = k(P, e, x);
		else {
			const n = M(P - 1), e = M(P + 1);
			l = t[2 * e] - t[2 * n], c = t[2 * e + 1] - t[2 * n + 1];
		}
		const h = Math.hypot(l, c);
		if (h < 1e-9) continue;
		const d = -c / h, p = l / h;
		u && (u.sigma = NaN, u.refused = !1, u.beyond = !1);
		const g = Sl(y, n, a, d, p, s, i, u);
		if (r && u && (null !== g && 0 !== g || u.refused) && (r[P] = u.sigma), u?.beyond && (F[P] = 1, S = !0), u?.refused && (I[P] = 1), f) {
			const t = Math.round(n - .5 * d - .5), e = Math.round(a - .5 * p - .5);
			t >= 0 && e >= 0 && t < s && e < i && f(t, e) && (N[P] = 1);
		}
		const w = o ? o[P % m] : 0;
		if (null === g && 0 === w) continue;
		const b = (g ?? 0) + w;
		v[2 * P] = n + d * b, v[2 * P + 1] = a + p * b;
	}
	if (r && e && S) {
		const n = new Uint8Array(p);
		for (const t of e) t < p && (n[t] = 1);
		const o = (n) => v[2 * n] !== t[2 * n] || v[2 * n + 1] !== t[2 * n + 1], s = (t) => o(t) && r[t] < .5, i = new Float64Array(p).fill(NaN);
		for (let t = 0; t < p; t++) {
			if (!o(t) || !Number.isNaN(r[t])) continue;
			let n = -1;
			for (let o = 1; o <= 4 && n < 0; o++) s(M(t - o)) && (n = M(t - o));
			let e = -1;
			for (let o = 1; o <= 4 && e < 0; o++) s(M(t + o)) && (e = M(t + o));
			if (n < 0 || e < 0 || n === e) continue;
			const a = v[2 * e] - v[2 * n], l = v[2 * e + 1] - v[2 * n + 1], c = Math.hypot(a, l);
			if (c < 1e-9) continue;
			const h = ((v[2 * t] - v[2 * n]) * l - (v[2 * t + 1] - v[2 * n + 1]) * a) / c;
			Math.abs(h) <= .5 && (i[t] = Math.max(r[n], r[e], Math.abs(h)));
		}
		const a = (t) => s(t) || !Number.isNaN(i[t]), l = (t) => 0 === n[t] && !o(t) && (1 === F[t] || 1 === I[t]), c = (t, n) => {
			for (let e = 1; e <= 4; e++) {
				const o = M(t + n * e);
				if (a(o)) return o;
			}
			return -1;
		}, h = (t, n) => {
			const e = c(t, -1), o = c(n, 1);
			if (e < 0 || o < 0) return !1;
			const r = v[2 * n] - v[2 * t], s = v[2 * n + 1] - v[2 * t + 1], i = Math.hypot(r, s);
			if (i < 1e-9) return !1;
			const a = (n) => Math.abs((v[2 * n] - v[2 * t]) * s - (v[2 * n + 1] - v[2 * t + 1]) * r) / i;
			return a(e) <= .5 && a(o) <= .5;
		}, f = [], u = /* @__PURE__ */ new Set();
		for (let t = 0; t < p; t++) {
			if (0 === F[t] || 1 === n[t]) continue;
			let e = 0;
			for (; e < 7 && l(M(t - e - 1));) e++;
			let o = 0;
			for (; o < 7 && l(M(t + o + 1));) o++;
			const r = M(t - e - 1), i = M(t + o + 1);
			if (!(e + o >= 7)) {
				if (e + o >= 3 || !s(r) || !s(i)) {
					if (1 === N[t] || !a(r) || !a(i)) continue;
					if (e + o >= 3 && !h(r, i)) continue;
				}
				f.push(t), u.add(r), u.add(i);
			}
		}
		for (const t of u) Number.isNaN(i[t]) || (r[t] = i[t]);
		for (const t of f) r[t] = 1;
		for (let t = 0; t < p; t++) 1 !== F[t] || r[t] >= .5 || (r[t] = .5);
	}
	return v;
}
function Il(t) {
	let n = !1, e = !1;
	for (const o of t) o < .5 ? n = !0 : o > .5 && (e = !0);
	return n && e;
}
function Nl(t, n, e) {
	const o = t >= .5 ? t : 1 - t;
	return (t >= .5 ? 1 : -1) * (o - .5 <= .5 * (n - e) / n ? (o - .5) * n : .5 * (n + e) - Math.sqrt(Math.max(0, 2 * n * e * (1 - o))));
}
function Sl(t, n, e, o, r, s, i, a) {
	const l = Math.abs(o), c = Math.abs(r), h = l >= c ? l : c, f = l >= c ? c : l, u = [], d = [], y = [];
	for (const N of [
		-1,
		-.5,
		0,
		.5,
		1
	]) {
		const a = Math.round(n + o * N + vl * o * Math.sign(N) - .5), l = Math.round(e + r * N + vl * r * Math.sign(N) - .5);
		if (a < 0 || l < 0 || a >= s || l >= i) continue;
		const c = a + .5, h = l + .5, f = (c - n) * o + (h - e) * r;
		let p = !1;
		for (let t = 0; t < u.length; t++) Math.abs(u[t] - f) < 1e-9 && (p = !0);
		p || (u.push(f), d.push(t(c, h)), y.push(a, l));
	}
	const p = u.map((t, n) => n).toSorted((t, n) => u[t] - u[n]), g = p.map((t) => u[t]), m = p.map((t) => d[t]), M = g.length;
	if (M < 2) return null;
	let x = !1;
	for (const N of m) N > bl && N < Al && (x = !0);
	if (!x) return null;
	let w = 0;
	if (g[M - 1] > g[0] && Math.abs(m[M - 1] - m[0]) > .05 && (w = Math.sign(m[M - 1] - m[0])), a && !function(t, n, e, o, r, s) {
		t.sigma = NaN;
		let i = -1, a = -1;
		for (let g = 0; g < o.length; g++) o[g] < 0 ? i = g : o[g] > 0 && a < 0 && (a = g);
		if (i < 0 || a < 0) return !0;
		const l = t.uncertainty(r[2 * s[i]], r[2 * s[i] + 1]), c = t.uncertainty(r[2 * s[a]], r[2 * s[a] + 1]);
		if (Number.isNaN(l) || Number.isNaN(c)) return !0;
		const h = Math.abs(e[a] - e[i]) / (o[a] - o[i]);
		t.sigma = Math.min(function(t, n, e = .05) {
			const o = n <= 1e-6 ? 4 : t / n;
			return Math.min(Math.max(Math.hypot(o, e), .001), 4);
		}(Math.max(l, c), h), 2);
		const f = e[i] > bl && e[i] < Al, u = e[a] > bl && e[a] < Al;
		if (!f || !u || (e[i] - .5) * (e[a] - .5) <= 0) return !0;
		const d = e[i] < .5 ? e[a] >= e[i] : e[a] <= e[i], y = d ? a : i;
		for (let g = d ? a + 1 : i - 1; g >= 0 && g < o.length; g += d ? 1 : -1) if (!Number.isNaN(t.uncertainty(r[2 * s[g]], r[2 * s[g] + 1])) && (e[g] - .5) * (e[y] - .5) <= 0) return !0;
		if (t.along) {
			const i = r[2 * s[y]], a = r[2 * s[y] + 1], l = o[y] + (d ? 1 : -1), c = Math.round(n.px + n.nx * l - .5), h = Math.round(n.py + n.ny * l - .5);
			if ((c !== i || h !== a) && c >= 0 && h >= 0 && c < n.w && h < n.h && (t.along(c, h, i, a) + .5 - .5) * (e[y] - .5) <= 0) return !0;
		}
		const p = Math.abs(.5 - .5 * (e[i] + e[a])) / Math.max(h, 1e-6);
		return t.sigma = Math.min(Math.hypot(p, t.sigma), 1), t.refused = !0, !1;
	}(a, {
		px: n,
		py: e,
		nx: o,
		ny: r,
		w: s,
		h: i
	}, m, g, y, p)) return null;
	if (a?.along && Il(m)) {
		const t = function(t, n, e, o) {
			const r = t.along;
			if (!r) return null;
			const s = (t) => [e[2 * o[t]], e[2 * o[t] + 1]], i = (n) => !Number.isNaN(t.uncertainty(...s(n))), a = n.slice();
			let l = !1;
			for (let c = 0; c < n.length; c++) {
				if (i(c)) continue;
				const t = c > 0 && i(c - 1) ? c - 1 : c + 1 < n.length && i(c + 1) ? c + 1 : -1;
				if (t < 0) continue;
				const e = r(...s(c), ...s(t));
				if (Number.isNaN(e)) continue;
				const o = e + .5;
				a[c] = o < 0 ? 0 : o > 1 ? 1 : o, l = !0;
			}
			return l ? a : null;
		}(a, m, y, p);
		if (t && !Il(t)) return a.beyond = !0, null;
	}
	const b = (t) => t > bl && t < Al;
	let A = null;
	if (0 !== w) for (let N = 0; N < M - 1; N++) {
		const t = m[N], n = m[N + 1];
		if ((t - .5) * (n - .5) <= 0 && Math.abs(n - t) > 1e-9) {
			A = b(t) && b(n) ? g[N] + (g[N + 1] - g[N]) * (.5 - t) / (n - t) : b(t) ? g[N] - w * Nl(t, h, f) : b(n) ? g[N + 1] - w * Nl(n, h, f) : .5 * (g[N] + g[N + 1]);
			break;
		}
	}
	let k = !0, v = !0;
	for (let N = 1; N < M; N++) m[N] < m[N - 1] - .05 && (k = !1), m[N] > m[N - 1] + .05 && (v = !1);
	let F = 1, I = 0;
	for (const N of m) N < F && (F = N), N > I && (I = N);
	if (!(M >= 3 && (k || v) && F < .12 && I > .88)) {
		A = null;
		let s = -1, i = -1;
		for (let t = 0; t < M; t++) g[t] < 0 ? s = t : i < 0 && (i = t);
		const a = s >= 0 && i >= 0 && Math.abs(m[i] - m[s]) > .05 ? Math.sign(m[i] - m[s]) : 0, l = 9;
		let c = 0, h = 0, f = !1;
		for (let u = 0; u <= l; u++) {
			const s = 2 * u / l - 1, i = t(n + o * s, e + r * s);
			if (f && (h - .5) * (i - .5) <= 0 && Math.abs(i - h) > 1e-9 && (0 === a || Math.sign(i - h) === a)) {
				const t = c + (s - c) * (.5 - h) / (i - h);
				(null === A || Math.abs(t) < Math.abs(A)) && (A = t);
			}
			c = s, h = i, f = !0;
		}
	}
	return null === A ? (a && (a.beyond = m.every((t) => t < .5) || m.every((t) => t > .5)), null) : A > 1 ? 1 : A < -1 ? -1 : A;
}
const Pl = /* @__PURE__ */ new WeakMap();
function Cl(t, n, e, o, r) {
	const s = e[o] - e[r], i = e[o + 1] - e[r + 1], a = e[o + 2] - e[r + 2], l = s * s + i * i + a * a;
	if (l < 1) return -1;
	const c = ((t[n] - e[r]) * s + (t[n + 1] - e[r + 1]) * i + (t[n + 2] - e[r + 2]) * a) / l;
	return c < 0 ? 0 : c > 1 ? 1 : c;
}
function Ul(t) {
	if (!("data" in t)) return t;
	const { width: n, height: e, data: o } = t;
	return {
		width: n,
		height: e,
		at: (t, e) => o[e * n + t]
	};
}
const Ll = 1.5;
function Rl(t, n) {
	const e = t.length >> 1;
	let o = 0;
	for (let a = 0; a < e; a++) {
		const n = (a + 1) % e;
		o += t[2 * a] * t[2 * n + 1] - t[2 * n] * t[2 * a + 1];
	}
	const r = (t, e) => n.at(t < 0 ? 0 : t >= n.width ? n.width - 1 : t, e < 0 ? 0 : e >= n.height ? n.height - 1 : e), s = o > 0;
	let i = 0;
	for (let a = 0; a < e; a++) {
		const n = t[2 * a], o = t[2 * a + 1], l = (a + 1) % e, c = Math.sign(t[2 * l] - n), h = Math.sign(t[2 * l + 1] - o), f = Math.abs(t[2 * l] - n) + Math.abs(t[2 * l + 1] - o);
		for (let t = 0; t < f; t++) {
			const e = n + c * t, a = o + h * t;
			let l, f, u, d;
			[l, f, u, d] = c > 0 ? [
				e,
				a,
				e,
				a - 1
			] : c < 0 ? [
				e - 1,
				a - 1,
				e - 1,
				a
			] : h > 0 ? [
				e - 1,
				a,
				e,
				a
			] : [
				e,
				a - 1,
				e - 1,
				a - 1
			];
			const y = r(l, f) - r(u, d);
			i += s ? y : -y;
		}
	}
	return i < 0 ? -1 : 1;
}
function $l(t, n, e, o, r) {
	const s = new Float32Array(o * r), i = new Int32Array(o * r);
	let a = new Int32Array(o * r), l = 0;
	for (let f = 0; f < o * r; f++) {
		const r = n + f % o, c = e + Math.floor(f / o);
		s[f] = t.at(r, c);
		const h = !Number.isNaN(t.uncertainty?.(r, c) ?? 0);
		i[f] = h ? f : -1, h && (a[l++] = f);
	}
	if (!t.along) return s;
	const c = new Int32Array(o * r).fill(-1);
	let h = new Int32Array(o * r);
	for (let f = 1; f <= 3 && l > 0; f++) {
		let f = 0;
		for (let t = 0; t < l; t++) {
			const n = a[t], e = n % o, l = (n - e) / o;
			for (let t = Math.max(0, l - 1); t <= Math.min(r - 1, l + 1); t++) for (let r = Math.max(0, e - 1); r <= Math.min(o - 1, e + 1); r++) {
				const e = t * o + r;
				if (!(i[e] >= 0)) {
					if (c[e] < 0) h[f++] = e;
					else if (Math.abs(s[n] - s[e]) <= Math.abs(s[c[e]] - s[e])) continue;
					c[e] = n;
				}
			}
		}
		l = 0;
		for (let r = 0; r < f; r++) {
			const a = h[r], f = i[c[a]], u = Math.abs(s[c[a]] - s[a]);
			c[a] = -1;
			const d = n + a % o, y = e + Math.floor(a / o), p = n + f % o, g = e + Math.floor(f / o);
			if (t.blends && !t.blends(d, y, p, g)) continue;
			const m = t.along(d, y, p, g);
			Number.isNaN(m) || Math.abs(m - s[a]) > u || (i[a] = f, s[a] = m, h[l++] = a);
		}
		[a, h] = [h, a];
	}
	return s;
}
function ql(t, n, e, o, r, s, i, a, l) {
	const c = a - s, h = l - i, f = new Uint8Array(c * h);
	let u = !1;
	const d = Math.min(t.length >> 1, n.length >> 1);
	for (let y = 0; y < d; y++) {
		const o = n[2 * y], r = n[2 * y + 1], d = Math.max(s - o, o - a, i - r, r - l) - Ll;
		if (d > e) {
			y += Math.floor(d / e) - 1;
			continue;
		}
		if (o === t[2 * y] && r === t[2 * y + 1]) continue;
		const p = Math.max(0, Math.ceil(o - Ll - .5) - s), g = Math.min(c - 1, Math.floor(o + Ll - .5) - s), m = Math.max(0, Math.ceil(r - Ll - .5) - i), M = Math.min(h - 1, Math.floor(r + Ll - .5) - i);
		for (let t = m; t <= M; t++) for (let n = p; n <= g; n++) Math.hypot(s + n + .5 - o, i + t + .5 - r) <= Ll && (f[t * c + n] = 1, u = !0);
	}
	if (u) return {
		x0: s,
		y0: i,
		w: c,
		h,
		data: $l(o, s, i, c, h).map((t) => S(.5 + r * t, 0, 1)),
		weight: f
	};
}
function zl(t, n) {
	const { w: e, h: o, data: r, weight: s } = n, i = Tl(t, n);
	let a = 0;
	for (let l = 0; l < e * o; l++) {
		if (0 === s[l]) continue;
		const t = i[l] - r[l];
		a += t * t;
	}
	return a;
}
function Tl(t, n) {
	const { x0: e, y0: o, w: r, h: s } = n, i = n.unit ?? 1, a = [], l = o / i, c = (o + s) / i;
	let h = 0, f = 0, u = 0, d = 0;
	const y = (t, n) => {
		n !== f && Math.max(n, f) >= l && Math.min(n, f) <= c && a.push(h * i - e, f * i - o, t * i - e, n * i - o), h = t, f = n;
	};
	for (const m of t) if ("M" === m.type) y(u, d), h = u = m.x, f = d = m.y;
	else if ("L" === m.type || "A" === m.type) y(m.x, m.y);
	else if ("C" === m.type) {
		const t = h, n = f;
		for (let e = 1; e <= 16; e++) {
			const o = e / 16, r = 1 - o, s = r * r * r, i = 3 * r * r * o, a = 3 * r * o * o, l = o * o * o;
			y(s * t + i * m.x1 + a * m.x2 + l * m.x, s * n + i * m.y1 + a * m.y2 + l * m.y);
		}
	} else if ("Q" === m.type) {
		const t = h, n = f;
		for (let e = 1; e <= 16; e++) {
			const o = e / 16, r = 1 - o;
			y(r * r * t + 2 * r * o * m.x1 + o * o * m.x, r * r * n + 2 * r * o * m.y1 + o * o * m.y);
		}
	} else y(u, d);
	y(u, d);
	const p = new Float64Array(r * s), g = [];
	for (let m = 0; m < 16 * s; m++) {
		const t = (m + .5) / 16;
		g.length = 0;
		for (let e = 0; e < a.length; e += 4) {
			const n = a[e + 1], o = a[e + 3];
			if (n <= t != o <= t) {
				const r = a[e];
				g.push(r + (t - n) * (a[e + 2] - r) / (o - n));
			}
		}
		if (g.length < 2) continue;
		g.sort((t, n) => t - n);
		const n = Math.floor(t) * r;
		for (let e = 0; e + 1 < g.length; e += 2) {
			const t = Math.max(0, g[e]), o = Math.min(r, g[e + 1]);
			for (let e = Math.floor(t); e < o; e++) {
				const r = Math.min(o, e + 1) - Math.max(t, e);
				r > 0 && (p[n + e] += r / 16);
			}
		}
	}
	return p;
}
function El(t) {
	const n = 1 - t;
	return n * n * n;
}
function Bl(t) {
	const n = 1 - t;
	return 3 * t * n * n;
}
function jl(t) {
	return 3 * t * t * (1 - t);
}
function Ol(t) {
	return t * t * t;
}
function Dl(t, n, e, o, r, s, i, a) {
	const l = t[2 * n], c = t[2 * n + 1], h = t[2 * e], f = t[2 * e + 1];
	let u = 0, d = 0, y = 0, p = 0, g = 0;
	for (let A = n; A <= e; A++) {
		const e = o[A - n], m = r * Bl(e), M = s * Bl(e), x = i * jl(e), w = a * jl(e);
		u += m * m + M * M, d += m * x + M * w, y += x * x + w * w;
		const b = t[2 * A] - (El(e) + Bl(e)) * l - (jl(e) + Ol(e)) * h, k = t[2 * A + 1] - (El(e) + Bl(e)) * c - (jl(e) + Ol(e)) * f;
		p += m * b + M * k, g += x * b + w * k;
	}
	const m = u * y - d * d;
	let M = 0, x = 0;
	Math.abs(m) > 1e-12 && (M = (p * y - g * d) / m, x = (u * g - d * p) / m);
	const w = Math.hypot(h - l, f - c), b = 1e-6 * w;
	return (M < b || x < b) && (M = x = w / 3), {
		p0x: l,
		p0y: c,
		c1x: l + M * r,
		c1y: c + M * s,
		c2x: h + x * i,
		c2y: f + x * a,
		p3x: h,
		p3y: f
	};
}
function Kl(t, n) {
	return ll(t.p0x, t.p0y, t.c1x, t.c1y, t.c2x, t.c2y, t.p3x, t.p3y, n);
}
function Hl(t, n, e, o) {
	const [r, s] = Kl(t, o), [i, a] = function(t, n) {
		const e = 1 - n, o = 3 * (t.c1x - t.p0x), r = 3 * (t.c1y - t.p0y), s = 3 * (t.c2x - t.c1x), i = 3 * (t.c2y - t.c1y);
		return [e * e * o + 2 * e * n * s + n * n * (3 * (t.p3x - t.c2x)), e * e * r + 2 * e * n * i + n * n * (3 * (t.p3y - t.c2y))];
	}(t, o), [l, c] = function(t, n) {
		const e = 6 * (t.c2x - 2 * t.c1x + t.p0x), o = 6 * (t.c2y - 2 * t.c1y + t.p0y);
		return [(1 - n) * e + n * (6 * (t.p3x - 2 * t.c2x + t.c1x)), (1 - n) * o + n * (6 * (t.p3y - 2 * t.c2y + t.c1y))];
	}(t, o), h = r - n, f = s - e, u = h * i + f * a, d = i * i + a * a + h * l + f * c;
	if (Math.abs(d) < 1e-12) return o;
	const y = o - u / d;
	return y < 0 ? 0 : y > 1 ? 1 : y;
}
function Xl(t, n, e) {
	const o = t.length >> 1, r = [], s = [
		0,
		...e.filter((t) => t > 0 && t < o - 1),
		o - 1
	];
	for (let i = 0; i + 1 < s.length; i++) Gl(t, s[i], s[i + 1], n, r);
	return r;
}
function Wl(t, n) {
	const e = t[2 * (n - 1)] - t[2 * n], o = t[2 * (n - 1) + 1] - t[2 * n + 1], r = Math.hypot(e, o) || 1;
	return [e / r, o / r];
}
function Gl(t, n, e, o, r) {
	const [s, i] = function(t, n) {
		const e = t[2 * (n + 1)] - t[2 * n], o = t[2 * (n + 1) + 1] - t[2 * n + 1], r = Math.hypot(e, o) || 1;
		return [e / r, o / r];
	}(t, n), [a, l] = Wl(t, e);
	Zl(t, n, e, s, i, a, l, o, r, 0);
}
function Zl(t, n, e, o, r, s, i, a, l, c) {
	if (e - n === 1) return void l.push({
		type: "L",
		x: t[2 * e],
		y: t[2 * e + 1]
	});
	const h = e - n + 1, f = new Float64Array(h);
	for (let M = 1; M < h; M++) {
		const e = n + M;
		f[M] = f[M - 1] + Math.hypot(t[2 * e] - t[2 * (e - 1)], t[2 * e + 1] - t[2 * (e - 1) + 1]);
	}
	const u = f[h - 1] || 1;
	for (let M = 0; M < h; M++) f[M] /= u;
	let d = Dl(t, n, e, f, o, r, s, i), { maxErr: y, splitAt: p } = Ql(t, n, e, d, f);
	if (y <= a) return void l.push(Yl(d));
	if (y <= a * a * 16 || y <= 4 * a) for (let M = 0; M < 4; M++) {
		for (let e = 0; e < h; e++) f[e] = Hl(d, t[2 * (n + e)], t[2 * (n + e) + 1], f[e]);
		let c = !0;
		for (let t = 1; t < h; t++) if (f[t] <= f[t - 1]) {
			c = !1;
			break;
		}
		if (!c) break;
		d = Dl(t, n, e, f, o, r, s, i);
		const u = Ql(t, n, e, d, f);
		if (y = u.maxErr, p = u.splitAt, y <= a) return void l.push(Yl(d));
	}
	if (c > 24) {
		for (let o = n + 1; o <= e; o++) l.push({
			type: "L",
			x: t[2 * o],
			y: t[2 * o + 1]
		});
		return;
	}
	const [g, m] = function(t, n) {
		const e = t[2 * (n - 1)] - t[2 * (n + 1)], o = t[2 * (n - 1) + 1] - t[2 * (n + 1) + 1], r = Math.hypot(e, o);
		if (r < 1e-12) {
			const [e, o] = Wl(t, n);
			return [e, o];
		}
		return [e / r, o / r];
	}(t, p);
	Zl(t, n, p, o, r, g, m, a, l, c + 1), Zl(t, p, e, -g, -m, s, i, a, l, c + 1);
}
function Ql(t, n, e, o, r) {
	let s = 0, i = n + e >> 1;
	for (let a = n + 1; a < e; a++) {
		const [e, l] = Kl(o, r[a - n]), c = Math.hypot(e - t[2 * a], l - t[2 * a + 1]);
		c > s && (s = c, i = a);
	}
	return {
		maxErr: s,
		splitAt: i
	};
}
function Yl(t) {
	return {
		type: "C",
		x1: t.c1x,
		y1: t.c1y,
		x2: t.c2x,
		y2: t.c2y,
		x: t.p3x,
		y: t.p3y
	};
}
function _l(t, n, e, o, r, s, i, a) {
	const l = Math.abs(r - t) + Math.abs(s - n);
	let c;
	if (0 !== l) {
		const i = Math.abs((e - t) * (s - n) - (r - t) * (o - n)) / l;
		c = i > 1 ? 1 - 1 / i : 0, c /= .75;
	} else c = 4 / 3;
	return function(t, n, e, o, r, s, i, a, l) {
		return void 0 === l ? t >= n : !(Math.min(Math.hypot(e - r, o - s), Math.hypot(i - r, a - s)) < 1.5) && (w(e, o, r, s, i, a) < l || t >= n);
	}(c, i, t, n, e, o, r, s, a);
}
const Vl = Object.freeze({
	cubicParams: 6,
	g1BreakDegrees: 10,
	arcParams: 5,
	cubicMaxTurnDegrees: 1 / 0
}), Jl = Math.PI / 180;
let tc = Vl;
function nc() {
	return tc.cubicParams;
}
function ec() {
	return tc.g1BreakDegrees * Jl;
}
function oc() {
	return tc.arcParams;
}
function rc() {
	return tc.cubicMaxTurnDegrees * Jl;
}
function sc(t, n) {
	return n < 0 || Object.is(n, -0) ? -Math.abs(t) : Math.abs(t);
}
function ic(t) {
	return Number.isNaN(t) ? NaN : t < 0 || Object.is(t, -0) ? -1 : 1;
}
function ac(t, n) {
	return Number.isNaN(t) ? n : Number.isNaN(n) || t >= n ? t : n;
}
function lc(t, n) {
	return Number.isNaN(t) ? n : Number.isNaN(n) || t <= n ? t : n;
}
function cc(t, n, e) {
	const o = t * (1 / e), r = n * (1 / e);
	if (!Number.isFinite(o) || !Number.isFinite(r)) {
		const e = -t / n;
		return Number.isFinite(e) ? [e] : 0 === t && 0 === n ? [0] : [];
	}
	const s = r * r - 4 * o;
	let i;
	if (Number.isFinite(s)) {
		if (s < 0) return [];
		if (0 === s) return [-.5 * r];
		i = -.5 * (r + sc(Math.sqrt(s), r));
	} else i = -r;
	const a = o / i;
	return Number.isFinite(a) ? a > i ? [i, a] : [a, i] : [i];
}
function hc(t, n) {
	return 0 === n ? Math.abs(t) : Math.abs((t - n) / n);
}
function fc(t, n, e, o, r, s, i) {
	return hc(t + e, r) + hc(n + t * e + o, s) + hc(n * e + t * o, i);
}
function uc(t, n, e, o, r, s, i, a) {
	return fc(t, n, e, o, r, s, i) + hc(n * o, a);
}
function dc(t, n, e, o, r, s, i, a, l) {
	return t * (r * l - s * a) - n * (o * l - s * i) + e * (o * a - r * i);
}
function yc(t, n, e) {
	const o = dc(t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8]);
	return !(Math.abs(o) < 1e-18 || (e[0] = dc(n[0], t[1], t[2], n[1], t[4], t[5], n[2], t[7], t[8]) / o, e[1] = dc(t[0], n[0], t[2], t[3], n[1], t[5], t[6], n[2], t[8]) / o, e[2] = dc(t[0], t[1], n[0], t[3], t[4], n[1], t[6], t[7], n[2]) / o, 0));
}
const pc = 2 ** -600, gc = 2 ** 511, mc = 2 ** -511, Mc = 2 ** -54;
function xc(t, n) {
	let e, o, r = Math.sqrt(t * t + n * n);
	if (r <= 2 * n) {
		const s = r - n;
		e = t * (2 * s - t), o = (s - 2 * (t - n)) * s;
	} else {
		const s = r - t;
		e = 2 * s * (t - 2 * n), o = (4 * s - n) * n + s * s;
	}
	return r -= (e + o) / (2 * r), r;
}
function wc(t, n) {
	if (!Number.isFinite(t) || !Number.isFinite(n)) return Math.abs(t) === 1 / 0 || Math.abs(n) === 1 / 0 ? 1 / 0 : t + n;
	const e = Math.abs(t), o = Math.abs(n), r = e < o ? o : e, s = e < o ? e : o;
	return r > gc ? s <= r * Mc ? r + s : xc(r * pc, s * pc) / pc : s < mc ? r >= s / Mc ? r + s : xc(r / pc, s / pc) * pc : s <= r * Mc ? r + s : xc(r, s);
}
var bc = class {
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
	push(t, n, e, o) {
		this.u[this.len] = t, this.x[this.len] = n, this.y[this.len] = e, this.w[this.len] = o, this.len++;
	}
};
function Ac(t, n) {
	let e = 0, o = 0, r = 0, s = 0, i = 0, a = 0, l = 0, c = 0, h = 0, f = 0, u = 0;
	for (let M = 0; M < n; M++) {
		const n = t.u[M], d = t.w[M], y = t.x[M], p = t.y[M], g = n * n, m = g * n;
		e += d, a += d * y, h += d * p, o += d * n, l += d * n * y, f += d * n * p, r += d * g, c += d * g * y, u += d * g * p, s += d * m, i += d * (m * n);
	}
	const d = t.m;
	if (d[0] = e, d[1] = o, d[2] = r, d[3] = o, d[4] = r, d[5] = s, d[6] = r, d[7] = s, d[8] = i, t.tx[0] = a, t.tx[1] = l, t.tx[2] = c, t.ty[0] = h, t.ty[1] = f, t.ty[2] = u, !yc(d, t.tx, t.cx)) return !1;
	if (!yc(d, t.ty, t.cy)) return !1;
	const y = t.cx, p = t.cy;
	let g = 0;
	for (let M = 0; M < n; M++) {
		const n = t.u[M], e = t.x[M] - (y[0] + y[1] * n + y[2] * n * n), o = t.y[M] - (p[0] + p[1] * n + p[2] * n * n);
		g += t.w[M] * (e * e + o * o);
	}
	const m = Math.hypot(y[1], p[1]);
	return !(m < 1e-12 || !Number.isFinite(m) || (t.dirX = y[1] / m, t.dirY = p[1] / m, t.resid = g, 0));
}
function kc(t, n) {
	if (t.edges) return t.edges[n];
	const e = t.poly.points, o = (n + 1) % t.n;
	return Math.hypot(e[2 * n] - e[2 * o], e[2 * n + 1] - e[2 * o + 1]);
}
function vc(t, n) {
	return 1 / (t.sigma[n] * t.sigma[n]);
}
function Fc(t, n, e, o, r) {
	const { poly: s, n: i } = t, a = s.points, l = s.closed ? i - 1 : e ? i - 1 - n : n, c = Math.min(16, l);
	if (c < 1) return null;
	const h = (t) => e ? (n + t) % i : (n + i - t % i) % i;
	r.len = 0;
	let f = 0;
	for (let M = 0; M <= c; M++) {
		const n = h(M);
		if (M > 0) {
			const o = kc(t, e ? h(M - 1) : n);
			f += e ? o : -o;
		}
		r.push(f, a[2 * n], a[2 * n + 1], vc(s, n));
	}
	const u = o.tau * o.tau;
	for (let M = c; M >= 2; M--) {
		if (!Ac(r, M + 1)) continue;
		const t = Math.max(2 * (M + 1) - 6, 0);
		if (t <= 0 || r.resid <= u * t) return {
			x: r.dirX,
			y: r.dirY
		};
	}
	const d = h(1), y = a[2 * d] - a[2 * n], p = a[2 * d + 1] - a[2 * n + 1], g = Math.hypot(y, p);
	if (g < 1e-12) return null;
	const m = e ? 1 : -1;
	return {
		x: m * y / g,
		y: m * p / g
	};
}
function Ic(t, n, e, o, r) {
	const { poly: s, n: i } = t, a = s.points, l = s.closed ? Math.floor((i - 1) / 2) : Math.min(n, i - 1 - n), c = Math.min(e, 16, l);
	if (c < 2) return null;
	const h = (t) => ((n + t) % i + i) % i, f = o.tau * o.tau, u = r.back;
	for (let d = c; d >= 2; d--) {
		r.len = 0;
		let e = 0;
		for (let n = 1; n <= d; n++) e -= kc(t, h(-n)), u[n - 1] = e;
		for (let t = d; t >= 1; t--) {
			const n = h(-t);
			r.push(u[t - 1], a[2 * n], a[2 * n + 1], vc(s, n));
		}
		r.push(0, a[2 * n], a[2 * n + 1], vc(s, n)), e = 0;
		for (let n = 1; n <= d; n++) {
			const o = h(n);
			e += kc(t, h(n - 1)), r.push(e, a[2 * o], a[2 * o + 1], vc(s, o));
		}
		if (!Ac(r, r.len)) continue;
		const o = 2 * (2 * d + 1) - 6;
		if (r.resid <= f * o) return {
			x: r.dirX,
			y: r.dirY
		};
	}
	return null;
}
function Nc(t, n) {
	const e = t.points.length >> 1, o = t.points, r = new Float64Array(e);
	for (let c = 0; c < e; c++) {
		const t = (c + 1) % e;
		r[c] = Math.hypot(o[2 * c] - o[2 * t], o[2 * c + 1] - o[2 * t + 1]);
	}
	const s = {
		poly: t,
		n: e,
		edges: r
	}, i = new bc(), a = [], l = [];
	for (let c = 0; c < e; c++) {
		const t = Ic(s, c, 16, n, i);
		if (t) {
			a.push(t), l.push({
				x: t.x,
				y: t.y
			});
			continue;
		}
		const e = Fc(s, c, !0, n, i), o = Fc(s, c, !1, n, i), r = e ?? o ?? {
			x: 1,
			y: 0
		}, h = o ?? e ?? {
			x: 1,
			y: 0
		};
		l.push(r), a.push(h === r ? {
			x: h.x,
			y: h.y
		} : h);
	}
	return {
		incoming: a,
		outgoing: l
	};
}
function Sc(t, n) {
	const e = Math.hypot(t.x, t.y), o = Math.hypot(n.x, n.y);
	return e < 1e-12 || o < 1e-12 ? 0 : Math.acos(Math.min(Math.max((t.x * n.x + t.y * n.y) / (e * o), -1), 1));
}
function Pc(t, n, e) {
	const o = Sc(t, n) / ec();
	return e * lc(o * o, 1);
}
function Cc(t, n, e) {
	return Pc(t.incoming[n], t.outgoing[n], e.lambda);
}
function Uc(t, n) {
	const e = n < t.length ? t[n] : .5, o = e > .001 ? e : .001;
	return 1 / (o * o);
}
function Lc(t, n) {
	const e = new Float64Array(n);
	for (let o = 0; o < n; o++) e[o] = Uc(t, o);
	return e;
}
function Rc(t, n, e, o) {
	for (let r = 0; r < e; r++) {
		let o = r, s = Math.abs(t[r * e + r]);
		for (let n = r + 1; n < e; n++) {
			const i = Math.abs(t[n * e + r]);
			i >= s && (s = i, o = n);
		}
		if (s < 1e-300) return !1;
		if (o !== r) {
			for (let n = 0; n < e; n++) {
				const s = t[r * e + n];
				t[r * e + n] = t[o * e + n], t[o * e + n] = s;
			}
			const s = n[r];
			n[r] = n[o], n[o] = s;
		}
		const i = t[r * e + r];
		for (let a = r + 1; a < e; a++) {
			const o = t[a * e + r] / i;
			if (0 !== o) {
				for (let n = r; n < e; n++) t[a * e + n] -= o * t[r * e + n];
				n[a] -= o * n[r];
			}
		}
	}
	for (let r = e - 1; r >= 0; r--) {
		let s = n[r];
		for (let n = r + 1; n < e; n++) s -= t[r * e + n] * o[n];
		if (o[r] = s / t[r * e + r], !Number.isFinite(o[r])) return !1;
	}
	return !0;
}
function $c(t, n, e) {
	const o = new Float64Array(e);
	for (let r = e - 1; r >= 0; r--) {
		let s = n[r];
		for (let n = r + 1; n < e; n++) s -= t[n * e + r] * o[n];
		o[r] = s / t[r * e + r];
	}
	return o;
}
function qc(t, n, e, o, r, s) {
	for (let i = 0; i < o; i++) {
		let a = n[e + i];
		for (let n = 0; n < i; n++) a -= t[i * o + n] * r[s + n];
		r[s + i] = a / t[i * o + i];
	}
}
const zc = /* @__PURE__ */ new Float64Array(25), Tc = /* @__PURE__ */ new Float64Array(25), Ec = /* @__PURE__ */ new Float64Array(25), Bc = /* @__PURE__ */ new Float64Array(25), jc = /* @__PURE__ */ new Float64Array(10);
function Oc(t, n, e, o, r) {
	const s = t.length;
	let i = Float64Array.from(t);
	o(i);
	let a = new Float64Array(s * s), l = new Float64Array(s), c = new Float64Array(s * s), h = new Float64Array(s);
	const f = e(i, a, l);
	if (null === f) return null;
	let u = f, d = .001;
	const y = new Float64Array(s * s), p = new Float64Array(s), g = new Float64Array(s);
	let m = new Float64Array(s);
	for (let M = 0; M < n; M++) {
		y.set(a);
		for (let e = 0; e < s; e++) {
			const t = Math.abs(a[e * s + e]);
			y[e * s + e] += d * (t > 1e-12 ? t : 1e-12), p[e] = -l[e];
		}
		if (!Rc(y, p, s, g)) {
			if (d *= 10, d > 0xe8d4a51000) break;
			continue;
		}
		for (let e = 0; e < s; e++) m[e] = i[e] + g[e];
		o(m);
		const t = r?.(m), n = void 0 === t || null !== t && t <= u && Number.isFinite(t) ? e(m, c, h) : null;
		if (null !== n && n <= u && Number.isFinite(n)) {
			const t = u - n;
			if ([i, m] = [m, i], [a, c] = [c, a], [l, h] = [h, l], u = n, d = Math.max(d / 3, 1e-15), t <= 1e-10 * Math.max(u, 1e-12)) break;
		} else if (d *= 4, d > 0xe8d4a51000) break;
	}
	return {
		p: i,
		chi2: u
	};
}
function Dc(t, n, e) {
	const o = Math.sin(t.angle), r = Math.cos(t.angle), s = t.rx * Math.cos(n), i = t.ry * Math.sin(n);
	e[0] = t.cx + r * s - o * i, e[1] = t.cy + o * s + r * i;
}
function Kc(t, n, e, o) {
	const r = Math.sin(t.angle), s = Math.cos(t.angle), i = n - t.cx, a = e - t.cy, l = s * i + r * a, c = -r * i + s * a, h = t.rx, f = t.ry;
	let u = Math.atan2(h * c, f * l);
	const d = h * h - f * f;
	for (let w = 0; w < 12; w++) {
		const t = Math.sin(u), n = Math.cos(u), e = -h * l * t + f * c * n + d * t * n, o = -h * l * n - f * c * t + d * (n * n - t * t);
		if (Math.abs(o) < 1e-300) break;
		const r = Math.min(Math.max(e / o, -.5), .5);
		if (u -= r, Math.abs(r) < 1e-13) break;
	}
	const y = Math.sin(u), p = Math.cos(u);
	let g = f * p, m = h * y;
	const M = Math.hypot(g, m);
	M < 1e-300 ? (g = 1, m = 0) : (g /= M, m /= M);
	const x = (l - h * p) * g + (c - f * y) * m;
	return o[0] = x, o[1] = u, o[2] = g, o[3] = m, x;
}
function Hc(t) {
	let n = t;
	for (; n > Math.PI / 2;) n -= Math.PI;
	for (; n <= -Math.PI / 2;) n += Math.PI;
	return n;
}
let Xc = /* @__PURE__ */ new Float64Array(0);
function Wc(t, n) {
	const e = t.length >> 1;
	if (e < 6) return null;
	Xc.length < 6 * e && (Xc = new Float64Array(6 * e));
	const o = Xc, r = Xc.subarray(e, 6 * e);
	let s = 0, i = 0, a = 0;
	for (let R = 0; R < e; R++) {
		const e = Uc(n, R);
		o[R] = e, s += e, i += t[2 * R] * e, a += t[2 * R + 1] * e;
	}
	if (!(s > 0)) return null;
	i /= s, a /= s;
	let l = 0;
	for (let R = 0; R < e; R++) {
		const n = t[2 * R] - i, e = t[2 * R + 1] - a;
		l += o[R] * (n * n + e * e);
	}
	const c = Math.sqrt(l / s);
	if (!(c > 1e-12)) return null;
	let h = 0, f = 0, u = 0, d = 0, y = 0;
	for (let R = 0; R < e; R++) {
		const n = (t[2 * R] - i) / c, e = (t[2 * R + 1] - a) / c, s = 5 * R, l = o[R], p = n * n, g = n * e, m = e * e;
		r[s] = p, r[s + 1] = g, r[s + 2] = m, r[s + 3] = n, r[s + 4] = e, h += l * p, f += l * g, u += l * m, d += l * n, y += l * e;
	}
	h /= s, f /= s, u /= s, d /= s, y /= s;
	const p = new Float64Array([
		h,
		f,
		u,
		d,
		y
	]), g = /* @__PURE__ */ new Float64Array(25);
	let m = 0, M = 0, x = 0, w = 0, b = 0, A = 0, k = 0, v = 0, F = 0, I = 0, N = 0;
	for (let R = 0; R < e; R++) {
		const t = 5 * R, n = r[t + 3], e = r[t + 4], s = r[t] - h, i = r[t + 1] - f, a = r[t + 2] - u, l = n - d, c = e - y, p = o[R], S = p * s, P = p * i, C = p * a, U = p * l, L = p * c;
		g[0] += S * s, g[1] += S * i, g[2] += S * a, g[3] += S * l, g[4] += S * c, g[5] += P * s, g[6] += P * i, g[7] += P * a, g[8] += P * l, g[9] += P * c, g[10] += C * s, g[11] += C * i, g[12] += C * a, g[13] += C * l, g[14] += C * c, g[15] += U * s, g[16] += U * i, g[17] += U * a, g[18] += U * l, g[19] += U * c, g[20] += L * s, g[21] += L * i, g[22] += L * a, g[23] += L * l, g[24] += L * c;
		const $ = 2 * n, q = 2 * e;
		m += p * ($ * $), M += p * ($ * e), x += p * $, w += p * (e * e + n * n), b += p * (n * q), A += p * e, k += p * n, v += p * (q * q), F += p * q, I += p, N += p;
	}
	const S = function(t, n) {
		const e = zc;
		if (!function(t, n, e) {
			for (let o = 0; o < 5; o++) for (let n = 0; n <= o; n++) {
				let r = 0;
				for (let t = 0; t < n; t++) r += e[5 * o + t] * e[5 * n + t];
				const s = t[5 * o + n] - r;
				if (o === n) {
					if (!(s > 0)) return !1;
					e[5 * o + n] = Math.sqrt(s);
				} else e[5 * o + n] = s / e[5 * n + n];
			}
			return !0;
		}(n, 0, e)) return null;
		const o = Tc, r = jc;
		for (let l = 0; l < 5; l++) {
			for (let n = 0; n < 5; n++) r[n] = t[5 * n + l];
			qc(e, r, 0, 5, r, 5);
			for (let t = 0; t < 5; t++) o[5 * t + l] = r[5 + t];
		}
		const s = Ec;
		for (let l = 0; l < 5; l++) qc(e, o, 5 * l, 5, s, 5 * l);
		for (let l = 0; l < 5; l++) for (let t = l + 1; t < 5; t++) {
			const n = .5 * (s[5 * l + t] + s[5 * t + l]);
			s[5 * l + t] = n, s[5 * t + l] = n;
		}
		const i = Bc;
		(function(t, n, e) {
			e.fill(0);
			for (let o = 0; o < 5; o++) e[5 * o + o] = 1;
			for (let o = 0; o < 100; o++) {
				let n = 0;
				for (let e = 0; e < 5; e++) for (let o = e + 1; o < 5; o++) n += t[5 * e + o] * t[5 * e + o];
				if (n < 1e-30) break;
				for (let o = 0; o < 5; o++) for (let n = o + 1; n < 5; n++) {
					const r = t[5 * o + n];
					if (Math.abs(r) < 1e-300) continue;
					const s = (t[5 * n + n] - t[5 * o + o]) / (2 * r), i = 0 === s ? 1 : (s > 0 ? 1 : -1) / (Math.abs(s) + Math.sqrt(s * s + 1)), a = 1 / Math.sqrt(i * i + 1), l = i * a;
					for (let e = 0; e < 5; e++) {
						const r = t[5 * e + o], s = t[5 * e + n];
						t[5 * e + o] = a * r - l * s, t[5 * e + n] = l * r + a * s;
					}
					for (let e = 0; e < 5; e++) {
						const r = t[5 * o + e], s = t[5 * n + e];
						t[5 * o + e] = a * r - l * s, t[5 * n + e] = l * r + a * s;
					}
					for (let t = 0; t < 5; t++) {
						const r = e[5 * t + o], s = e[5 * t + n];
						e[5 * t + o] = a * r - l * s, e[5 * t + n] = l * r + a * s;
					}
				}
			}
		})(s, 0, i);
		let a = 0;
		for (let l = 1; l < 5; l++) s[5 * l + l] < s[5 * a + a] && (a = l);
		for (let l = 0; l < 5; l++) r[l] = i[5 * l + a];
		return {
			theta: $c(e, r.subarray(0, 5), 5),
			mu: s[5 * a + a]
		};
	}(g, new Float64Array([
		m,
		M,
		0,
		x,
		0,
		M,
		w,
		b,
		A,
		k,
		0,
		b,
		v,
		0,
		F,
		x,
		A,
		0,
		I,
		0,
		0,
		k,
		F,
		0,
		N
	]));
	if (null === S) return null;
	const P = S.theta;
	let C = 0;
	for (let R = 0; R < 5; R++) C += p[R] * P[R];
	const U = function(t) {
		const [n, e, o, r, s, i] = [
			t[0],
			t[1],
			t[2],
			t[3],
			t[4],
			t[5]
		];
		if (!(e * e - 4 * n * o < 0)) return null;
		const a = 4 * n * o - e * e, l = (e * s - 2 * o * r) / a, c = (e * r - 2 * n * s) / a, h = i + .5 * (r * l + s * c);
		if (0 === h) return null;
		const f = .5 * Math.atan2(e, n - o), u = Math.sin(f), d = Math.cos(f), y = -h / (n * d * d + e * d * u + o * u * u), p = -h / (n * u * u - e * d * u + o * d * d);
		return y > 0 && p > 0 ? {
			cx: l,
			cy: c,
			r1: Math.sqrt(y),
			r2: Math.sqrt(p),
			angle: f
		} : null;
	}([
		P[0],
		P[1],
		P[2],
		P[3],
		P[4],
		-C
	]);
	if (null === U) return null;
	const L = U.r1 < U.r2;
	return {
		fit: {
			cx: i + c * U.cx,
			cy: a + c * U.cy,
			rx: (L ? U.r2 : U.r1) * c,
			ry: (L ? U.r1 : U.r2) * c,
			angle: Hc(L ? U.angle + Math.PI / 2 : U.angle),
			chi2: 1 / 0
		},
		residual: S.mu * c * c * s
	};
}
function Gc(t, n) {
	return Wc(t, n)?.fit ?? null;
}
function Zc(t) {
	t[2] = Math.max(Math.abs(t[2]), .001), t[3] = Math.max(Math.abs(t[3]), .001);
}
function Qc(t, n, e) {
	const o = t.length >> 1, r = Lc(n, o), s = /* @__PURE__ */ new Float64Array(4), i = /* @__PURE__ */ new Float64Array(5), a = {
		cx: 0,
		cy: 0,
		rx: 0,
		ry: 0,
		angle: 0,
		chi2: 0
	}, l = Oc([
		e.cx,
		e.cy,
		e.rx,
		e.ry,
		e.angle
	], 200, (n, e, l) => {
		a.cx = n[0], a.cy = n[1], a.rx = n[2], a.ry = n[3], a.angle = n[4];
		const c = Math.sin(a.angle), h = Math.cos(a.angle);
		e.fill(0), l.fill(0);
		let f = 0;
		for (let u = 0; u < o; u++) {
			const n = Kc(a, t[2 * u], t[2 * u + 1], s);
			if (!Number.isFinite(n)) return null;
			const o = s[1], d = s[2], y = s[3], p = Math.sin(o), g = Math.cos(o), m = a.rx * g, M = a.ry * p;
			i[0] = -(h * d - c * y), i[1] = -(c * d + h * y), i[2] = -d * g, i[3] = -y * p, i[4] = d * M - y * m;
			const x = r[u];
			f += x * n * n;
			for (let t = 0; t < 5; t++) {
				l[t] += x * i[t] * n;
				for (let n = 0; n < 5; n++) e[5 * t + n] += x * i[t] * i[n];
			}
		}
		return f;
	}, Zc);
	if (null === l) return null;
	const [c, h, f, u, d] = l.p, y = f < u;
	return {
		cx: c,
		cy: h,
		rx: y ? u : f,
		ry: y ? f : u,
		angle: Hc(y ? d + Math.PI / 2 : d),
		chi2: l.chi2
	};
}
function Yc(t, n, e) {
	return t.length >> 1 < 6 ? null : function(t, n, e, o) {
		if (t.length >> 1 < 6) return null;
		const r = [];
		if (null !== e && r.push(e), null !== o) for (let i = 0; i < 4; i++) r.push({
			cx: o.cx,
			cy: o.cy,
			rx: 1.02 * o.r,
			ry: .98 * o.r,
			angle: i * Math.PI / 4,
			chi2: 1 / 0
		});
		let s = null;
		for (const i of r) {
			const e = Qc(t, n, i);
			null !== e && (null === s || e.chi2 < s.chi2) && (s = e);
		}
		return s;
	}(t, n, Gc(t, n), e);
}
function _c(t, n, e, o, r, s, i, a = 1, l = 0) {
	const c = t - e, h = n - o, f = Math.abs(a * c + l * h) - (r - i), u = Math.abs(a * h - l * c) - (s - i), d = f > 0 ? f : 0, y = u > 0 ? u : 0;
	return Math.sqrt(d * d + y * y) + Math.min(Math.max(f, u), 0) - i;
}
function Vc(t, n, e) {
	const o = t.length >> 1, r = Math.cos(e.rotation), s = Math.sin(e.rotation);
	let i = 0;
	for (let a = 0; a < o; a++) {
		const o = _c(t[2 * a], t[2 * a + 1], e.cx, e.cy, e.hw, e.hh, e.r, r, s);
		i += Uc(n, a) * o * o;
	}
	return i;
}
function Jc(t, n, e, o = 0, r = !1) {
	const s = t.length >> 1;
	if (s < 8) return null;
	const i = Lc(n, s), a = Math.cos(o), l = Math.sin(o), c = new Float64Array(s), h = new Float64Array(s);
	let f = 1 / 0, u = -1 / 0, d = 1 / 0, y = -1 / 0;
	for (let B = 0; B < s; B++) {
		const n = t[2 * B], e = t[2 * B + 1];
		c[B] = a * n + l * e, h[B] = a * e - l * n, f = Math.min(f, c[B]), u = Math.max(u, c[B]), d = Math.min(d, h[B]), y = Math.max(y, h[B]);
	}
	const p = .5 * (u - f), g = .5 * (y - d);
	if (!(p >= 1e-6 && g >= 1e-6)) return null;
	const m = .5 * (f + u), M = .5 * (d + y), x = a * m - l * M, w = l * m + a * M, b = Math.min(p, g), A = function(t, n, e, o, r, s) {
		if (null !== s) return [Math.min(Math.max(s, 0), r)];
		const [i, a, l, c] = o;
		let h = 0;
		for (let p = 0; p < e.length; p++) e[p] > h && (h = e[p]);
		const f = 3 * Math.max(h, .05), u = [
			0,
			.1 * r,
			.25 * r,
			.5 * r,
			.8 * r,
			r
		], d = [], y = (t, n, e, o, r) => {
			let s = 0, i = 1 / 0, a = -1 / 0;
			for (let l = 0; l < t.length; l++) Math.abs(t[l] - n) > f || (s++, e[l] < i && (i = e[l]), e[l] > a && (a = e[l]));
			s >= 2 && d.push(i - o, r - a);
		};
		return y(n, l, t, i, a), y(n, c, t, i, a), y(t, i, n, l, c), y(t, a, n, l, c), d.length > 0 && (d.sort((t, n) => t - n), u.push(Math.min(Math.max(d[d.length >> 1], 0), r))), u;
	}(c, h, n, [
		f,
		u,
		d,
		y
	], b, e), k = null === e, v = k ? 4 : -1, F = r ? k ? 5 : 4 : -1, I = 4 + (k ? 1 : 0) + (r ? 1 : 0), N = 1e-6 * Math.max(b, 1), S = new Float64Array(7 * (2 * I + 1)), P = new Float64Array(I), C = new Float64Array(I), U = (t, n) => {
		const s = 7 * t;
		S[s] = n[0], S[s + 1] = n[1], S[s + 2] = n[2], S[s + 3] = n[3], S[s + 4] = k ? n[v] : e;
		const i = r ? n[F] : o;
		S[s + 5] = Math.cos(i), S[s + 6] = Math.sin(i);
	}, L = new Float64Array(I), R = (n, e, o) => {
		U(0, n);
		for (let t = 0; t < I; t++) P[t] = t === F ? 1e-6 : N, L.set(n), L[t] = n[t] + P[t], U(1 + 2 * t, L), L[t] = n[t] - P[t], U(2 + 2 * t, L);
		e.fill(0), o.fill(0);
		let r = 0;
		for (let a = 0; a < s; a++) {
			const s = t[2 * a], l = t[2 * a + 1], c = _c(s, l, n[0], n[1], n[2], n[3], S[4], S[5], S[6]);
			for (let t = 0; t < I; t++) {
				const n = 7 * (1 + 2 * t), e = n + 7, o = _c(s, l, S[n], S[n + 1], S[n + 2], S[n + 3], S[n + 4], S[n + 5], S[n + 6]), r = _c(s, l, S[e], S[e + 1], S[e + 2], S[e + 3], S[e + 4], S[e + 5], S[e + 6]);
				C[t] = (o - r) / (2 * P[t]);
			}
			const h = i[a];
			r += h * c * c;
			for (let t = 0; t < I; t++) {
				o[t] += h * C[t] * c;
				for (let n = 0; n < I; n++) e[t * I + n] += h * C[t] * C[n];
			}
		}
		return r;
	}, $ = (n) => {
		U(0, n);
		let e = 0;
		for (let o = 0; o < s; o++) {
			const r = _c(t[2 * o], t[2 * o + 1], n[0], n[1], n[2], n[3], S[4], S[5], S[6]);
			e += i[o] * r * r;
		}
		return e;
	}, q = (t) => {
		t[2] = Math.max(Math.abs(t[2]), .001), t[3] = Math.max(Math.abs(t[3]), .001), k && (t[v] = Math.min(Math.max(t[v], 0), Math.min(t[2], t[3])));
	};
	let z = null;
	for (const B of A) {
		const t = [
			x,
			w,
			p,
			g
		];
		k && t.push(B), r && t.push(o);
		const n = Oc(t, 100, R, q, $);
		null !== n && (null === z || n.chi2 < z.chi2) && (z = n);
	}
	if (null === z) return null;
	const T = z.p, E = {
		cx: T[0],
		cy: T[1],
		hw: T[2],
		hh: T[3],
		r: k ? T[v] : e,
		rotation: r ? T[F] : o
	};
	if (r) {
		for (; E.rotation > Math.PI / 4;) E.rotation -= Math.PI / 2, [E.hw, E.hh] = [E.hh, E.hw];
		for (; E.rotation <= -Math.PI / 4;) E.rotation += Math.PI / 2, [E.hw, E.hh] = [E.hh, E.hw];
	}
	return {
		...E,
		chi2: Vc(t, n, E)
	};
}
function th(t) {
	const n = Math.cos(t.rotation), e = Math.sin(t.rotation), { r: o } = t, r = -t.w / 2, s = t.w / 2, i = -t.h / 2, a = t.h / 2, l = (o, r) => t.cx + n * o - e * r, c = (o, r) => t.cy + e * o + n * r, h = (t, n, e, o) => ({
		line: !0,
		ax: l(t, n),
		ay: c(t, n),
		bx: l(e, o),
		by: c(e, o)
	}), f = (n, e, r) => ({
		line: !1,
		cx: l(n, e),
		cy: c(n, e),
		r: o,
		a: r + t.rotation
	});
	return [
		h(s, i + o, s, a - o),
		f(s - o, a - o, 0),
		h(s - o, a, r + o, a),
		f(r + o, a - o, Math.PI / 2),
		h(r, a - o, r, i + o),
		f(r + o, i + o, Math.PI),
		h(r + o, i, s - o, i),
		f(s - o, i + o, 3 * Math.PI / 2)
	].filter((t) => t.line ? Math.hypot(t.bx - t.ax, t.by - t.ay) > 1e-9 : t.r * Math.PI / 2 > 1e-9);
}
function nh(t, n, e) {
	if (t.line) e[0] = t.ax + (t.bx - t.ax) * n, e[1] = t.ay + (t.by - t.ay) * n;
	else {
		const o = t.a + n * Math.PI / 2;
		e[0] = t.cx + t.r * Math.cos(o), e[1] = t.cy + t.r * Math.sin(o);
	}
}
function eh(t, n, e) {
	if (t.line) {
		const o = t.bx - t.ax, r = t.by - t.ay, s = o * o + r * r;
		return s > 0 ? Math.min(Math.max(((n - t.ax) * o + (e - t.ay) * r) / s, 0), 1) : 0;
	}
	let o = Math.atan2(e - t.cy, n - t.cx) - t.a;
	for (; o < 0;) o += 2 * Math.PI;
	for (; o >= 2 * Math.PI;) o -= 2 * Math.PI;
	return o <= Math.PI / 2 ? o / (Math.PI / 2) : o < Math.PI / 2 + 3 * Math.PI / 4 ? 1 : 0;
}
function oh(t, n, e, o, r) {
	return t.line ? {
		type: "L",
		x: o,
		y: r
	} : {
		type: "A",
		rx: t.r,
		ry: t.r,
		rotation: 0,
		largeArc: !1,
		sweep: e > n,
		x: o,
		y: r
	};
}
function rh(t, n, e) {
	const o = /* @__PURE__ */ new Float64Array(2);
	let r = 1 / 0, s = 0, i = 0;
	for (let a = 0; a < t.length; a++) {
		const l = eh(t[a], n, e);
		nh(t[a], l, o);
		const c = Math.hypot(n - o[0], e - o[1]);
		c < r && (r = c, s = a, i = l);
	}
	return [s, i];
}
const sh = Math.PI / 180 * 120, ih = 2 * Math.PI;
function ah(t, n, e, o, r) {
	const s = t.length >> 1;
	let i = 0;
	for (let a = 0; a < s; a++) {
		const s = Math.hypot(t[2 * a] - e, t[2 * a + 1] - o) - r;
		i += Uc(n, a) * s * s;
	}
	return i;
}
function lh(t) {
	t[2] = Math.max(Math.abs(t[2]), 1e-6);
}
function ch(t, n) {
	const e = function(t, n) {
		const e = t.length >> 1;
		if (e < 3) return null;
		const o = Lc(n, e), [r, s, i] = function(t, n) {
			let e = 0, o = 0, r = 0;
			for (let s = 0; s < n.length; s++) e += n[s], o += t[2 * s] * n[s], r += t[2 * s + 1] * n[s];
			return [
				o / e,
				r / e,
				e
			];
		}(t, o);
		let a = 0, l = 0, c = 0, h = 0, f = 0, u = 0;
		for (let P = 0; P < e; P++) {
			const n = t[2 * P] - r, e = t[2 * P + 1] - s, i = n * n + e * e;
			a += o[P] * n * n, l += o[P] * e * e, c += o[P] * n * e, h += o[P] * n * i, f += o[P] * e * i, u += o[P] * i * i;
		}
		a /= i, l /= i, c /= i, h /= i, f /= i, u /= i;
		const d = a + l, y = a * l - c * c, p = u - d * d, g = 4 * d, m = -3 * d * d - u, M = p * d + 4 * y * d - h * h - f * f, x = h * (h * l - f * c) + f * (f * a - h * c) - p * y, w = m + m, b = g + g + g;
		let A = 0, k = x;
		for (let P = 0; P < 40; P++) {
			const t = M + A * (w + A * b);
			if (Math.abs(t) < 1e-300) break;
			const n = A - k / t;
			if (n === A || !Number.isFinite(n)) break;
			const e = x + n * (M + n * (m + n * g));
			if (Math.abs(e) >= Math.abs(k)) break;
			A = n, k = e;
		}
		const v = Math.max(A, 0), F = v * v - v * d + y;
		if (Math.abs(F) < 1e-300) return null;
		const I = (h * (l - v) - f * c) / F / 2, N = (f * (a - v) - h * c) / F / 2, S = Math.sqrt(I * I + N * N + d);
		return Number.isFinite(S) && S > 0 ? {
			cx: I + r,
			cy: N + s,
			r: S,
			chi2: ah(t, n, I + r, N + s, S)
		} : null;
	}(t, n);
	if (null === e) return null;
	const o = t.length >> 1, r = Lc(n, o), s = Oc([
		e.cx,
		e.cy,
		e.r
	], 100, (n, e, s) => {
		e.fill(0), s.fill(0);
		let i = 0;
		for (let a = 0; a < o; a++) {
			const o = t[2 * a] - n[0], l = t[2 * a + 1] - n[1], c = Math.hypot(o, l);
			if (c < 1e-12) continue;
			const h = c - n[2], f = -o / c, u = -l / c, d = r[a];
			i += d * h * h, s[0] += d * f * h, s[1] += d * u * h, s[2] -= d * h, e[0] += d * f * f, e[1] += d * f * u, e[2] -= d * f, e[3] += d * u * f, e[4] += d * u * u, e[5] -= d * u, e[6] -= d * f, e[7] -= d * u, e[8] += d;
		}
		return i;
	}, lh);
	if (null === s) return null;
	const i = {
		cx: s.p[0],
		cy: s.p[1],
		r: s.p[2],
		chi2: s.chi2
	};
	return i.chi2 <= e.chi2 ? i : e;
}
function hh(t, n, e, o) {
	const r = t.length >> 1;
	let s = 0, i = Math.atan2(t[1] - e, t[0] - n);
	const a = o ? r : r - 1;
	for (let l = 1; l <= a; l++) {
		const o = l % r, a = Math.atan2(t[2 * o + 1] - e, t[2 * o] - n);
		let c = a - i;
		c > Math.PI ? c -= ih : c < -Math.PI && (c += ih), s += c, i = a;
	}
	return s;
}
function fh(t, n, e, o, r, s, i) {
	const a = Math.ceil(Math.abs(r) / sh - 1e-9), l = a >= 1 ? a : 1, c = r > 0, h = Math.abs(r) / l > Math.PI, f = [];
	for (let u = 1; u <= l; u++) {
		const a = o + r * u / l, d = u === l ? s : t + e * Math.cos(a), y = u === l ? i : n + e * Math.sin(a);
		f.push({
			type: "A",
			rx: e,
			ry: e,
			rotation: 0,
			largeArc: h,
			sweep: c,
			x: d,
			y
		});
	}
	return f;
}
function uh(t) {
	let n = 0;
	for (let e = 1; e < t.length >> 1; e++) n = Math.max(n, Math.hypot(t[2 * e] - t[0], t[2 * e + 1] - t[1]));
	return n;
}
function dh(t) {
	return {
		cx: t.cx,
		cy: t.cy,
		rx: t.rx,
		ry: t.ry,
		angle: t.rotation,
		chi2: 0
	};
}
function yh(t, n, e, o) {
	switch (t.kind) {
		case "circle": {
			const r = Math.atan2(e - t.cy, n - t.cx);
			return fh(t.cx, t.cy, t.r, r, o ? ih : -ih, n, e);
		}
		case "ellipse": return function(t, n, e, o) {
			const r = dh(t), s = /* @__PURE__ */ new Float64Array(4);
			Kc(r, n, e, s);
			const i = s[1], a = o ? ih : -ih, l = Math.ceil(ih / sh - 1e-9), c = 180 * t.rotation / Math.PI, h = [];
			for (let f = 1; f <= l; f++) {
				let u = n, d = e;
				f < l && (Dc(r, i + a * f / l, s), u = s[0], d = s[1]), h.push({
					type: "A",
					rx: t.rx,
					ry: t.ry,
					rotation: c,
					largeArc: !1,
					sweep: o,
					x: u,
					y: d
				});
			}
			return h;
		}(t, n, e, o);
		case "rect": return function(t, n, e, o) {
			const r = th(t), s = r.length;
			if (0 === s) return [];
			const [i, a] = rh(r, n, e), l = /* @__PURE__ */ new Float64Array(2), c = [], h = o ? 1 : 0, f = o ? 0 : 1;
			Math.abs(a - h) > 1e-9 && (nh(r[i], h, l), c.push(oh(r[i], a, h, l[0], l[1])));
			for (let p = 1; p < s; p++) {
				const t = o ? (i + p) % s : (i + s - p) % s;
				nh(r[t], o ? 1 : 0, l), c.push(oh(r[t], o ? 0 : 1, o ? 1 : 0, l[0], l[1]));
			}
			var u, d, y;
			return c.push(oh(r[i], f, a, n, e)), Math.abs(a - f) <= 1e-9 && c.length > 1 && (c.pop(), c[c.length - 1] = (d = n, y = e, "Z" === (u = c[c.length - 1]).type ? u : {
				...u,
				x: d,
				y
			})), c;
		}(t, n, e, o);
	}
}
function ph(t, n, e, o, r, s, i, a, l) {
	let c = Math.abs(e), h = Math.abs(o);
	const f = .5 * (t - a), u = .5 * (n - l);
	if (f * f + u * u <= 1e-24 || c <= 1e-12 || h <= 1e-12) return {
		cx: t - c,
		cy: n,
		rx: c,
		ry: h,
		phi: r,
		theta1: 0,
		delta: 0
	};
	const d = Math.sin(r), y = Math.cos(r), p = y * f + d * u, g = -d * f + y * u, m = p * p / (c * c) + g * g / (h * h);
	if (m > 1) {
		const t = Math.sqrt(m);
		c *= t, h *= t;
	}
	const M = Math.max(c * c * h * h - c * c * g * g - h * h * p * p, 0), x = c * c * g * g + h * h * p * p;
	let w = x > 0 ? Math.sqrt(M / x) : 0;
	s === i && (w = -w);
	const b = w * c * g / h, A = -w * h * p / c, k = y * b - d * A + .5 * (t + a), v = d * b + y * A + .5 * (n + l), F = Math.atan2((g - A) / h, (p - b) / c);
	let I = Math.atan2((-g - A) / h, (-p - b) / c) - F;
	return !i && I > 0 ? I -= ih : i && I < 0 && (I += ih), {
		cx: k,
		cy: v,
		rx: c,
		ry: h,
		phi: r,
		theta1: F,
		delta: I
	};
}
function gh(t, n, e) {
	const o = Math.ceil(t);
	return o >= n ? Math.min(o, e) : n;
}
function mh(t, n, e, o, r, s) {
	const i = r - e, a = s - o, l = i * i + a * a;
	if (l <= 1e-24) return Math.hypot(t - e, n - o);
	const c = Math.min(Math.max(((t - e) * i + (n - o) * a) / l, 0), 1);
	return Math.hypot(t - e - i * c, n - o - a * c);
}
function Mh(t, n, e) {
	const o = n.length;
	if (o < 2) return 0;
	const r = new Float64Array(o + 1), s = new Float64Array(o + 1), i = new Float64Array(o + 1), a = new Float64Array(o + 1), l = new Float64Array(o + 1), c = new Float64Array(o + 1);
	for (let u = 0; u < o; u++) {
		const e = t[2 * u] - t[0], o = t[2 * u + 1] - t[1], h = n[u];
		r[u + 1] = r[u] + h, s[u + 1] = s[u] + e * h, i[u + 1] = i[u] + o * h, a[u + 1] = a[u] + e * e * h, l[u + 1] = l[u] + o * o * h, c[u + 1] = c[u] + e * o * h;
	}
	const h = (t, n) => {
		const e = n + 1, o = r[e] - r[t];
		if (!(o > 0)) return 0;
		const h = s[e] - s[t], f = i[e] - i[t], u = a[e] - a[t] - h * h / o, d = l[e] - l[t] - f * f / o, y = c[e] - c[t] - h * f / o, p = u - d, g = Math.sqrt(Math.max(p * p + 4 * y * y, 0));
		return Math.max(.5 * (u + d - g), 0);
	}, f = new Float64Array(o).fill(1 / 0);
	f[0] = 0;
	for (let u = 0; u < o - 1; u++) if (Number.isFinite(f[u])) for (let t = u + 1; t < o; t++) {
		const n = h(u, t), o = f[u] + .5 * n + 2 * e;
		if (o < f[t] && (f[t] = o), .5 * n > 4 * e * 2 * (t - u)) break;
	}
	return f[o - 1];
}
var xh = class {
	loX;
	loY;
	hiX;
	hiY;
	slack;
	best = null;
	constructor(t) {
		let n = 1 / 0, e = 1 / 0, o = -1 / 0, r = -1 / 0;
		for (let s = 0; s < t.length; s += 2) n = Math.min(n, t[s]), e = Math.min(e, t[s + 1]), o = Math.max(o, t[s]), r = Math.max(r, t[s + 1]);
		this.loX = n, this.loY = e, this.hiX = o, this.hiY = r, this.slack = 8 * Math.max(o - n, r - e, 1);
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
function wh(t, n, e) {
	const o = Math.abs(hh(t, n, e, !0));
	return o > 1.9 * Math.PI && o < 3 * Math.PI;
}
function bh(t, n, e, o, r) {
	const [s, i] = function(t, n, e) {
		switch (t.kind) {
			case "circle": {
				const o = Math.hypot(n - t.cx, e - t.cy);
				return o > 0 ? [t.cx + t.r * (n - t.cx) / o, t.cy + t.r * (e - t.cy) / o] : [t.cx + t.r, t.cy];
			}
			case "ellipse": {
				const o = dh(t), r = /* @__PURE__ */ new Float64Array(4);
				return Kc(o, n, e, r), Dc(o, r[1], r), [r[0], r[1]];
			}
			case "rect": return function(t, n, e) {
				const o = th(t);
				if (0 === o.length) return [t.cx, t.cy];
				const [r, s] = rh(o, n, e), i = /* @__PURE__ */ new Float64Array(2);
				return nh(o[r], s, i), [i[0], i[1]];
			}(t, n, e);
		}
	}(n, t.pts[0], t.pts[1]);
	return {
		x0: s,
		y0: i,
		segments: yh(n, s, i, r),
		closed: !0,
		params: o,
		chi2: e,
		primitive: n,
		cost: .5 * e + t.lambda * o
	};
}
function Ah(t, n, e) {
	if (null === n) return;
	const { pts: o } = t, r = function(t, n, e) {
		const o = t.length >> 1;
		if (e.chi2 > 4 * o) return null;
		if (!(Number.isFinite(e.r) && e.r <= 1e3 * Math.max(uh(t), 1))) return null;
		const r = hh(t, e.cx, e.cy, n);
		if (Math.abs(r) < .001) return null;
		const s = Math.atan2(t[1] - e.cy, t[0] - e.cx), i = n ? t[0] : t[2 * o - 2], a = n ? t[1] : t[2 * o - 1];
		return fh(e.cx, e.cy, e.r, s, r, i, a);
	}(o, t.closed, n);
	if (null === r) return;
	if (!t.closed) {
		const n = function(t, n, e, o, r) {
			if (0 === r.length) return 1 / 0;
			const s = function(t, n) {
				const e = t.length >> 1, o = n.length >> 1, r = new Float64Array(e);
				if (0 === o) return r.fill(1 / 0);
				const s = Math.min(Math.max(Math.floor(o / 8), 16), 512);
				let i = 0;
				for (let a = 0; a < e; a++) {
					const l = t[2 * a], c = t[2 * a + 1], h = e > 1 ? Math.floor(a * (o - 1) / (e - 1)) : 0, f = Math.max(h, Math.max(i - Math.floor(s / 2), 0)), u = Math.max(f - s, 0), d = Math.min(f + s, o - 1);
					let y = 1 / 0, p = i;
					for (let t = u; t <= d; t++) {
						const e = Math.hypot(l - n[2 * t], c - n[2 * t + 1]);
						e < y && (y = e, p = t);
					}
					i = p;
					let g = y;
					const m = n[2 * p], M = n[2 * p + 1];
					p > 0 && (g = Math.min(g, mh(l, c, n[2 * p - 2], n[2 * p - 1], m, M))), p + 1 < o && (g = Math.min(g, mh(l, c, m, M, n[2 * p + 2], n[2 * p + 3]))), r[a] = g;
				}
				return r;
			}(t, function(t, n, e, o) {
				const r = [t, n];
				let s = t, i = n;
				for (const a of e) {
					if ("L" === a.type) {
						const t = gh(Math.hypot(a.x - s, a.y - i) / o, 1, 4096);
						for (let n = 1; n <= t; n++) r.push(s + (a.x - s) * n / t, i + (a.y - i) * n / t);
					} else if ("C" === a.type || "Q" === a.type) {
						const t = "C" === a.type ? a.x1 : s + 2 / 3 * (a.x1 - s), n = "C" === a.type ? a.y1 : i + 2 / 3 * (a.y1 - i), e = "C" === a.type ? a.x2 : a.x + 2 / 3 * (a.x1 - a.x), l = "C" === a.type ? a.y2 : a.y + 2 / 3 * (a.y1 - a.y), c = gh((Math.hypot(t - s, n - i) + Math.hypot(e - t, l - n) + Math.hypot(a.x - e, a.y - l)) / o, 4, 4096);
						for (let o = 1; o <= c; o++) {
							const h = o / c, f = 1 - h, u = f * f * f, d = 3 * f * f * h, y = 3 * f * h * h, p = h * h * h;
							r.push(u * s + d * t + y * e + p * a.x, u * i + d * n + y * l + p * a.y);
						}
					} else {
						if ("A" !== a.type) continue;
						{
							const t = ph(s, i, a.rx, a.ry, a.rotation * Math.PI / 180, a.largeArc, a.sweep, a.x, a.y), n = gh(Math.abs(Math.max(t.rx, t.ry) * t.delta) / o, 2, 4096), e = Math.sin(t.phi), l = Math.cos(t.phi);
							for (let o = 1; o < n; o++) {
								const s = t.theta1 + t.delta * o / n, i = t.rx * Math.cos(s), a = t.ry * Math.sin(s);
								r.push(t.cx + l * i - e * a, t.cy + e * i + l * a);
							}
							r.push(a.x, a.y);
						}
					}
					s = a.x, i = a.y;
				}
				return r;
			}(e, o, r, .25));
			let i = 0;
			for (let a = 0; a < s.length; a++) i += s[a] * s[a] * Uc(n, a);
			return i;
		}(o, t.sigma, o[0], o[1], r), s = 5 * r.length;
		e.consider({
			x0: o[0],
			y0: o[1],
			segments: r,
			closed: !1,
			params: s,
			chi2: n,
			cost: .5 * n + t.lambda * s
		});
		return;
	}
	if (n.chi2 > t.gate || !wh(o, n.cx, n.cy)) return;
	const s = hh(o, n.cx, n.cy, !0), i = {
		kind: "circle",
		cx: n.cx,
		cy: n.cy,
		r: n.r
	};
	e.consider(bh(t, i, n.chi2, 3, s > 0));
}
function kh(t, n, e, o) {
	const r = t.length >> 1;
	if (r < 4 || n.length < r) return null;
	const s = {
		pts: t.length === 2 * r ? t : t.subarray(0, 2 * r),
		sigma: n.length === r ? n : n.subarray(0, r),
		closed: e,
		lambda: o.lambda,
		gate: o.tau * o.tau * r
	}, i = ch(s.pts, s.sigma), a = new xh(s.pts);
	if (Ah(s, i, a), e) {
		const t = function(t) {
			const n = t.length >> 1;
			let e = 0;
			for (let o = 0; o < n; o++) {
				const r = (o + 1) % n;
				e += t[2 * o] * t[2 * r + 1] - t[2 * r] * t[2 * o + 1];
			}
			return .5 * e;
		}(s.pts) >= 0;
		(function(t, n, e, o) {
			const { pts: r } = t, s = Math.max(uh(r), 1), i = function(t, n, e, o) {
				if (t.length >> 1 < 6) return null;
				const r = Wc(t, n);
				return null === r ? Yc(t, n, e) : .25 * r.residual > o ? null : Qc(t, n, r.fit) ?? Yc(t, n, e);
			}(r, t.sigma, n, t.gate);
			if (null === i) return;
			if (!(Number.isFinite(i.rx) && Number.isFinite(i.ry) && Number.isFinite(i.cx) && Number.isFinite(i.cy) && Math.max(i.rx, i.ry) <= 1e3 * s && i.chi2 <= t.gate && wh(r, i.cx, i.cy))) return;
			const a = {
				kind: "ellipse",
				cx: i.cx,
				cy: i.cy,
				rx: i.rx,
				ry: i.ry,
				rotation: i.angle
			};
			o.consider(bh(t, a, i.chi2, 5, e));
		})(s, i, t, a), function(t, n, e) {
			const { pts: o, sigma: r } = t, s = [[Jc(o, r, null), 6], [Jc(o, r, 0), 4]], i = function(t) {
				const n = function(t) {
					const n = t.length >> 1, e = Array.from({ length: n }, (t, n) => n);
					e.sort((n, e) => t[2 * n] - t[2 * e] || t[2 * n + 1] - t[2 * e + 1]);
					const o = new Int32Array(2 * n + 1);
					let r = 0;
					const s = (n, e, o) => (t[2 * e] - t[2 * n]) * (t[2 * o + 1] - t[2 * n + 1]) - (t[2 * e + 1] - t[2 * n + 1]) * (t[2 * o] - t[2 * n]);
					for (let c = 0; c < n; c++) {
						for (; r >= 2 && s(o[r - 2], o[r - 1], e[c]) <= 0;) r--;
						o[r++] = e[c];
					}
					const i = r + 1;
					for (let c = n - 2; c >= 0; c--) {
						for (; r >= i && s(o[r - 2], o[r - 1], e[c]) <= 0;) r--;
						o[r++] = e[c];
					}
					const a = Math.max(r - 1, 0), l = new Float64Array(2 * a);
					for (let c = 0; c < a; c++) l[2 * c] = t[2 * o[c]], l[2 * c + 1] = t[2 * o[c] + 1];
					return l;
				}(t), e = n.length >> 1;
				if (e < 3) return 0;
				const o = (t, o, r) => n[t % e * 2] * o + n[t % e * 2 + 1] * r;
				let r = 0, s = 0, i = 0, a = 1 / 0, l = 0;
				for (let c = 0; c < e; c++) {
					const t = n[(c + 1) % e * 2] - n[2 * c], h = n[(c + 1) % e * 2 + 1] - n[2 * c + 1], f = Math.hypot(t, h), u = t / f, d = h / f;
					if (0 === c) for (let n = 1; n < e; n++) o(n, u, d) > o(r, u, d) && (r = n), o(n, u, d) < o(s, u, d) && (s = n), o(n, -d, u) > o(i, -d, u) && (i = n);
					else {
						for (let t = 0; t < e && o(r + 1, u, d) > o(r, u, d); t++) r++;
						for (let t = 0; t < e && o(s + 1, u, d) < o(s, u, d); t++) s++;
						for (let t = 0; t < e && o(i + 1, -d, u) > o(i, -d, u); t++) i++;
					}
					const y = (o(r, u, d) - o(s, u, d)) * (o(i, -d, u) - o(c, -d, u));
					y < a && (a = y, l = Math.atan2(h, t));
				}
				for (; l > Math.PI / 4;) l -= Math.PI / 2;
				for (; l <= -Math.PI / 4;) l += Math.PI / 2;
				return l;
			}(o);
			0 !== i && s.push([Jc(o, r, null, i, !0), 6], [Jc(o, r, 0, i, !0), 4]);
			for (const [a, l] of s) {
				if (!(null !== a && a.chi2 <= t.gate && a.hw > 0 && a.hh > 0)) continue;
				const o = {
					kind: "rect",
					cx: a.cx,
					cy: a.cy,
					w: 2 * a.hw,
					h: 2 * a.hh,
					r: a.r,
					rotation: a.rotation
				}, r = l + (0 === a.rotation ? 0 : 1);
				e.consider(bh(t, o, a.chi2, r, n));
			}
		}(s, t, a);
	}
	if (null === a.best) return null;
	const l = function(t, n, e, o) {
		const r = t.length >> 1;
		if (!e || r < 2) return Mh(t, Lc(n, r), o);
		let s = 0, i = 0;
		for (let f = 0; f < r; f++) s += t[2 * f], i += t[2 * f + 1];
		s /= r, i /= r;
		let a = 0, l = -1 / 0;
		for (let f = 0; f < r; f++) {
			const n = Math.hypot(t[2 * f] - s, t[2 * f + 1] - i);
			n >= l && (l = n, a = f);
		}
		const c = new Float64Array(2 * (r + 1)), h = new Float64Array(r + 1);
		for (let f = 0; f <= r; f++) {
			const e = (a + f) % r;
			c[2 * f] = t[2 * e], c[2 * f + 1] = t[2 * e + 1], h[f] = Uc(n, e);
		}
		return Mh(c, h, o);
	}(s.pts, s.sigma, e, o.lambda);
	return a.best.cost < l ? a.best : null;
}
const vh = .5;
function Fh(t) {
	return t.alphamax <= .6666666676666666;
}
function Ih(t, n) {
	return Fh(n) ? t : t.map((t) => t < .2 ? .2 : t);
}
function Nh(t) {
	return t > 0 ? Math.max(1, Math.log(t / .1)) : 8.5;
}
function Sh(t, n, e, o, r, s) {
	const i = n.length >> 1, a = new Uint8Array(i);
	if (e && o) for (let h = 0; h + 1 < o.length; h++) {
		const n = o[h], e = o[h + 1];
		if (t[2 * n] === t[2 * e] || t[2 * n + 1] === t[2 * e + 1]) for (let t = n; t <= e && t < i; t++) a[t] = 1;
	}
	const l = new Array(i), c = i > 2 && n[0] === n[2 * (i - 1)] && n[1] === n[2 * (i - 1) + 1] ? i - 1 : i;
	for (let h = 0; h < i; h++) {
		const o = e && (n[2 * h] !== t[2 * h] || n[2 * h + 1] !== t[2 * h + 1]);
		let i = s ? s[h] : NaN;
		if (o && s && Number.isNaN(i)) {
			const t = s[(h - 1 + c) % c], n = s[(h + 1) % c];
			i = Math.max(t >= 0 ? t : 0, n >= 0 ? n : 0);
		}
		l[h] = o ? i > .1 ? i : .1 : i >= 0 ? i > vh ? i : vh : a[h] ? .06 : vh, r && 0 !== r[h % r.length] && (l[h] = vh);
	}
	return l;
}
function Ph(t) {
	return t ? 32 : 4;
}
function Ch(t) {
	const n = t.extent ?? 0;
	if (n <= 700) return t;
	const e = 700 / n, o = Math.round(t.reach * e * e), r = o < 6 ? 6 : o > t.reach ? t.reach : o;
	return r === t.reach ? t : {
		...t,
		reach: r
	};
}
function Uh(t) {
	return t ? 8 : 3;
}
function Lh(t) {
	return Math.max(0, t);
}
function Rh(t, n, e, o, r) {
	let s = -1;
	for (const { prim: i } of Nf(n, e, o, r)) {
		const e = [];
		if ($h(e, i, n), e.push({ type: "Z" }), !o.coverage) return e;
		if (s < 0 && (s = zl(t, o.coverage)), zl(e, o.coverage) <= s) return e;
	}
	return t;
}
function $h(t, n, e) {
	if ("ellipse" === n.kind) return void function(t, n, e) {
		const o = (e.length >> 1) - 1, r = Math.cos(n.angle), s = Math.sin(n.angle), i = ((t) => {
			const o = e[2 * t] - n.cx, i = e[2 * t + 1] - n.cy;
			return Math.atan2((-o * s + i * r) / n.ry, (o * r + i * s) / n.rx);
		})(0), a = (Pf(n, e, o) >= 0 ? 1 : -1) * Math.PI / 2, l = 4 / 3 * Math.tan(a / 4), [c, h] = Cf(n, i);
		t.push({
			type: "M",
			x: c,
			y: h
		});
		for (let f = 0; f < 4; f++) {
			const [e, o, r, s] = Cf(n, i + f * a), [u, d, y, p] = Cf(n, i + (f + 1) * a), g = 3 === f;
			t.push({
				type: "C",
				x1: e + l * r,
				y1: o + l * s,
				x2: u - l * y,
				y2: d - l * p,
				x: g ? c : u,
				y: g ? h : d
			});
		}
	}(t, n.ellipse, e);
	const [o, r] = Rf(n.circle, e[0], e[1]);
	t.push({
		type: "M",
		x: o,
		y: r
	}), function(t, n, e, o, r) {
		const s = Math.atan2(e - o.cy, n - o.cx), i = r.length >> 1 >> 2;
		let a = Math.atan2(r[2 * i + 1] - o.cy, r[2 * i] - o.cx) - s;
		for (; a <= -Math.PI;) a += 2 * Math.PI;
		for (; a > Math.PI;) a -= 2 * Math.PI;
		xf(t, o, s, a >= 0 ? 2 * Math.PI : -2 * Math.PI, n, e, n, e);
	}(t, o, r, n.circle, e);
}
const qh = 45;
function zh(t, n, e, o, r, s, i) {
	const a = (r - o + e) % e + 1;
	if (a < 4) return null;
	const l = new Float64Array(2 * a), c = new Float64Array(a);
	for (let p = 0; p < a; p++) {
		const r = (o + p) % e;
		l[2 * p] = t[2 * r], l[2 * p + 1] = t[2 * r + 1], c[p] = n[r];
	}
	const h = ch(l, c);
	if (null === h || h.chi2 > i * i * (a - 3)) return null;
	let f = h.cy - t[2 * s + 1], u = t[2 * s] - h.cx;
	const d = Math.hypot(f, u);
	if (d < 1e-12) return null;
	const y = f * (l[2 * a - 2] - l[0]) + u * (l[2 * a - 1] - l[1]) < 0 ? -1 : 1;
	return f *= y / d, u *= y / d, {
		x: f,
		y: u
	};
}
function Th(t, n, e, o, r, s) {
	const i = e - t, a = o - n, l = r - e, c = s - o;
	return 180 * Math.atan2(Math.abs(i * c - a * l), i * l + a * c) / Math.PI;
}
const Eh = 1, Bh = Math.PI / 6, jh = 3;
function Oh(t, n, e, o, r) {
	const s = t[2 * n], i = t[2 * n + 1], a = t[2 * e], l = t[2 * e + 1], c = (e - n + o) % o, h = [];
	for (let f = 0; f <= c; f++) {
		const e = (n + f) % o, c = t[2 * e], u = t[2 * e + 1];
		r && (Math.hypot(c - s, u - i) <= Eh || Math.hypot(c - a, u - l) <= Eh) || h.push(e);
	}
	return h;
}
function Dh(t, n, e, o, r) {
	const s = t[2 * e], i = t[2 * e + 1], a = t[2 * o], l = t[2 * o + 1];
	let c = Oh(t, e, o, r, !0);
	if (c.length < jh && (c = Oh(t, e, o, r, !1)), c.length < 2) return null;
	let h = 0, f = 0, u = 0;
	for (const x of c) {
		const e = 1 / (n[x] * n[x]);
		h += e, f += e * t[2 * x], u += e * t[2 * x + 1];
	}
	f /= h, u /= h;
	let d = 0, y = 0, p = 0;
	for (const x of c) {
		const e = 1 / (n[x] * n[x]), o = t[2 * x] - f, r = t[2 * x + 1] - u;
		d += e * o * o, y += e * o * r, p += e * r * r;
	}
	const g = .5 * Math.atan2(2 * y, d - p);
	let m = Math.cos(g), M = Math.sin(g);
	return m * (a - s) + M * (l - i) < 0 && (m = -m, M = -M), {
		cx: f,
		cy: u,
		dx: m,
		dy: M
	};
}
function Kh(t, n, e, o, r) {
	return !(n && !Oh(t, e, o, r, !1).every((t) => !n[t])) || Oh(t, e, o, r, !0).filter((t) => !n[t]).length >= jh;
}
const Hh = .1, Xh = 12;
function Wh({ patch: t, notch: n }, [e, o, r, s], i) {
	const a = t.unit ?? 1, l = ([t, n]) => {
		const e = Xh / (Math.hypot(t - i[0], n - i[1]) || 1);
		return [i[0] + (t - i[0]) * e, i[1] + (n - i[1]) * e];
	}, c = (n) => Tl(n.map(([t, n], e) => ({
		type: 0 === e ? "M" : "L",
		x: t,
		y: n
	})), t), h = c([
		l(e),
		i,
		l(s)
	]), f = c([
		l(e),
		o,
		r,
		l(s)
	]), u = [
		o,
		i,
		r
	], d = t.x0 + t.w, y = t.y0 + t.h;
	let p = 0;
	for (let g = Math.floor(t.y0 / a); g * a < y; g++) for (let e = Math.floor(t.x0 / a); e * a < d; e++) {
		if (Zh(u, e + .5, g + .5) > Gh) continue;
		let o = 0, r = 0;
		for (let s = Math.max(g * a, t.y0); s < Math.min((g + 1) * a, y); s++) for (let i = Math.max(e * a, t.x0); i < Math.min((e + 1) * a, d); i++) {
			const e = (s - t.y0) * t.w + i - t.x0, a = n ? 1 - t.data[e] : t.data[e];
			o += h[e] - a, r += f[e] - a;
		}
		p += Math.abs(o) - Math.abs(r);
	}
	return p / (a * a);
}
const Gh = 1.5;
function Zh(t, n, e) {
	let o = 1 / 0, r = 0, s = !0;
	for (let i = 0; i < 3; i++) {
		const [a, l] = t[i], [c, h] = t[(i + 1) % 3], f = c - a, u = h - l, d = f * f + u * u, y = d > 0 ? Math.max(0, Math.min(1, ((n - a) * f + (e - l) * u) / d)) : 0;
		o = Math.min(o, Math.hypot(n - a - y * f, e - l - y * u));
		const p = Math.sign(f * (e - l) - u * (n - a));
		0 !== p && (0 === r ? r = p : p !== r && (s = !1));
	}
	return s ? 0 : o;
}
function Qh(t, n, e, o, r, s, i, a) {
	const l = e[s], c = e[(s - 1 + r) % r], h = e[(s + 1) % r], f = Dh(t, n, c, l, o), u = Dh(t, n, l, h, o);
	if (!f || !u) return a;
	const d = f.dx * u.dy - f.dy * u.dx;
	if (Math.abs(d) < 1e-6) return a;
	const y = ((u.cx - f.cx) * u.dy - (u.cy - f.cy) * u.dx) / d, p = f.cx + f.dx * y, g = f.cy + f.dy * y, m = Math.atan2(Math.abs(d), f.dx * u.dx + f.dy * u.dy), M = m >= Bh ? .5 + Math.min(3, Eh / Math.max(.2, Math.sin(.5 * (Math.PI - m)))) : .5, x = [t[2 * l], t[2 * l + 1]];
	return Math.hypot(p - x[0], g - x[1]) > M || i(h, c, x, [p, g]) ? a : [p, g];
}
function Yh(t, n, e, o, r, s, i) {
	const { pts: a, sig: l } = eu(t, n, e[s], e[i], o), c = [];
	for (let h = (s + 1) % r; h !== i; h = (h + 1) % r) c.push((e[h] - e[s] + o) % o);
	return {
		pts: a,
		sig: l,
		splits: c
	};
}
function _h(t, n, e, o, r, s, i, a) {
	const l = (n.length >> 1) - 1;
	if (l <= 0) return;
	if (1 === l) return t.push({
		type: "L",
		x: n[2],
		y: n[3]
	}), void (a && (a[0] += 2 * i.lambda));
	const c = [0];
	for (const h of Vh(n, e, o, r, s, i, c)) ff(t, n, h);
	a && (a[0] += c[0]);
}
function Vh(t, n, e, o, r, s, i, a = !1) {
	const l = (t.length >> 1) - 1;
	if (l <= 1) return 1 === l ? [{
		a: 0,
		b: 1,
		kind: "line"
	}] : [];
	const c = function(t, n, e, o) {
		const r = new Uint8Array(e + 1);
		r[0] = 1, r[e] = 1;
		for (const y of n) y > 0 && y < e && (r[y] = 1);
		const s = [];
		for (let y = 0; y <= e; y++) r[y] && s.push(y);
		const i = function(t, n) {
			const e = [];
			if (n < 3) return e;
			let o = 0;
			for (let r = 1; r < n; r++) {
				const n = t[2 * r] - t[2 * (r - 1)], s = t[2 * r + 1] - t[2 * (r - 1) + 1], i = t[2 * (r + 1)] - t[2 * r], a = n * (t[2 * (r + 1) + 1] - t[2 * r + 1]) - s * i, l = a > 1e-9 ? 1 : a < -1e-9 ? -1 : 0;
				0 !== l && 0 !== o && l !== o && e.push(r), 0 !== l && (o = l);
			}
			return e;
		}(t, e), a = new Uint8Array(e + 1);
		let l = 0, c = 0;
		for (let y = 0; y + 1 < s.length; y++) {
			const t = s[y], n = s[y + 1];
			for (; c < i.length && i[c] <= t;) c++;
			if (!(n - t < o)) {
				for (; c < i.length && i[c] < n;) a[i[c++]] = 1;
				for (let e = t + o; e < n; e += o) a[e] = 1;
			}
		}
		for (let y = 0; y <= e; y++) l += a[y];
		const h = Math.min(1, Math.max(0, tf - s.length) / l);
		let f = 0, u = 0;
		for (let y = 0; y <= e; y++) a[y] && (u++, (Math.floor(u * h) > Math.floor((u - 1) * h) || y - f >= nf * o) && (r[y] = 1)), r[y] && (f = y);
		const d = [];
		for (let y = 0; y <= e; y++) r[y] && d.push(y);
		return d;
	}(t, e, l, s.stride), h = c.length - 1, f = new Array(h + 1);
	f[0] = o, f[h] = r;
	for (let g = 1; g < h; g++) f[g] = Vf(t, c[g]);
	const u = new Float64Array(h + 1).fill(1 / 0);
	u[0] = 0;
	const d = new Int32Array(h + 1).fill(-1), y = new Array(h + 1).fill(null);
	for (let g = 0; g < h; g++) {
		if (u[g] === 1 / 0) continue;
		const e = f[g];
		let o = 0;
		const r = Math.min(h, g + s.reach);
		for (let i = g + 1; i <= r; i++) {
			const r = af(t, n, c[g], c[i], e, f[i], s, i === g + 1);
			if (r < ef) {
				const t = u[g] + r;
				t < u[i] && (u[i] = t, d[i] = g, y[i] = "arc" === sf ? {
					a: c[g],
					b: c[i],
					kind: "arc",
					circle: of
				} : "cubic" === sf ? {
					a: c[g],
					b: c[i],
					kind: "cubic",
					cubic: rf
				} : {
					a: c[g],
					b: c[i],
					kind: "line"
				}), o = 0;
			} else if (++o >= Jh) break;
		}
	}
	const p = [];
	for (let g = h; g > 0; g = d[g]) {
		const t = y[g];
		if (null === t || d[g] < 0) break;
		p.push(t);
	}
	if (p.reverse(), i && (i[0] = u[h]), function(t, n, e, o) {
		for (let r = 0; r < lf; r++) {
			let r = !1, s = 0;
			for (; s < e.length - 1;) {
				const i = e[s], a = e[s + 1];
				if ("line" !== i.kind && "line" !== a.kind) {
					const l = Jf(t, i.a), c = tu(t, a.b), h = gf(t, i.a, a.b, l, c), f = pf(t, n, i.a, a.b, h, o), u = (i.kind, 6 + (a.kind, 6)), d = cf(t, n, i, o) + cf(t, n, a, o), y = .5 * f.chi2 + 6 * o.lambda, p = .5 * d + o.lambda * u;
					if (f.worst <= 1 && y < p) {
						e.splice(s, 2, {
							a: i.a,
							b: a.b,
							kind: "cubic",
							cubic: h
						}), r = !0;
						continue;
					}
				} else if ("line" === i.kind && "line" === a.kind) {
					const l = df(t, n, i.a, a.b, o), c = cf(t, n, i, o) + cf(t, n, a, o);
					if (l.worst <= 1 && .5 * l.chi2 + 2 * o.lambda < .5 * c + 2 * o.lambda * 2) {
						e.splice(s, 2, {
							a: i.a,
							b: a.b,
							kind: "line"
						}), r = !0;
						continue;
					}
				}
				s++;
			}
			if (!r) break;
		}
	}(t, n, p, s), !Fh(s) && p.length > 1) {
		const e = function(t, n, e, o) {
			const r = n.map((t) => t >= vh ? 1 / 0 : t);
			let s = 0, i = 0;
			for (const h of e) {
				s += cf(t, r, h, o);
				for (let t = h.a + 1; t < h.b; t++) n[t] < vh && i++;
			}
			if (i < uu) return o.tau;
			const a = o.tau * Math.max(fu, Math.min(1, hu * Math.sqrt(s / i))), l = n.map((t) => t >= vh ? t : 1 / 0);
			let c = 0;
			for (const h of e) {
				const n = hf(t, l, h, o).worst * o.tau;
				n > c && (c = n);
			}
			return Math.max(a, Math.min(c, o.tau));
		}(t, n, p, s), o = function(t, n, e, o, r, s) {
			const i = e.length;
			if (i < 2) return null;
			const a = r.lambda, l = function(t) {
				const n = t.length >> 1, e = new Float64Array(n);
				for (let o = 1; o < n; o++) {
					const n = t[2 * o] - t[2 * (o - 1)], r = t[2 * o + 1] - t[2 * (o - 1) + 1];
					e[o] = e[o - 1] + Math.sqrt(n * n + r * r);
				}
				return e;
			}(t), c = [e[0].a];
			for (const D of e) c.push(D.b);
			const h = c.slice(), f = [], u = [];
			for (let D = 0; D <= i; D++) {
				const n = D > 0 ? Fu(t, e[D - 1]) : o ? Fu(t, e[i - 1]) : null, r = (D < i ? vu(t, e[D]) : o ? vu(t, e[0]) : null) ?? n, s = n ?? r, a = o || D > 0 && D < i, l = ku(r[0] + s[0], r[1] + s[1]) ?? r;
				f.push(a ? l : s), u.push(a ? l : r);
			}
			const d = new Array(c.length).fill(0);
			o || (d[0] = 1, d[i] = 1);
			const y = (t) => {
				d[t] = 1, !o || 0 !== t && t !== c.length - 1 || (d[0] = 1, d[c.length - 1] = 1);
			}, p = (n, e) => {
				const o = Math.hypot(t[2 * e] - t[2 * n], t[2 * e + 1] - t[2 * n + 1]);
				return {
					kind: "cubic",
					cubic: Su(t, n, e),
					u: Cu(l, n, e),
					armS: o / 3,
					armE: o / 3,
					chi2: 1 / 0,
					worst: 1 / 0,
					touched: !0
				};
			};
			let g = [];
			for (let D = 0; D < i; D++) g.push(p(c[D], c[D + 1]));
			const m = (n) => ku(t[2 * n.b] - t[2 * n.a], t[2 * n.b + 1] - t[2 * n.a + 1]), M = Math.cos(pu * Math.PI / 180), x = (e, o) => {
				if (!e) return !1;
				if ("arc" === e.kind && e.circle) return yf(t, n, o.a, o.b, e.circle, r).worst <= 1;
				if ("line" !== e.kind || 3 * (e.b - e.a) < o.b - o.a) return !1;
				const s = m(e), i = m(o);
				return !s || !i || s[0] * i[0] + s[1] * i[1] < M;
			};
			for (let D = 0; D < i; D++) {
				const a = e[D];
				if (hf(t, n, a, s).worst > 1) {
					g[D].kind = "fixed", g[D].seg = a;
					continue;
				}
				if ("arc" === a.kind && a.circle) {
					if (yf(t, n, a.a, a.b, a.circle, r).worst > 1) continue;
					g[D].kind = "arc", g[D].seg = a;
					continue;
				}
				if ("line" !== a.kind || a.b - a.a < 2) continue;
				if (df(t, n, a.a, a.b, r).worst > 1) continue;
				const l = D > 0 ? e[D - 1] : o ? e[i - 1] : void 0, c = D + 1 < i ? e[D + 1] : o ? e[0] : void 0;
				if (x(l, a) || x(c, a)) continue;
				const h = mf(t, a.a, a.b), f = df(t, n, a.a, a.b, r).chi2;
				h && f > a.b - a.a - 1 && 4 * yf(t, n, a.a, a.b, h, r).chi2 < f || (g[D].kind = "line");
			}
			const w = (n) => "line" === g[n].kind ? m(e[n]) : vu(t, e[n]), b = (n) => "line" === g[n].kind ? m(e[n]) : Fu(t, e[n]), A = (t, n) => !t || !n || t[0] * n[0] + t[1] * n[1] < M;
			for (let D = 0; D < i; D++) {
				if ("arc" !== g[D].kind) continue;
				const n = D > 0 ? D - 1 : o ? i - 1 : -1, r = D + 1 < i ? D + 1 : o ? 0 : -1, s = n >= 0 && n !== D && "cubic" !== g[n].kind && A(b(n), vu(t, e[D])), a = r >= 0 && r !== D && "cubic" !== g[r].kind && A(Fu(t, e[D]), w(r));
				(s || a) && (g[D].kind = "cubic", g[D].seg = void 0);
			}
			const k = [];
			for (let D = 0; D < i; D++) "arc" === e[D].kind && e[D].circle && "cubic" === g[D].kind && k.push(D);
			for (let D = k.length - 1; D >= 0; D--) {
				const n = k[D], o = e[n].circle;
				if (!o) continue;
				const r = c[n], s = c[n + 1], i = [];
				let a = 0, l = Math.atan2(t[2 * r + 1] - o.cy, t[2 * r] - o.cx);
				for (let e = r; e <= s; e++) {
					const n = Math.atan2(t[2 * e + 1] - o.cy, t[2 * e] - o.cx);
					let s = n - l;
					s > Math.PI && (s -= 2 * Math.PI), s < -Math.PI && (s += 2 * Math.PI), a += e > r ? s : 0, i.push(a), l = n;
				}
				const h = Math.ceil(Math.abs(a) / xu - 1e-9);
				let y = n;
				for (let e = 1; e < h; e++) {
					const n = a * e / h;
					let l = r + 1;
					for (; l < s - 1 && Math.abs(i[l - r]) < Math.abs(n);) l++;
					if (l <= c[y] || l >= s) continue;
					const m = ku(-(t[2 * l + 1] - o.cy), t[2 * l] - o.cx) ?? Vf(t, l), M = Vf(t, l), x = m[0] * M[0] + m[1] * M[1] < 0 ? [-m[0], -m[1]] : m;
					c.splice(y + 1, 0, l), d.splice(y + 1, 0, 0), f.splice(y + 1, 0, x), u.splice(y + 1, 0, x), g.splice(y, 1, p(c[y], l), p(l, c[y + 2])), y++;
				}
			}
			const v = () => {
				const t = g.length;
				for (let n = 1; n < t; n++) "cubic" !== g[n - 1].kind && "cubic" !== g[n].kind && y(n);
				o && t > 1 && "cubic" !== g[0].kind && "cubic" !== g[t - 1].kind && y(0);
			};
			v();
			const F = (e) => {
				const o = g[e];
				if ("cubic" !== o.kind) return;
				const r = u[e], s = f[e + 1], i = Pu(t, n, c[e], c[e + 1], o.u, r, s);
				o.cubic = i, o.armS = Math.hypot(i.c1x - i.p0x, i.c1y - i.p0y), o.armE = Math.hypot(i.c2x - i.p3x, i.c2y - i.p3y);
			}, I = (n) => {
				const e = g[n];
				if ("cubic" !== e.kind || e.u.length <= 2) return;
				const o = Uu(t, c[n], e.cubic, e.u);
				o && (e.u = o);
			}, N = (e) => {
				const o = g[e], s = c[e], i = c[e + 1];
				if ("fixed" === o.kind) return o.chi2 = o.seg ? cf(t, n, o.seg, r) : 0, void (o.worst = 0);
				const a = "line" === o.kind ? df(t, n, s, i, r) : "arc" === o.kind && o.seg?.circle ? yf(t, n, s, i, o.seg.circle, r) : pf(t, n, s, i, o.cubic, r);
				o.chi2 = a.chi2, o.worst = a.worst, "cubic" !== o.kind || Ru(t, n, s, i, o.cubic, o.u, r) || (o.worst = 1 / 0);
			}, S = (e, r) => {
				const s = g.length, i = new Int32Array(s), a = new Int32Array(s);
				let l = 0;
				for (let t = e; t <= r; t++) t > e && d[t] && l++, i[t] = l, l++, a[t] = l;
				let h = l + 1;
				const y = 0 === e && r === s - 1;
				let p = !1;
				if (y && o && !d[0] && (a[s - 1] = 0, h = l, p = !0), p && h < 2) return;
				const m = new Float64Array(h), M = new Float64Array(h);
				for (let t = e; t <= r; t++) m[i[t]] = u[t][0], M[i[t]] = u[t][1], m[a[t]] = f[t + 1][0], M[a[t]] = f[t + 1][1];
				const x = new Float64Array(h), w = new Float64Array(h), b = new Float64Array(h), A = new Float64Array(h), k = new Float64Array(h), v = new Float64Array(h), F = new Float64Array(h);
				let I, N = 0;
				if (!y) {
					const t = (t) => !d[t] && (o || t > 0 && t < s);
					t(e) && (k[i[e]] += 1, v[i[e]] += u[e][0], F[i[e]] += u[e][1]), t(r + 1) && (k[a[r]] += 1, v[a[r]] += f[r + 1][0], F[a[r]] += f[r + 1][1]);
				}
				for (let o = e; o <= r; o++) {
					const e = g[o], r = c[o], s = c[o + 1], l = i[o], h = a[o];
					if ("cubic" !== e.kind) {
						const n = "line" === e.kind ? ku(t[2 * s] - t[2 * r], t[2 * s + 1] - t[2 * r + 1]) : e.seg ? vu(t, e.seg) : u[o], i = "line" === e.kind ? n : e.seg ? Fu(t, e.seg) : f[o + 1];
						n && i && (k[l] += 1, v[l] += n[0], F[l] += n[1], k[h] += 1, v[h] += i[0], F[h] += i[1]);
						continue;
					}
					const d = t[2 * r], y = t[2 * r + 1], p = t[2 * s], m = t[2 * s + 1];
					let M = 0, I = 0, S = 0, P = 0, C = 0, U = 0, L = 0;
					for (let o = r + 1; o < s; o++) {
						const s = e.u[o - r], i = 1 - s, a = i * i * i, l = 3 * i * i * s, c = 3 * i * s * s, h = s * s * s, f = 1 / (n[o] * n[o]), u = t[2 * o] - (a + l) * d - (c + h) * p, g = t[2 * o + 1] - (a + l) * y - (c + h) * m, x = l * e.armS, w = -c * e.armE;
						M += f * x * x, I += f * w * w, S += f * x * w, P += f * x * u, C += f * x * g, U += f * w * u, L += f * w * g;
					}
					x[l] += M, x[h] += I, b[l] += P, A[l] += C, b[h] += U, A[h] += L, h === l + 1 ? w[l] += S : N += S;
				}
				for (let t = 0; t < h; t++) if (k[t] > 0) {
					const n = yu * (x[t] + 1);
					m[t] = v[t] / k[t], M[t] = F[t] / k[t], x[t] += n, b[t] += n * m[t], A[t] += n * M[t];
				} else {
					const n = du * x[t] + 1e-9;
					x[t] += n, b[t] += n * m[t], A[t] += n * M[t];
				}
				if (p) if (2 === h) {
					const t = w[0] + N, n = x[0] * x[1] - t * t;
					I = Math.abs(n) > 1e-300 ? [Float64Array.of((b[0] * x[1] - t * b[1]) / n, (x[0] * b[1] - t * b[0]) / n), Float64Array.of((A[0] * x[1] - t * A[1]) / n, (x[0] * A[1] - t * A[0]) / n)] : null;
				} else I = function(t, n, e, o, r) {
					const s = t.length, i = -t[0], a = Float64Array.from(t);
					a[0] = t[0] - i, a[s - 1] = t[s - 1] - e * e / i;
					const l = Lu(a, n, o, r), c = new Float64Array(s);
					c[0] = i, c[s - 1] = e;
					const h = Lu(a, n, c, c);
					if (!l || !h) return null;
					const f = h[0], u = 1 + f[0] + e * f[s - 1] / i;
					if (!(Math.abs(u) > 1e-300)) return null;
					const d = (l[0][0] + e * l[0][s - 1] / i) / u, y = (l[1][0] + e * l[1][s - 1] / i) / u;
					for (let p = 0; p < s; p++) l[0][p] -= d * f[p], l[1][p] -= y * f[p];
					return l;
				}(x, w, N, b, A);
				else I = Lu(x, w, b, A);
				if (!I) return;
				const S = new Array(h), P = new Float64Array(h);
				for (let t = 0; t < h; t++) {
					const n = I[0][t], e = I[1][t], o = Math.hypot(n, e);
					o > 1e-9 && Number.isFinite(o) && n * m[t] + e * M[t] > 0 ? (S[t] = [n / o, e / o], P[t] = k[t] > 0 ? 1 : o) : (S[t] = ku(m[t], M[t]) ?? [1, 0], P[t] = 1);
				}
				for (let t = e; t <= r; t++) u[t] = S[i[t]], f[t + 1] = S[a[t]], g[t].armS *= P[i[t]], g[t].armE *= P[a[t]];
				p && (f[0] = u[0], u[s] = f[s]);
			}, P = (t, n) => {
				for (let e = 0; e < ou; e++) {
					S(t, n);
					for (let e = t; e <= n; e++) F(e);
					for (let e = t; e <= n; e++) I(e);
					for (let e = t; e <= n; e++) F(e);
				}
				for (let e = t; e <= n; e++) N(e), g[e].touched = !1;
			}, C = () => P(0, g.length - 1), U = () => {
				const t = g.length;
				let n = 0;
				for (; n < t;) {
					if (!g[n].touched) {
						n++;
						continue;
					}
					const e = Math.max(0, n - ru);
					let o = Math.min(t - 1, n + ru);
					for (let r = n + 1; r < t && r <= o + ru; r++) g[r].touched && (o = Math.min(t - 1, r + ru));
					P(e, o), n = o + 1;
				}
			}, L = () => g.some((t) => t.worst > 1), R = (e, o = 2) => {
				const s = g[e], i = c[e], a = c[e + 1];
				let l = -1, h = -1;
				for (let c = i + o; c <= a - o; c++) {
					const [e, o] = Nu(s.cubic, s.u[c - i]), a = Math.hypot(e - t[2 * c], o - t[2 * c + 1]) / uf(n, c, r);
					a > h && (h = a, l = c);
				}
				if (l < 0 || !(n[l] > vh)) return l;
				for (let t = 1; t <= iu; t++) for (const e of [l - t, l + t]) if (e >= i + o && e <= a - o && n[e] <= vh) return e;
				return l;
			}, $ = (n, e) => {
				const o = g[n], r = Iu(o.cubic, o.u[e - c[n]]) ?? Vf(t, e);
				c.splice(n + 1, 0, e), d.splice(n + 1, 0, 0), f.splice(n + 1, 0, r), u.splice(n + 1, 0, r), g.splice(n, 1, p(c[n], e), p(e, c[n + 2]));
			}, q = (e, o, s) => {
				const i = s.map((e) => ({
					...p(e.a, e.b),
					kind: "fixed",
					seg: e,
					chi2: cf(t, n, e, r),
					worst: 0
				})), a = s.slice(0, -1).map((t) => t.b);
				c.splice(e + 1, o - e - 1, ...a), d.splice(e + 1, o - e - 1, ...a.map(() => 1)), f.splice(e + 1, o - e - 1, ...s.slice(0, -1).map((n) => Fu(t, n))), u.splice(e + 1, o - e - 1, ...s.slice(1).map((n) => vu(t, n))), g.splice(e, o - e, ...i), y(e), y(e + s.length), u[e] = vu(t, s[0]), f[e + s.length] = Fu(t, s[s.length - 1]);
			}, z = (t) => {
				const n = c[t], o = c[t + 1];
				let r = n, s = o;
				for (const e of h) if (e <= n && (r = e), e >= o) {
					s = e;
					break;
				}
				const i = c.indexOf(r), a = c.indexOf(s, i), l = e.filter((t) => t.a >= r && t.b <= s);
				return i < 0 || a <= i || 0 === l.length ? -1 : (q(i, a, l), i);
			};
			C();
			for (let D = 0; D < su && L(); D++) {
				let t = !1;
				for (let n = g.length - 1; n >= 0; n--) {
					const e = g[n];
					if (e.worst <= 1 || "cubic" !== e.kind || c[n + 1] - c[n] < Mu) continue;
					const o = R(n);
					o < 0 || ($(n, o), t = !0);
				}
				if (!t) break;
				U();
			}
			for (let D = 0; D < au && L(); D++) {
				let e = !1;
				for (let o = g.length - 1; o >= 0; o--) {
					const s = g[o];
					if (s.worst <= 1 || "cubic" !== s.kind) continue;
					e = !0;
					const i = c[o], a = c[o + 1], l = a - i < Mu && (n[i] >= vh || n[a] >= vh), h = o > 0 && !d[o] && "cubic" === g[o - 1].kind, m = o + 1 < g.length && !d[o + 1] && "cubic" === g[o + 1].kind;
					if (l && (h || m)) {
						const t = h && (!m || c[o] - c[o - 1] >= c[o + 2] - c[o + 1]) ? o : o + 1;
						c.splice(t, 1), d.splice(t, 1), f.splice(t, 1), u.splice(t, 1), g.splice(t - 1, 2, {
							...p(c[t - 1], c[t]),
							worst: 0
						});
					} else if (a - i >= Au) $(o, R(o, Mu));
					else if ((!l || d[o] && d[o + 1]) && df(t, n, i, a, r).worst <= 1) s.kind = "line", s.cubic = Su(t, i, a), s.touched = !0;
					else if (!(a - i >= Mu) || d[o] && d[o + 1]) {
						const t = [];
						for (let n = i; n < a; n++) t.push({
							a: n,
							b: n + 1,
							kind: "line"
						});
						q(o, o + 1, t);
					} else y(o), y(o + 1), s.touched = !0;
				}
				if (!e) break;
				v(), U();
			}
			let T = !1;
			for (let D = g.length - 1; D >= 0 && L(); D--) {
				if (g[D].worst <= 1) continue;
				const t = z(D);
				t >= 0 && (D = t, T = !0);
			}
			if (L()) return null;
			const E = (t) => "line" === ("cubic" === t.kind ? "cubic" : "line" === t.kind ? "line" : t.seg?.kind ?? "line") ? 2 : 6, B = (e, o, s, i) => {
				let a = Cu(l, e, o), c = Pu(t, n, e, o, a, s, i);
				for (let r = 0; r < cu; r++) {
					const r = Uu(t, e, c, a);
					if (!r) break;
					a = r, c = Pu(t, n, e, o, a, s, i);
				}
				const h = pf(t, n, e, o, c, r);
				return {
					kind: "cubic",
					cubic: c,
					u: a,
					armS: Math.hypot(c.c1x - c.p0x, c.c1y - c.p0y),
					armE: Math.hypot(c.c2x - c.p3x, c.c2y - c.p3y),
					chi2: h.chi2,
					worst: Ru(t, n, e, o, c, a, r) ? h.worst : 1 / 0,
					touched: !1
				};
			}, j = new Array(c.length).fill(1);
			for (let D = 0; D < lu; D++) {
				let e = !1, o = 1;
				for (; o < g.length;) {
					const r = g[o - 1], s = g[o];
					if (!j[o] || d[o] || "cubic" !== r.kind || "cubic" !== s.kind) {
						o++;
						continue;
					}
					const i = c[o - 1], h = c[o + 1], y = .5 * (r.chi2 + s.chi2) + a * (E(r) + E(s));
					let p = u[o - 1], m = f[o + 1], M = B(i, h, p, m), x = null, w = null, b = M.worst <= 1 && .5 * M.chi2 + 6 * a <= y;
					if (!b && h - i >= 3) {
						const e = $u(t, n, l, i, h), r = ku(e.c1x - e.p0x, e.c1y - e.p0y) ?? ku(e.c2x - e.p0x, e.c2y - e.p0y), s = ku(e.p3x - e.c2x, e.p3y - e.c2y) ?? ku(e.p3x - e.c1x, e.p3y - e.c1y), A = !d[o - 1] && o - 2 >= 0, k = !d[o + 1] && o + 1 < g.length, v = 1 === d[o - 1] || A && "cubic" === g[o - 2].kind, F = 1 === d[o + 1] || k && "cubic" === g[o + 1].kind;
						if (r && s && (v || F)) {
							v && (p = r), F && (m = s), M = B(i, h, p, m);
							let t = .5 * M.chi2 + 6 * a, n = y, e = M.worst <= 1;
							e && v && A && (x = B(c[o - 2], i, u[o - 2], p), e = x.worst <= 1, t += .5 * x.chi2, n += .5 * g[o - 2].chi2), e && F && k && (w = B(h, c[o + 2], m, f[o + 2]), e = w.worst <= 1, t += .5 * w.chi2, n += .5 * g[o + 1].chi2), b = e && t <= n;
						}
					}
					if (b) {
						T = !0, x && (g[o - 2] = x), w && (g[o + 1] = w), u[o - 1] = p, f[o + 1] = m, d[o - 1] || (f[o - 1] = p), d[o + 1] || (u[o + 1] = m), g.splice(o - 1, 2, M), c.splice(o, 1), d.splice(o, 1), f.splice(o, 1), u.splice(o, 1), j.splice(o, 1);
						for (let t = Math.max(0, o - 3); t <= Math.min(j.length - 1, o + 2); t++) j[t] = 1;
						e = !0;
					} else j[o] = 0, o++;
				}
				if (!e) break;
			}
			if (T) {
				const t = g.map((t) => ({
					...t,
					cubic: { ...t.cubic },
					u: Float64Array.from(t.u)
				})), n = f.map((t) => [t[0], t[1]]), e = u.map((t) => [t[0], t[1]]), o = t.reduce((t, n) => t + n.chi2, 0);
				if (C(), L() || g.reduce((t, n) => t + n.chi2, 0) > o) {
					g = t;
					for (let t = 0; t < n.length; t++) f[t] = n[t], u[t] = e[t];
				}
			}
			const O = [];
			for (let D = 0; D < g.length; D++) {
				const t = g[D], n = c[D], e = c[D + 1];
				"fixed" !== t.kind && "arc" !== t.kind || !t.seg ? "line" === t.kind || "fixed" === t.kind ? O.push({
					a: n,
					b: e,
					kind: "line"
				}) : O.push({
					a: n,
					b: e,
					kind: "cubic",
					cubic: t.cubic
				}) : O.push(t.seg);
			}
			return O;
		}(t, n, p, a, e < s.tau ? {
			...s,
			tau: e
		} : s, s);
		if (o) return o;
	}
	return p;
}
const Jh = 6, tf = 256, nf = 3, ef = 1 / 0;
let of, rf, sf = "line";
function af(t, n, e, o, r, s, i, a) {
	if (o - e <= 1) return sf = "line", 2 * i.lambda;
	const l = i.lambda, c = df(t, n, e, o, i);
	let h, f, u = ef, d = null;
	const y = c.worst <= 1;
	if (y && (u = .5 * c.chi2 + 2 * l, d = "line"), !y || .5 * c.chi2 > 4 * l) {
		const a = mf(t, e, o);
		let c = !1;
		if (a && function(t, n, e, o) {
			let r = Math.atan2(t[2 * n + 1] - o.cy, t[2 * n] - o.cx), s = 0, i = 0;
			for (let a = n + 1; a <= e; a++) {
				const n = Math.atan2(t[2 * a + 1] - o.cy, t[2 * a] - o.cx);
				let e = n - r;
				for (; e > Math.PI;) e -= 2 * Math.PI;
				for (; e < -Math.PI;) e += 2 * Math.PI;
				if (Math.abs(e) > 1e-9) {
					const t = e > 0 ? 1 : -1;
					if (0 === s) s = t;
					else if (t !== s) return !1;
					i += e;
				}
				r = n;
			}
			return Math.abs(i) < 11 / 6 * Math.PI;
		}(t, e, o, a) && function(t, n, e, o, r) {
			for (let s = n + 1; s < e; s++) if (o.r < uf(t, s, r)) return !1;
			return !0;
		}(n, e, o, a, i)) {
			const r = yf(t, n, e, o, a, i);
			if (r.worst <= 1) {
				c = !0;
				const t = .5 * r.chi2 + 6 * l;
				t < u && (u = t, d = "arc", h = a);
			}
		}
		if (!c) {
			const a = gf(t, e, o, r, s), c = pf(t, n, e, o, a, i);
			if (c.worst <= 1) {
				const t = .5 * c.chi2 + 6 * l;
				t < u && (u = t, d = "cubic", f = a);
			}
		}
	}
	if (null !== d) return sf = d, of = h, rf = f, u;
	if (!a) return ef;
	const p = gf(t, e, o, r, s), g = pf(t, n, e, o, p, i);
	return c.worst <= g.worst ? (sf = "line", .5 * c.chi2 + 2 * l) : (sf = "cubic", rf = p, .5 * g.chi2 + 6 * l);
}
const lf = 6;
function cf(t, n, e, o) {
	return hf(t, n, e, o).chi2;
}
function hf(t, n, e, o) {
	return "arc" === e.kind && e.circle ? yf(t, n, e.a, e.b, e.circle, o) : "cubic" === e.kind && e.cubic ? pf(t, n, e.a, e.b, e.cubic, o) : df(t, n, e.a, e.b, o);
}
function ff(t, n, e) {
	const o = n[2 * e.b], r = n[2 * e.b + 1];
	if ("line" === e.kind) t.push({
		type: "L",
		x: o,
		y: r
	});
	else if ("arc" === e.kind && e.circle) (function(t, n, e, o, r, s, i, a, l) {
		const c = Math.atan2(e - s.cy, n - s.cx), h = a + l >> 1;
		xf(t, s, c, function(t, n, e) {
			const o = Mf(n - t);
			return Mf(e - t) <= o ? o : o - 2 * Math.PI;
		}(c, Math.atan2(r - s.cy, o - s.cx), Math.atan2(i[2 * h + 1] - s.cy, i[2 * h] - s.cx)), n, e, o, r);
	})(t, n[2 * e.a], n[2 * e.a + 1], o, r, e.circle, n, e.a, e.b);
	else if ("cubic" === e.kind && e.cubic) {
		const n = e.cubic;
		t.push({
			type: "C",
			x1: n.c1x,
			y1: n.c1y,
			x2: n.c2x,
			y2: n.c2y,
			x: o,
			y: r
		});
	} else t.push({
		type: "L",
		x: o,
		y: r
	});
}
function uf(t, n, e) {
	const o = e.tau * t[n];
	return o > e.band ? o : e.band;
}
function df(t, n, e, o, r) {
	const s = t[2 * e], i = t[2 * e + 1];
	let a = t[2 * o] - s, l = t[2 * o + 1] - i;
	const c = Math.hypot(a, l), h = c >= 1e-12;
	h && (a /= c, l /= c);
	let f = 0, u = 0;
	for (let d = e + 1; d < o; d++) {
		const e = h ? Math.abs((t[2 * d] - s) * l - (t[2 * d + 1] - i) * a) : Math.hypot(t[2 * d] - s, t[2 * d + 1] - i), o = n[d];
		u += e * e / (o * o);
		const c = e / uf(n, d, r);
		c > f && (f = c);
	}
	return {
		chi2: u,
		worst: f
	};
}
function yf(t, n, e, o, r, s) {
	let i = 0, a = 0;
	for (let l = e + 1; l < o; l++) {
		const e = Math.abs(Math.hypot(t[2 * l] - r.cx, t[2 * l + 1] - r.cy) - r.r), o = n[l];
		a += e * e / (o * o);
		const c = e / uf(n, l, s);
		c > i && (i = c);
	}
	return {
		chi2: a,
		worst: i
	};
}
function pf(t, n, e, o, r, s) {
	const i = o - e + 1;
	let a = 0, l = t[2 * e], c = t[2 * e + 1], h = 0, f = 0, u = 0;
	for (let y = 1; y < i; y++) {
		const n = e + y;
		u += Math.hypot(t[2 * n] - t[2 * (n - 1)], t[2 * n + 1] - t[2 * (n - 1) + 1]);
	}
	const d = u > 1e-12 ? u : 1;
	for (let y = e + 1; y < o; y++) {
		a += Math.hypot(t[2 * y] - l, t[2 * y + 1] - c), l = t[2 * y], c = t[2 * y + 1];
		const e = t[2 * y], o = t[2 * y + 1], i = Hl(r, e, o, a / d), u = 1 - i, p = u * u * u * r.p0x + 3 * u * u * i * r.c1x + 3 * u * i * i * r.c2x + i * i * i * r.p3x, g = u * u * u * r.p0y + 3 * u * u * i * r.c1y + 3 * u * i * i * r.c2y + i * i * i * r.p3y, m = Math.hypot(p - e, g - o), M = n[y];
		f += m * m / (M * M);
		const x = m / uf(n, y, s);
		x > h && (h = x);
	}
	return {
		chi2: f,
		worst: h
	};
}
function gf(t, n, e, o, r) {
	const s = e - n + 1, i = new Float64Array(s);
	for (let c = 1; c < s; c++) {
		const e = n + c;
		i[c] = i[c - 1] + Math.hypot(t[2 * e] - t[2 * (e - 1)], t[2 * e + 1] - t[2 * (e - 1) + 1]);
	}
	const a = i[s - 1] || 1;
	for (let c = 0; c < s; c++) i[c] /= a;
	let l = Dl(t, n, e, i, o[0], o[1], -r[0], -r[1]);
	for (let c = 0; c < 1; c++) {
		let a = !0, c = -1;
		for (let e = 0; e < s; e++) {
			const o = Hl(l, t[2 * (n + e)], t[2 * (n + e) + 1], i[e]);
			if (o <= c) {
				a = !1;
				break;
			}
			i[e] = o, c = o;
		}
		if (!a) break;
		l = Dl(t, n, e, i, o[0], o[1], -r[0], -r[1]);
	}
	return l;
}
function mf(t, n, e) {
	if (e - n < 2) return null;
	const o = t[2 * n], r = t[2 * n + 1], s = t[2 * e], i = t[2 * e + 1], a = (o + s) / 2, l = (r + i) / 2;
	let c = s - o, h = i - r;
	const f = Math.hypot(c, h);
	if (f < 1e-9) return null;
	c /= f, h /= f;
	const u = -h, d = c, y = f * f / 4;
	let p = 0, g = 0;
	for (let x = n; x <= e; x++) {
		const n = t[2 * x] - a, e = t[2 * x + 1] - l, o = n * u + e * d;
		p += (n * n + e * e - y) * o, g += o * o;
	}
	if (g < 1e-9) return null;
	const m = p / (2 * g), M = Math.hypot(m, f / 2);
	return !isFinite(M) || M < 1e-6 || M > 1e7 ? null : {
		cx: a + m * u,
		cy: l + m * d,
		r: M
	};
}
function Mf(t) {
	let n = t;
	for (; n < 0;) n += 2 * Math.PI;
	for (; n >= 2 * Math.PI;) n -= 2 * Math.PI;
	return n;
}
function xf(t, n, e, o, r, s, i, a) {
	const l = Math.max(1, Math.ceil(Math.abs(o) / (Math.PI / 2))), c = o / l, h = 4 / 3 * Math.tan(c / 4), { cx: f, cy: u, r: d } = n;
	let y = e, p = r, g = s;
	for (let m = 0; m < l; m++) {
		const n = m === l - 1 ? e + o : y + c, r = f + d * Math.cos(n), s = u + d * Math.sin(n), M = p - h * d * Math.sin(y), x = g + h * d * Math.cos(y), w = r + h * d * Math.sin(n), b = s - h * d * Math.cos(n), A = m === l - 1 ? i : r, k = m === l - 1 ? a : s;
		t.push({
			type: "C",
			x1: M,
			y1: x,
			x2: w,
			y2: b,
			x: A,
			y: k
		}), y = n, p = r, g = s;
	}
}
function wf(t, n, e, o, r) {
	const s = [];
	for (let f = e; f <= o; f++) r(f) || s.push(f);
	if (s.length < 3) return null;
	const i = [];
	for (const f of s) i.push(t[2 * f], t[2 * f + 1]);
	const a = function(t, n, e) {
		const o = e - 0 + 1;
		if (o < 3) return null;
		let r = 0, s = 0;
		for (let k = 0; k <= e; k++) r += t[2 * k], s += t[2 * k + 1];
		const i = r / o, a = s / o;
		let l = 0, c = 0, h = 0, f = 0, u = 0, d = 0, y = 0;
		for (let k = 0; k <= e; k++) {
			const n = t[2 * k] - i, e = t[2 * k + 1] - a;
			l += n * n, c += n * e, h += e * e, f += n * n * n, u += e * e * e, d += n * e * e, y += e * n * n;
		}
		const p = l * h - c * c;
		if (Math.abs(p) < 1e-9) return null;
		const g = (f + d) / 2, m = (u + y) / 2, M = (g * h - m * c) / p, x = (m * l - g * c) / p, w = M + i, b = x + a, A = Math.sqrt(Math.max(0, M * M + x * x + (l + h) / o));
		return !isFinite(A) || A < 1e-6 || A > 1e7 ? null : {
			cx: w,
			cy: b,
			r: A
		};
	}(i, 0, s.length - 1);
	if (!a) return null;
	let { cx: l, cy: c, r: h } = a;
	for (let f = 0; f < 6; f++) {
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
		], o = [
			0,
			0,
			0
		];
		for (const i of s) {
			const r = t[2 * i] - l, s = t[2 * i + 1] - c, a = Math.hypot(r, s);
			if (a < 1e-9) continue;
			const f = 1 / (n[i] * n[i]), u = a - h, d = [
				-r / a,
				-s / a,
				-1
			];
			for (let t = 0; t < 3; t++) {
				o[t] += f * d[t] * u;
				for (let n = 0; n < 3; n++) e[3 * t + n] += f * d[t] * d[n];
			}
		}
		const r = Uf(e, o);
		if (!r) break;
		if (l -= r[0], c -= r[1], h -= r[2], Math.abs(r[0]) + Math.abs(r[1]) + Math.abs(r[2]) < 1e-7) break;
	}
	return !isFinite(h) || h < 1e-6 || h > 1e7 ? null : {
		cx: l,
		cy: c,
		r: h
	};
}
const bf = 3, Af = 5;
function kf(t, n, e) {
	const o = Math.cos(t.angle), r = Math.sin(t.angle), s = n - t.cx, i = e - t.cy;
	let a = Math.abs(s * o + i * r), l = Math.abs(-s * r + i * o), c = t.rx, h = t.ry;
	if (c < h && ([c, h] = [h, c], [a, l] = [l, a]), l > 0) {
		if (a > 0) {
			const t = a / c, n = l / h, e = t * t + n * n - 1;
			if (0 === e) return 0;
			const o = c / h * (c / h), r = o * t;
			let s = n - 1, i = e < 0 ? 0 : Math.hypot(r, n) - 1, f = 0;
			for (let a = 0; a < 128 && (f = (s + i) / 2, f !== s && f !== i); a++) {
				const t = r / (f + o), e = n / (f + 1), a = t * t + e * e - 1;
				if (a > 0) s = f;
				else {
					if (!(a < 0)) break;
					i = f;
				}
			}
			const u = o * a / (f + o), d = l / (f + 1);
			return Math.hypot(u - a, d - l);
		}
		return Math.abs(l - h);
	}
	const f = c * a, u = c * c - h * h;
	if (f < u) {
		const t = f / u;
		return Math.hypot(c * t - a, h * Math.sqrt(1 - t * t));
	}
	return Math.abs(a - c);
}
function vf(t, n) {
	const e = n.length;
	for (let r = 0; r < e; r++) {
		let o = r;
		for (let n = r + 1; n < e; n++) Math.abs(t[n][r]) > Math.abs(t[o][r]) && (o = n);
		if (Math.abs(t[o][r]) < 1e-300) return null;
		[t[r], t[o]] = [t[o], t[r]], [n[r], n[o]] = [n[o], n[r]];
		for (let s = r + 1; s < e; s++) {
			const o = t[s][r] / t[r][r];
			for (let n = r; n < e; n++) t[s][n] -= o * t[r][n];
			n[s] -= o * n[r];
		}
	}
	const o = new Array(e).fill(0);
	for (let r = e - 1; r >= 0; r--) {
		let s = n[r];
		for (let n = r + 1; n < e; n++) s -= t[r][n] * o[n];
		o[r] = s / t[r][r];
	}
	return o.every(Number.isFinite) ? o : null;
}
const Ff = 256, If = .4;
function Nf(t, n, e, o) {
	const r = t.length >> 1;
	if (r < 5) return [];
	const s = r - 1, i = [];
	let a = 1 / 0, l = 1 / 0, c = -1 / 0, h = -1 / 0;
	for (let d = 0; d < s; d++) a = Math.min(a, t[2 * d]), c = Math.max(c, t[2 * d]), l = Math.min(l, t[2 * d + 1]), h = Math.max(h, t[2 * d + 1]);
	const f = Math.hypot(c - a, h - l), u = wf(t, n, 0, r - 2, () => !1);
	if (u && 2 * u.r <= f) {
		let r = 0;
		for (let e = 0; e < s; e++) {
			const o = Math.hypot(t[2 * e] - u.cx, t[2 * e + 1] - u.cy) - u.r;
			r += o * o / (n[e] * n[e]);
		}
		const a = .5 * r + e.lambda * bf;
		r <= e.tau * e.tau * Math.max(1, s - bf) && a <= o && Math.abs(Pf({
			...u,
			rx: u.r,
			ry: u.r,
			angle: 0
		}, t, s)) > 1.9 * Math.PI && i.push({
			prim: {
				kind: "circle",
				circle: u
			},
			cost: a
		});
	}
	if (!Fh(e) && Sf(n, s)) {
		const r = function(t, n, e) {
			if (e < 6) return null;
			let o = 0, r = 0;
			for (let I = 0; I < e; I++) o += t[2 * I], r += t[2 * I + 1];
			const s = o / e, i = r / e;
			let a = 0, l = 0, c = 0;
			for (let I = 0; I < e; I++) {
				const n = t[2 * I] - s, e = t[2 * I + 1] - i;
				a += n * n, l += e * e, c += n * e;
			}
			a /= e, l /= e, c /= e;
			const h = (a + l) / 2, f = Math.sqrt(Math.max(0, ((a - l) / 2) ** 2 + c * c)), u = h + f, d = h - f;
			if (!(d > 1e-6)) return null;
			const y = Math.min(e, Ff), p = new Int32Array(y);
			for (let I = 0; I < y; I++) p[I] = Math.floor(I * e / y);
			let g = [
				s,
				i,
				Math.log(Math.sqrt(2 * u)),
				Math.log(Math.sqrt(2 * d)),
				.5 * Math.atan2(2 * c, a - l)
			];
			const m = (e, o) => {
				const r = Math.exp(e[2]), s = Math.exp(e[3]), i = Math.cos(e[4]), a = Math.sin(e[4]);
				let l = 0;
				for (let c = 0; c < y; c++) {
					const h = p[c], f = t[2 * h] - e[0], u = t[2 * h + 1] - e[1], d = f * i + u * a, y = -f * a + u * i, g = d * d / (r * r) + y * y / (s * s) - 1, m = 2 * Math.hypot(d / (r * r), y / (s * s)), M = m > 1e-12 ? g / m / n[h] : 0;
					o[c] = M, l += M * M;
				}
				return l;
			}, M = new Float64Array(y), x = new Float64Array(y), w = Array.from({ length: 5 }, () => new Float64Array(y));
			let b = m(g, M), A = .001;
			const k = Math.sqrt(u), v = [
				1e-6 * k,
				1e-6 * k,
				1e-7,
				1e-7,
				1e-7
			];
			for (let I = 0; I < 40; I++) {
				for (let o = 0; o < 5; o++) {
					const t = g.slice();
					t[o] += v[o], m(t, w[o]);
					for (let n = 0; n < y; n++) w[o][n] = (w[o][n] - M[n]) / v[o];
				}
				const t = Array.from({ length: 5 }, () => new Array(5).fill(0)), n = new Array(5).fill(0);
				for (let o = 0; o < 5; o++) {
					for (let n = o; n < 5; n++) {
						let e = 0;
						for (let t = 0; t < y; t++) e += w[o][t] * w[n][t];
						t[o][n] = e, t[n][o] = e;
					}
					let e = 0;
					for (let t = 0; t < y; t++) e += w[o][t] * M[t];
					n[o] = -e;
				}
				let e = !1;
				for (let o = 0; o < 8 && !e; o++) {
					const o = vf(t.map((t, n) => t.map((t, e) => n === e ? t * (1 + A) + 1e-12 : t)), n.slice());
					if (!o) {
						A *= 10;
						continue;
					}
					const r = g.map((t, n) => t + o[n]), s = m(r, x);
					if (s < b) {
						const t = b - s;
						g = r, M.set(x), b = s, A = Math.max(1e-9, A / 10), e = !0, t <= 1e-10 * Math.max(1, b) && (I = 40);
					} else A *= 10;
				}
				if (!e) break;
			}
			const F = {
				cx: g[0],
				cy: g[1],
				rx: Math.exp(g[2]),
				ry: Math.exp(g[3]),
				angle: g[4]
			};
			return Number.isFinite(F.cx + F.cy + F.rx + F.ry + F.angle + b) ? {
				ellipse: F,
				spread: b / y
			} : null;
		}(t, n, s), a = r && r.spread <= 4 * e.tau * e.tau ? r.ellipse : null;
		if (a && Math.min(a.rx, a.ry) >= If && 2 * Math.max(a.rx, a.ry) <= f) {
			let r = 0;
			for (let e = 0; e < s; e++) {
				const o = kf(a, t[2 * e], t[2 * e + 1]);
				r += o * o / (n[e] * n[e]);
			}
			const l = .5 * r + e.lambda * Af;
			r <= e.tau * e.tau * Math.max(1, s - Af) && l < o && Math.abs(Pf(a, t, s)) > 1.9 * Math.PI && i.push({
				prim: {
					kind: "ellipse",
					ellipse: a
				},
				cost: l
			});
		}
	}
	return 2 === i.length && i[1].cost < i[0].cost && i.reverse(), i;
}
function Sf(t, n) {
	let e = 0;
	for (let o = 0; o < n; o++) t[o] < vh && e++;
	return 2 * e >= n;
}
function Pf(t, n, e) {
	const o = Math.cos(t.angle), r = Math.sin(t.angle), s = (e) => {
		const s = n[2 * e] - t.cx, i = n[2 * e + 1] - t.cy;
		return Math.atan2((-s * r + i * o) / t.ry, (s * o + i * r) / t.rx);
	};
	let i = 0, a = s(0);
	for (let l = 1; l <= e; l++) {
		const t = s(l % e);
		let n = t - a;
		n > Math.PI && (n -= 2 * Math.PI), n < -Math.PI && (n += 2 * Math.PI), i += n, a = t;
	}
	return i;
}
function Cf(t, n) {
	const e = Math.cos(t.angle), o = Math.sin(t.angle), r = t.rx * Math.cos(n), s = t.ry * Math.sin(n), i = -t.rx * Math.sin(n), a = t.ry * Math.cos(n);
	return [
		t.cx + r * e - s * o,
		t.cy + r * o + s * e,
		i * e - a * o,
		i * o + a * e
	];
}
function Uf(t, n) {
	const [e, o, r, s, i, a, l, c, h] = t, f = e * (i * h - a * c) - o * (s * h - a * l) + r * (s * c - i * l);
	return Math.abs(f) < 1e-12 ? null : [
		(n[0] * (i * h - a * c) - o * (n[1] * h - a * n[2]) + r * (n[1] * c - i * n[2])) / f,
		(e * (n[1] * h - a * n[2]) - n[0] * (s * h - a * l) + r * (s * n[2] - n[1] * l)) / f,
		(e * (i * n[2] - n[1] * c) - o * (s * n[2] - n[1] * l) + n[0] * (s * c - i * l)) / f
	];
}
function Lf(t, n, e) {
	const o = (n - t.cx) * t.dx + (e - t.cy) * t.dy;
	return [t.cx + o * t.dx, t.cy + o * t.dy];
}
function Rf(t, n, e) {
	const o = n - t.cx, r = e - t.cy, s = Math.hypot(o, r);
	return s < 1e-12 ? [n, e] : [t.cx + o * t.r / s, t.cy + r * t.r / s];
}
function $f(t, n) {
	const e = t.dx * n.dy - t.dy * n.dx;
	if (Math.abs(e) < 1e-9) return null;
	const o = ((n.cx - t.cx) * n.dy - (n.cy - t.cy) * n.dx) / e;
	return [t.cx + t.dx * o, t.cy + t.dy * o];
}
function qf(t, n, e, o) {
	const r = t.cx - n.cx, s = t.cy - n.cy, i = r * t.dx + s * t.dy, a = i * i - (r * r + s * s - n.r * n.r);
	if (a < 0) return null;
	const l = Math.sqrt(a), c = [t.cx + t.dx * (-i - l), t.cy + t.dy * (-i - l)], h = [t.cx + t.dx * (-i + l), t.cy + t.dy * (-i + l)];
	return Math.hypot(c[0] - e, c[1] - o) <= Math.hypot(h[0] - e, h[1] - o) ? c : h;
}
const zf = 1, Tf = .25;
function Ef(t, n, [e, o], [r, s]) {
	if ("line" === t.kind && "line" === n.kind && t.line && n.line) {
		const e = $f(t.line, n.line), o = t.line.dx * n.line.dy - t.line.dy * n.line.dx, i = Math.atan2(Math.abs(o), t.line.dx * n.line.dx + t.line.dy * n.line.dy), a = i >= Bh ? .5 + Math.min(3, Eh / Math.max(.2, Math.sin(.5 * (Math.PI - i)))) : .5;
		return e && Math.hypot(e[0] - r, e[1] - s) <= a ? e : null;
	}
	let i = null;
	return t.line && n.circle ? i = qf(t.line, n.circle, e, o) : t.circle && n.line ? i = qf(n.line, t.circle, e, o) : t.circle && n.circle && (i = function(t, n, e, o) {
		const r = n.cx - t.cx, s = n.cy - t.cy, i = Math.hypot(r, s);
		if (i < 1e-9 || i > t.r + n.r || i < Math.abs(t.r - n.r)) return null;
		const a = (t.r * t.r - n.r * n.r + i * i) / (2 * i), l = Math.sqrt(Math.max(0, t.r * t.r - a * a)), c = t.cx + a * r / i, h = t.cy + a * s / i, f = [c + l * s / i, h - l * r / i], u = [c - l * s / i, h + l * r / i];
		return Math.hypot(f[0] - e, f[1] - o) <= Math.hypot(u[0] - e, u[1] - o) ? f : u;
	}(t.circle, n.circle, e, o)), i && Math.hypot(i[0] - e, i[1] - o) <= 1.5 ? i : null;
}
function Bf(t, n, e, o) {
	const r = Lf(t, n.cx, n.cy);
	return Math.abs(Math.hypot(r[0] - n.cx, r[1] - n.cy) - n.r) <= Tf ? r : qf(t, n, e, o);
}
function jf(t, n, e, o) {
	const r = (t, n) => null !== t && Math.hypot(t[0] - e, t[1] - o) <= n;
	if (n.cornerStart) {
		const { apexX: e, apexY: o, vertX: r, vertY: s } = n;
		return Ef(t, n, [e, o], [r, s]) ?? [e, o];
	}
	if (t.line && n.line) {
		const s = $f(t.line, n.line);
		return r(s, zf) ? s : [e, o];
	}
	if (t.line && n.circle) {
		const s = Bf(t.line, n.circle, e, o);
		return r(s, zf) ? s : Lf(t.line, e, o);
	}
	if (t.circle && n.line) {
		const s = Bf(n.line, t.circle, e, o);
		return r(s, zf) ? s : Lf(n.line, e, o);
	}
	return t.circle && n.circle ? [e, o] : t.line ? Lf(t.line, e, o) : n.line ? Lf(n.line, e, o) : t.circle ? Rf(t.circle, e, o) : n.circle ? Rf(n.circle, e, o) : [e, o];
}
function Of(t, n, e, o, r, s, i) {
	let a, l;
	if (t.line) a = t.line.dx, l = t.line.dy;
	else {
		if (!t.circle) return null;
		{
			a = -(e - t.circle.cy), l = n - t.circle.cx;
			const o = Math.hypot(a, l);
			if (o < 1e-12) return null;
			a /= o, l /= o;
		}
	}
	return a * (s - o) + l * (i - r) < 0 && (a = -a, l = -l), [a, l];
}
function Df(t, n, e) {
	let o = 0;
	for (let r = n + 1; r <= e; r++) o += Math.hypot(t[2 * r] - t[2 * (r - 1)], t[2 * r + 1] - t[2 * (r - 1) + 1]);
	return o;
}
function Kf(t, n, e, o, r, s) {
	let i = 0, a = Math.atan2(n[2 * e + 1] - t.cy, n[2 * e] - t.cx);
	for (let h = e + 1; h <= o; h++) {
		const e = Math.atan2(n[2 * h + 1] - t.cy, n[2 * h] - t.cx);
		let o = e - a;
		for (; o > Math.PI;) o -= 2 * Math.PI;
		for (; o <= -Math.PI;) o += 2 * Math.PI;
		i += o, a = e;
	}
	const l = Mf(s - r), c = l - 2 * Math.PI;
	return Math.abs(l - i) <= Math.abs(c - i) ? l : c;
}
function Hf(t, n, e, o) {
	let r = 1 / 0, s = 1 / 0, i = -1 / 0, a = -1 / 0;
	for (let h = e; h <= o; h++) {
		const t = n[2 * h], e = n[2 * h + 1];
		t < r && (r = t), t > i && (i = t), e < s && (s = e), e > a && (a = e);
	}
	const l = Math.max(4, Math.hypot(i - r, a - s)), c = (t, n) => t >= r - l && t <= i + l && n >= s - l && n <= a + l;
	return c(t.c1x, t.c1y) && c(t.c2x, t.c2y);
}
const Xf = 1, Wf = 64;
function Gf(t, n, e, o) {
	const r = /* @__PURE__ */ new Float64Array(65), s = /* @__PURE__ */ new Float64Array(65);
	for (let a = 0; a <= Wf; a++) {
		const n = a / Wf, e = 1 - n;
		r[a] = e * e * e * t.p0x + 3 * e * e * n * t.c1x + 3 * e * n * n * t.c2x + n * n * n * t.p3x, s[a] = e * e * e * t.p0y + 3 * e * e * n * t.c1y + 3 * e * n * n * t.c2y + n * n * n * t.p3y;
	}
	let i = 0;
	for (let a = e + 1; a < o; a++) {
		const t = n[2 * a], e = n[2 * a + 1];
		let o = 1 / 0;
		for (let n = 0; n < Wf; n++) {
			const i = r[n + 1] - r[n], a = s[n + 1] - s[n], l = i * i + a * a;
			let c = l > 0 ? ((t - r[n]) * i + (e - s[n]) * a) / l : 0;
			c = c < 0 ? 0 : c > 1 ? 1 : c;
			const h = Math.hypot(t - r[n] - c * i, e - s[n] - c * a);
			h < o && (o = h);
		}
		o > i && (i = o);
	}
	return i;
}
const Zf = 1e3;
function Qf(t, n, e, o) {
	const r = n[o], s = n[(o - 1 + e) % e], i = n[(o + 1) % e], a = Th(t[2 * s], t[2 * s + 1], t[2 * r], t[2 * r + 1], t[2 * i], t[2 * i + 1]) * Math.PI / 180, l = .5 * (Math.PI - a);
	return Math.min(3, Math.max(Eh, Eh / Math.max(.2, Math.sin(l))));
}
const Yf = 2.5;
function _f(t, n, e, o, r, s, i, a, l, c, h, f) {
	const u = (t.length >> 1) - 1, d = t[0], y = t[1], p = t[2 * u], g = t[2 * u + 1], m = (e) => {
		if (!i) return !1;
		if (0 === e || e === u) return !0;
		if (n[e] >= Zf) return !0;
		const o = t[2 * e], r = t[2 * e + 1];
		return Math.hypot(o - d, r - y) <= Eh || Math.hypot(o - p, r - g) <= Eh;
	}, M = {
		kind: e.kind,
		pts: t,
		sig: n,
		a: e.a,
		b: e.b,
		from: o,
		to: r,
		cornerStart: s,
		shows: f,
		apexX: a,
		apexY: l,
		vertX: c,
		vertY: h,
		skip: m
	};
	if ("line" === e.kind) {
		const o = function(t, n, e, o, r) {
			let s = 0, i = 0, a = 0, l = 0;
			for (let p = e; p <= o; p++) {
				if (r(p)) continue;
				const e = 1 / (n[p] * n[p]);
				s += e, i += e * t[2 * p], a += e * t[2 * p + 1], l++;
			}
			if (l < 2 || s <= 0) return null;
			i /= s, a /= s;
			let c = 0, h = 0, f = 0;
			for (let p = e; p <= o; p++) {
				if (r(p)) continue;
				const e = 1 / (n[p] * n[p]), o = t[2 * p] - i, s = t[2 * p + 1] - a;
				c += e * o * o, h += e * o * s, f += e * s * s;
			}
			const u = .5 * Math.atan2(2 * h, c - f);
			let d = Math.cos(u), y = Math.sin(u);
			return d * (t[2 * o] - t[2 * e]) + y * (t[2 * o + 1] - t[2 * e + 1]) < 0 && (d = -d, y = -y), {
				cx: i,
				cy: a,
				dx: d,
				dy: y
			};
		}(t, n, e.a, e.b, m);
		o ? M.line = o : M.kind = "line";
	} else if ("arc" === e.kind) {
		const o = wf(t, n, e.a, e.b, m) ?? e.circle;
		o && (M.circle = o);
	}
	return M;
}
function Vf(t, n) {
	const e = t.length >> 1, o = Math.max(0, n - 1), r = Math.min(e - 1, n + 1);
	let s = t[2 * r] - t[2 * o], i = t[2 * r + 1] - t[2 * o + 1];
	const a = Math.hypot(s, i);
	return a < 1e-12 ? Jf(t, n) : (s /= a, i /= a, [s, i]);
}
function Jf(t, n) {
	const e = t.length >> 1, o = n + 1 < e ? n + 1 : n, r = n + 1 < e ? n : n - 1;
	let s = t[2 * o] - t[2 * r], i = t[2 * o + 1] - t[2 * r + 1];
	const a = Math.hypot(s, i);
	return a < 1e-12 ? [1, 0] : (s /= a, i /= a, [s, i]);
}
function tu(t, n) {
	const e = n - 1 >= 0 ? n - 1 : n, o = n - 1 >= 0 ? n : n + 1;
	let r = t[2 * e] - t[2 * o], s = t[2 * e + 1] - t[2 * o + 1];
	const i = Math.hypot(r, s);
	return i < 1e-12 ? [-1, 0] : (r /= i, s /= i, [r, s]);
}
function nu(t, n, e, o) {
	const r = new Array(2 * (o - e + 1)), s = new Array(o - e + 1);
	for (let i = e; i <= o; i++) r[2 * (i - e)] = t[2 * i], r[2 * (i - e) + 1] = t[2 * i + 1], s[i - e] = n[i];
	return {
		pts: r,
		sig: s
	};
}
function eu(t, n, e, o, r) {
	const s = e === o ? r : (o - e + r) % r, i = new Array(2 * (s + 1)), a = new Array(s + 1);
	for (let l = 0; l <= s; l++) {
		const o = (e + l) % r;
		i[2 * l] = t[2 * o], i[2 * l + 1] = t[2 * o + 1], a[l] = n[o];
	}
	return {
		pts: i,
		sig: a
	};
}
const ou = 3, ru = 2, su = 4, iu = 2, au = 8, lu = 6, cu = 2, hu = 2, fu = .5, uu = 8, du = .001, yu = 1e8, pu = 3, gu = 1, mu = .02, Mu = 4, xu = Math.PI / 2, wu = 2, bu = 3, Au = 8;
function ku(t, n) {
	const e = Math.hypot(t, n);
	return e > 1e-12 && Number.isFinite(e) ? [t / e, n / e] : null;
}
function vu(t, n) {
	const e = t[2 * n.a], o = t[2 * n.a + 1];
	if ("cubic" === n.kind && n.cubic) {
		const t = n.cubic, e = ku(t.c1x - t.p0x, t.c1y - t.p0y) ?? ku(t.c2x - t.p0x, t.c2y - t.p0y);
		if (e) return e;
	} else if ("arc" === n.kind && n.circle) {
		const r = n.circle;
		let s = -(o - r.cy), i = e - r.cx;
		s * (t[2 * (n.a + 1)] - e) + i * (t[2 * (n.a + 1) + 1] - o) < 0 && (s = -s, i = -i);
		const a = ku(s, i);
		if (a) return a;
	}
	return ku(t[2 * n.b] - e, t[2 * n.b + 1] - o) ?? [1, 0];
}
function Fu(t, n) {
	const e = t[2 * n.b], o = t[2 * n.b + 1];
	if ("cubic" === n.kind && n.cubic) {
		const t = n.cubic, e = ku(t.p3x - t.c2x, t.p3y - t.c2y) ?? ku(t.p3x - t.c1x, t.p3y - t.c1y);
		if (e) return e;
	} else if ("arc" === n.kind && n.circle) {
		const r = n.circle;
		let s = -(o - r.cy), i = e - r.cx;
		s * (e - t[2 * (n.b - 1)]) + i * (o - t[2 * (n.b - 1) + 1]) < 0 && (s = -s, i = -i);
		const a = ku(s, i);
		if (a) return a;
	}
	return ku(e - t[2 * n.a], o - t[2 * n.a + 1]) ?? [1, 0];
}
function Iu(t, n) {
	const e = 1 - n;
	return ku(3 * e * e * (t.c1x - t.p0x) + 6 * e * n * (t.c2x - t.c1x) + 3 * n * n * (t.p3x - t.c2x), 3 * e * e * (t.c1y - t.p0y) + 6 * e * n * (t.c2y - t.c1y) + 3 * n * n * (t.p3y - t.c2y));
}
function Nu(t, n) {
	const e = 1 - n, o = e * e * e, r = 3 * e * e * n, s = 3 * e * n * n, i = n * n * n;
	return [o * t.p0x + r * t.c1x + s * t.c2x + i * t.p3x, o * t.p0y + r * t.c1y + s * t.c2y + i * t.p3y];
}
function Su(t, n, e) {
	const o = t[2 * n], r = t[2 * n + 1], s = t[2 * e], i = t[2 * e + 1];
	return {
		p0x: o,
		p0y: r,
		c1x: o + (s - o) / 3,
		c1y: r + (i - r) / 3,
		c2x: o + 2 * (s - o) / 3,
		c2y: r + 2 * (i - r) / 3,
		p3x: s,
		p3y: i
	};
}
function Pu(t, n, e, o, r, s, i) {
	const a = t[2 * e], l = t[2 * e + 1], c = t[2 * o], h = t[2 * o + 1];
	let f = 0, u = 0, d = 0, y = 0, p = 0;
	for (let b = e + 1; b < o; b++) {
		const o = r[b - e], g = 1 - o, m = g * g * g, M = 3 * g * g * o, x = 3 * g * o * o, w = o * o * o, A = 1 / (n[b] * n[b]), k = M * s[0], v = M * s[1], F = -x * i[0], I = -x * i[1], N = t[2 * b] - (m + M) * a - (x + w) * c, S = t[2 * b + 1] - (m + M) * l - (x + w) * h;
		f += A * (k * k + v * v), u += A * (k * F + v * I), d += A * (F * F + I * I), y += A * (k * N + v * S), p += A * (F * N + I * S);
	}
	const g = Math.hypot(c - a, h - l), m = mu * g, M = gu * g;
	let x = g / 3, w = g / 3;
	if (f > 0 && d > 0) {
		const t = (t) => t < m ? m : t > M ? M : t, n = (t, n) => f * t * t + 2 * u * t * n + d * n * n - 2 * (y * t + p * n), e = f * d - u * u, o = (y * d - p * u) / e, r = (f * p - u * y) / e;
		if (e > 1e-12 * f * d && o >= m && o <= M && r >= m && r <= M) x = o, w = r;
		else {
			let e = 1 / 0;
			for (const o of [m, M]) {
				const r = t((p - u * o) / d), s = t((y - u * o) / f), i = n(o, r), a = n(s, o);
				i < e && (e = i, x = o, w = r), a < e && (e = a, x = s, w = o);
			}
		}
	}
	return {
		p0x: a,
		p0y: l,
		c1x: a + x * s[0],
		c1y: l + x * s[1],
		c2x: c - w * i[0],
		c2y: h - w * i[1],
		p3x: c,
		p3y: h
	};
}
function Cu(t, n, e) {
	const o = new Float64Array(e - n + 1), r = t[e] - t[n] || 1;
	for (let s = n + 1; s < e; s++) o[s - n] = (t[s] - t[n]) / r;
	return o[e - n] = 1, o;
}
function Uu(t, n, e, o) {
	const r = o.length, s = new Float64Array(r);
	s[r - 1] = 1;
	let i = 0;
	for (let a = 1; a < r - 1; a++) {
		const r = Hl(e, t[2 * (n + a)], t[2 * (n + a) + 1], o[a]);
		if (r <= i || r >= 1) return null;
		s[a] = r, i = r;
	}
	return s;
}
function Lu(t, n, e, o) {
	const r = t.length, s = new Float64Array(r), i = new Float64Array(r), a = new Float64Array(r);
	let l = t[0];
	if (!(Math.abs(l) > 1e-300)) return null;
	s[0] = r > 1 ? n[0] / l : 0, i[0] = e[0] / l, a[0] = o[0] / l;
	for (let c = 1; c < r; c++) {
		if (l = t[c] - n[c - 1] * s[c - 1], !(Math.abs(l) > 1e-300)) return null;
		s[c] = c < r - 1 ? n[c] / l : 0, i[c] = (e[c] - n[c - 1] * i[c - 1]) / l, a[c] = (o[c] - n[c - 1] * a[c - 1]) / l;
	}
	for (let c = r - 2; c >= 0; c--) i[c] -= s[c] * i[c + 1], a[c] -= s[c] * a[c + 1];
	return [i, a];
}
function Ru(t, n, e, o, r, s, i) {
	const a = gu * Math.hypot(r.p3x - r.p0x, r.p3y - r.p0y) + 1e-9;
	if (Math.hypot(r.c1x - r.p0x, r.c1y - r.p0y) > a || Math.hypot(r.c2x - r.p3x, r.c2y - r.p3y) > a) return !1;
	const l = Iu(r, 0), c = Iu(r, 1);
	if (l && c && l[0] * c[0] + l[1] * c[1] < Math.cos(xu)) return !1;
	const h = (e, o, r) => {
		const s = t[2 * r], a = t[2 * r + 1], l = t[2 * (r + 1)] - s, c = t[2 * (r + 1) + 1] - a, h = l * l + c * c, f = h < 1e-18 ? 0 : Math.max(0, Math.min(1, ((e - s) * l + (o - a) * c) / h)), u = Math.max(uf(n, r, i), uf(n, r + 1, i));
		return Math.hypot(e - s - f * l, o - a - f * c) <= wu * u;
	};
	for (let f = e; f < o; f++) {
		const [t, n] = Nu(r, .5 * (s[f - e] + s[f + 1 - e]));
		if (h(t, n, f)) continue;
		let i = !1;
		const a = Math.max(e, f - bu), l = Math.min(o - 1, f + bu);
		for (let e = a; e <= l && !i; e++) i = e !== f && h(t, n, e);
		if (!i) return !1;
	}
	return !0;
}
function $u(t, n, e, o, r) {
	let s = Cu(e, o, r);
	const i = t[2 * o], a = t[2 * o + 1], l = t[2 * r], c = t[2 * r + 1], h = () => {
		let e = 0, h = 0, f = 0, u = 0, d = 0, y = 0, p = 0;
		for (let r = 0; r < s.length; r++) {
			const g = s[r], m = 1 - g, M = m * m * m, x = 3 * m * m * g, w = 3 * m * g * g, b = g * g * g, A = 1 / (n[o + r] * n[o + r]), k = t[2 * (o + r)] - M * i - b * l, v = t[2 * (o + r) + 1] - M * a - b * c;
			e += A * x * x, h += A * x * w, f += A * w * w, u += A * x * k, d += A * w * k, y += A * x * v, p += A * w * v;
		}
		const g = e * f - h * h;
		return Math.abs(g) < 1e-12 ? Su(t, o, r) : {
			p0x: i,
			p0y: a,
			c1x: (u * f - d * h) / g,
			c1y: (y * f - p * h) / g,
			c2x: (d * e - u * h) / g,
			c2y: (p * e - y * h) / g,
			p3x: l,
			p3y: c
		};
	};
	let f = h();
	for (let u = 0; u < 3; u++) {
		const n = Uu(t, o, f, s);
		if (!n) break;
		s = n, f = h();
	}
	return f;
}
function qu(t, n, e) {
	const o = (t, o) => e ? Ou(t.points, e[o], n) : zu(t.points, n), r = [], s = new Int32Array(t.length);
	for (let a = 0; a < t.length; a++) {
		const n = t[a];
		n.area > 0 ? (s[a] = r.length, r.push({
			area: n.area,
			commands: o(n, a),
			holes: []
		})) : n.parent >= 0 && r[s[n.parent]].holes.push(o(n, a));
	}
	const i = r.map((t) => ({
		commands: t.commands.concat(...t.holes),
		area: t.area,
		holeCount: t.holes.length
	}));
	return i.sort((t, n) => n.area - t.area), i;
}
function zu(t, n, e) {
	return "pixel" === n.curveMode ? Du(t) : Ou(t, Bu(t, e ?? n.coverage, void 0, n.scale), n);
}
const Tu = .75, Eu = .9;
function Bu(t, n, e, o = 1) {
	const r = t.slice();
	r.push(t[0], t[1]);
	const i = rl(r, n && function(t, n) {
		const e = t.length >> 1, o = new Int32Array(e + 1).fill(e), r = (n, o) => t[n % e * 2 + o], s = (t, n, e, o = 0) => {
			const s = [Math.min(r(t, 0), r(t + 1, 0)), Math.min(r(t, 1), r(t + 1, 1))];
			return s[n] = 0 === e ? o : e - 1 - o, s;
		}, i = (t, e, o, r) => {
			const [i, a] = s(t, e, o);
			let l = n.at(i, a);
			if (n.along && Number.isNaN(n.uncertainty?.(i, a) ?? 0)) {
				const t = n.along(i, a, ...s(r, e, o));
				Number.isNaN(t) || (l = t);
			}
			const c = n.at(...s(t, e, o, 1)) * Math.sign(l);
			return Math.abs(l) >= Eu * (c > 0 ? Math.min(.5, c) : .5);
		};
		for (const [a, l] of [
			[0, 0],
			[0, n.width],
			[1, 0],
			[1, n.height]
		]) for (let t = 0; t < e; t++) {
			if (r(t, a) !== l) continue;
			let n = t;
			for (; n < e && r(n + 1, a) === l;) n++;
			let s = t;
			for (; s < n && !i(s, a, l, t);) s++;
			let c = n;
			for (; c > s && !i(c - 1, a, l, n - 1);) c--;
			if (c > s) {
				for (let n = t - 1; n >= 0 && o[n] > s; n--) o[n] = s;
				for (let e = t; e < c; e++) o[e] = Math.min(o[e], n);
			}
			t = n;
		}
		return o;
	}(t, Ul(n)));
	if (i.length < 4) return null;
	const a = [], l = n ? Fl(r, n, i, e, a) : r, c = Qa(l), h = n ? function(t, n, e, o, r) {
		const s = o.length - 1, i = (n) => (t[2 * n] <= 0 ? 1 : t[2 * n] >= r.width ? 2 : 0) | (t[2 * n + 1] <= 0 ? 4 : t[2 * n + 1] >= r.height ? 8 : 0), a = (o, r, s, a, l) => {
			const { cx: c, cy: h, dx: f, dy: u } = _a(n, e, o, r), [d, y] = [t[2 * s], t[2 * s + 1]], p = i(s) < 4 ? h + (d - c) / f * u - y : c + (y - h) / u * f - d;
			if (!(Math.abs(p) <= 1)) return !1;
			const g = (Math.abs(f) + Math.abs(u)) / 2;
			for (let e = a; e <= l; e++) {
				const o = n[2 * e] !== t[2 * e] || n[2 * e + 1] !== t[2 * e + 1];
				if (Math.abs((n[2 * e + 1] - h) * f - (n[2 * e] - c) * u) > (o ? ju : g)) return !1;
			}
			return !0;
		}, l = o.map(() => !0);
		let c = s;
		for (let h = 0; h < s; h++) {
			const t = i(o[h]);
			if (0 !== t) for (const n of [-1, 1]) {
				const e = (h + n + s) % s;
				if (3 === c || 0 === e || !l[e] || 0 !== i(o[e])) continue;
				if (0 === (i(o[(h - n + s) % s]) & t)) continue;
				const r = e + n, f = n < 0 && 0 === h ? s : h, [u, d] = n < 0 ? [r, e] : [e, r], y = n < 0 ? o[e] : o[f] + 1, p = n < 0 ? o[f] - 1 : o[e];
				a(o[u], o[d], o[f], y, p) && (l[e] = !1, c--);
			}
		}
		return c === s ? o : o.filter((t, n) => l[n]);
	}(r, l, c, i, n) : i, f = nl(l, c, h, !0, n);
	n && h.forEach((t, e) => {
		const [o, s] = [r[2 * t], r[2 * t + 1]];
		o > 0 && s > 0 && o < n.width && s < n.height || (l[2 * t] = f[2 * e], l[2 * t + 1] = f[2 * e + 1]);
	});
	const u = Math.min(Math.abs(m(t)), Math.abs(m(l)));
	if (Math.abs(m(f)) < Tu * u) return null;
	const d = Sh(r, l, void 0 !== n, h, e, a), y = n ? Math.max(n.width, n.height) : 0, p = {
		polygon: f,
		geom: l,
		vertices: h,
		sigma: d,
		refined: void 0 !== n,
		extent: y
	};
	if (!n) return p;
	e && (p.hidden = Uint8Array.from(e, (t) => 0 === t ? 0 : 1));
	const g = function(t, n, e) {
		if (!e) return n;
		const o = e.length, r = n.slice();
		for (let s = 0; s < r.length >> 1; s++) 0 !== e[s % o] && (r[2 * s] = t[2 * s], r[2 * s + 1] = t[2 * s + 1]);
		return r;
	}(r, l, e), M = function(t, n, e) {
		const o = Ul(e), r = t.length >> 1;
		if (r < 4) return;
		let s = 1 / 0, i = 1 / 0, a = -1 / 0, l = -1 / 0;
		for (let d = 0; d < r; d++) s = Math.min(s, t[2 * d]), a = Math.max(a, t[2 * d]), i = Math.min(i, t[2 * d + 1]), l = Math.max(l, t[2 * d + 1]);
		const c = Math.max(0, s - 2), h = Math.max(0, i - 2), f = Math.min(o.width, a + 2), u = Math.min(o.height, l + 2);
		return f - c <= 0 || u - h <= 0 || f - c > 64 || u - h > 64 ? void 0 : ql(t, n, il(n), o, Rl(t, o), c, h, f, u);
	}(r, g, n);
	M && (p.coverage = M);
	const x = function(t, n, e) {
		const o = n.length - 1, r = [];
		if (o < 4) return r;
		const s = m(t), i = (e) => t[2 * n[(e + o) % o]], a = (e) => t[2 * n[(e + o) % o] + 1], l = 6 * e;
		for (let c = 0; c < o; c++) {
			if (Math.hypot(i(c + 1) - i(c), a(c + 1) - a(c)) > 3.5 * e) continue;
			const t = (i(c) + i(c + 1)) / 2, n = (a(c) + a(c + 1)) / 2;
			if (Th(i(c - 1), a(c - 1), t, n, i(c + 2), a(c + 2)) < qh) continue;
			const o = (t - i(c - 1)) * (a(c + 2) - n) - (n - a(c - 1)) * (i(c + 2) - t);
			r.push({
				vertex: c,
				notch: o > 0 != s > 0,
				box: [
					Math.floor(t - l),
					Math.floor(n - l),
					Math.ceil(t + l),
					Math.ceil(n + l)
				]
			});
		}
		return r;
	}(l, h, o), w = function(t, n, e, o) {
		const r = Ul(e);
		if (0 === o.length || t.length >> 1 < 4) return o.map(() => {});
		const s = Rl(t, r), i = il(n);
		return o.map(([e, o, a, l]) => {
			const c = Math.max(0, e), h = Math.max(0, o), f = Math.min(r.width, a), u = Math.min(r.height, l);
			if (!(f - c <= 0 || u - h <= 0)) return ql(t, n, i, r, s, c, h, f, u);
		});
	}(r, g, n, x.map((t) => t.box)), b = [];
	return x.forEach(({ vertex: t, notch: n }, e) => {
		const o = w[e];
		o && b.push({
			vertex: t,
			notch: n,
			patch: o
		});
	}), b.length > 0 && (p.tips = b), p;
}
const ju = .25;
function Ou(t, n, e) {
	if ("pixel" === e.curveMode || null === n) return Du(t);
	const o = n.polygon;
	if ("polygon" === e.curveMode) {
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
	const r = e.scale ?? 1, s = (t) => t / r, i = function(t, n, e, o, r) {
		const s = (t.length >> 1) - 1, i = (o.length >> 1) - 1;
		if (s < 3 || i < 3) return null;
		r = Ch(r), n = Ih(n, r);
		const a = function(t, n) {
			const e = il(t);
			return (o, r, [s, i], [a, l]) => {
				const c = a - s, h = l - i, f = Math.hypot(c, h), u = (r - o + n) % n;
				let d = 0;
				for (; d < u;) {
					const r = (o + d) % n, a = t[2 * r] - s, l = t[2 * r + 1] - i, u = Math.hypot(a, l) - f;
					if (u > e) {
						d += Math.floor(u / e);
						continue;
					}
					const y = (r + 1) % n, p = t[2 * y] - s, g = t[2 * y + 1] - i, m = c * l - h * a, M = c * g - h * p;
					if (m > 0 != M > 0) {
						const t = m / (m - M), n = (a + t * (p - a)) * c + (l + t * (g - l)) * h;
						if (n >= 0 && n <= f * f) return !0;
					}
					d++;
				}
				return !1;
			};
		}(t, s), l = (n) => t[2 * e[n]], c = (n) => t[2 * e[n] + 1], h = (t, n, e, o, s, i) => Th(t, n, e, o, s, i) >= qh && _l(t, n, e, o, s, i, r.alphamax, r.cornerThreshold), f = new Uint8Array(i), u = new Uint8Array(i);
		for (let I = 0; I < i; I++) {
			const t = (I + i - 1) % i, n = (I + 1) % i;
			h(l(t), c(t), l(I), c(I), l(n), c(n)) && (f[I] = 1);
			const e = (I + 2) % i;
			if (i > 3 && Math.hypot(l(n) - l(I), c(n) - c(I)) <= Yf) {
				const o = (l(I) + l(n)) / 2, r = (c(I) + c(n)) / 2;
				h(l(t), c(t), o, r, l(e), c(e)) && (u[I] = 1);
			}
		}
		const d = {
			points: Float64Array.from(t.slice(0, 2 * s)),
			sigma: Float64Array.from(n.slice(0, s)),
			closed: !0
		}, y = {
			tau: r.tau,
			lambda: r.lambda
		}, p = (e, o, i) => {
			const a = function(t, n, e) {
				const o = {
					poly: t,
					n: t.points.length >> 1,
					edges: null
				}, r = new bc();
				return {
					incoming: Fc(o, n, !1, e, r),
					outgoing: Fc(o, n, !0, e, r)
				};
			}(d, e, y), l = Math.min((e - o + s) % s, 16), c = Math.min((i - e + s) % s, 16), h = zh(t, n, s, (e - l + s) % s, (e - 1 + s) % s, e, r.tau), f = zh(t, n, s, (e + 1) % s, (e + c) % s, e, r.tau), u = h ?? a.incoming, p = f ?? a.outgoing;
			return !u || !p || u.x * p.x + u.y * p.y <= Math.cos(qh * Math.PI / 180);
		}, g = new Uint8Array(i);
		for (let I = 0; I < i; I++) {
			const t = e[(I + i - 1) % i];
			if (f[I] && p(e[I], t, e[(I + 1) % i]) && (g[I] = 1), !u[I]) continue;
			const n = (I + 1) % i;
			p((e[I] + ((e[n] - e[I] + s) % s >> 1)) % s, t, e[(I + 2) % i]) && (g[I] = 1, g[n] = 1);
		}
		const m = [];
		for (let I = 0; I < i; I++) g[I] && m.push(I);
		if (Fh(r)) {
			const l = function(t, n, e, o, r, s, i, a, l) {
				const c = [];
				if (0 === r.length) {
					const { pts: o, sig: r } = eu(t, n, 0, 0, s), a = [];
					for (let t = 1; t < i; t++) a.push(e[t]);
					const h = Vf(o, 0), f = [1 / 0], u = Vh(o, r, a, [h[0], h[1]], [h[0], h[1]], l, f), d = function(t, n, e, o) {
						const [r] = Nf(t, n, e, o);
						return r ? r.prim : null;
					}(o, r, l, f[0]);
					if (d) {
						const t = [];
						return $h(t, d, o), t.push({ type: "Z" }), t;
					}
					for (const t of u) c.push(_f(o, r, t, t.a, t.b % s, !1, !1, 0, 0, 0, 0, !0));
				} else {
					const h = /* @__PURE__ */ new Map(), f = (r) => {
						const l = h.get(r);
						if (l) return l;
						const c = Qh(t, n, e, s, i, r, a, [o[2 * r], o[2 * r + 1]]);
						return h.set(r, c), c;
					};
					for (let o = 0; o < r.length; o++) {
						const a = r[o], h = r[(o + 1) % r.length], { pts: u, sig: d, splits: y } = Yh(t, n, e, s, i, a, h), [p, g] = f(a), [m, M] = f(h), x = u[0], w = u[1], b = (u.length >> 1) - 1, A = u[2 * b], k = u[2 * b + 1];
						u[0] = p, u[1] = g, u[u.length - 2] = m, u[u.length - 1] = M;
						const v = Qf(t, e, i, a), F = Qf(t, e, i, h);
						for (let t = 1; t < b; t++) {
							const n = u[2 * t], e = u[2 * t + 1], o = Math.min(Math.hypot(n - x, e - w), Math.hypot(n - p, e - g)) <= v, r = Math.min(Math.hypot(n - A, e - k), Math.hypot(n - m, e - M)) <= F;
							(o || r) && (d[t] = Zf);
						}
						const I = Vh(u, d, y, Jf(u, 0), Jf(u, u.length / 2 - 1), l), N = e[a];
						I.forEach((n, e) => {
							const o = (N + n.a) % s, r = (N + n.b) % s, i = Kh(t, l.hidden, o, r, s);
							c.push(_f(u, d, n, o, r, 0 === e, !0, p, g, x, w, i));
						});
					}
				}
				(function(t, n, e, o, r) {
					const s = (n) => [t[2 * n], t[2 * n + 1]];
					let i = 0;
					for (; i < n.length && n.length > 3;) {
						const t = n[i], a = n[(i - 1 + n.length) % n.length], l = n[(i + 1) % n.length], c = t.pts[2 * t.a], h = t.pts[2 * t.a + 1], f = t.pts[2 * t.b], u = t.pts[2 * t.b + 1], d = [(c + f) / 2, (h + u) / 2], y = t.cornerStart && l.cornerStart && Math.hypot(f - c, u - h) <= Yf, p = (a.line || a.circle) && (l.line || l.circle);
						if (!(y && p && a.shows && l.shows)) {
							i++;
							continue;
						}
						const g = Ef(a, l, d, d), m = r?.find((n) => e[n.vertex] === t.from), M = [[t.apexX, t.apexY], [l.apexX, l.apexY]], x = [
							s(a.from),
							...M,
							s(l.to)
						];
						!g || o(l.to, a.from, d, g) || m && Wh(m, x, g) > Hh ? i++ : (l.apexX = d[0], l.apexY = d[1], l.vertX = d[0], l.vertY = d[1], n.splice(i, 1), i = i === n.length ? 0 : Math.max(0, i - 1));
					}
				})(t, c, e, a, l.tips);
				const h = c.length;
				if (0 === h) return null;
				const f = new Array(h);
				for (let d = 0; d < h; d++) {
					const t = c[(d - 1 + h) % h], n = c[d], e = n.pts[2 * n.a], o = n.pts[2 * n.a + 1];
					f[d] = 1 === h ? [e, o] : jf(t, n, e, o);
				}
				const u = [{
					type: "M",
					x: f[0][0],
					y: f[0][1]
				}];
				for (let d = 0; d < h; d++) {
					const t = c[d], [n, e] = f[d], [o, r] = f[(d + 1) % h];
					if ("line" === t.kind || !t.circle && "arc" === t.kind) u.push({
						type: "L",
						x: o,
						y: r
					});
					else if ("arc" === t.kind && t.circle) {
						const s = t.circle, i = Math.atan2(e - s.cy, n - s.cx), a = Kf(s, t.pts, t.a, t.b, i, Math.atan2(r - s.cy, o - s.cx));
						if (s.r * Math.abs(a) > 2 * Df(t.pts, t.a, t.b) + 3) return null;
						xf(u, s, i, a, n, e, o, r);
					} else {
						const s = t.pts.slice();
						s[2 * t.a] = n, s[2 * t.a + 1] = e, s[2 * t.b] = o, s[2 * t.b + 1] = r;
						const i = c[(d - 1 + h) % h], a = c[(d + 1) % h];
						let f = Jf(s, t.a), y = Jf(s, t.b - 1);
						t.cornerStart || (f = Of(i, n, e, n, e, o, r) ?? Vf(s, t.a)), a.cornerStart || (y = Of(a, o, r, n, e, o, r) ?? Vf(s, t.b));
						let p = gf(s, t.a, t.b, f, y);
						if (t.b - t.a >= 2) {
							const n = pf(s, t.sig, t.a, t.b, p, l);
							if (n.worst > 1) {
								const e = gf(s, t.a, t.b, Jf(s, t.a), Jf(s, t.b - 1));
								if (pf(s, t.sig, t.a, t.b, e, l).chi2 < n.chi2 && (p = e), Gf(p, s, t.a, t.b) > Xf) return null;
							}
						}
						if (!Hf(p, t.pts, t.a, t.b)) return null;
						u.push({
							type: "C",
							x1: p.c1x,
							y1: p.c1y,
							x2: p.c2x,
							y2: p.c2y,
							x: o,
							y: r
						});
					}
				}
				return u.push({ type: "Z" }), u;
			}(t, n, e, o, m, s, i, a, r);
			if (l) return l;
		}
		const M = [];
		if (0 === m.length) {
			const { pts: o, sig: a } = eu(t, n, 0, 0, s), l = [];
			for (let t = 1; t < i; t++) l.push(e[t]);
			const c = Vf(o, 0), h = [1 / 0], f = Vh(o, a, l, [c[0], c[1]], [c[0], c[1]], r, h, !0);
			M.push({
				type: "M",
				x: t[0],
				y: t[1]
			});
			for (const t of f) ff(M, o, t);
			return M.push({ type: "Z" }), Rh(M, o, a, r, h[0]);
		}
		const x = /* @__PURE__ */ new Map(), w = (r) => {
			let l = x.get(r);
			if (!l) {
				const c = [o[2 * r], o[2 * r + 1]];
				l = Qh(t, n, e, s, i, r, a, c), x.set(r, l);
			}
			return l;
		}, b = m.length > 2 ? Hh : -.1, A = m.map((o, h) => {
			const f = function(t, n, e, o, r, s, i, a, l) {
				const c = s[i], h = s[(i + 1) % s.length];
				if (h !== (c + 1) % r) return null;
				const f = e[c], u = e[h], d = t[2 * f], y = t[2 * f + 1], p = t[2 * u], g = t[2 * u + 1];
				if (Math.hypot(p - d, g - y) > Yf) return null;
				const m = e[(c - 1 + r) % r], M = e[(h + 1) % r];
				if (!Kh(t, l, m, f, o) || !Kh(t, l, u, M, o)) return null;
				const x = Dh(t, n, m, f, o), w = Dh(t, n, u, M, o);
				if (!x || !w) return null;
				const b = p - d, A = g - y;
				if ((x.dx * A - x.dy * b) * (b * w.dy - A * w.dx) <= 0) return null;
				const k = x.dx * w.dy - x.dy * w.dx;
				if (Math.abs(k) < 1e-6) return null;
				const v = ((w.cx - x.cx) * w.dy - (w.cy - x.cy) * w.dx) / k, F = x.cx + x.dx * v, I = x.cy + x.dy * v, N = Math.atan2(Math.abs(k), x.dx * w.dx + x.dy * w.dy), S = .5 + Math.min(3, Eh / Math.max(.2, Math.sin(.5 * (Math.PI - N)))), P = (d + p) / 2, C = (y + g) / 2;
				return Math.hypot(F - P, I - C) > S || a(M, m, [P, C], [F, I]) ? null : [F, I];
			}(t, n, e, s, i, m, h, a, r.hidden);
			if (!f) return null;
			const u = r.tips?.find((t) => t.vertex === o);
			if (!u) return b > 0 ? f : null;
			const d = (o + 1) % i, y = (t) => [l(t), c(t)];
			return Wh(u, [
				y((o + i - 1) % i),
				w(o),
				w(d),
				y((d + 1) % i)
			], f) <= b ? f : null;
		});
		A.forEach((t, n) => {
			t && (x.set(m[n], t), x.set(m[(n + 1) % m.length], t));
		});
		const [k, v] = w(m[0]);
		M.push({
			type: "M",
			x: k,
			y: v
		});
		const F = [0];
		for (let I = 0; I < m.length; I++) {
			const o = m[I], a = m[(I + 1) % m.length], l = w(o), c = w(a);
			if (l === A[I] && c === A[I]) continue;
			const { pts: h, sig: f, splits: u } = Yh(t, n, e, s, i, o, a);
			h[0] = l[0], h[1] = l[1], h[h.length - 2] = c[0], h[h.length - 1] = c[1], _h(M, h, f, u, Jf(h, 0), Jf(h, h.length / 2 - 1), r, F);
		}
		if (M.push({ type: "Z" }), !Fh(r) && Sf(n, s)) {
			const e = eu(t, n, 0, 0, s);
			return Rh(M, e.pts, e.sig, r, F[0]);
		}
		return M;
	}(1 === r ? n.geom : n.geom.map(s), n.sigma, n.vertices, 1 === r ? o : o.map(s), {
		alphamax: 4 * e.smoothing / 3,
		cornerThreshold: e.cornerThreshold,
		lambda: Nh(n.extent / r),
		tau: 2,
		band: Lh(e.optTolerance),
		reach: Ph(e.curveOptimize),
		stride: Math.round(Uh(e.curveOptimize) * r),
		extent: n.extent / r,
		coverage: n.coverage && 1 !== r ? {
			...n.coverage,
			unit: r
		} : n.coverage,
		tips: n.tips && 1 !== r ? n.tips.map((t) => ({
			...t,
			patch: {
				...t.patch,
				unit: r
			}
		})) : n.tips,
		hidden: n.hidden
	});
	return i ? 1 === r ? i : b(i, r) : Du(t);
}
function Du(t) {
	const n = t.length >> 1, e = [];
	for (let o = 0; o < n; o++) {
		const r = (o + n - 1) % n, s = (o + 1) % n, i = t[2 * o] - t[2 * r], a = t[2 * o + 1] - t[2 * r + 1], l = t[2 * s] - t[2 * o];
		i * (t[2 * s + 1] - t[2 * o + 1]) - a * l !== 0 && (0 === e.length ? e.push({
			type: "M",
			x: t[2 * o],
			y: t[2 * o + 1]
		}) : e.push({
			type: "L",
			x: t[2 * o],
			y: t[2 * o + 1]
		}));
	}
	return 0 === e.length && e.push({
		type: "M",
		x: t[0],
		y: t[1]
	}), e.push({ type: "Z" }), e;
}
const Ku = [
	1,
	0,
	-1,
	0
], Hu = [
	0,
	1,
	0,
	-1
];
function Xu(t) {
	const { width: n, height: e, data: o } = t, r = (t, r) => t >= 0 && t < n && r >= 0 && r < e ? o[r * n + t] : -1, s = n + 1, i = new Uint8Array(n * (e + 1)), a = new Uint8Array(s * e);
	for (let p = 0; p <= e; p++) for (let t = 0; t < n; t++) r(t, p - 1) !== r(t, p) && (i[p * n + t] = 1);
	for (let p = 0; p < e; p++) for (let t = 0; t <= n; t++) r(t - 1, p) !== r(t, p) && (a[p * s + t] = 1);
	const l = (t, o, r) => {
		switch (r) {
			case 0: return t < n ? i[o * n + t] : 0;
			case 1: return o < e ? a[o * s + t] : 0;
			case 2: return t > 0 ? i[o * n + (t - 1)] : 0;
			default: return o > 0 ? a[(o - 1) * s + t] : 0;
		}
	}, c = (t, n) => (0 !== l(t, n, 0) ? 1 : 0) + (0 !== l(t, n, 1) ? 1 : 0) + (0 !== l(t, n, 2) ? 1 : 0) + (0 !== l(t, n, 3) ? 1 : 0), h = (t, e, o) => {
		0 === o ? i[e * n + t] = 2 : 1 === o ? a[e * s + t] = 2 : 2 === o ? i[e * n + (t - 1)] = 2 : a[(e - 1) * s + t] = 2;
	}, f = (t, o, r) => 0 === r ? t < n && 1 === i[o * n + t] : 1 === r ? o < e && 1 === a[o * s + t] : 2 === r ? t > 0 && 1 === i[o * n + (t - 1)] : o > 0 && 1 === a[(o - 1) * s + t], u = [], d = (t, n, e, o) => {
		const [s, i] = ((t, n, e) => {
			switch (e) {
				case 0: return [r(t, n - 1), r(t, n)];
				case 1: return [r(t, n), r(t - 1, n)];
				case 2: return [r(t - 1, n), r(t - 1, n - 1)];
				default: return [r(t - 1, n - 1), r(t, n - 1)];
			}
		})(t, n, e), a = [t, n];
		let d = 0, y = t, p = n, g = e;
		const m = e;
		for (;;) {
			h(y, p, g);
			const e = y + Ku[g], r = p + Hu[g];
			if (d += y * r - e * p, a.push(e, r), y = e, p = r, y === t && p === n) break;
			if (o && c(y, p) >= 3) break;
			let s = -1;
			for (let t = 0; t < 4; t++) if (t !== (g + 2) % 4 && 0 !== l(y, p, t) && f(y, p, t)) {
				s = t;
				break;
			}
			if (-1 === s) break;
			g = s;
		}
		u.push({
			points: a,
			left: s,
			right: i,
			loop: y === t && p === n && a.length > 2,
			firstDir: m,
			lastDir: g,
			shoelace: d
		});
	};
	for (let p = 0; p <= e; p++) for (let t = 0; t <= n; t++) if (c(t, p) >= 3) for (let n = 0; n < 4; n++) f(t, p, n) && d(t, p, n, !0);
	for (let p = 0; p <= e; p++) for (let t = 0; t <= n; t++) for (let n = 0; n < 2; n++) f(t, p, n) && d(t, p, n, !1);
	const y = /* @__PURE__ */ new Map();
	for (let p = 0; p < o.length; p++) {
		const t = o[p];
		t >= 0 && y.set(t, (y.get(t) ?? 0) + 1);
	}
	return {
		width: n,
		height: e,
		chains: u,
		areas: y
	};
}
function Wu(t, n, e) {
	const o = t.chains[n], r = function(t, n, e) {
		const o = e.colorField;
		if (o) {
			if (n.left < 0 || n.right < 0) {
				if (!o.alpha || n.left < 0 && n.right < 0) return;
				return n.right >= 0 ? Ul(o.alpha) : function(t) {
					const n = Ul(t);
					return {
						width: n.width,
						height: n.height,
						at: (t, e) => -n.at(t, e)
					};
				}(o.alpha);
			}
			return function(t, n, e, o, r, s) {
				const i = 3 * r, a = 3 * s;
				return {
					width: e,
					height: o,
					at(o, r) {
						const s = Cl(t, 4 * (r * e + o), n, a, i);
						return s < 0 ? 0 : s - .5;
					}
				};
			}(o.pixels, o.paletteRgb, t.width, t.height, n.left, n.right);
		}
	}(t, o, e), s = function(t, n, e) {
		if (!e.refineChain) return t;
		const o = n.points[0], r = n.points[1];
		return ed(e.refineChain([{
			type: "M",
			x: o,
			y: r
		}, ...t]));
	}(function(t, n, e) {
		const o = t.length >> 1;
		if (o < 2) return [];
		if ("pixel" === n.curveMode) return function(t) {
			const n = t.length >> 1, e = [];
			for (let o = 1; o < n - 1; o++) {
				const n = t[2 * o] - t[2 * (o - 1)], r = t[2 * o + 1] - t[2 * (o - 1) + 1], s = t[2 * (o + 1)] - t[2 * o];
				n * (t[2 * (o + 1) + 1] - t[2 * o + 1]) - r * s !== 0 && e.push({
					type: "L",
					x: t[2 * o],
					y: t[2 * o + 1]
				});
			}
			return e.push({
				type: "L",
				x: t[2 * (n - 1)],
				y: t[2 * (n - 1) + 1]
			}), e;
		}(t);
		const r = rl(t);
		let s = t;
		if (e) {
			s = Fl(t, e, r);
			const n = s.length;
			s[0] = t[0], s[1] = t[1], s[n - 2] = t[n - 2], s[n - 1] = t[n - 1];
		}
		if ("polygon" === n.curveMode || r.length <= 2) {
			const t = nl(s, Qa(s), r, !1), n = t.length >> 1, e = [];
			for (let o = 1; o < n; o++) e.push({
				type: "L",
				x: t[2 * o],
				y: t[2 * o + 1]
			});
			return e;
		}
		const i = Sh(t, s, void 0 !== e), a = e ? Math.max(e.width, e.height) : 0, l = n.scale ?? 1, c = function(t, n, e, o) {
			const r = t.length >> 1;
			if (r < 2) return [];
			if (2 === r) return [{
				type: "L",
				x: t[2],
				y: t[3]
			}];
			n = Ih(n, o = Ch(o));
			const s = e.length, i = [0];
			for (let l = 1; l < s - 1; l++) {
				const n = e[l - 1], r = e[l], s = e[l + 1];
				_l(t[2 * n], t[2 * n + 1], t[2 * r], t[2 * r + 1], t[2 * s], t[2 * s + 1], o.alphamax, o.cornerThreshold) && i.push(l);
			}
			i.push(s - 1);
			const a = [];
			for (let l = 0; l + 1 < i.length; l++) {
				const r = i[l], s = i[l + 1], c = e[r], h = e[s], { pts: f, sig: u } = nu(t, n, c, h), d = [];
				for (let t = r + 1; t < s; t++) d.push(e[t] - c);
				_h(a, f, u, d, Jf(f, 0), Jf(f, f.length / 2 - 1), o);
			}
			return a;
		}(1 === l ? s : s.map((t) => t / l), i, r, {
			alphamax: 4 * n.smoothing / 3,
			cornerThreshold: n.cornerThreshold,
			lambda: Nh(a / l),
			tau: 2,
			band: Lh(n.optTolerance),
			reach: Ph(n.curveOptimize),
			stride: Math.round(Uh(n.curveOptimize) * l),
			extent: a / l
		});
		if (1 === l || 0 === c.length) return c;
		const h = b(c, l), f = h[h.length - 1];
		return "Z" !== f.type && (h[h.length - 1] = {
			...f,
			x: t[2 * o - 2],
			y: t[2 * o - 1]
		}), h;
	}(o.points, e, r), o, e);
	if (!o.loop) return { open: s };
	const i = function(t, n, e) {
		const o = t.slice(0, t.length - 2), r = o.length >> 1;
		let s = 0;
		for (let a = 0; a < r; a++) {
			const t = (a + r - 1) % r, n = (a + 1) % r, e = o[2 * a] - o[2 * t], i = o[2 * a + 1] - o[2 * t + 1], l = o[2 * n] - o[2 * a];
			if (e * (o[2 * n + 1] - o[2 * a + 1]) - i * l !== 0) {
				s = a;
				break;
			}
		}
		const i = new Array(o.length);
		for (let a = 0; a < r; a++) {
			const t = (s + a) % r;
			i[2 * a] = o[2 * t], i[2 * a + 1] = o[2 * t + 1];
		}
		return zu(i, n, e);
	}(o.points, e, r);
	return {
		open: s,
		closed: e.refineChain ? e.refineChain(i) : i
	};
}
function Gu(t, n) {
	return Math.abs(function(t) {
		let n = 0, e = 0, o = 0, r = 0, s = 0;
		const i = (t, e) => {
			n += r * e - t * s, r = t, s = e;
		};
		for (const a of t) switch (a.type) {
			case "M":
				e = r = a.x, o = s = a.y;
				break;
			case "L":
				i(a.x, a.y);
				break;
			case "Q": {
				const t = r, n = s;
				for (let e = 1; e <= 8; e++) {
					const o = e / 8, r = 1 - o;
					i(r * r * t + 2 * r * o * a.x1 + o * o * a.x, r * r * n + 2 * r * o * a.y1 + o * o * a.y);
				}
				break;
			}
			case "C": {
				const t = r, n = s;
				for (let e = 1; e <= 8; e++) {
					const [o, r] = ll(t, n, a.x1, a.y1, a.x2, a.y2, a.x, a.y, e / 8);
					i(o, r);
				}
				break;
			}
			case "A": {
				const t = v(r, s, a);
				if (t) {
					const n = Math.cos(t.phi), e = Math.sin(t.phi);
					for (let o = 1; o < 8; o++) {
						const r = t.theta1 + t.dTheta * o / 8, s = t.rx * Math.cos(r), a = t.ry * Math.sin(r);
						i(t.cx + n * s - e * a, t.cy + e * s + n * a);
					}
				}
				i(a.x, a.y);
				break;
			}
			case "Z": i(e, o);
		}
		return n / 2;
	}(t)) < .5 * Math.abs(n);
}
function Zu(t, n, e, o) {
	const r = t[n.chain].points, s = r.length >> 1;
	if (n.forward) for (let i = o ? 1 : 0; i < s; i++) e.push(r[2 * i], r[2 * i + 1]);
	else for (let i = s - 1 - (o ? 1 : 0); i >= 0; i--) e.push(r[2 * i], r[2 * i + 1]);
}
function Qu(t, n) {
	const e = [];
	return n.forEach((n, o) => Zu(t, n, e, o > 0)), e.length >= 2 && (e.length -= 2), Du(e);
}
function Yu(t, n, e) {
	switch (e) {
		case 0: return [t + .5, n + .5];
		case 1: return [t - .5, n + .5];
		case 2: return [t - .5, n - .5];
		default: return [t + .5, n - .5];
	}
}
function _u(t, n, e) {
	switch (e) {
		case 0: return [t + .5, n - .5];
		case 1: return [t + .5, n + .5];
		case 2: return [t - .5, n + .5];
		default: return [t - .5, n - .5];
	}
}
function Vu(t, n, e, o) {
	if (!n) return null;
	for (const r of [
		1,
		0,
		3,
		2
	]) {
		const s = (e + r) % 4;
		for (const e of n) if ((e === o || !e.used) && Ju(t, e) === s) return e;
	}
	return null;
}
function Ju(t, n) {
	const e = t[n.chain];
	return n.forward ? e.firstDir : (e.lastDir + 2) % 4;
}
function td(t, n) {
	const e = t[n.chain];
	return n.forward ? e.lastDir : (e.firstDir + 2) % 4;
}
function nd(t, n) {
	const e = t[n.chain].points;
	return n.forward ? [e[e.length - 2], e[e.length - 1]] : [e[0], e[1]];
}
function ed(t) {
	return t.filter((t) => "M" !== t.type && "Z" !== t.type);
}
function od(t, n) {
	const e = t.length >> 1;
	if (e <= 2 || n <= 0) return t.slice();
	const o = new Uint8Array(e);
	o[0] = 1, o[e - 1] = 1;
	const r = [0, e - 1];
	for (; r.length > 0;) {
		const e = r.pop(), s = r.pop();
		let i = -1, a = -1;
		const l = t[2 * s], c = t[2 * s + 1], h = t[2 * e], f = t[2 * e + 1];
		for (let n = s + 1; n < e; n++) {
			const e = x(t[2 * n], t[2 * n + 1], l, c, h, f);
			e > i && (i = e, a = n);
		}
		i > n && a > 0 && (o[a] = 1, r.push(s, a, a, e));
	}
	const s = [];
	for (let i = 0; i < e; i++) o[i] && s.push(t[2 * i], t[2 * i + 1]);
	return s;
}
function rd(t, n, e, o) {
	const r = t.length >> 1, s = new Float64Array(r);
	let i = 0;
	for (let c = 0; c < r; c++) {
		const r = Math.floor(t[2 * c]), a = Math.floor(t[2 * c + 1]);
		r < 0 || a < 0 || r >= e || a >= o || (s[i++] = 2 * n[a * e + r]);
	}
	if (0 === i) return;
	const a = s.subarray(0, i);
	a.sort();
	const l = i >> 1;
	return i % 2 == 1 ? a[l] : (a[l - 1] + a[l]) / 2;
}
function sd(t, n) {
	return 3 * (n + 1) + (t + 1);
}
function id(t) {
	const n = t.length >> 1, e = new Array(t.length);
	for (let o = 0; o < n; o++) e[2 * o] = t[2 * (n - 1 - o)], e[2 * o + 1] = t[2 * (n - 1 - o) + 1];
	return e;
}
function ad(t, n, e) {
	if (n <= 0) return t;
	let o = t.slice();
	const r = o.length >> 1;
	if (r < 3) return o;
	for (let s = 0; s < n; s++) {
		const t = o.slice(), n = e ? r : r - 1;
		for (let s = e ? 0 : 1; s < n; s++) {
			const n = (s + r - 1) % r, e = (s + 1) % r;
			t[2 * s] = .25 * o[2 * n] + .5 * o[2 * s] + .25 * o[2 * e], t[2 * s + 1] = .25 * o[2 * n + 1] + .5 * o[2 * s + 1] + .25 * o[2 * e + 1];
		}
		o = t;
	}
	return o;
}
function ld(t, n) {
	for (; t[n] !== n;) {
		const e = t[n];
		t[n] = t[e], n = e;
	}
	return n;
}
var cd = class {
	data;
	length = 0;
	constructor(t) {
		this.data = new Int32Array(Math.max(16, t));
	}
	push(t) {
		this.length === this.data.length && this.grow(), this.data[this.length++] = t;
	}
	pushSegment(t, n, e, o) {
		this.length + 4 > this.data.length && this.grow();
		const r = this.data, s = this.length;
		r[s] = t, r[s + 1] = n, r[s + 2] = e, r[s + 3] = o, this.length = s + 4;
	}
	grow() {
		const t = new Int32Array(2 * this.data.length);
		t.set(this.data), this.data = t;
	}
};
function hd(t, n, e) {
	return n * (e + 1) + t;
}
function fd(t, n, e, o, r) {
	return o < 0 || r < 0 || o >= n || r >= e ? -1 : t[r * n + o];
}
function ud(t, n) {
	const e = 2 * n, o = new Int32Array(e), r = new Int32Array(e);
	for (let u = 0; u < n; u++) o[2 * u] = t[4 * u], r[2 * u] = 2 * u, o[2 * u + 1] = t[4 * u + 1], r[2 * u + 1] = 2 * u + 1;
	const [s, i] = function(t, n) {
		const e = t.length;
		let o = 0;
		for (let h = 0; h < e; h++) t[h] > o && (o = t[h]);
		const r = 32 - Math.clz32(o);
		let s = t, i = n, a = new Int32Array(e), l = new Int32Array(e);
		const c = /* @__PURE__ */ new Int32Array(2048);
		for (let h = 0; h < r; h += 11) {
			c.fill(0);
			for (let n = 0; n < e; n++) c[s[n] >>> h & 2047]++;
			let t = 0;
			for (let n = 0; n < c.length; n++) {
				const e = c[n];
				c[n] = t, t += e;
			}
			for (let n = 0; n < e; n++) {
				const t = c[s[n] >>> h & 2047]++;
				a[t] = s[n], l[t] = i[n];
			}
			[s, a] = [a, s], [i, l] = [l, i];
		}
		return [s, i];
	}(o, r), a = new Int32Array(e), l = new Int32Array(e + 1), c = new Int32Array(e), h = new Int32Array(e);
	let f = 0;
	for (let u = 0; u < e; u++) 0 !== f && a[f - 1] === s[u] || (a[f] = s[u], l[f] = u, f++), h[i[u]] = f - 1, c[u] = i[u] >> 1;
	return l[f] = e, {
		count: f,
		nodes: a,
		start: l,
		list: c,
		nodeOf: h
	};
}
function dd(t, n) {
	return t.start[n + 1] - t.start[n] !== 2;
}
var yd = class {
	ids = new cd(1024);
	offset = new cd(64);
	left = new cd(64);
	right = new cd(64);
	from = new cd(64);
	to = new cd(64);
	constructor() {
		this.offset.push(0);
	}
	get count() {
		return this.left.length;
	}
	finish(t, n, e, o) {
		this.offset.push(this.ids.length), this.left.push(t), this.right.push(n), this.from.push(e), this.to.push(o);
	}
	discard() {
		this.ids.length = this.offset.data[this.offset.length - 1];
	}
};
function pd(t, n) {
	return t > 0 ? 0 : n < 0 ? 1 : t < 0 ? 2 : 3;
}
function gd(t, n) {
	const e = t.edges[n >> 1];
	return 1 & n ? e.left : e.right;
}
function md(t, n, e, o, r, s, i, a) {
	const { edges: l, nodes: c } = t, h = l[e >> 1], f = 1 & e ? h.start : h.end, u = c[f].ends, d = u.indexOf(1 ^ e);
	if (d >= 0) {
		const t = u[(d + u.length - 1) % u.length], e = l[t >> 1];
		if ((1 & t ? e.right : e.left) === n && (t === o || !a[t])) return t;
	}
	for (let p = s; p < i; p++) {
		const t = r[p], n = l[t >> 1];
		if (!n.closed && (1 & t ? n.end : n.start) === f && !a[t]) return t;
	}
	const y = l[o >> 1];
	return (1 & o ? y.end : y.start) === f ? o : -1;
}
function Md(t, n, e) {
	for (let o = 0; o < n.length; o++) {
		const r = n[o];
		for (let n = 0; n < r.edges.length; n++) if (gd(t, 2 * r.edges[n] + (r.reversed[n] ? 1 : 0)) === e) return o;
	}
	return -1;
}
function xd(t) {
	const { faces: n, edges: e } = t, o = n.count, { start: r, sides: s } = function(t) {
		const n = t.faces.count, e = new Int32Array(n + 1), o = t.edges;
		for (const i of o) i.left >= 0 && i.left < n && e[i.left + 1]++, i.right >= 0 && i.right < n && e[i.right + 1]++;
		for (let i = 0; i < n; i++) e[i + 1] += e[i];
		const r = e.slice(0, n), s = new Int32Array(e[n]);
		for (let i = 0; i < o.length; i++) {
			const t = o[i];
			t.left >= 0 && t.left < n && (s[r[t.left]++] = 2 * i), t.right >= 0 && t.right < n && (s[r[t.right]++] = 2 * i + 1);
		}
		return {
			start: e,
			sides: s
		};
	}(t), i = new Uint8Array(2 * e.length), a = [];
	for (let f = 0; f < o; f++) {
		const n = [], o = r[f], l = r[f + 1];
		for (let r = o; r < l; r++) {
			const a = s[r];
			if (i[a]) continue;
			const c = {
				edges: [],
				reversed: [],
				outer: !1
			};
			let h = a;
			for (let n = l - o + 4; n > 0 && (i[h] = 1, c.edges.push(h >> 1), c.reversed.push(!(1 & ~h)), !e[h >> 1].closed); n--) {
				const n = md(t, f, h, a, s, o, l, i);
				if (n === a || n < 0) break;
				h = n;
			}
			n.push(c);
		}
		a.push(n);
	}
	const { width: l, ids: c } = n, h = new Uint8Array(o);
	for (let f = 0; f < c.length; f++) {
		const n = c[f];
		if (h[n]) continue;
		h[n] = 1;
		const e = f >= l ? c[f - l] : -1, o = a[n];
		let r = Md(t, o, e);
		if (r < 0) {
			let n = 0;
			for (let e = 0; e < o.length; e++) {
				const s = Ad(bd(t, o[e]));
				s < n && (n = s, r = e);
			}
		}
		r < 0 || (o[r].outer = !0, r > 0 && o.unshift(...o.splice(r, 1)));
	}
	return a;
}
function wd(t, n) {
	const { faces: e, edges: o } = t, { count: r, width: s, ids: i } = e, a = new Int32Array(2 * o.length).fill(-1);
	for (let f = 0; f < r; f++) {
		const t = n[f];
		for (let n = 0; n < t.length; n++) {
			const e = t[n];
			for (let t = 0; t < e.edges.length; t++) a[2 * e.edges[t] + (e.reversed[t] ? 1 : 0)] = n;
		}
	}
	const l = new Int32Array(r).fill(-1), c = new Int32Array(r), h = new Uint8Array(r);
	for (let f = 0; f < i.length; f++) {
		const e = i[f];
		if (h[e]) continue;
		h[e] = 1;
		const o = f >= s ? i[f - s] : -1;
		if (-1 === o) continue;
		const r = n[e], u = Md(t, r, o);
		if (u < 0) continue;
		let d = -1;
		for (let n = 0; n < r[u].edges.length && d < 0; n++) {
			const e = 2 * r[u].edges[n] + (r[u].reversed[n] ? 1 : 0);
			gd(t, e) === o && (d = 1 ^ e);
		}
		const y = a[d];
		l[e] = y >= 0 && !n[o][y].outer ? o : l[o], c[e] = l[e] < 0 ? 0 : c[l[e]] + 1;
	}
	return {
		parent: l,
		depth: c,
		ringDepth: n.map((t, n) => Int32Array.from(t, (t) => 2 * c[n] + (t.outer ? 0 : 1)))
	};
}
function bd(t, n) {
	let e = 0;
	for (const s of n.edges) {
		const n = t.edges[s];
		e += n.points.length / 2 - (n.closed ? 0 : 1);
	}
	const o = new Float64Array(2 * e);
	let r = 0;
	for (let s = 0; s < n.edges.length; s++) {
		const e = t.edges[n.edges[s]], i = e.points, a = i.length / 2, l = e.closed ? a : a - 1;
		for (let t = 0; t < l; t++) {
			const l = n.reversed[s] ? e.closed ? (a - t) % a : a - 1 - t : t;
			o[r++] = i[2 * l], o[r++] = i[2 * l + 1];
		}
	}
	return o;
}
function Ad(t) {
	const n = t.length >> 1;
	if (n < 3) return 0;
	let e = 0, o = t[2 * n - 2], r = t[2 * n - 1];
	for (let s = 0; s < n; s++) {
		const n = t[2 * s], i = t[2 * s + 1];
		e += o * i - n * r, o = n, r = i;
	}
	return .5 * e;
}
function kd(t, n) {
	const e = t.edges[n >> 1];
	return 1 & n ? e.right : e.left;
}
function vd(t, n) {
	const e = t.edges[n >> 1];
	return 1 & n ? e.left : e.right;
}
function Fd(t, n) {
	const { edges: e, nodes: o } = t, r = (t) => t >= 0 && t < n.length && 1 === n[t], s = (n) => r(kd(t, n)) && !r(vd(t, n)), i = new Uint8Array(2 * e.length), a = [];
	for (let l = 0; l < 2 * e.length; l++) {
		if (i[l] || !s(l)) continue;
		const n = {
			edges: [],
			reversed: [],
			outer: !1
		};
		let c = l;
		for (let s = 2 * e.length + 4; s > 0; s--) {
			i[c] = 1, n.edges.push(c >> 1), n.reversed.push(!(1 & ~c));
			const s = e[c >> 1];
			if (s.closed) break;
			const a = o[1 & c ? s.start : s.end].ends;
			let h = a.indexOf(1 ^ c), f = -1;
			for (let n = 0; n < a.length && h >= 0; n++) {
				h = (h + a.length - 1) % a.length;
				const n = a[h];
				if (!r(kd(t, n))) break;
				if (!r(vd(t, n))) {
					f = n;
					break;
				}
			}
			if (f < 0 || f === l || i[f]) break;
			c = f;
		}
		a.push(n);
	}
	return a;
}
function Id(t, n) {
	return n.edges.map((e, o) => {
		const r = t.edges[e];
		return n.reversed[o] ? r.right : r.left;
	});
}
const Nd = 2e3;
function Sd(t, n, e, o, r, s, i) {
	const a = o + 1, l = /* @__PURE__ */ new Float64Array(9), c = /* @__PURE__ */ new Float64Array(3), h = /* @__PURE__ */ new Float64Array(5);
	for (let p = 0; p < r; p++) {
		const o = t[p], r = n[p], s = e[p];
		h[0] = 1, h[1] = o, h[2] = o * o, h[3] = o * o * o, h[4] = o * o * o * o;
		for (let t = 0; t < a; t++) {
			for (let n = 0; n < a; n++) l[3 * t + n] += s * h[t + n];
			c[t] += s * h[t] * r;
		}
	}
	const f = function(t, n) {
		const e = Float64Array.from(t), o = /* @__PURE__ */ new Float64Array(9);
		for (let s = 0; s < n; s++) o[4 * s] = 1;
		let r = 0;
		for (let s = 0; s < n; s++) r = Math.max(r, Math.abs(e[4 * s]));
		for (let s = 0; s < n; s++) {
			let t = s;
			for (let o = s + 1; o < n; o++) Math.abs(e[3 * o + s]) >= Math.abs(e[3 * t + s]) && (t = o);
			if (Math.abs(e[3 * t + s]) <= 1e-12 * r) return null;
			if (t !== s) for (let n = 0; n < 3; n++) {
				let r = e[3 * s + n];
				e[3 * s + n] = e[3 * t + n], e[3 * t + n] = r, r = o[3 * s + n], o[3 * s + n] = o[3 * t + n], o[3 * t + n] = r;
			}
			const i = e[3 * s + s];
			for (let r = 0; r < n; r++) e[3 * s + r] /= i, o[3 * s + r] /= i;
			for (let r = 0; r < n; r++) {
				if (r === s) continue;
				const t = e[3 * r + s];
				if (0 !== t) for (let i = 0; i < n; i++) e[3 * r + i] -= t * e[3 * s + i], o[3 * r + i] -= t * o[3 * s + i];
			}
		}
		return o;
	}(l, a);
	if (null === f) return !1;
	s.fill(0);
	for (let p = 0; p < a; p++) for (let t = 0; t < a; t++) s[p] += f[3 * p + t] * c[t];
	let u = 0;
	for (let p = 0; p < r; p++) {
		const o = t[p], r = n[p] - (s[0] + s[1] * o + s[2] * o * o);
		u += e[p] * r * r;
	}
	const d = Math.max(r - a, 0), y = d > 0 ? Math.max(u / d, 1) : 1;
	return i[0] = f[0] * y, i[1] = f[4] * y, i[2] = f[8] * y, !0;
}
function Pd(t, n, e, o) {
	const r = t.points, s = r.length >> 1;
	if (s < 2) return null;
	if (-1 === t.left || -1 === t.right) {
		const t = n ? 0 : s - 1, e = n ? 1 : s - 2, o = r[2 * e] - r[2 * t], i = r[2 * e + 1] - r[2 * t + 1], a = Math.hypot(o, i);
		if (a < 1e-9) return null;
		const l = -i / a, c = o / a;
		return {
			nx: l,
			ny: c,
			c: l * r[2 * t] + c * r[2 * t + 1],
			variance: 1e-6
		};
	}
	const i = [];
	if (n) for (let $ = 2; $ < s - 1 && i.length < 16; $++) i.push($);
	else for (let $ = s - 2 - 1; $ >= 1 && i.length < 16; $--) i.push($);
	const a = i.length;
	if (a < 2) return null;
	const l = new Float64Array(a);
	let c = 0, h = 0, f = 0;
	for (let $ = 0; $ < a; $++) {
		const n = Math.max(t.sigma[i[$]], .001), e = 1 / (n * n);
		l[$] = e, c += e;
	}
	for (let $ = 0; $ < a; $++) h += l[$] * r[2 * i[$]], f += l[$] * r[2 * i[$] + 1];
	h /= c, f /= c;
	let u = 0, d = 0, y = 0;
	for (let $ = 0; $ < a; $++) {
		const t = r[2 * i[$]] - h, n = r[2 * i[$] + 1] - f;
		u += l[$] * t * t, d += l[$] * n * n, y += l[$] * t * n;
	}
	const p = .5 * Math.atan2(2 * y, u - d), g = Math.cos(p), m = Math.sin(p), M = -m, x = g, w = new Float64Array(a), b = new Float64Array(a);
	for (let $ = 0; $ < a; $++) {
		const t = r[2 * i[$]] - e, n = r[2 * i[$] + 1] - o;
		w[$] = t * g + n * m, b[$] = t * M + n * x;
	}
	const A = function(t, n, e) {
		const o = t.length, r = Math.min(6, o), s = /* @__PURE__ */ new Float64Array(3), i = /* @__PURE__ */ new Float64Array(3);
		if (!Sd(t, n, e, 1, r, s, i)) return null;
		const a = [
			s[0],
			s[1],
			i[0]
		];
		return o >= 5 && r >= 5 && Sd(t, n, e, 2, o, s, i) && Math.abs(s[2]) > 3 * Math.sqrt(Math.max(i[2], 0)) ? r < o && !Sd(t, n, e, 2, r, s, i) ? null : [
			s[0],
			s[1],
			i[0]
		] : a;
	}(w, b, l);
	if (null === A) return null;
	const [k, v, F] = A, I = g + v * M, N = m + v * x, S = Math.hypot(I, N), P = -N / S, C = I / S, U = e + k * M, L = o + k * x, R = Math.max(Math.abs(P * M + C * x), .001);
	return {
		nx: P,
		ny: C,
		c: P * U + C * L,
		variance: Math.max(F * R * R, 1e-6)
	};
}
function Cd(t, n, e) {
	const o = .5 * (t + e), r = Math.sqrt(.25 * (t - e) * (t - e) + n * n);
	return [o - r, o + r];
}
function Ud(t, n, e) {
	if (t.length < 2) return null;
	let o = 0, r = 0, s = 0;
	for (const m of t) o += m.nx * m.nx, r += m.nx * m.ny, s += m.ny * m.ny;
	const [i, a] = Cd(o, r, s);
	if (a <= 0 || i / a < .02) return null;
	let l = 0, c = 0, h = 0, f = 0, u = 0;
	for (const m of t) {
		const t = 1 / m.variance;
		l += t * m.nx * m.nx, c += t * m.nx * m.ny, h += t * m.ny * m.ny, f += t * m.nx * m.c, u += t * m.ny * m.c;
	}
	const d = l * h - c * c;
	if (d <= 1e-12 * (l + h) * (l + h)) return null;
	const y = (h * f - c * u) / d, p = (l * u - c * f) / d;
	if (!Number.isFinite(y) || !Number.isFinite(p) || Math.hypot(y - n, p - e) > 1.5) return null;
	const [g] = Cd(l, c, h);
	return {
		x: y,
		y: p,
		sigma: Math.min(Math.max(Math.sqrt(1 / Math.max(g, 1e-12)), .02), 2)
	};
}
function Ld(t, n) {
	return t.points[2 * n];
}
function Rd(t, n) {
	return t.points[2 * n + 1];
}
function $d(t) {
	const n = t.points;
	let e = 0;
	for (let o = 2; o < n.length; o += 2) e += Math.hypot(n[o] - n[o - 2], n[o + 1] - n[o - 1]);
	return e;
}
function qd(t, n, e, o) {
	return Math.abs(Math.atan2(t * o - n * e, t * e + n * o));
}
function zd(t, n, e, o) {
	if (n.length < 3) return null;
	const r = [], s = [], i = [];
	for (const A of n) {
		const n = t.edges[A >> 1], e = !(1 & A), o = n.points.length >> 1;
		if (o < 2) continue;
		const a = Math.min(3, o - 1), l = e ? 0 : o - 1, c = e ? a : o - 1 - a, h = Ld(n, c) - Ld(n, l), f = Rd(n, c) - Rd(n, l), u = Math.hypot(h, f);
		u > 1e-9 && (r.push(A), s.push(h / u), i.push(f / u));
	}
	const a = r.length;
	if (a < 3) return null;
	let l = 0, c = 0, h = 1;
	for (let A = 0; A < a; A++) for (let t = A + 1; t < a; t++) {
		const n = qd(s[A], i[A], s[t], i[t]);
		n > l && (l = n, c = A, h = t);
	}
	const f = s[c], u = i[c];
	let d = -1;
	for (let A = 0; A < a; A++) {
		if (A === c || A === h) continue;
		const t = qd(f, u, s[A], i[A]) * (180 / Math.PI);
		Math.min(t, 180 - t) <= 55 && (d = r[A]);
	}
	if (d < 0) return null;
	const y = -u, p = f, g = t.edges[d >> 1], m = g.points.length >> 1, M = new Float64Array(2 * m);
	for (let A = 0; A < m; A++) {
		const t = Ld(g, A) - e, n = Rd(g, A) - o;
		M[2 * A] = t * f + n * u, M[2 * A + 1] = Math.abs(t * y + n * p);
	}
	const x = function(t) {
		const n = [], e = [];
		for (let x = 0; x + 1 < t.length; x += 2) {
			const o = t[x + 1];
			o > .05 && o < 6 && (n.push(t[x]), e.push(o));
		}
		const o = n.length;
		if (o < 4) return null;
		let r = 0;
		const s = (t) => {
			let s = 0, i = 0;
			for (let r = 0; r < o; r++) {
				const o = n[r] - t, a = e[r];
				s += (o * o + a * a) * a, i += a * a;
			}
			const a = s / (2 * i);
			let l = 0;
			for (let r = 0; r < o; r++) {
				const o = e[r], s = (n[r] - t) * (n[r] - t) + o * o - 2 * a * o;
				l += s * s;
			}
			return r = a, l;
		};
		let i = Number.MAX_VALUE, a = -Number.MAX_VALUE;
		for (let x = 0; x < o; x++) i = Math.min(i, n[x]), a = Math.max(a, n[x]);
		const l = Math.max(a - i, 1), c = i - 3 * l, h = a + 3 * l;
		let f = Number.MAX_VALUE, u = c, d = 0;
		for (let x = 0; x <= Nd; x++) {
			const t = c + x / Nd * (h - c), n = s(t);
			Number.isFinite(n) && n < f && (f = n, u = t, d = r);
		}
		let y = (h - c) / Nd;
		for (let x = 0; x < 50; x++) {
			y *= .5;
			const t = u - y, n = u + y;
			for (const e of [t, n]) {
				const t = s(e);
				Number.isFinite(t) && t < f && (f = t, u = e, d = r);
			}
		}
		if (!Number.isFinite(u) || !Number.isFinite(d) || d <= .5) return null;
		const p = Math.sqrt(f / o) / (2 * d);
		if (p > .15) return null;
		const g = Math.max(.001 * l, 1e-4), m = (s(u + g) - 2 * f + s(u - g)) / (g * g), M = f / Math.max(o - 2, 1);
		return {
			vanish: u,
			sigma: m > 1e-12 ? Math.sqrt(2 * M / m) : Number.POSITIVE_INFINITY,
			impliedRadius: d,
			used: o,
			tangencyDefect: p
		};
	}(M);
	if (null === x) return null;
	let w = Number.POSITIVE_INFINITY;
	for (const A of n) w = Math.min(w, $d(t.edges[A >> 1]));
	const b = Math.abs(x.vanish);
	return b > 8 || x.sigma > 1 || b > .35 * w ? null : {
		x: e + f * x.vanish,
		y: o + u * x.vanish,
		sigma: Math.min(Math.max(x.sigma, .05), 1)
	};
}
function Td(t, n, e) {
	const o = (t.points.length >> 1) - (e - n), r = new Float64Array(2 * o), s = new Float64Array(o), i = new Uint8Array(o);
	r.set(t.points.subarray(0, 2 * n)), r.set(t.points.subarray(2 * e), 2 * n), s.set(t.sigma.subarray(0, n)), s.set(t.sigma.subarray(e), n), i.set(t.fixed.subarray(0, n)), i.set(t.fixed.subarray(e), n), t.points = r, t.sigma = s, t.fixed = i;
}
function Ed(t, n, e, o, r, s) {
	const i = Math.hypot(r - e, s - o);
	if (i < 1e-9) return;
	const a = (r - e) / i, l = (s - o) / i;
	for (const c of n) {
		const n = t.edges[c >> 1], e = !(1 & c), o = n.points.length >> 1;
		if (o < 4) continue;
		const i = Math.min(3, o - 1), h = e ? i : o - 1 - i, f = e ? 0 : o - 1;
		if ((Ld(n, h) - Ld(n, f)) * a + (Rd(n, h) - Rd(n, f)) * l <= 0) continue;
		let u = 0;
		for (; o - u > 4;) {
			const t = e ? u + 1 : o - 2 - u;
			if (!((Ld(n, t) - r) * a + (Rd(n, t) - s) * l < 0)) break;
			u++;
		}
		0 !== u && (e ? Td(n, 1, 1 + u) : Td(n, o - 1 - u, o - 1));
	}
}
function Bd(t, n, e, o) {
	const { width: r, height: s } = t, i = 0 === n || n === r ? n : o.x, a = 0 === e || e === s ? e : o.y;
	return i < 0 || i > r || a < 0 || a > s ? null : {
		x: i,
		y: a,
		sigma: o.sigma
	};
}
var jd = class {
	next;
	finit;
	ginit;
	gtest;
	stage1 = !0;
	iv;
	stmin = 0;
	stmax;
	width;
	width1;
	stpmin = 0;
	stpmax;
	count = 0;
	bestTrial = void 0;
	constructor(t, n, e, o) {
		const r = Kd(Hd(e, o), 0);
		this.next = r, this.finit = t, this.ginit = n, this.gtest = 1e-4 * n, this.iv = {
			stx: 0,
			fx: t,
			dx: n,
			sty: 0,
			fy: t,
			dy: n,
			brackt: !1
		}, this.stmax = r + 4 * r, this.width = o, this.width1 = 2 * o, this.stpmax = o;
	}
	get stp() {
		return this.next;
	}
	get best() {
		return this.bestTrial;
	}
	get evals() {
		return this.count;
	}
	update(t, n) {
		this.count++;
		const e = this.next, o = this.finit + e * this.gtest;
		Number.isFinite(t) || (t = 1 / 0), Number.isFinite(n) || (n = 0), t <= o && (void 0 === this.bestTrial || t < this.bestTrial.value) && (this.bestTrial = {
			step: e,
			value: t
		}), this.stage1 && t <= o && n >= 0 && (this.stage1 = !1);
		const r = this.iv;
		if (r.brackt && (e <= this.stmin || e >= this.stmax)) return "stop";
		if (r.brackt && this.stmax - this.stmin <= .1 * this.stmax) return "stop";
		if (e >= this.stpmax && t <= o && n <= this.gtest) return "stop";
		if (e <= this.stpmin && (t > o || n >= this.gtest)) return "stop";
		if (t <= o && Math.abs(n) <= .9 * -this.ginit) return "converged";
		if (this.count >= 10) return "stop";
		let s;
		if (this.stage1 && t <= r.fx && t > o) {
			const o = this.gtest;
			r.fx -= r.stx * o, r.fy -= r.sty * o, r.dx -= o, r.dy -= o, s = Od(r, e, t - e * o, n - o, this.stmin, this.stmax), r.fx += r.stx * o, r.fy += r.sty * o, r.dx += o, r.dy += o;
		} else s = Od(r, e, t, n, this.stmin, this.stmax);
		return r.brackt && (Math.abs(r.sty - r.stx) >= .66 * this.width1 && (s = r.stx + .5 * (r.sty - r.stx)), this.width1 = this.width, this.width = Math.abs(r.sty - r.stx)), r.brackt ? (this.stmin = Math.min(r.stx, r.sty), this.stmax = Math.max(r.stx, r.sty)) : (this.stmin = s + 1.1 * (s - r.stx), this.stmax = s + 4 * (s - r.stx)), s = Hd(Kd(s, this.stpmin), this.stpmax), this.next = s, r.brackt && (s <= this.stmin || s >= this.stmax) || r.brackt && this.stmax - this.stmin <= .1 * this.stmax ? "stop" : "eval";
	}
};
function Od(t, n, e, o, r, s) {
	const { stx: i, fx: a, dx: l } = t, c = o * (l / Math.abs(l));
	let h = function(t, n, e, o, r, s) {
		const { stx: i, fx: a, dx: l, sty: c, fy: h, dy: f, brackt: u } = t, d = o * (l / Math.abs(l));
		if (e > a) {
			const t = 3 * (a - e) / (n - i) + l + o, r = Dd(t, l, o), s = n < i ? -r : r, c = i + (s - l + t) / (s - l + s + o) * (n - i), h = i + l / ((a - e) / (n - i) + l) / 2 * (n - i);
			return Math.abs(c - i) < Math.abs(h - i) ? c : c + (h - c) / 2;
		}
		if (d < 0) {
			const t = 3 * (a - e) / (n - i) + l + o, r = Dd(t, l, o), s = n > i ? -r : r, c = n + (s - o + t) / (s - o + s + l) * (i - n), h = n + o / (o - l) * (i - n);
			return Math.abs(c - n) > Math.abs(h - n) ? c : h;
		}
		if (Math.abs(o) < Math.abs(l)) {
			const t = 3 * (a - e) / (n - i) + l + o, h = Dd(t, l, o), f = n > i ? -h : h, d = (f - o + t) / (f + (l - o) + f);
			let y;
			y = d < 0 && 0 !== f ? n + d * (i - n) : n > i ? s : r;
			const p = n + o / (o - l) * (i - n);
			if (u) {
				const t = Math.abs(y - n) < Math.abs(p - n) ? y : p, e = n + .66 * (c - n);
				return n > i ? Hd(t, e) : Kd(t, e);
			}
			return Kd(Hd(Math.abs(y - n) > Math.abs(p - n) ? y : p, s), r);
		}
		if (u) {
			const t = 3 * (e - h) / (c - n) + o + f, r = Dd(t, o, f), s = n > c ? -r : r;
			return n + (s - o + t) / (s - o + s + f) * (c - n);
		}
		return n > i ? s : r;
	}(t, n, e, o, r, s);
	const f = t.brackt || e > a || c < 0;
	return e > a ? (t.sty = n, t.fy = e, t.dy = o) : (c < 0 && (t.sty = i, t.fy = a, t.dy = l), t.stx = n, t.fx = e, t.dx = o), t.brackt = f, Number.isFinite(h) || (h = f ? .5 * (t.stx + t.sty) : s), h;
}
function Dd(t, n, e) {
	const o = Kd(Kd(Math.abs(t), Math.abs(n)), Math.abs(e)), r = t / o, s = r * r - n / o * (e / o);
	return o * Math.sqrt(s > 0 ? s : 0);
}
function Kd(t, n) {
	return Number.isNaN(t) ? n : Number.isNaN(n) || t > n ? t : n;
}
function Hd(t, n) {
	return Number.isNaN(t) ? n : Number.isNaN(n) || t < n ? t : n;
}
function Xd(t, n, e) {
	let o = n.evaluate(t, e, n.x, n.g);
	const r = o, s = [];
	let i = ry(n.x.length), a = 0;
	for (let l = 0; l < t.maxIters && !(t.budget <= 0); l++) {
		const r = _d(n.start, n.x, n.g, t.maxTotal);
		if (r <= 1e-6 * t.scalePg) break;
		const c = Gd(n.g, s, n.start, n.x, n.dir, t.maxTotal), h = ny(n.dir);
		if (!(h >= 1e-12 && c < 0)) break;
		const f = t.maxStep / h, u = 0 === l ? f : Math.min(f, 1), d = n.search(t, e, o, c, u, f);
		if (void 0 === d) break;
		const y = (o - d.energy) / t.scaleF;
		void 0 !== t.onStep && t.onStep({
			part: e,
			iter: l,
			step: d.step,
			trials: d.trials,
			energy: d.energy,
			rel: y,
			moved: ey(n.x, n.trial),
			pg: r
		});
		const p = Qd(n.x, n.trial, n.g, n.tg, i);
		if (n.accept(), o = d.energy, a = l + 1, t.budget--, y < 1e-7) break;
		if (p) {
			const t = 3 === s.length ? s.shift() : void 0;
			s.push(i), i = t ?? ry(n.x.length);
		}
	}
	return n.scatter(t.pos), {
		before: r,
		after: o,
		iters: a
	};
}
var Wd = class {
	ids;
	start;
	pin;
	x;
	g;
	dir;
	trial;
	tg;
	bestX;
	bestG;
	constructor(t, n, e, o) {
		const r = t.length;
		this.ids = t, this.start = new Float64Array(2 * r), this.pin = new Uint8Array(r), this.x = new Float64Array(2 * r);
		for (let s = 0; s < r; s++) {
			const r = t[s];
			this.start[2 * s] = n[2 * r], this.start[2 * s + 1] = n[2 * r + 1], this.x[2 * s] = o[2 * r], this.x[2 * s + 1] = o[2 * r + 1], this.pin[s] = e[r];
		}
		this.g = new Float64Array(2 * r), this.dir = new Float64Array(2 * r), this.trial = this.x.slice(), this.tg = new Float64Array(2 * r), this.bestX = this.x.slice(), this.bestG = new Float64Array(2 * r);
	}
	evaluate(t, n, e, o) {
		const { ids: r, pin: s } = this, { pos: i, gfull: a } = t;
		for (let c = 0; c < r.length; c++) {
			const t = r[c];
			i[2 * t] = e[2 * c], i[2 * t + 1] = e[2 * c + 1];
		}
		const l = t.objective(i, a, n);
		t.evals++;
		for (let c = 0; c < r.length; c++) {
			const t = r[c];
			o[2 * c] = 1 & s[c] ? 0 : a[2 * t], o[2 * c + 1] = 2 & s[c] ? 0 : a[2 * t + 1];
		}
		return l;
	}
	search(t, n, e, o, r, s) {
		const i = new jd(e, o, r, s);
		let a, l, c, h = NaN;
		do {
			a = i.stp, Jd(this.start, this.pin, this.x, this.dir, a, t.maxTotal, this.trial), l = this.evaluate(t, n, this.trial, this.tg);
			const e = Vd(this.start, this.x, this.dir, a, this.tg, t.maxTotal);
			c = i.update(l, e);
			const o = i.best;
			void 0 !== o && o.step === a && h !== a && (h = a, this.bestX.set(this.trial), this.bestG.set(this.tg));
		} while ("eval" === c);
		if ("converged" === c) return {
			energy: l,
			step: a,
			trials: i.evals
		};
		const f = i.best;
		return void 0 !== f ? (f.step !== a && (this.trial.set(this.bestX), this.tg.set(this.bestG)), {
			energy: f.value,
			step: f.step,
			trials: i.evals
		}) : void 0;
	}
	accept() {
		const t = this.x;
		this.x = this.trial, this.trial = t;
		const n = this.g;
		this.g = this.tg, this.tg = n;
	}
	scatter(t) {
		const { ids: n, x: e } = this;
		for (let o = 0; o < n.length; o++) {
			const r = n[o];
			t[2 * r] = e[2 * o], t[2 * r + 1] = e[2 * o + 1];
		}
	}
};
function Gd(t, n, e, o, r, s) {
	Zd(t, n, r), Yd(e, o, r, s);
	let i = ty(t, r);
	return i >= 0 && (n.length = 0, Zd(t, n, r), Yd(e, o, r, s), i = ty(t, r)), i;
}
function Zd(t, n, e) {
	const o = n.length, r = t.length, s = new Float64Array(o);
	e.set(t);
	for (let a = o - 1; a >= 0; a--) {
		const { s: t, y: o, rho: i } = n[a], l = i * ty(t, e);
		s[a] = l;
		for (let n = 0; n < r; n++) e[n] -= l * o[n];
	}
	let i = 1;
	if (o > 0) {
		const { s: t, y: e } = n[o - 1], r = ty(e, e);
		i = ty(t, e) / (r > 1e-300 ? r : 1e-300);
	}
	for (let a = 0; a < r; a++) e[a] *= i;
	for (let a = 0; a < o; a++) {
		const { s: t, y: o, rho: i } = n[a], l = i * ty(o, e), c = s[a] - l;
		for (let n = 0; n < r; n++) e[n] += c * t[n];
	}
	for (let a = 0; a < r; a++) e[a] = -e[a];
}
function Qd(t, n, e, o, r) {
	const { s, y: i } = r;
	for (let l = 0; l < t.length; l++) s[l] = n[l] - t[l], i[l] = o[l] - e[l];
	const a = ty(i, s);
	return a > 1e-12 * Math.sqrt(ty(i, i)) * Math.sqrt(ty(s, s)) && (r.rho = 1 / a, !0);
}
function Yd(t, n, e, o) {
	const r = .999999999 * o;
	for (let s = 0; s < n.length; s += 2) {
		const o = n[s] - t[s], i = n[s + 1] - t[s + 1], a = Math.sqrt(o * o + i * i);
		if (a < r) continue;
		const l = o / a, c = i / a, h = l * e[s] + c * e[s + 1];
		h > 0 && (e[s] -= h * l, e[s + 1] -= h * c);
	}
}
function _d(t, n, e, o) {
	const r = .999999999 * o;
	let s = 0;
	for (let i = 0; i < n.length; i += 2) {
		let o = e[i], a = e[i + 1];
		const l = n[i] - t[i], c = n[i + 1] - t[i + 1], h = Math.sqrt(l * l + c * c);
		if (h >= r) {
			const t = l / h, n = c / h, e = o * t + a * n;
			e < 0 && (o -= e * t, a -= e * n);
		}
		const f = Math.sqrt(o * o + a * a);
		f > s && (s = f);
	}
	return s;
}
function Vd(t, n, e, o, r, s) {
	let i = 0;
	for (let a = 0; a < n.length; a += 2) {
		const l = n[a] + e[a] * o - t[a], c = n[a + 1] + e[a + 1] * o - t[a + 1], h = Math.sqrt(l * l + c * c);
		let f = e[a], u = e[a + 1];
		if (h > s) {
			const t = l / h, n = c / h, e = t * f + n * u, o = s / h;
			f = o * (f - e * t), u = o * (u - e * n);
		}
		i += r[a] * f + r[a + 1] * u;
	}
	return i;
}
function Jd(t, n, e, o, r, s, i) {
	for (let a = 0, l = 0; a < e.length; a += 2, l++) {
		let c = e[a] + o[a] * r, h = e[a + 1] + o[a + 1] * r;
		const f = c - t[a], u = h - t[a + 1], d = Math.sqrt(f * f + u * u);
		if (d > s) {
			const n = s / d;
			c = t[a] + f * n, h = t[a + 1] + u * n;
		}
		1 & n[l] && (c = t[a]), 2 & n[l] && (h = t[a + 1]), i[a] = c, i[a + 1] = h;
	}
}
function ty(t, n) {
	let e = 0;
	for (let o = 0; o < t.length; o += 2) e += t[o] * n[o] + t[o + 1] * n[o + 1];
	return e;
}
function ny(t) {
	let n = 0;
	for (let e = 0; e < t.length; e += 2) {
		const o = Math.sqrt(t[e] * t[e] + t[e + 1] * t[e + 1]);
		o > n && (n = o);
	}
	return n;
}
function ey(t, n) {
	let e = 0;
	for (let o = 0; o < t.length; o += 2) {
		const r = t[o] - n[o], s = t[o + 1] - n[o + 1], i = Math.sqrt(r * r + s * s);
		i > e && (e = i);
	}
	return e;
}
function oy(t) {
	const n = new Uint32Array(t);
	for (let e = 0; e < t; e++) n[e] = e;
	return n;
}
function ry(t) {
	return {
		s: new Float64Array(t),
		y: new Float64Array(t),
		rho: 0
	};
}
function sy(t) {
	return t >= .5 ? Math.floor(t) : 0 - Math.floor(1 - t);
}
var iy = class {
	count = 0;
	t = /* @__PURE__ */ new Float64Array(16);
	kind = /* @__PURE__ */ new Uint8Array(16);
	line = /* @__PURE__ */ new Float64Array(16);
	vt = /* @__PURE__ */ new Float64Array(8);
	vl = /* @__PURE__ */ new Float64Array(8);
	ht = /* @__PURE__ */ new Float64Array(8);
	hl = /* @__PURE__ */ new Float64Array(8);
	reserve(t) {
		if (t <= this.vt.length) return;
		let n = this.vt.length;
		for (; n < t;) n *= 2;
		this.vt = new Float64Array(n), this.vl = new Float64Array(n), this.ht = new Float64Array(n), this.hl = new Float64Array(n), this.t = new Float64Array(2 * n), this.kind = new Uint8Array(2 * n), this.line = new Float64Array(2 * n);
	}
};
function ay(t, n) {
	return Math.abs(n - t) > 1e-12 && (e = Math.min(t, n), o = Math.max(t, n), e > -1e9 && o < 1e9 && o - e < 1048576);
	var e, o;
}
function ly(t, n) {
	return ay(t, n) ? Math.ceil(Math.abs(n - t)) : 0;
}
function cy(t, n, e, o) {
	if (!ay(t, n)) return 0;
	const r = n - t, s = t < n ? t : n, i = t < n ? n : t;
	let a = 0;
	for (let l = Math.ceil(s); l < i; l += 1) {
		const n = (l - t) / r;
		n > 1e-9 && n < 1 - 1e-9 && (e[a] = n, o[a] = l, a++);
	}
	return a;
}
function hy(t, n) {
	return Math.max(33554432, 4 * t * n);
}
function fy(t, n) {
	return 4 * n * t + (t + 1) * (n * (n + 1) / 2 + n + 1);
}
var uy = class {
	count = 0;
	edge = /* @__PURE__ */ new Int32Array(0);
	left = /* @__PURE__ */ new Int32Array(0);
	right = /* @__PURE__ */ new Int32Array(0);
	va = /* @__PURE__ */ new Int32Array(0);
	vb = /* @__PURE__ */ new Int32Array(0);
	fx = /* @__PURE__ */ new Float64Array(0);
	fy = /* @__PURE__ */ new Float64Array(0);
	tx = /* @__PURE__ */ new Float64Array(0);
	ty = /* @__PURE__ */ new Float64Array(0);
	fkind = /* @__PURE__ */ new Uint8Array(0);
	tkind = /* @__PURE__ */ new Uint8Array(0);
	fline = /* @__PURE__ */ new Float64Array(0);
	tline = /* @__PURE__ */ new Float64Array(0);
	next = /* @__PURE__ */ new Int32Array(0);
	constructor(t) {
		this.grow(t);
	}
	grow(t) {
		const n = this.count, e = (e) => {
			const o = new Int32Array(t);
			return o.set(e.subarray(0, n)), o;
		}, o = (e) => {
			const o = new Float64Array(t);
			return o.set(e.subarray(0, n)), o;
		}, r = (e) => {
			const o = new Uint8Array(t);
			return o.set(e.subarray(0, n)), o;
		};
		this.edge = e(this.edge), this.left = e(this.left), this.right = e(this.right), this.va = e(this.va), this.vb = e(this.vb), this.fx = o(this.fx), this.fy = o(this.fy), this.tx = o(this.tx), this.ty = o(this.ty), this.fkind = r(this.fkind), this.tkind = r(this.tkind), this.fline = o(this.fline), this.tline = o(this.tline), this.next = e(this.next);
	}
}, dy = class {
	map;
	unknowns;
	image;
	fills;
	width;
	height;
	wKink = 1;
	wAnchor = 0;
	band = null;
	cutResidual = 0;
	restResidual = 0;
	active = null;
	pieces = new uy(4096);
	head;
	vhead;
	touched = /* @__PURE__ */ new Int32Array(1024);
	touchedCount = 0;
	vrows;
	vrowCount = 0;
	cross = new iy();
	carry = /* @__PURE__ */ new Float64Array(0);
	cov = /* @__PURE__ */ new Float64Array(0);
	suf = /* @__PURE__ */ new Float64Array(0);
	g = /* @__PURE__ */ new Float64Array(0);
	kap = /* @__PURE__ */ new Float64Array(0);
	segs = /* @__PURE__ */ new Int32Array(0);
	pieceG = /* @__PURE__ */ new Float64Array(0);
	runCut = 0;
	constructor(t, n, e, o) {
		const r = t.width, s = t.height;
		if (e.width !== r || e.height !== s || e.data.length < 4 * r * s) throw new RangeError("BandProblem: the image must have the map size and four channels");
		for (const i of t.edges) if (i.left >= o.length || i.right >= o.length) throw new RangeError("BandProblem: a face of the map has no fill");
		this.map = t, this.unknowns = n, this.image = e, this.fills = o, this.width = r, this.height = s, this.head = new Int32Array(r * s).fill(-1), this.vhead = new Int32Array(s).fill(-1), this.vrows = new Int32Array(s);
	}
	bucket(t) {
		const { head: n, vhead: e } = this;
		for (let i = 0; i < this.touchedCount; i++) n[this.touched[i]] = -1;
		this.touchedCount = 0;
		for (let i = 0; i < this.vrowCount; i++) e[this.vrows[i]] = -1;
		this.vrowCount = 0, this.pieces.count = 0;
		const o = this.map.edges, r = this.active, s = null === r ? o.length : r.edges.length;
		for (let i = 0; i < s; i++) {
			const n = null === r ? i : r.edges[i], e = o[n], s = this.unknowns.of[n], a = s.length;
			if (a < 2) continue;
			const l = e.closed ? a : a - 1;
			for (let o = 0; o < l; o++) this.cutSegment(n, s[o], o + 1 === a ? s[0] : s[o + 1], e.left, e.right, t);
		}
		this.touched.subarray(0, this.touchedCount).sort(), this.vrows.subarray(0, this.vrowCount).sort();
	}
	cutSegment(t, n, e, o, r, s) {
		const i = s[2 * n], a = s[2 * n + 1], l = s[2 * e], c = s[2 * e + 1], h = this.cross, f = function(t, n, e, o, r) {
			r.reserve(Math.max(ly(t, e), ly(n, o)) + 2);
			const { vt: s, vl: i, ht: a, hl: l } = r, c = cy(t, e, s, i), h = cy(n, o, a, l), f = e - t > 0, u = o - n > 0;
			let d = 0, y = 0, p = 0;
			for (; d < c || y < h;) {
				const t = f ? d : c - 1 - d, n = u ? y : h - 1 - y;
				y >= h || d < c && s[t] <= a[n] ? (r.t[p] = s[t], r.kind[p] = 1, r.line[p] = i[t], d++) : (r.t[p] = a[n], r.kind[p] = 2, r.line[p] = l[n], y++), p++;
			}
			return r.count = p, p;
		}(i, a, l, c, h);
		let u = 0, d = i, y = a, p = 0, g = 0;
		for (let m = 0; m <= f; m++) {
			let s, M, x, w, b;
			if (m === f ? (s = 1, M = l, x = c, w = 0, b = 0) : (s = h.t[m], w = h.kind[m], b = h.line[m], 1 === w ? (M = b, x = a + (c - a) * s) : (M = i + (l - i) * s, x = b)), s - u > 1e-9) {
				const h = .5 * (u + s), f = sy(i + (l - i) * h), m = sy(a + (c - a) * h);
				this.file(t, n, e, o, r, d, y, M, x, p, g, w, b, f, m);
			}
			u = s, d = M, y = x, p = w, g = b;
		}
	}
	file(t, n, e, o, r, s, i, a, l, c, h, f, u, d, y) {
		const p = this.width;
		if (y < 0 || y >= this.height || d >= p) return;
		const g = y, m = this.pieces;
		m.count === m.edge.length && m.grow(2 * m.edge.length);
		const M = m.count++;
		if (m.edge[M] = t, m.left[M] = o, m.right[M] = r, m.va[M] = n, m.vb[M] = e, m.fx[M] = s, m.fy[M] = i, m.tx[M] = a, m.ty[M] = l, m.fkind[M] = c, m.fline[M] = h, m.tkind[M] = f, m.tline[M] = u, d < 0) return this.vhead[g] < 0 && (this.vrows[this.vrowCount++] = g), m.next[M] = this.vhead[g], void (this.vhead[g] = M);
		const x = g * p + (null === this.band ? d : this.nearestInBand(g, d));
		if (this.head[x] < 0) {
			if (this.touchedCount === this.touched.length) {
				const t = new Int32Array(2 * this.touched.length);
				t.set(this.touched), this.touched = t;
			}
			this.touched[this.touchedCount++] = x;
		}
		m.next[M] = this.head[x], this.head[x] = M;
	}
	nearestInBand(t, n) {
		const e = this.band.inBand, o = this.width, r = t * o;
		if (e[r + n]) return n;
		for (let s = 1; s < 4; s++) {
			if (n >= s && e[r + n - s]) return n - s;
			if (n + s < o && e[r + n + s]) return n + s;
		}
		return n;
	}
	energy(t, n) {
		this.bucket(t);
		const e = this.active;
		if (null !== n) if (null === e) n.fill(0, 0, 2 * this.unknowns.count);
		else for (let r = 0; r < e.vars.length; r++) {
			const t = e.vars[r];
			n[2 * t] = 0, n[2 * t + 1] = 0;
		}
		const o = this.bandData(t, n) + this.priors(t, n);
		if (null !== n) {
			const t = this.unknowns.pin, o = null === e ? this.unknowns.count : e.vars.length;
			for (let r = 0; r < o; r++) {
				const o = null === e ? r : e.vars[r];
				1 & t[o] && (n[2 * o] = 0), 2 & t[o] && (n[2 * o + 1] = 0);
			}
		}
		return o;
	}
	priors(t, n) {
		const e = this.active, { of: o, start: r, junction: s } = this.unknowns, i = this.map.edges, a = this.wKink;
		let l = 0;
		const c = null === e ? i.length : e.edges.length;
		for (let f = 0; f < c; f++) {
			const r = null === e ? f : e.edges[f], s = o[r], c = s.length;
			if (c < 3) continue;
			const h = i[r].closed, u = h ? c : c - 1;
			for (let e = h ? 0 : 1; e < u; e++) {
				const o = s[(e + c - 1) % c], r = s[e], i = s[(e + 1) % c], h = t[2 * o] - 2 * t[2 * r] + t[2 * i], f = t[2 * o + 1] - 2 * t[2 * r + 1] + t[2 * i + 1], u = Math.sqrt(h * h + f * f + 1e-4);
				if (l += a * u, null !== n) {
					const t = a / u;
					n[2 * o] += t * h, n[2 * o + 1] += t * f, n[2 * r] -= 2 * t * h, n[2 * r + 1] -= 2 * t * f, n[2 * i] += t * h, n[2 * i + 1] += t * f;
				}
			}
		}
		const h = null === e ? this.unknowns.count : e.vars.length;
		for (let f = 0; f < h; f++) {
			const o = null === e ? f : e.vars[f], i = s[o] ? 4 * this.wAnchor : this.wAnchor, a = t[2 * o] - r[2 * o], c = t[2 * o + 1] - r[2 * o + 1];
			l += i * (a * a + c * c), null !== n && (n[2 * o] += 2 * i * a, n[2 * o + 1] += 2 * i * c);
		}
		return l;
	}
	bandData(t, n) {
		return this.bandDataWith(t, n, !1);
	}
	bandDataCells(t, n) {
		return this.bandDataWith(t, n, !0);
	}
	bandDataWith(t, n, e) {
		const o = this.band, r = this.active, s = null !== n;
		if (s) {
			const t = 4 * this.pieces.count;
			this.pieceG.length < t && (this.pieceG = new Float64Array(Math.max(t, 2 * this.pieceG.length))), this.pieceG.fill(0, 0, t);
		}
		let i = 0;
		const a = null === r ? o.runCount : r.runs.length;
		for (let l = 0; l < a; l++) {
			const t = null === r ? l : r.runs[l];
			i += e ? this.runEnergyCells(t, s) : this.runEnergy(t, s);
		}
		return null !== n && this.scatterAll(t, n), i;
	}
	scatterAll(t, n) {
		for (let e = 0; e < this.vrowCount; e++) for (let o = this.vhead[this.vrows[e]]; o >= 0; o = this.pieces.next[o]) this.scatterPiece(o, t, n);
		for (let e = 0; e < this.touchedCount; e++) for (let o = this.head[this.touched[e]]; o >= 0; o = this.pieces.next[o]) this.scatterPiece(o, t, n);
	}
	scatterPiece(t, n, e) {
		const o = this.pieceG, r = this.pieces, s = 4 * t;
		0 === o[s] && 0 === o[s + 1] || py(r.fkind[t], r.fline[t], r.va[t], r.vb[t], r.va[t], o[s], o[s + 1], n, e), 0 === o[s + 2] && 0 === o[s + 3] || py(r.tkind[t], r.tline[t], r.va[t], r.vb[t], r.vb[t], o[s + 2], o[s + 3], n, e);
	}
	slot(t, n, e) {
		const o = this.band.faces;
		for (let r = 0; r < n; r++) if (o[t + r] === e) return r;
		return 0;
	}
	startRun(t) {
		const n = this.band, e = n.nf[t], o = n.fstart[t], r = this.carry;
		r.fill(0, 0, e), r[0] = 1, this.runCut = 0;
		const s = 0 === n.x0[t] ? this.vhead[n.y[t]] : -1, i = this.pieces;
		for (let a = s; a >= 0; a = i.next[a]) {
			const t = i.ty[a] - i.fy[a];
			r[this.slot(o, e, i.left[a])] += t, r[this.slot(o, e, i.right[a])] -= t;
		}
		return s;
	}
	deposit(t, n, e, o) {
		const { carry: r, cov: s } = this, i = this.pieces;
		for (let a = 0; a < n; a++) s[a] = r[a];
		for (let a = this.head[e]; a >= 0; a = i.next[a]) {
			const e = i.ty[a] - i.fy[a], l = e * (o - .5 * (i.fx[a] + i.tx[a])), c = this.slot(t, n, i.left[a]), h = this.slot(t, n, i.right[a]);
			s[c] += l, s[h] -= l, r[c] += e, r[h] -= e;
		}
	}
	pixelEnergy(t, n, e, o) {
		const r = this.band, s = r.nf[t], i = r.weight[r.first[t] + n];
		if (0 === i) return null !== e && e.fill(0, o, o + s), 0;
		const a = 4 * (r.y[t] * this.width + r.x0[t] + n), l = this.image.data, c = r.colour, h = r.cstart[t] + 4 * n * s, f = this.cov;
		let u = -l[a], d = -l[a + 1], y = -l[a + 2], p = -l[a + 3];
		for (let m = 0; m < s; m++) {
			const t = f[m], n = h + 4 * m;
			u += t * c[n], d += t * c[n + 1], y += t * c[n + 2], p += t * c[n + 3];
		}
		const g = u * u + d * d + y * y + p * p;
		if (null !== e) for (let m = 0; m < s; m++) {
			const t = h + 4 * m, n = u * c[t] + d * c[t + 1] + y * c[t + 2] + p * c[t + 3];
			e[o + m] = 2 * i * n;
		}
		return i * g;
	}
	pieceGrads(t, n, e, o, r, s, i, a) {
		const l = this.pieces, c = this.pieceG;
		for (let h = this.head[e]; h >= 0; h = l.next[h]) {
			const e = this.slot(t, n, l.left[h]), f = this.slot(t, n, l.right[h]), u = r[s + e] - r[s + f], d = i[a + e] - i[a + f], y = l.ty[h] - l.fy[h], p = o - .5 * (l.fx[h] + l.tx[h]), g = -.5 * y * u, m = 4 * h;
			c[m] = g, c[m + 1] = -p * u - d, c[m + 2] = g, c[m + 3] = p * u + d;
		}
	}
	virtualGrads(t, n, e, o, r) {
		const s = this.pieces, i = this.pieceG;
		for (let a = e; a >= 0; a = s.next[a]) {
			const e = o[r + this.slot(t, n, s.left[a])] - o[r + this.slot(t, n, s.right[a])], l = 4 * a;
			i[l] = 0, i[l + 1] = -e, i[l + 2] = 0, i[l + 3] = e;
		}
	}
	runEnergy(t, n) {
		const e = this.band, o = e.x0[t], r = e.x1[t] - o + 1, s = e.nf[t], i = e.fstart[t], a = s * (s + 1) / 2 + s + 1, l = e.pstart[t], c = e.prefix, h = this.startRun(t), f = e.y[t] * this.width + o, u = this.head, { carry: d, segs: y, kap: p, g } = this;
		let m = 0, M = 0, x = 0, w = 0, b = 0;
		for (; b < r;) {
			if (u[f + b] < 0) {
				let t = b + 1;
				for (; t < r && u[f + t] < 0;) t++;
				if (m += gy(c, l + b * a, l + t * a, d, s), n) {
					y[3 * M] = b, y[3 * M + 1] = t, y[3 * M + 2] = w, M++;
					for (let t = 0; t < s; t++) p[w + t] = d[t];
					w += s;
				}
				b = t;
				continue;
			}
			this.deposit(i, s, f + b, o + b + 1), n && (y[3 * M] = b, y[3 * M + 1] = -1, y[3 * M + 2] = x, M++);
			const e = this.pixelEnergy(t, b, n ? g : null, x);
			n && (x += s), m += e, this.runCut += e, b++;
		}
		if (!n) return m;
		const A = this.suf;
		A.fill(0, 0, s);
		for (let k = M - 1; k >= 0; k--) {
			const t = y[3 * k], n = y[3 * k + 1], e = y[3 * k + 2];
			if (n >= 0) my(c, l + t * a, l + n * a, p, e, s, A);
			else {
				this.pieceGrads(i, s, f + t, o + t + 1, g, e, A, 0);
				for (let t = 0; t < s; t++) A[t] += g[e + t];
			}
		}
		return this.virtualGrads(i, s, h, A, 0), m;
	}
	runEnergyCells(t, n) {
		const e = this.band, o = e.x0[t], r = e.x1[t] - o + 1, s = e.nf[t], i = e.fstart[t], a = this.startRun(t), l = e.y[t] * this.width + o, c = new Float64Array(r * s);
		let h = 0;
		for (let u = 0; u < r; u++) this.deposit(i, s, l + u, o + u + 1), h += this.pixelEnergy(t, u, n ? c : null, u * s);
		if (!n) return h;
		const f = new Float64Array((r + 1) * s);
		for (let u = r - 1; u >= 0; u--) for (let t = 0; t < s; t++) f[u * s + t] = f[(u + 1) * s + t] + c[u * s + t];
		this.virtualGrads(i, s, a, f, 0);
		for (let u = 0; u < r; u++) this.pieceGrads(i, s, l + u, o + u + 1, c, u * s, f, (u + 1) * s);
		return h;
	}
	setup(t = hy(this.width, this.height)) {
		const n = this.unknowns.start;
		this.band = null, this.active = null, this.bucket(n);
		const e = this.build(t);
		if (null === e) return !1;
		this.band = e, this.carry = new Float64Array(e.maxNf), this.cov = new Float64Array(e.maxNf), this.suf = new Float64Array(e.maxNf), this.g = new Float64Array(e.maxLen * e.maxNf), this.kap = new Float64Array(e.maxLen * e.maxNf), this.segs = new Int32Array(3 * e.maxLen);
		let o = 0, r = 0;
		for (let s = 0; s < e.runCount; s++) {
			const t = this.runEnergy(s, !1);
			o += this.runCut, r += t - this.runCut;
		}
		return this.cutResidual = o, this.restResidual = r, !0;
	}
	build(t) {
		const n = this.width, e = this.height, o = this.bandPixels(), r = [], s = [], i = [], a = [], l = [], c = [], h = [], f = [], u = [];
		let d = 0, y = 0, p = 0, g = 1, m = 1;
		const M = [], x = [];
		for (let A = 0; A < e; A++) {
			const e = this.rowSeed(A);
			M.length = 0, x.length = 0, M.push(e ?? -1), x.push(1), this.carryList(this.vhead[A], M, x);
			let w = 0;
			for (; w < n;) {
				if (!o[A * n + w]) {
					w++;
					continue;
				}
				const b = w;
				for (; w < n && o[A * n + w];) w++;
				const k = w - 1;
				let v, F;
				if (0 === b) v = e ?? -1, F = null !== e;
				else {
					let t = -1;
					for (let n = 0; n < x.length; n++) (t < 0 || x[n] >= x[t]) && (t = n);
					v = t < 0 ? -1 : M[t], F = t >= 0 && -1 !== M[t] && Math.abs(x[t] - 1) < 1e-6;
					for (let n = 0; F && n < x.length; n++) F = M[n] === M[t] || Math.abs(x[n]) < 1e-6;
				}
				const I = f.length;
				f.push(v), this.runFaces(A, b, k, f, I);
				const N = f.length - I, S = k - b + 1;
				if (N > g && (g = N), S > m && (m = S), p += fy(S, N), p > t) return null;
				0 !== b && (M.length = 0, x.length = 0, M.push(v), x.push(1));
				for (let t = b; t <= k; t++) this.carryList(this.head[A * n + t], M, x);
				r.push(A), s.push(b), i.push(k), a.push(d), l.push(I), c.push(N), h.push(y), d += S, y += 4 * S * N;
				for (let t = 0; t < S; t++) u.push(F ? 1 : 0);
			}
		}
		const w = r.length, b = {
			runCount: w,
			y: Int32Array.from(r),
			x0: Int32Array.from(s),
			x1: Int32Array.from(i),
			first: Int32Array.from(a),
			fstart: Int32Array.from(l),
			nf: Int32Array.from(c),
			cstart: Int32Array.from(h),
			pstart: new Int32Array(w),
			faces: Int32Array.from(f),
			colour: new Float64Array(y),
			prefix: /* @__PURE__ */ new Float64Array(0),
			weight: Float64Array.from(u),
			cells: d,
			inBand: o,
			entries: p,
			maxNf: g,
			maxLen: m
		};
		return this.fillColours(b), {
			...b,
			prefix: this.fillPrefix(b)
		};
	}
	bandPixels() {
		const t = this.width, n = this.height, e = new Uint8Array(t * n), o = (o, r) => {
			const s = Math.max(r - 1, 0), i = Math.min(r + 1, n - 1), a = Math.max(o - 1, 0), l = Math.min(o + 1, t - 1);
			for (let n = s; n <= i; n++) for (let o = a; o <= l; o++) e[n * t + o] = 1;
		};
		for (let r = 0; r < this.touchedCount; r++) {
			const n = this.touched[r];
			o(n % t, Math.floor(n / t));
		}
		for (let r = 0; r < n; r++) this.vhead[r] >= 0 && o(-1, r);
		return e;
	}
	rowSeed(t) {
		const n = this.pieces;
		let e = !1, o = -1, r = 0;
		for (let s = this.vhead[t]; s >= 0; s = n.next[s]) {
			if (-1 === n.left[s] || -1 === n.right[s]) return -1;
			const t = n.ty[s] - n.fy[s];
			if (0 === t) continue;
			const i = .5 * (n.fx[s] + n.tx[s]);
			(!e || i < r) && (o = t > 0 ? n.right[s] : n.left[s], r = i, e = !0);
		}
		for (let s = 0; s < this.width; s++) {
			for (let i = this.head[t * this.width + s]; i >= 0; i = n.next[i]) {
				const t = n.ty[i] - n.fy[i];
				if (0 === t) continue;
				const s = .5 * (n.fx[i] + n.tx[i]);
				(!e || s < r) && (o = t > 0 ? n.right[i] : n.left[i], r = s, e = !0);
			}
			if (e) break;
		}
		return e ? o : null;
	}
	carryList(t, n, e) {
		const o = this.pieces;
		for (let r = t; r >= 0; r = o.next[r]) {
			const t = o.ty[r] - o.fy[r];
			yy(n, e, o.left[r], t), yy(n, e, o.right[r], -t);
		}
	}
	runFaces(t, n, e, o, r) {
		const s = this.width, i = this.pieces, a = (t) => {
			for (let n = t; n >= 0; n = i.next[n]) for (const t of [i.left[n], i.right[n]]) {
				let n = !1;
				for (let e = r; e < o.length && !n; e++) n = o[e] === t;
				n || o.push(t);
			}
		}, l = Math.max(t - 1, 0), c = Math.min(t + 1, this.height - 1);
		for (let h = l; h <= c; h++) {
			0 === n && a(this.vhead[h]);
			const t = Math.max(n - 1, 0), o = Math.min(e + 1, s - 1);
			for (let n = t; n <= o; n++) a(this.head[h * s + n]);
		}
	}
	fillColours(t) {
		const n = this.width, e = this.image.data, o = /* @__PURE__ */ new Float64Array(4), r = t.colour;
		let s = 0;
		for (let i = 0; i < t.runCount; i++) {
			const a = t.nf[i], l = t.fstart[i], c = t.y[i];
			for (let h = t.x0[i]; h <= t.x1[i]; h++) {
				const i = 4 * (c * n + h);
				for (let n = 0; n < a; n++) {
					const a = t.faces[l + n];
					if (a < 0) r[s] = e[i], r[s + 1] = e[i + 1], r[s + 2] = e[i + 2], r[s + 3] = e[i + 3];
					else {
						const t = this.fills[a];
						void 0 !== t.at ? (t.at(h + .5, c + .5, o), r[s] = o[0], r[s + 1] = o[1], r[s + 2] = o[2], r[s + 3] = o[3]) : (r[s] = t.r, r[s + 1] = t.g, r[s + 2] = t.b, r[s + 3] = t.a);
					}
					s += 4;
				}
			}
		}
	}
	fillPrefix(t) {
		let n = 0;
		for (let l = 0; l < t.runCount; l++) {
			const e = t.nf[l], o = e * (e + 1) / 2 + e + 1;
			n += (t.x1[l] - t.x0[l] + 2) * o;
		}
		const e = new Float64Array(n), o = this.image.data, r = t.colour, s = this.width, i = new Float64Array(t.maxNf * (t.maxNf + 1) / 2 + t.maxNf + 1);
		let a = 0;
		for (let l = 0; l < t.runCount; l++) {
			const n = t.nf[l], c = n * (n + 1) / 2 + n + 1;
			t.pstart[l] = a, i.fill(0, 0, c), a += c;
			const h = t.x1[l] - t.x0[l] + 1;
			for (let f = 0; f < h; f++) {
				const h = t.weight[t.first[l] + f], u = t.cstart[l] + 4 * f * n, d = 4 * (t.y[l] * s + t.x0[l] + f), y = o[d], p = o[d + 1], g = o[d + 2], m = o[d + 3];
				let M = 0;
				for (let t = 0; t < n; t++) {
					const e = u + 4 * t;
					for (let o = t; o < n; o++) {
						const t = u + 4 * o, n = r[e] * r[t] + r[e + 1] * r[t + 1] + r[e + 2] * r[t + 2] + r[e + 3] * r[t + 3];
						i[M] += h * n, M++;
					}
				}
				for (let t = 0; t < n; t++) {
					const n = u + 4 * t, e = r[n] * y + r[n + 1] * p + r[n + 2] * g + r[n + 3] * m;
					i[M + t] += h * e;
				}
				i[c - 1] += h * (y * y + p * p + g * g + m * m), e.set(i.subarray(0, c), a), a += c;
			}
		}
		return e;
	}
	components() {
		const t = this.band, n = this.width, e = this.height, o = this.map.edges.length, r = t.runCount, s = new Int32Array(o + r);
		for (let m = 0; m < s.length; m++) s[m] = m;
		const i = (t) => {
			for (; s[t] !== t;) s[t] = s[s[t]], t = s[t];
			return t;
		}, a = (t, n) => {
			const e = i(t), o = i(n);
			e !== o && (s[Math.max(e, o)] = Math.min(e, o));
		}, { of: l, count: c } = this.unknowns, h = new Int32Array(c).fill(-1);
		for (let m = 0; m < o; m++) {
			const t = l[m];
			for (let n = 0; n < t.length; n++) {
				const e = t[n];
				h[e] < 0 ? h[e] = m : a(h[e], m);
			}
		}
		const f = this.pieces;
		for (let m = 0; m < r; m++) {
			const r = o + m, s = t.y[m], i = Math.max(s - 1, 0), l = Math.min(s + 1, e - 1), c = Math.max(t.x0[m] - 1, 0), h = Math.min(t.x1[m] + 1, n - 1);
			for (let e = i; e <= l; e++) {
				if (0 === t.x0[m]) for (let t = this.vhead[e]; t >= 0; t = f.next[t]) a(r, f.edge[t]);
				for (let t = c; t <= h; t++) for (let o = this.head[e * n + t]; o >= 0; o = f.next[o]) a(r, f.edge[o]);
			}
		}
		const u = new Int32Array(o + r).fill(-1), d = [], y = [];
		for (let m = 0; m < o; m++) {
			const t = i(m);
			u[t] < 0 && (u[t] = d.length, d.push([]), y.push([])), d[u[t]].push(m);
		}
		for (let m = 0; m < r; m++) {
			const t = i(o + m);
			u[t] < 0 || y[u[t]].push(m);
		}
		const p = new Uint8Array(c), g = [];
		for (let m = 0; m < d.length; m++) {
			const t = [];
			for (const n of d[m]) {
				const e = l[n];
				for (let n = 0; n < e.length; n++) p[e[n]] || (p[e[n]] = 1, t.push(e[n]));
			}
			0 !== y[m].length && g.push({
				edges: Int32Array.from(d[m]),
				runs: Int32Array.from(y[m]),
				vars: Int32Array.from(t)
			});
		}
		return g;
	}
};
function yy(t, n, e, o) {
	for (let r = 0; r < t.length; r++) if (t[r] === e) return void (n[r] += o);
	t.push(e), n.push(o);
}
function py(t, n, e, o, r, s, i, a, l) {
	if (0 === t) return l[2 * r] += s, void (l[2 * r + 1] += i);
	const c = a[2 * e], h = a[2 * e + 1], f = a[2 * o], u = a[2 * o + 1];
	if (1 === t) {
		const t = f - c;
		if (Math.abs(t) < 1e-9) return;
		const r = u - h, s = (n - c) / t;
		l[2 * e + 1] += i * (1 - s), l[2 * o + 1] += i * s, l[2 * e] += i * r * (s - 1) / t, l[2 * o] -= i * r * s / t;
		return;
	}
	const d = u - h;
	if (Math.abs(d) < 1e-9) return;
	const y = f - c, p = (n - h) / d;
	l[2 * e] += s * (1 - p), l[2 * o] += s * p, l[2 * e + 1] += s * y * (p - 1) / d, l[2 * o + 1] -= s * y * p / d;
}
function gy(t, n, e, o, r) {
	const s = r * (r + 1) / 2 + r + 1;
	let i = t[e + s - 1] - t[n + s - 1], a = 0;
	for (let l = 0; l < r; l++) for (let s = l; s < r; s++) i += (l === s ? 1 : 2) * o[l] * o[s] * (t[e + a] - t[n + a]), a++;
	for (let l = 0; l < r; l++) i -= 2 * o[l] * (t[e + a + l] - t[n + a + l]);
	return i;
}
function my(t, n, e, o, r, s, i) {
	let a = 0;
	for (let l = 0; l < s; l++) for (let c = l; c < s; c++) {
		const s = t[e + a] - t[n + a];
		i[l] += 2 * s * o[r + c], l !== c && (i[c] += 2 * s * o[r + l]), a++;
	}
	for (let l = 0; l < s; l++) i[l] -= 2 * (t[e + a + l] - t[n + a + l]);
}
const My = 16, xy = 2 ** -53, wy = 2 ** 27 + 1, by = (3 + 8 * xy) * xy, Ay = /* @__PURE__ */ new Float64Array(4), ky = /* @__PURE__ */ new Float64Array(4), vy = /* @__PURE__ */ new Float64Array(8), Fy = /* @__PURE__ */ new Float64Array(12), Iy = /* @__PURE__ */ new Float64Array(16);
function Ny(t, n, e) {
	const o = e - t;
	return t - (e - o) + (n - o);
}
function Sy(t, n, e) {
	const o = t - e;
	return t - (e + o) + (o - n);
}
function Py(t, n, e) {
	let o = wy * t, r = o - t;
	const s = o - r, i = t - s;
	o = wy * n, r = o - n;
	const a = o - r, l = n - a;
	return i * l - (e - s * a - i * a - s * l);
}
function Cy(t, n, e, o, r) {
	let s = n - o;
	r[0] = Sy(n, o, s);
	const i = t + s, a = Ny(t, s, i);
	s = a - e, r[1] = Sy(a, e, s);
	const l = i + s;
	r[2] = Ny(i, s, l), r[3] = l;
}
function Uy(t, n, e, o, r) {
	let s, i, a, l = n[0], c = o[0], h = 0, f = 0;
	c > l == c > -l ? (s = l, l = ++h < t ? n[h] : 0) : (s = c, c = ++f < e ? o[f] : 0);
	let u = 0;
	if (h < t && f < e) for (c > l == c > -l ? (i = l + s, a = s - (i - l), l = ++h < t ? n[h] : 0) : (i = c + s, a = s - (i - c), c = ++f < e ? o[f] : 0), s = i, 0 !== a && (r[u++] = a); h < t && f < e;) c > l == c > -l ? (i = s + l, a = Ny(s, l, i), l = ++h < t ? n[h] : 0) : (i = s + c, a = Ny(s, c, i), c = ++f < e ? o[f] : 0), s = i, 0 !== a && (r[u++] = a);
	for (; h < t;) i = s + l, a = Ny(s, l, i), l = ++h < t ? n[h] : 0, s = i, 0 !== a && (r[u++] = a);
	for (; f < e;) i = s + c, a = Ny(s, c, i), c = ++f < e ? o[f] : 0, s = i, 0 !== a && (r[u++] = a);
	return 0 === s && 0 !== u || (r[u++] = s), u;
}
function Ly(t, n, e, o, r, s) {
	const i = (t - r) * (o - s), a = (n - s) * (e - r), l = i - a;
	let c;
	if (i > 0) {
		if (a <= 0) return l;
		c = i + a;
	} else {
		if (!(i < 0)) return l;
		if (a >= 0) return l;
		c = -i - a;
	}
	const h = 33306690738754716e-32 * c;
	return l >= h || -l >= h ? l : function(t, n, e, o, r, s, i) {
		const a = t - r, l = e - r, c = n - s, h = o - s;
		let f = a * h, u = Py(a, h, f), d = c * l, y = Py(c, l, d);
		Cy(f, u, d, y, Ay);
		let p = Ay[0] + Ay[1] + Ay[2] + Ay[3], g = 22204460492503146e-32 * i;
		if (p >= g || -p >= g) return p;
		const m = Sy(t, r, a), M = Sy(e, r, l), x = Sy(n, s, c), w = Sy(o, s, h);
		if (0 === m && 0 === x && 0 === M && 0 === w) return p;
		if (g = 11093356479670487e-47 * i + by * Math.abs(p), p += a * w + h * m - (c * M + l * x), p >= g || -p >= g) return p;
		f = m * h, u = Py(m, h, f), d = x * l, y = Py(x, l, d), Cy(f, u, d, y, ky);
		const b = Uy(4, Ay, 4, ky, vy);
		f = a * w, u = Py(a, w, f), d = c * M, y = Py(c, M, d), Cy(f, u, d, y, ky);
		const A = Uy(b, vy, 4, ky, Fy);
		f = m * w, u = Py(m, w, f), d = x * M, y = Py(x, M, d), Cy(f, u, d, y, ky);
		const k = Uy(A, Fy, 4, ky, Iy);
		return Iy[k - 1];
	}(t, n, e, o, r, s, c);
}
function Ry(t, n, e, o, r, s) {
	return r >= Math.min(t, e) && r <= Math.max(t, e) && s >= Math.min(n, o) && s <= Math.max(n, o);
}
function $y(t, n, e, o, r, s, i, a) {
	const l = Ly(r, s, i, a, t, n), c = Ly(r, s, i, a, e, o), h = Ly(t, n, e, o, r, s), f = Ly(t, n, e, o, i, a);
	return !(l > 0 == c > 0 && l < 0 == c < 0 || h > 0 == f > 0 && h < 0 == f < 0) || 0 === l && Ry(r, s, i, a, t, n) || 0 === c && Ry(r, s, i, a, e, o) || 0 === h && Ry(t, n, e, o, r, s) || 0 === f && Ry(t, n, e, o, i, a);
}
function qy(t, n, e, o, r, s, i, a) {
	const l = 3 * e - t - 3 * r + i, c = 3 * o - n - 3 * s + a, h = 3 * (t - 2 * e + r), f = 3 * (n - 2 * o + s), u = 3 * (e - t), d = 3 * (o - n), y = l * f - c * h;
	if (Math.abs(y) < 1e-12) return !1;
	const p = (l * -d - c * -u) / y, g = p * p - 4 * (p * p - (-u * f + d * h) / y);
	if (g <= 0) return !1;
	const m = Math.sqrt(g), M = .5 * (p - m), x = .5 * (p + m), w = 1e-9;
	return M > w && M < .999999999 && x > w && x < .999999999 && Math.abs(x - M) > w;
}
function zy(t, n, e, o, r, s, i, a, l) {
	for (let c = 1; c < 16; c++) {
		const h = c / 16, f = 1 - h, u = f * f * f, d = 3 * f * f * h, y = 3 * f * h * h, p = h * h * h;
		t.push(u * n + d * o + y * s + p * a, u * e + d * r + y * i + p * l);
	}
	t.push(a, l);
}
function Ty(t, n, e, o) {
	const r = v(n, e, o);
	if (null !== r && 0 !== r.dTheta) {
		const n = Math.max(16, Math.ceil(16 * Math.abs(r.dTheta) / (Math.PI / 2))), e = Math.cos(r.phi), o = Math.sin(r.phi);
		for (let s = 1; s < n; s++) {
			const i = r.theta1 + r.dTheta * s / n, a = r.rx * Math.cos(i), l = r.ry * Math.sin(i);
			t.push(r.cx + e * a - o * l, r.cy + o * a + e * l);
		}
	}
	t.push(o.x, o.y);
}
function Ey(t) {
	const n = [], e = [], o = [], r = [];
	let s = t.x0, i = t.y0;
	for (const f of t.segments) {
		e.push(n.length / 2), n.push(s, i);
		let t = 0, a = 0, l = 0;
		switch (f.type) {
			case "L":
				n.push(f.x, f.y);
				break;
			case "Q":
			case "C": {
				const e = "C" === f.type ? f.x1 : s + 2 / 3 * (f.x1 - s), o = "C" === f.type ? f.y1 : i + 2 / 3 * (f.y1 - i), r = "C" === f.type ? f.x2 : f.x + 2 / 3 * (f.x1 - f.x), c = "C" === f.type ? f.y2 : f.y + 2 / 3 * (f.y1 - f.y);
				zy(n, s, i, e, o, r, c, f.x, f.y), qy(s, i, e, o, r, c, f.x, f.y) && (t = 1, a = .125 * s + .375 * e + .375 * r + .125 * f.x, l = .125 * i + .375 * o + .375 * c + .125 * f.y);
				break;
			}
			case "A":
				Ty(n, s, i, f);
				break;
			case "M":
			case "Z": throw new Error(`a fitted edge holds L, C and A commands, not ${f.type}`);
		}
		o.push(t), r.push(a, l), s = f.x, i = f.y;
	}
	e.push(n.length / 2);
	const a = t.segments.length, l = Float64Array.from(n), c = Int32Array.from(e), h = new Float64Array(4 * a);
	for (let f = 0; f < a; f++) By(l, c[f], c[f + 1] - 1, h, 4 * f);
	return {
		count: a,
		xy: l,
		offsets: c,
		boxes: h,
		loops: Uint8Array.from(o),
		loopAt: Float64Array.from(r)
	};
}
function By(t, n, e, o, r) {
	let s = 1 / 0, i = 1 / 0, a = -1 / 0, l = -1 / 0;
	for (let c = n; c <= e; c++) {
		const n = t[2 * c], e = t[2 * c + 1];
		n < s && (s = n), n > a && (a = n), e < i && (i = e), e > l && (l = e);
	}
	o[r] = s, o[r + 1] = i, o[r + 2] = a, o[r + 3] = l;
}
function jy(t, n, e) {
	const o = 4 * n, r = 4 * e;
	return t[o] <= t[r + 2] && t[r] <= t[o + 2] && t[o + 1] <= t[r + 3] && t[r + 1] <= t[o + 3];
}
const Oy = /* @__PURE__ */ new Int32Array(8);
let Dy = 0, Ky = 0, Hy = 0, Xy = /* @__PURE__ */ new Float64Array(16);
const Wy = /* @__PURE__ */ new Float64Array(4);
function Gy(t, n, e, o) {
	return Math.abs(t - e) < 1e-6 && Math.abs(n - o) < 1e-6;
}
function Zy(t, n) {
	Oy[2 * Dy] = t, Oy[2 * Dy + 1] = n, Dy++;
}
function Qy(t, n) {
	for (let e = 0; e < Dy; e++) if (Oy[2 * e] === t && Oy[2 * e + 1] === n) return !0;
	return !1;
}
function Yy(t, n, e, o, r) {
	const s = Math.ceil(r / My);
	Xy.length < 4 * s && (Xy = new Float64Array(4 * s));
	for (let i = 0; i < s; i++) By(t, o + i * My, o + Math.min(i * My + My, r), Xy, 4 * i);
	for (let i = 0; i < e; i += My) {
		const a = Math.min(i + My, e);
		By(t, n + i, n + a, Wy, 0);
		for (let e = 0; e < s; e++) {
			if (Wy[0] > Xy[4 * e + 2] || Xy[4 * e] > Wy[2] || Wy[1] > Xy[4 * e + 3] || Xy[4 * e + 1] > Wy[3]) continue;
			const s = e * My, l = Math.min(s + My, r);
			for (let e = i; e < a; e++) {
				const r = 2 * (n + e), i = t[r], a = t[r + 1], c = t[r + 2], h = t[r + 3];
				for (let n = s; n < l; n++) {
					if (Dy > 0 && Qy(e, n)) continue;
					const r = 2 * (o + n), s = t[r], l = t[r + 1], f = t[r + 2], u = t[r + 3];
					if (!(Math.max(i, c) < Math.min(s, f) || Math.max(s, f) < Math.min(i, c) || Math.max(a, h) < Math.min(l, u) || Math.max(l, u) < Math.min(a, h)) && $y(i, a, c, h, s, l, f, u)) return Ky = e, Hy = n, !0;
				}
			}
		}
	}
	return !1;
}
function _y(t, n, e, o, r, s, i, a) {
	const l = e - t, c = o - n, h = i - r, f = a - s, u = l * f - c * h;
	if (Math.abs(u) > 1e-18) {
		const e = Math.min(1, Math.max(0, ((r - t) * f - (s - n) * h) / u));
		return [t + e * l, n + e * c];
	}
	const d = [
		t,
		e,
		r,
		i
	], y = [
		n,
		o,
		s,
		a
	], p = d.map((t, n) => t * l + y[n] * c), g = [
		0,
		1,
		2,
		3
	].toSorted((t, n) => p[t] < p[n] ? -1 : p[t] > p[n] ? 1 : 0);
	return [.5 * (d[g[1]] + d[g[2]]), .5 * (y[g[1]] + y[g[2]])];
}
function Vy(t, n, e = {}) {
	const o = function(t, n) {
		let e = 0, o = 0;
		for (const d of t.edges) {
			const t = n[d];
			e += t.count, o += t.offsets[t.count];
		}
		const r = new Float64Array(2 * o), s = new Int32Array(e + 1), i = new Float64Array(4 * e), a = new Uint8Array(e), l = new Float64Array(2 * e), c = new Int32Array(e), h = new Int32Array(e);
		let f = 0, u = 0;
		for (let d = 0; d < t.edges.length; d++) {
			const e = t.edges[d], o = n[e], y = t.reversed[d], p = o.count;
			for (let t = 0; t < p; t++) {
				const n = y ? p - 1 - t : t, d = o.offsets[n], g = o.offsets[n + 1];
				if (s[f] = u, y) for (let t = g - 1; t >= d; t--) r[2 * u] = o.xy[2 * t], r[2 * u + 1] = o.xy[2 * t + 1], u++;
				else r.set(o.xy.subarray(2 * d, 2 * g), 2 * u), u += g - d;
				i.set(o.boxes.subarray(4 * n, 4 * n + 4), 4 * f), a[f] = o.loops[n], l[2 * f] = o.loopAt[2 * n], l[2 * f + 1] = o.loopAt[2 * n + 1], c[f] = e, h[f] = n, f++;
			}
		}
		return s[e] = u, {
			count: e,
			xy: r,
			offsets: s,
			boxes: i,
			loops: a,
			loopAt: l,
			edge: c,
			segment: h
		};
	}(t, n), r = e.touching, s = void 0 === r ? void 0 : (t, n) => o.edge[t] === r || o.edge[n] === r;
	return function(t, n = 32, e) {
		const o = [], r = t.count;
		if (0 === r || n <= 0) return o;
		const { xy: s, offsets: i } = t, a = function(t, n) {
			let e = 1 / 0, o = 1 / 0, r = -1 / 0, s = -1 / 0, i = 0;
			for (let w = 0; w < n; w++) {
				const n = t[4 * w], a = t[4 * w + 1], l = t[4 * w + 2], c = t[4 * w + 3];
				n < e && (e = n), a < o && (o = a), l > r && (r = l), c > s && (s = c), i += Math.max(l - n, c - a);
			}
			const a = r - e, l = s - o;
			if (n <= 24 || !Number.isFinite(a) || !Number.isFinite(l) || !Number.isFinite(i)) {
				const e = [];
				for (let o = 0; o < n; o++) for (let r = o + 1; r < n; r++) jy(t, o, r) && e.push(o, r);
				return Int32Array.from(e);
			}
			let c = Math.max(i / n, Math.sqrt(a * l / n));
			c > 0 || (c = Math.max(a, l, 1));
			let h = Math.floor(a / c) + 1, f = Math.floor(l / c) + 1;
			for (; h * f > 4 * n + 64;) c *= 2, h = Math.floor(a / c) + 1, f = Math.floor(l / c) + 1;
			const u = (t) => Math.min(h - 1, Math.floor((t - e) / c)), d = (t) => Math.min(f - 1, Math.floor((t - o) / c)), y = new Int32Array(h * f + 1);
			for (let w = 0; w < n; w++) {
				const n = u(t[4 * w]), e = u(t[4 * w + 2]), o = d(t[4 * w + 3]);
				for (let r = d(t[4 * w + 1]); r <= o; r++) for (let t = n; t <= e; t++) y[r * h + t + 1]++;
			}
			for (let w = 0; w < h * f; w++) y[w + 1] += y[w];
			const p = new Int32Array(y[h * f]), g = y.slice(0, h * f);
			for (let w = 0; w < n; w++) {
				const n = u(t[4 * w]), e = u(t[4 * w + 2]), o = d(t[4 * w + 3]);
				for (let r = d(t[4 * w + 1]); r <= o; r++) for (let t = n; t <= e; t++) p[g[r * h + t]++] = w;
			}
			const m = [];
			for (let w = 0; w < f; w++) for (let e = 0; e < h; e++) {
				const o = y[w * h + e], r = y[w * h + e + 1];
				for (let s = o; s < r; s++) {
					const o = p[s];
					for (let i = s + 1; i < r; i++) {
						const r = p[i];
						if (!jy(t, o, r)) continue;
						const s = Math.max(t[4 * o], t[4 * r]), a = Math.max(t[4 * o + 1], t[4 * r + 1]);
						u(s) === e && d(a) === w && m.push(o * n + r);
					}
				}
			}
			const M = Float64Array.from(m).toSorted(), x = new Int32Array(2 * M.length);
			for (let w = 0; w < M.length; w++) {
				const t = Math.floor(M[w] / n);
				x[2 * w] = t, x[2 * w + 1] = M[w] - t * n;
			}
			return x;
		}(t.boxes, r);
		let l = 0;
		for (let c = 0; c < r; c++) {
			if (1 === t.loops[c] && (void 0 === e || e(c, c)) && (o.push({
				i: c,
				j: c,
				x: t.loopAt[2 * c],
				y: t.loopAt[2 * c + 1]
			}), o.length >= n)) return o;
			for (; l < a.length && a[l] === c; l += 2) {
				const t = a[l + 1];
				if (void 0 !== e && !e(c, t)) continue;
				const r = i[c], h = i[c + 1] - r - 1, f = i[t], u = i[t + 1] - f - 1, d = 2 * r, y = 2 * (r + h), p = 2 * f, g = 2 * (f + u);
				Dy = 0, Gy(s[y], s[y + 1], s[p], s[p + 1]) && Zy(h - 1, 0), Gy(s[g], s[g + 1], s[d], s[d + 1]) && Zy(0, u - 1), Gy(s[d], s[d + 1], s[p], s[p + 1]) && Zy(0, 0), Gy(s[y], s[y + 1], s[g], s[g + 1]) && Zy(h - 1, u - 1);
				const m = Yy(s, r, h, f, u);
				if (Dy = 0, !m) continue;
				const M = 2 * (r + Ky), x = 2 * (f + Hy), [w, b] = _y(s[M], s[M + 1], s[M + 2], s[M + 3], s[x], s[x + 1], s[x + 2], s[x + 3]);
				if (o.push({
					i: c,
					j: t,
					x: w,
					y: b
				}), o.length >= n) return o;
			}
		}
		return o;
	}(o, e.limit ?? 32, s).map((t) => ({
		i: t.i,
		j: t.j,
		x: t.x,
		y: t.y,
		edgeI: o.edge[t.i],
		segmentI: o.segment[t.i],
		edgeJ: o.edge[t.j],
		segmentJ: o.segment[t.j]
	}));
}
function Jy(t, n, e = {}) {
	const { changed: o } = e, r = [];
	for (const s of t) if (void 0 === o || s.edges.some((t) => o.has(t))) for (const t of Vy(s, n, e)) r.push({
		edge: t.edgeI,
		segment: t.segmentI,
		x: t.x,
		y: t.y
	}), r.push({
		edge: t.edgeJ,
		segment: t.segmentJ,
		x: t.x,
		y: t.y
	});
	return r.toSorted((t, n) => t.edge - n.edge || t.segment - n.segment || t.x - n.x);
}
function tp(t, n, e, o, r, s) {
	return r >= Math.min(t, e) - 1e-12 && r <= Math.max(t, e) + 1e-12 && s >= Math.min(n, o) - 1e-12 && s <= Math.max(n, o) + 1e-12;
}
function np(t, n, e, o) {
	const r = t.a[n], s = t.b[n], i = e[2 * r], a = e[2 * r + 1], l = e[2 * s], c = e[2 * s + 1];
	o[4 * n] = Math.floor(Math.min(i, l)) - 1, o[4 * n + 1] = Math.ceil(Math.max(i, l)), o[4 * n + 2] = Math.floor(Math.min(a, c)) - 1, o[4 * n + 3] = Math.ceil(Math.max(a, c));
}
function ep(t, n, e, o) {
	return t[4 * n] <= e[4 * o + 1] && e[4 * o] <= t[4 * n + 1] && t[4 * n + 2] <= e[4 * o + 3] && e[4 * o + 2] <= t[4 * n + 3];
}
var op = class {
	segments;
	cand;
	r0;
	r1;
	ok0;
	ok1;
	constructor(t, n, e, o) {
		const r = function(t, n) {
			let e = 0;
			for (let a = 0; a < t.edges.length; a++) {
				const o = n.of[a].length;
				o >= 2 && (e += t.edges[a].closed ? o : o - 1);
			}
			const o = new Int32Array(e), r = new Int32Array(e), s = new Int32Array(e);
			let i = 0;
			for (let a = 0; a < t.edges.length; a++) {
				const e = n.of[a], l = e.length;
				if (l < 2) continue;
				const c = t.edges[a].closed ? l : l - 1;
				for (let t = 0; t < c; t++) o[i] = e[t], r[i] = t + 1 === l ? e[0] : e[t + 1], s[i] = a, i++;
			}
			return {
				count: e,
				a: o,
				b: r,
				edge: s
			};
		}(t, n);
		this.segments = r;
		const s = r.count, i = new Float64Array(4 * s), a = new Float64Array(4 * s), l = new Float64Array(4 * s);
		for (let c = 0; c < s; c++) np(r, c, e, i), np(r, c, o, a), l[4 * c] = Math.min(i[4 * c], a[4 * c]) - 1, l[4 * c + 1] = Math.max(i[4 * c + 1], a[4 * c + 1]) + 1, l[4 * c + 2] = Math.min(i[4 * c + 2], a[4 * c + 2]) - 1, l[4 * c + 3] = Math.max(i[4 * c + 3], a[4 * c + 3]) + 1;
		this.cand = function(t, n) {
			const e = t.count, o = (n, e) => {
				const o = t.a[n], r = t.b[n], s = t.a[e], i = t.b[e];
				return o === s || o === i || r === s || r === i;
			}, r = new Float64Array(4 * e);
			for (let u = 0; u < 4 * e; u++) r[u] = Math.floor(n[u] / 4);
			const s = [], i = [];
			let a = 1 / 0, l = -1 / 0, c = 1 / 0, h = -1 / 0;
			for (let u = 0; u < e; u++) {
				const t = (r[4 * u + 1] - r[4 * u] + 1) * (r[4 * u + 3] - r[4 * u + 2] + 1);
				t > 0 && t <= 64 ? (i.push(u), a = Math.min(a, r[4 * u]), l = Math.max(l, r[4 * u + 1]), c = Math.min(c, r[4 * u + 2]), h = Math.max(h, r[4 * u + 3])) : s.push(u);
			}
			const f = [];
			if (i.length > 0) {
				const t = l - a + 1, e = h - c + 1, s = new Int32Array(t * e + 1);
				for (const n of i) for (let e = r[4 * n + 2]; e <= r[4 * n + 3]; e++) for (let o = r[4 * n]; o <= r[4 * n + 1]; o++) s[(e - c) * t + (o - a) + 1]++;
				for (let n = 0; n < t * e; n++) s[n + 1] += s[n];
				const u = s.slice(), d = new Int32Array(s[t * e]);
				for (const n of i) for (let e = r[4 * n + 2]; e <= r[4 * n + 3]; e++) for (let o = r[4 * n]; o <= r[4 * n + 1]; o++) d[u[(e - c) * t + (o - a)]++] = n;
				for (let i = c; i <= h; i++) for (let e = a; e <= l; e++) {
					const l = (i - c) * t + (e - a);
					for (let t = s[l]; t < s[l + 1]; t++) {
						const a = d[t];
						for (let c = t + 1; c < s[l + 1]; c++) {
							const t = d[c];
							Math.max(r[4 * a], r[4 * t]) === e && Math.max(r[4 * a + 2], r[4 * t + 2]) === i && ep(n, a, n, t) && !o(a, t) && f.push(Math.min(a, t), Math.max(a, t));
						}
					}
				}
			}
			for (let u = 0; u < s.length; u++) {
				const t = s[u];
				for (const e of i) ep(n, t, n, e) && !o(t, e) && f.push(Math.min(t, e), Math.max(t, e));
				for (let e = u + 1; e < s.length; e++) {
					const r = s[e];
					ep(n, t, n, r) && !o(t, r) && f.push(Math.min(t, r), Math.max(t, r));
				}
			}
			return Int32Array.from(f);
		}(r, l), this.r0 = new Float64Array(4 * s), this.r1 = new Float64Array(4 * s), this.ok0 = new Uint8Array(s), this.ok1 = new Uint8Array(s);
	}
	count(t) {
		this.ranges(t, this.r1, this.ok1);
		let n = 0;
		const e = this.cand;
		for (let o = 0; o < e.length; o += 2) this.counted(this.r1, this.ok1, t, e[o], e[o + 1]) && n++;
		return n;
	}
	newCrossings(t, n) {
		this.ranges(t, this.r0, this.ok0), this.ranges(n, this.r1, this.ok1);
		const e = this.cand, o = [];
		for (let r = 0; r < e.length; r += 2) {
			const s = e[r], i = e[r + 1];
			this.counted(this.r1, this.ok1, n, s, i) && !this.counted(this.r0, this.ok0, t, s, i) && o.push(s, i);
		}
		return Int32Array.from(o);
	}
	ranges(t, n, e) {
		for (let o = 0; o < this.segments.count; o++) {
			np(this.segments, o, t, n);
			const r = (n[4 * o + 1] - n[4 * o]) * (n[4 * o + 3] - n[4 * o + 2]);
			e[o] = r <= 64 ? 1 : 0;
		}
	}
	counted(t, n, e, o, r) {
		if (!n[o] || !n[r] || !ep(t, o, t, r)) return !1;
		const s = this.segments, i = s.a[o], a = s.b[o], l = s.a[r], c = s.b[r];
		return function(t, n, e, o, r, s, i, a) {
			const l = Ly(t, n, e, o, r, s), c = Ly(t, n, e, o, i, a), h = Ly(r, s, i, a, t, n), f = Ly(r, s, i, a, e, o);
			return l > 0 != c > 0 && h > 0 != f > 0 && 0 !== l && 0 !== c && 0 !== h && 0 !== f || 0 === l && tp(t, n, e, o, r, s) || 0 === c && tp(t, n, e, o, i, a) || 0 === h && tp(r, s, i, a, t, n) || 0 === f && tp(r, s, i, a, e, o);
		}(e[2 * i], e[2 * i + 1], e[2 * a], e[2 * a + 1], e[2 * l], e[2 * l + 1], e[2 * c], e[2 * c + 1]);
	}
};
function rp(t, n, e, o) {
	let r = 0;
	for (let s = 0; s < n.edges.length; s++) {
		const i = n.edges[s], a = e[i], l = a.length, c = n.reversed[s], h = t.edges[i].closed ? l : l - 1;
		for (let t = 0; t < h; t++) {
			const n = a[c ? l - 1 - t : t], e = a[c ? (2 * l - 2 - t) % l : (t + 1) % l];
			r += o[2 * n] * o[2 * e + 1] - o[2 * e] * o[2 * n + 1];
		}
	}
	return r;
}
function sp(t, n, e, o, r) {
	const s = {
		outcome: "degenerate",
		before: 0,
		after: 0,
		iters: 0,
		moved: 0,
		scale: 1,
		parts: 0,
		evals: 0
	};
	if (0 === t.width || 0 === t.height || 0 === t.edges.length) return s;
	const i = function(t) {
		const { edges: n, nodes: e } = t, o = new Int32Array(e.length).fill(-1);
		let r = 0;
		for (const h of n) r += h.points.length >> 1;
		const s = new Float64Array(2 * r), i = new Uint8Array(r), a = new Int32Array(r).fill(-1), l = [];
		let c = 0;
		for (const h of n) {
			const t = h.points.length >> 1, n = new Int32Array(t);
			for (let r = 0; r < t; r++) {
				const l = h.closed ? -1 : 0 === r ? h.start : r === t - 1 ? h.end : -1;
				if (l >= 0) {
					if (l >= e.length) throw new RangeError("buildUnknowns: edge ends at a missing node");
					o[l] < 0 && (o[l] = c, s[2 * c] = e[l].x, s[2 * c + 1] = e[l].y, i[c] = 1, a[c] = l, c++), n[r] = o[l];
				} else s[2 * c] = h.points[2 * r], s[2 * c + 1] = h.points[2 * r + 1], n[r] = c++;
			}
			l.push(n);
		}
		return {
			count: c,
			of: l,
			start: s.subarray(0, 2 * c),
			junction: i.subarray(0, c),
			node: a.subarray(0, c),
			pin: new Uint8Array(c)
		};
	}(t);
	(function(t, n) {
		const e = t.width, o = t.height, { start: r, pin: s } = n;
		for (let i = 0; i < t.edges.length; i++) {
			const a = t.edges[i];
			if (-1 !== a.left && -1 !== a.right) continue;
			const l = n.of[i];
			for (let t = 0; t < l.length; t++) {
				const n = l[t];
				for (const t of [0, e]) Math.abs(r[2 * n] - t) < .001 && (r[2 * n] = t, s[n] |= 1);
				for (const t of [0, o]) Math.abs(r[2 * n + 1] - t) < .001 && (r[2 * n + 1] = t, s[n] |= 2);
			}
		}
	})(t, i);
	const a = i.count;
	if (a < 3) return s;
	const l = new dy(t, i, n, e);
	if (!l.setup(o.tableBudget ?? hy(t.width, t.height))) return s.outcome = "over-budget", s;
	const c = l.cutResidual;
	l.wKink = 1, l.wAnchor = 0;
	const h = l.priors(i.start, null);
	if (!(c > 0)) return s.outcome = "no-residual", s;
	if (!(h > 0)) return s;
	l.wKink = .05 * c / h, l.wAnchor = .1 * c * r * r / a;
	const f = l.components(), u = {
		maxStep: .35 / r,
		maxTotal: 1 / r,
		maxIters: o.maxIterations,
		iterationBudget: o.iterationBudget,
		fixedEnergy: l.restResidual,
		onStep: o.onStep
	}, d = void 0 !== o.kernel ? o.kernel.descend(l, f, u) : null, y = null !== d ? d : function(t, n, e = {}) {
		if (n.length % 2 != 0) throw new RangeError("lbfgsDescend: start must hold x, y pairs");
		const o = n.length >> 1, r = e.maxTotal ?? 1, s = e.maxStep ?? .35;
		if (!(r > 0)) throw new RangeError("lbfgsDescend: maxTotal must be positive");
		if (!(s > 0 && Number.isFinite(s))) throw new RangeError("lbfgsDescend: maxStep must be positive and finite");
		const i = e.pin ?? new Uint8Array(o);
		if (i.length < o) throw new RangeError("lbfgsDescend: pin must have one entry per point");
		const a = n.slice(), l = new Float64Array(n.length), c = t(a, l, -1);
		(function(t, n) {
			for (let e = 0; e < t.length >> 1; e++) 1 & n[e] && (t[2 * e] = 0), 2 & n[e] && (t[2 * e + 1] = 0);
		})(l, i);
		const h = c - (e.fixedEnergy ?? 0), f = {
			objective: t,
			pos: a,
			gfull: l,
			maxTotal: r,
			maxStep: s,
			maxIters: Math.min(e.maxIters ?? 64, 64),
			scaleF: h > 1e-12 ? h : 1e-12,
			scalePg: ny(l),
			onStep: e.onStep,
			budget: e.iterationBudget ?? 1 / 0,
			evals: 1
		}, u = e.parts;
		let d = 0, y = 0, p = 0;
		const g = void 0 === u ? 1 : u.length;
		for (let m = 0; m < g; m++) {
			const e = Xd(f, new Wd(void 0 === u ? oy(o) : Uint32Array.from(u[m]), n, i, a), void 0 === u ? -1 : m);
			d += e.before, y += e.after, e.iters > p && (p = e.iters);
		}
		if (!(y >= d || 0 === p)) return {
			x: a,
			before: d,
			after: y,
			iters: p,
			evals: f.evals
		};
	}((t, n, e) => (l.active = e < 0 ? null : f[e], l.energy(t, n)), i.start, {
		...u,
		parts: f.map((t) => t.vars),
		pin: i.pin
	});
	if (l.active = null, void 0 === y) return s.outcome = "no-gain", s.parts = f.length, s;
	const p = function(t, n, e) {
		const o = n.count, r = n.start, s = new op(t, n, r, e), i = s.segments.edge, a = t.edges.length, l = new Float64Array(a).fill(1), c = new Uint8Array(a), h = new Float64Array(o), f = e.slice(), u = xd(t).flat(), d = u.map((e) => rp(t, e, n.of, r));
		let y = 0;
		for (;;) {
			const p = s.newCrossings(r, f);
			c.fill(0);
			for (let t = 0; t < p.length; t++) c[i[p[t]]] = 1;
			let g = !1;
			for (let e = 0; e < u.length; e++) if (!(0 === d[e] || d[e] * rp(t, u[e], n.of, f) > 0)) {
				g = !0;
				for (const t of u[e].edges) c[t] = 1;
			}
			if (0 === p.length && !g) break;
			y++;
			for (let t = 0; t < a; t++) c[t] && (l[t] = l[t] > 1 / 16 ? .5 * l[t] : 0);
			h.fill(1);
			for (let t = 0; t < a; t++) {
				const e = n.of[t];
				for (let n = 0; n < e.length; n++) h[e[n]] = Math.min(h[e[n]], l[t]);
			}
			for (let t = 0; t < o; t++) f[2 * t] = r[2 * t] + (e[2 * t] - r[2 * t]) * h[t], f[2 * t + 1] = r[2 * t + 1] + (e[2 * t + 1] - r[2 * t + 1]) * h[t];
		}
		let p = 0, g = 0;
		for (let M = 0; M < o; M++) g += Math.hypot(e[2 * M] - r[2 * M], e[2 * M + 1] - r[2 * M + 1]), p += Math.hypot(f[2 * M] - r[2 * M], f[2 * M + 1] - r[2 * M + 1]);
		let m = 0;
		for (let M = 0; M < a; M++) l[M] < 1 && m++;
		return {
			pos: f,
			scale: g > 0 ? p / g : 1,
			rounds: y,
			backedOff: m
		};
	}(t, i, y.x);
	return s.outcome = "solved", s.before = y.before, s.after = y.after, s.iters = y.iters, s.scale = p.scale, s.parts = f.length, s.evals = y.evals, s.moved = function(t, n, e, o) {
		let r = 0;
		for (let s = 0; s < t.edges.length; s++) {
			const e = t.edges[s].points, i = n[s];
			for (let t = 0; t < i.length; t++) {
				const n = o[2 * i[t]], s = o[2 * i[t] + 1];
				Math.hypot(e[2 * t] - n, e[2 * t + 1] - s) > 1e-6 && r++, e[2 * t] = n, e[2 * t + 1] = s;
			}
		}
		for (let s = 0; s < e.length; s++) e[s] < 0 || (t.nodes[e[s]].x = o[2 * s], t.nodes[e[s]].y = o[2 * s + 1]);
		return cl(t), r;
	}(t, i.of, i.node, p.pos), s;
}
function ip(t, n) {
	const { of: e, start: o } = t.unknowns, r = t.map.edges, s = 2 * (Number.isFinite(n) ? n : Math.max(t.width, t.height));
	let i = 0;
	for (let a = 0; a < r.length; a++) {
		const t = e[a], n = t.length;
		if (n < 2) continue;
		const l = r[a].closed ? n : n - 1;
		for (let e = 0; e < l; e++) {
			const r = t[e], a = t[e + 1 === n ? 0 : e + 1], l = Math.abs(o[2 * a] - o[2 * r]), c = Math.abs(o[2 * a + 1] - o[2 * r + 1]);
			i += 1 + Math.ceil(l + s) + Math.ceil(c + s);
		}
	}
	return i;
}
var ap = class {
	module;
	heapBase;
	measure = !1;
	timings = {
		instantiate: 0,
		copyIn: 0,
		solve: 0,
		copyOut: 0,
		bytes: 0,
		grown: 0
	};
	constructor(t, n) {
		this.module = t, this.heapBase = n;
	}
	descend(t, n, e = {}) {
		if (null === t.band) throw new Error("BandKernel: the problem is not set up");
		const o = e.maxTotal ?? 1, r = e.maxStep ?? .35;
		if (!(o > 0)) throw new RangeError("BandKernel: maxTotal must be positive");
		if (!(r > 0 && Number.isFinite(r))) throw new RangeError("BandKernel: maxStep must be positive and finite");
		try {
			return this.run(t, n, e);
		} catch (s) {
			if (s instanceof RangeError || s instanceof WebAssembly.RuntimeError) return null;
			throw s;
		}
	}
	run(t, n, e) {
		const o = t.band, r = t.unknowns, s = r.count, i = e.maxTotal ?? 1, a = e.maxStep ?? .35, l = this.measure, c = l ? performance.now() : 0, h = t.map.edges, f = h.length;
		let u = 0;
		for (const G of r.of) u += G.length;
		let d = 0, y = 0, p = 0;
		for (const G of n) d += G.edges.length, y += G.runs.length, p += G.vars.length;
		const g = void 0 !== e.onStep, m = {
			n: s,
			ne: f,
			nids: u,
			pe: d,
			pr: y,
			pv: p,
			pieces: ip(t, i)
		}, M = Math.ceil((this.heapBase + function(t, n, e, o) {
			const r = t.band, s = t.width, i = t.height, a = r.runCount, l = n.length, c = 16 * e.n + 2 * e.n + 9 * e.ne + 4 * (e.ne + 1) + 4 * e.nids + 32 * a + 4 * r.faces.length + 8 * r.colour.length + 8 * r.prefix.length + 24 * r.cells + s * i + 12 * (l + 1) + 4 * (e.pe + e.pr + e.pv), h = 156 * e.pieces + 8 * s * i + 12 * i + 24 * r.maxNf + 16 * r.maxLen * r.maxNf + 12 * r.maxLen;
			let f = 0;
			for (const u of n) f = Math.max(f, u.vars.length);
			return c + h + (48 * e.n + 261 * f + 64 * l + (o ? 16384 * l : 0)) + 2048 + 65536;
		}(t, n, m, g)) / 65536), x = new WebAssembly.Memory({ initial: M }), w = new WebAssembly.Instance(this.module, { env: { memory: x } }).exports, b = l ? performance.now() : 0;
		new Uint32Array(x.buffer, w.io(), 17).set([
			t.width,
			t.height,
			s,
			f,
			u,
			o.runCount,
			o.faces.length,
			o.colour.length,
			o.prefix.length,
			o.cells,
			n.length,
			d,
			y,
			p,
			o.maxNf,
			o.maxLen,
			m.pieces
		]);
		const A = w.problem_new(), k = x.buffer, v = new Uint32Array(k, w.io() + 68, 28);
		let F = 0;
		const I = (t) => new Float64Array(k, v[F++], t), N = (t) => new Int32Array(k, v[F++], t), S = (t) => new Uint8Array(k, v[F++], t);
		I(2 * s).set(r.start), S(s).set(r.pin), S(s).set(r.junction);
		const P = N(f), C = N(f), U = S(f), L = N(f + 1), R = N(u);
		let $ = 0;
		for (let G = 0; G < f; G++) {
			const t = h[G];
			P[G] = t.left, C[G] = t.right, U[G] = t.closed ? 1 : 0, L[G] = $, R.set(r.of[G], $), $ += r.of[G].length;
		}
		L[f] = $;
		const q = o.runCount;
		N(q).set(o.y), N(q).set(o.x0), N(q).set(o.x1), N(q).set(o.first), N(q).set(o.fstart), N(q).set(o.nf), N(q).set(o.cstart), N(q).set(o.pstart), N(o.faces.length).set(o.faces), I(o.colour.length).set(o.colour), I(o.prefix.length).set(o.prefix), I(o.cells).set(o.weight);
		const z = (T = 4 * o.cells, new Float32Array(k, v[F++], T));
		var T;
		const E = t.image.data, B = t.width;
		for (let G = 0; G < q; G++) {
			const t = 4 * (o.y[G] * B + o.x0[G]), n = o.x1[G] - o.x0[G] + 1;
			z.set(E.subarray(t, t + 4 * n), 4 * o.first[G]);
		}
		S(o.inBand.length).set(o.inBand);
		const j = (t, e) => {
			const o = N(n.length + 1), r = N(e);
			let s = 0;
			for (let i = 0; i < n.length; i++) {
				const e = t(n[i]);
				o[i] = s, r.set(e, s), s += e.length;
			}
			o[n.length] = s;
		};
		j((t) => t.edges, d), j((t) => t.runs, y), j((t) => t.vars, p);
		const O = l ? performance.now() : 0, D = w.problem_solve(A, t.wKink, t.wAnchor, a, i, Math.min(e.maxIters ?? 64, 64), e.iterationBudget ?? 1 / 0, e.fixedEnergy ?? 0, g ? 1 : 0), K = l ? performance.now() : 0, H = x.buffer, X = new Float64Array(H, w.problem_stats(A), 5);
		if (void 0 !== e.onStep && X[4] > 0) {
			const t = new Float64Array(H, w.problem_steps(A), 8 * X[4]);
			for (let n = 0; n < t.length; n += 8) e.onStep({
				part: t[n],
				iter: t[n + 1],
				step: t[n + 2],
				trials: t[n + 3],
				energy: t[n + 4],
				rel: t[n + 5],
				moved: t[n + 6],
				pg: t[n + 7]
			});
		}
		const W = 1 === D ? {
			x: new Float64Array(H, w.problem_x(A), 2 * s).slice(),
			before: X[0],
			after: X[1],
			iters: X[2],
			evals: X[3]
		} : void 0;
		if (l) {
			const t = this.timings;
			t.instantiate = b - c, t.copyIn = O - b, t.solve = K - O, t.copyOut = performance.now() - K, t.bytes = 8 * (2 * s + o.colour.length + o.prefix.length + o.cells) + 4 * (3 * f + u + 8 * q + o.faces.length + 4 * o.cells + d + y + p) + 2 * s + f + o.inBand.length, t.grown = H.byteLength - 65536 * M;
		}
		return W;
	}
};
const lp = 180 / Math.PI, cp = Math.PI / 180;
function hp(t, n) {
	return {
		type: "L",
		x: t,
		y: n
	};
}
function fp(t, n, e, o, r, s) {
	return {
		type: "C",
		x1: t,
		y1: n,
		x2: e,
		y2: o,
		x: r,
		y: s
	};
}
function up(t, n, e, o, r, s, i) {
	return {
		type: "A",
		rx: t,
		ry: n,
		rotation: e * lp,
		largeArc: o,
		sweep: r,
		x: s,
		y: i
	};
}
function dp(t) {
	switch (t.type) {
		case "L": return 2;
		case "C": return nc();
		case "A": return function(t) {
			return "A" !== t.type || Math.abs(t.rx - t.ry) <= 1e-9 * Math.max(Math.abs(t.rx), 1) && 0 === t.rotation;
		}(t) ? oc() : 7;
	}
}
function yp(t, n, e) {
	return {
		...t,
		x: n,
		y: e
	};
}
function pp(t, n) {
	const e = Math.hypot(t, n);
	return e < 1e-12 || !Number.isFinite(e) ? null : {
		x: t / e,
		y: n / e
	};
}
function gp(t) {
	const n = -t.x0 + 3 * t.x1 - 3 * t.x2 + t.x3, e = -t.y0 + 3 * t.y1 - 3 * t.y2 + t.y3, o = 3 * (t.x0 - 2 * t.x1 + t.x2), r = 3 * (t.y0 - 2 * t.y1 + t.y2), s = 3 * (t.x1 - t.x0), i = 3 * (t.y1 - t.y0), a = n * r - e * o;
	if (Math.abs(a) < 1e-12) return !1;
	const l = (n * -i - e * -s) / a, c = l * l - 4 * (l * l - (-s * r + i * o) / a);
	if (c <= 0) return !1;
	const h = Math.sqrt(c), f = .5 * (l - h), u = .5 * (l + h), d = 1e-9;
	return f > d && f < .999999999 && u > d && u < .999999999 && Math.abs(u - f) > d;
}
function mp(t, n, e) {
	const o = Math.sin(t.phi), r = Math.cos(t.phi), s = t.rx * Math.cos(n), i = t.ry * Math.sin(n);
	return e.x = t.cx + r * s - o * i, e.y = t.cy + o * s + r * i, e;
}
function Mp(t) {
	return Math.abs(Math.max(Math.abs(t.rx), Math.abs(t.ry)) * t.delta);
}
function xp(t, n, e, o, r, s, i, a, l) {
	let c = Math.abs(e), h = Math.abs(o);
	const f = .5 * (t + a), u = .5 * (n + l), d = .5 * (t - a), y = .5 * (n - l);
	if (d * d + y * y <= 1e-24 || c <= 1e-12 || h <= 1e-12) return {
		cx: t - c,
		cy: n,
		rx: c,
		ry: h,
		phi: r,
		theta1: 0,
		delta: 0
	};
	const p = Math.sin(r), g = Math.cos(r), m = g * d + p * y, M = -p * d + g * y, x = m * m / (c * c) + M * M / (h * h);
	if (x > 1) {
		const t = Math.sqrt(x);
		c *= t, h *= t;
	}
	const w = Math.max(c * c * h * h - c * c * M * M - h * h * m * m, 0), b = c * c * M * M + h * h * m * m;
	let A = b > 0 ? Math.sqrt(w / b) : 0;
	s === i && (A = -A);
	const k = A * c * M / h, v = -A * h * m / c, F = g * k - p * v + f, I = p * k + g * v + u, N = Math.atan2((M - v) / h, (m - k) / c);
	let S = Math.atan2((-M - v) / h, (-m - k) / c) - N;
	return !i && S > 0 ? S -= 2 * Math.PI : i && S < 0 && (S += 2 * Math.PI), {
		cx: F,
		cy: I,
		rx: c,
		ry: h,
		phi: r,
		theta1: N,
		delta: S
	};
}
function wp(t, n, e) {
	return xp(t, n, e.rx, e.ry, function(t) {
		return t.rotation * cp;
	}(e), e.largeArc, e.sweep, e.x, e.y);
}
function bp(t, n, e) {
	const o = Math.ceil(t);
	return Number.isNaN(o) ? n : Math.min(Math.max(o, n), e);
}
function Ap(t, n, e, o) {
	const r = [], s = [];
	let i = 1, a = t, l = n;
	for (const u of e) {
		let t, n = null;
		"L" === u.type ? t = bp(Math.hypot(u.x - a, u.y - l) / o, 1, 4096) : "C" === u.type ? t = bp((Math.hypot(u.x1 - a, u.y1 - l) + Math.hypot(u.x2 - u.x1, u.y2 - u.y1) + Math.hypot(u.x - u.x2, u.y - u.y2)) / o, 4, 4096) : (n = wp(a, l, u), t = bp(Mp(n) / o, 2, 4096)), r.push(n), s.push(t), i += t, a = u.x, l = u.y;
	}
	const c = new Float64Array(2 * i);
	c[0] = t, c[1] = n;
	let h = 2;
	a = t, l = n;
	const f = {
		x: 0,
		y: 0
	};
	for (let u = 0; u < e.length; u++) {
		const t = e[u], n = s[u];
		if ("L" === t.type) for (let e = 1; e <= n; e++) {
			const o = e / n;
			c[h++] = a + (t.x - a) * o, c[h++] = l + (t.y - l) * o;
		}
		else if ("C" === t.type) for (let e = 1; e <= n; e++) {
			const o = e / n, r = 1 - o, s = r * r * r, i = 3 * r * r * o, f = 3 * r * o * o, u = o * o * o;
			c[h++] = s * a + i * t.x1 + f * t.x2 + u * t.x, c[h++] = s * l + i * t.y1 + f * t.y2 + u * t.y;
		}
		else {
			const e = r[u];
			for (let t = 1; t < n; t++) mp(e, e.theta1 + e.delta * t / n, f), c[h++] = f.x, c[h++] = f.y;
			c[h++] = t.x, c[h++] = t.y;
		}
		a = t.x, l = t.y;
	}
	return c;
}
function kp(t, n, e, o, r, s) {
	const i = r - e, a = s - o, l = i * i + a * a;
	if (l <= 1e-24) return Math.hypot(t - e, n - o);
	const c = Math.min(Math.max(((t - e) * i + (n - o) * a) / l, 0), 1);
	return Math.hypot(t - (e + i * c), n - (o + a * c));
}
function vp(t, n, e, o, r) {
	if (0 === r.length) return 1 / 0;
	const s = function(t, n) {
		const e = t.length >> 1, o = n.length >> 1, r = new Float64Array(e);
		if (0 === o) return r.fill(1 / 0);
		let s = 0;
		const i = Math.min(Math.max(o >> 3, 16), 512);
		for (let a = 0; a < e; a++) {
			const l = t[2 * a], c = t[2 * a + 1], h = e > 1 ? Math.floor(a * (o - 1) / (e - 1)) : 0, f = Math.max(h, Math.max(s - (i >> 1), 0)), u = Math.max(f - i, 0), d = Math.min(f + i, o - 1);
			let y = 1 / 0, p = s;
			for (let t = u; t <= d; t++) {
				const e = l - n[2 * t], o = c - n[2 * t + 1], r = e * e + o * o;
				r < y && (y = r, p = t);
			}
			s = p;
			let g = Math.sqrt(y);
			const m = n[2 * p], M = n[2 * p + 1];
			p > 0 && (g = lc(g, kp(l, c, n[2 * p - 2], n[2 * p - 1], m, M))), p + 1 < o && (g = lc(g, kp(l, c, m, M, n[2 * p + 2], n[2 * p + 3]))), r[a] = g;
		}
		return r;
	}(t, Ap(e, o, r, .25));
	let i = 0;
	for (let a = 0; a < s.length; a++) {
		const t = ac(a < n.length ? n[a] : .5, .001);
		i += s[a] / t * (s[a] / t);
	}
	return i;
}
const Fp = 10;
var Ip = class {
	m;
	win = new Float64Array(Fp);
	mat = /* @__PURE__ */ new Float64Array(9);
	rhs = /* @__PURE__ */ new Float64Array(3);
	sol = /* @__PURE__ */ new Float64Array(3);
	constructor(t, n) {
		const e = t.length >> 1;
		this.m = new Float64Array(Fp * (e + 1));
		const o = new Float64Array(Fp);
		for (let r = 0; r < e; r++) {
			const e = ac(r < n.length ? n[r] : .5, .001), s = 1 / (e * e), i = t[2 * r], a = t[2 * r + 1], l = i * i + a * a;
			o[0] += s, o[1] += s * i, o[2] += s * a, o[3] += s * l, o[4] += s * i * i, o[5] += s * i * a, o[6] += s * a * a, o[7] += s * i * l, o[8] += s * a * l, o[9] += s * l * l, this.m.set(o, Fp * (r + 1));
		}
	}
	window(t, n) {
		const e = Fp * t, o = Fp * (n + 1);
		for (let r = 0; r < Fp; r++) this.win[r] = this.m[o + r] - this.m[e + r];
		return this.win;
	}
	scale(t, n) {
		const e = this.window(t, n), o = e[0];
		if (o <= 0) return 1;
		const r = Math.max(e[4] - e[1] * e[1] / o, 0) / o, s = Math.max(e[6] - e[2] * e[2] / o, 0) / o;
		return Math.max(Math.sqrt(r + s), 1);
	}
	residualAbout(t, n, e, o, r) {
		if (r <= 1e-12) return 1 / 0;
		const s = this.window(t, n), i = -2 * e, a = -2 * o, l = e * e + o * o - r * r;
		return Math.max(Np(s, i, a, l), 0) / (4 * r * r);
	}
	fit(t, n) {
		const e = this.window(t, n);
		if (e[0] <= 0) return null;
		const o = this.mat;
		if (o[0] = e[4], o[1] = e[5], o[2] = e[1], o[3] = e[5], o[4] = e[6], o[5] = e[2], o[6] = e[1], o[7] = e[2], o[8] = e[0], this.rhs[0] = -e[7], this.rhs[1] = -e[8], this.rhs[2] = -e[3], !yc(o, this.rhs, this.sol)) return null;
		const r = this.sol[0], s = this.sol[1], i = this.sol[2], a = .25 * (r * r + s * s) - i;
		if (!(Number.isFinite(a) && a > 1e-12)) return null;
		const l = Np(e, r, s, i);
		return {
			cx: -.5 * r,
			cy: -.5 * s,
			r: Math.sqrt(a),
			chi2: Math.max(l, 0) / (4 * a)
		};
	}
};
function Np(t, n, e, o) {
	return t[9] + n * n * t[4] + e * e * t[6] + o * o * t[0] + 2 * (n * t[7] + e * t[8] + o * t[3] + n * e * t[5] + n * o * t[1] + e * o * t[2]);
}
function Sp(t, n, e, o, r) {
	const s = e - t, i = o - n;
	r[0] = s * (n + .5 * i), r[1] = s * (t * n + .5 * (t * i + n * s) + s * i / 3), r[2] = s * (n * n + n * i + i * i / 3);
}
function Pp(t) {
	const n = t * (1 / Math.PI) * .5;
	return 2 * Math.PI * (n - ((e = n) < 0 ? -Math.round(-e) : Math.round(e)));
	var e;
}
function Cp(t, n, e, o, r, s, i) {
	const a = e - t, l = o - n, c = a * a + l * l;
	if (c < 1e-18 || !Number.isFinite(c)) return null;
	const h = Math.atan2(l, a), f = Pp(Math.atan2(r.y, r.x) - h), u = Pp(h - Math.atan2(s.y, s.x));
	let d = i[0], y = i[1], p = i[2];
	d -= a * (n + .5 * l);
	const g = l / 3;
	y -= a * (t * n + .5 * (t * l + n * a) + g * a), p -= a * (n * n + n * l + g * l), y -= t * d, p = .5 * p - n * d;
	const m = 1 / c;
	return {
		th0: f,
		th1: u,
		area: d * m,
		mx: (a * y + l * p) * m * m,
		chord: Math.sqrt(c)
	};
}
function Up(t, n) {
	t.length < 4 && t.push(n);
}
function Lp(t, n, e, o) {
	const r = Math.sin(t), s = Math.cos(t), i = Math.sin(n), a = Math.cos(n), l = -9 * s * (((2 * i * a * s + r * (2 * a * a - 1)) * s - 2 * i * a) * s - a * a * r), c = 12 * ((((a * (30 * e * a - i) - 15 * e) * s + 2 * r - a * r * (a + 30 * e * i)) * s + a * (i - 15 * e * a)) * s - r * a * a), h = 12 * ((((70 * o + 15 * e) * i * i + a * (9 * i - 70 * a * o - 5 * a * e)) * s - 5 * r * i * (3 * i - 4 * a * (7 * o + e))) * s - a * (9 * i - 70 * a * o - 5 * a * e)), f = 16 * (((12 * r - 5 * s * (42 * o - 17 * e)) * i - 70 * a * (3 * o - e) * r - 75 * s * a * e * e) * i - 75 * a * a * e * e * r), u = 80 * i * (42 * i * o - 25 * e * (i - a * e)), d = [], y = 1e-12;
	if (Math.abs(l) > y) {
		const t = function(t, n, e, o, r) {
			const s = 9 * t * t - 24 * n, i = s >= 0 ? -2 * n / (3 * t + sc(Math.sqrt(s), t)) : -.25 * t, a = t + 4 * i, l = n + 3 * i * (t + 2 * i), c = e + i * (2 * n + i * (3 * t + 4 * i)), h = o + i * (e + i * (n + i * (t + i)));
			let f, u;
			const d = 349e100;
			if (r) {
				const t = a / d, n = l / d, e = c / d, o = h / d;
				f = t * e - 4 / d * o - 1 / 3 * (n * n), u = 1 / 3 * (t * e + 8 / d * o - 2 / 9 * (n * n)) * n - e * (e / d) - t * t * o;
			} else f = a * c - 4 * h - 1 / 3 * (l * l), u = 1 / 3 * (a * c + 8 * h - 2 / 9 * (l * l)) * l - c * c - a * a * h;
			if (!Number.isFinite(f) || !Number.isFinite(u)) return null;
			let y = function(t, n) {
				const e = -1 / 3 * t, o = .5 * n;
				let r, s;
				if (r = Math.abs(e) < 1e102 && Math.abs(o) < 1e154 ? null : Math.abs(e) < Math.abs(o) ? 1 - e * (e / o * (e / o)) : ic(e) * (o / e * (o / e) / e - 1), null !== r && 0 === o) s = t > 0 ? 0 : Math.sqrt(-t);
				else if (null !== r ? r < 0 : o * o < e * e * e) {
					const t = null !== r ? o / e / Math.sqrt(e) : o / Math.sqrt(e * e * e);
					s = -2 * Math.sqrt(e) * sc(Math.cos(Math.acos(Math.abs(t)) * (1 / 3)), t);
				} else {
					let t;
					t = null !== r ? Math.abs(e) < Math.abs(o) ? -o * (1 + Math.sqrt(r)) : -o - sc(Math.sqrt(Math.abs(e)) * e * Math.sqrt(r), o) : -o - sc(Math.sqrt(o * o - e * e * e), o);
					const n = Math.cbrt(t);
					s = n + (0 === n ? 0 : e / n);
				}
				let i = s, a = (i * i + t) * i + n;
				if (Math.abs(a) < 222045e-21 * ac(ac(i * i * i, t * i), n)) return i;
				for (let l = 0; l < 8; l++) {
					const e = 3 * i * i + t;
					if (0 === e) break;
					const o = i - a / e, r = (o * o + t) * o + n;
					if (0 === r) return o;
					if (Math.abs(r) >= Math.abs(a)) break;
					i = o, a = r;
				}
				return i;
			}(f, u);
			r && (y *= d);
			const p = .5 * t, g = 1 / 6 * n + .5 * y, m = e - t * g, M = 2 / 3 * n - y - p * p, x = 2 * (o - g * g) / m, w = [
				[M, .5 * m / M],
				[.5 * m / x, x],
				[M, x]
			];
			let b, A, k, v, F = 0, I = 0, N = 0;
			for (let P = 0; P < 3; P++) {
				const [t, r] = w[P], s = hc(t + p * p + 2 * g, n) + hc(2 * (t * r + p * g), e) + hc(t * r * r + g * g, o);
				(0 === P || s < N) && (F = t, I = r, N = s);
			}
			if (F < 0) {
				const r = Math.sqrt(-F);
				if (b = p + r, A = g + r * I, k = p - r, v = g - r * I, Math.abs(v) < Math.abs(A) ? v = o / A : Math.abs(v) > Math.abs(A) && (A = o / v), Math.abs(b) !== Math.abs(k)) {
					let o;
					o = Math.abs(b) < Math.abs(k) ? [
						[t - k, k],
						[(e - A * k) / v, k],
						[(n - v - A) / k, k]
					] : [
						[b, t - b],
						[b, (e - b * v) / A],
						[b, (n - v - A) / b]
					];
					let r = 0;
					for (let s = 0; s < 3; s++) {
						const [i, a] = o[s];
						if (Number.isFinite(i) && Number.isFinite(a)) {
							const o = fc(i, A, a, v, t, n, e);
							(0 === s || o < r) && (b = i, k = a, r = o);
						}
					}
				}
			} else {
				if (0 !== F) return null;
				{
					const t = o - g * g;
					b = p, A = g + Math.sqrt(-t), k = p, v = g - Math.sqrt(-t), Math.abs(A) > Math.abs(v) ? v = o / A : Math.abs(v) > Math.abs(A) && (A = o / v);
				}
			}
			let S = uc(b, A, k, v, t, n, e, o);
			for (let P = 0; P < 8 && 0 !== S; P++) {
				const r = A * v - o, s = A * k + b * v - e, i = A + b * k + v - n, a = b + k - t, l = b - k, c = A * A - A * (k * l + 2 * v) + v * (b * l + v);
				if (0 === c) break;
				const h = 1 / c, f = v - A, u = A * k - b * v, d = b - h * (l * r + f * s + u * i - (A * f + b * u) * a), y = A - h * ((b * l + f) * r - A * l * s - A * f * i - A * u * a), p = k - h * (-l * r - f * s - u * i + (k * u + v * f) * a), g = v - h * (-(k * l + f) * r + v * l * s + v * f * i + v * u * a), m = uc(d, y, p, g, t, n, e, o);
				if (!(m < S)) break;
				b = d, A = y, k = p, v = g, S = m;
			}
			return [
				b,
				A,
				k,
				v
			];
		}(c / l, h / l, f / l, u / l, !1);
		if (t) for (let n = 0; n < 2; n++) {
			const e = t[2 * n], o = cc(t[2 * n + 1], e, 1);
			if (0 === o.length) Up(d, -.5 * e);
			else for (const t of o) Up(d, t);
		}
	} else if (Math.abs(c) > y) for (const m of function(t, n, e, o) {
		const r = 1 / o, s = 1 / 3, i = e * (s * r), a = n * (s * r), l = t * r;
		if (!(Number.isFinite(l) && Number.isFinite(a) && Number.isFinite(i))) return cc(t, n, e);
		const c = -i * i + a, h = -a * i + l, f = 4 * c * (i * l - a * a) - h * h, u = -2 * i * c + h;
		if (f < 0) {
			const t = Math.sqrt(-.25 * f), n = -.5 * u;
			return [Math.cbrt(n + t) + Math.cbrt(n - t) - i];
		}
		if (0 === f) {
			const t = sc(Math.sqrt(-c), u);
			return [t - i, -2 * t - i];
		}
		const d = Math.atan2(Math.sqrt(f), -u) * s, y = Math.sin(d), p = Math.cos(d), g = y * Math.sqrt(3), m = .5 * (-p + g), M = .5 * (-p - g), x = 2 * Math.sqrt(-c);
		return [
			x * p - i,
			x * m - i,
			x * M - i
		];
	}(u, f, h, c)) Up(d, m);
	else {
		if (!(Math.abs(h) > y || Math.abs(f) > y || Math.abs(u) > y)) return [1 / 3, 1 / 3];
		for (const t of cc(u, f, h)) Up(d, t);
	}
	const p = [], g = r * a + i * s;
	for (const m of d) {
		let t, n;
		if (m > 0) {
			const o = (m * r - e * (10 / 3)) / (.5 * m * g - i);
			o > 0 ? (t = m, n = o) : (t = i / g, n = 0);
		} else t = 0, n = r / g;
		t >= 0 && n >= 0 && Number.isFinite(t) && Number.isFinite(n) && p.length < 8 && p.push(t, n);
	}
	return p;
}
function Rp(t, n, e, o, r, s, i, a, l) {
	return {
		x0: t,
		y0: n,
		x1: t + r.x * a * i,
		y1: n + r.y * a * i,
		x2: e - s.x * l * i,
		y2: o - s.y * l * i,
		x3: e,
		y3: o
	};
}
function $p(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
function qp(t, n, e, o) {
	let r = $p(o);
	for (let u = 0; u < 3; u++) {
		const o = 1 - r, s = o * o * o, i = 3 * o * o * r, a = 3 * o * r * r, l = r * r * r, c = s * t.x0 + i * t.x1 + a * t.x2 + l * t.x3 - n, h = s * t.y0 + i * t.y1 + a * t.y2 + l * t.y3 - e, f = 3 * o * o, u = 6 * o * r, d = 3 * r * r, y = f * (t.x1 - t.x0) + u * (t.x2 - t.x1) + d * (t.x3 - t.x2), p = f * (t.y1 - t.y0) + u * (t.y2 - t.y1) + d * (t.y3 - t.y2), g = y * y + p * p;
		if (g < 1e-18) break;
		const m = $p(r - (c * y + h * p) / g);
		if (m === r) break;
		r = m;
	}
	const s = 1 - r, i = s * s * s, a = 3 * s * s * r, l = 3 * s * r * r, c = r * r * r, h = i * t.x0 + a * t.x1 + l * t.x2 + c * t.x3 - n, f = i * t.y0 + a * t.y1 + l * t.y2 + c * t.y3 - e;
	return h * h + f * f;
}
function zp(t, n, e, o, r) {
	return Math.min(t + 1 + Math.floor((e + .5) * o / r), n - 1);
}
var Tp = class t {
	px = /* @__PURE__ */ new Float64Array(32);
	py = /* @__PURE__ */ new Float64Array(32);
	t = /* @__PURE__ */ new Float64Array(32);
	s2 = /* @__PURE__ */ new Float64Array(32);
	len = 0;
	weight = 1;
	static of(n, e, o, r, s) {
		const i = new t();
		return i.fill(n, e, o, r, s) ? i : null;
	}
	fill(t, n, e, o, r) {
		const s = Math.max(r - o - 1, 0);
		if (0 === s) return !1;
		const i = Math.min(s, 32), a = Math.max(e[r] - e[o], 1e-12);
		this.len = i, this.weight = s / i;
		for (let l = 0; l < i; l++) {
			const c = zp(o, r, l, s, i), h = ac(n[c], 1e-6);
			this.px[l] = t[2 * c], this.py[l] = t[2 * c + 1], this.t[l] = (e[c] - e[o]) / a, this.s2[l] = h * h;
		}
		return !0;
	}
	chi2(t, n) {
		let e = 0;
		for (let o = 0; o < this.len; o++) if (e += this.weight * qp(t, this.px[o], this.py[o], this.t[o]) / this.s2[o], e >= n) return e;
		return e;
	}
};
function Ep(t, n, e, o, r, s, i) {
	const a = Math.max(r - o - 1, 0);
	if (0 === a) return 0;
	const l = i ? Math.min(a, 32) : a, c = a / l, h = Math.max(e[r] - e[o], 1e-12);
	let f = 0;
	for (let u = 0; u < l; u++) {
		const i = zp(o, r, u, a, l), d = ac(n[i], 1e-6);
		f += c * qp(s, t[2 * i], t[2 * i + 1], (e[i] - e[o]) / h) / (d * d);
	}
	return f;
}
const Bp = new Tp();
function jp(t, n, e, o, r, s, i, a, l) {
	const c = t[2 * o], h = t[2 * o + 1], f = t[2 * r], u = t[2 * r + 1], d = Cp(c, h, f, u, s, i, a);
	if (!d) return null;
	const y = l && Bp.fill(t, n, e, o, r) ? Bp : null, p = Lp(d.th0, d.th1, d.area, d.mx);
	let g = null;
	for (let m = 0; m < p.length; m += 2) {
		const a = p[m], M = p[m + 1];
		if (a > 1 || M > 1) continue;
		const x = Rp(c, h, f, u, s, i, d.chord, a, M), w = g ? g.chi2 : 1 / 0, b = y ? y.chi2(x, w) : Ep(t, n, e, o, r, x, l);
		(null === g || b < g.chi2) && (g = {
			chi2: b,
			d0: a,
			d1: M
		});
	}
	return g;
}
function Op(t) {
	return t < .001 ? .001 : t > 1.5 ? 1.5 : t;
}
function Dp(t, n, e, o, r, s, i, a, l) {
	const c = t[2 * o], h = t[2 * o + 1], f = t[2 * r], u = t[2 * r + 1], d = Math.hypot(c - f, h - u), y = (a, l) => Ep(t, n, e, o, r, Rp(c, h, f, u, s, i, d, a, l), !1);
	let p = Op(a), g = Op(l), m = y(p, g);
	const M = .001;
	for (let x = 0; x < 12; x++) {
		const t = y(p + M, g), n = y(p - M, g), e = y(p, g + M), o = y(p, g - M), r = (t - n) / (2 * M), s = (e - o) / (2 * M), i = (t - 2 * m + n) / (M * M), a = (e - 2 * m + o) / (M * M), l = (y(p + M, g + M) - t - e + m) / (M * M), c = i * a - l * l;
		let h, f;
		if (i > 0 && c > 0) h = -(a * r - l * s) / c, f = -(i * s - l * r) / c;
		else {
			const t = ac(Math.hypot(r, s), 1e-12);
			h = -.05 * r / t, f = -.05 * s / t;
		}
		let u = 1, d = !1;
		for (; u > 1e-4;) {
			const t = Op(p + u * h), n = Op(g + u * f), e = y(t, n);
			if (e < m) {
				const o = m - e;
				p = t, g = n, m = e, d = o > 1e-9 * ac(m, 1);
				break;
			}
			u *= .5;
		}
		if (!d) break;
	}
	return {
		chi2: m,
		d0: p,
		d1: g
	};
}
const Kp = Math.PI / 180;
function Hp(t, n, e, o, r, s, i, a) {
	let l = 0;
	return (e > 0 || a) && (l += Pc(t.outgoing[e], r, i)), (o + 1 < n || a) && (l += Pc(s, t.incoming[o], i)), l;
}
const Xp = {
	x: 0,
	y: 0
};
function Wp(t, n) {
	let e = t - n;
	return e > Math.PI ? e -= 2 * Math.PI : e < -Math.PI && (e += 2 * Math.PI), e;
}
var Gp = class {
	n;
	offset = 0;
	fits = /* @__PURE__ */ new Map();
	constructor(t) {
		this.n = t;
	}
	fit(t, n, e, o) {
		const r = (this.offset + e) % this.n * (this.n + 1) + (o - e);
		let s = this.fits.get(r);
		return void 0 === s && (s = Gc(t, n), this.fits.set(r, s)), s;
	}
};
var Zp = class t {
	base = 0;
	best = 1 / 0;
	cubicFloor = 0;
	gate = 0;
	overFloor = -1 / 0;
	trigger = 1 / 0;
	static NONE = Object.freeze(new t());
	reset(t, n, e, o, r) {
		if (this.base = t, this.best = n, this.cubicFloor = e, this.gate = o, this.overFloor = r, n === 1 / 0) this.trigger = 1 / 0;
		else {
			const s = ac(ac(2 * (n - t - e), o), 2 * r);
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
const Qp = Object.freeze({ kind: "untried" }), Yp = Object.freeze({
	kind: "dead",
	over: !0
}), _p = Object.freeze({
	kind: "dead",
	over: !1
}), Vp = new Tp();
let Jp = 0;
function tg(t) {
	return t < 0 ? 0 : t > 1 ? 1 : t;
}
function ng(t, n, e, o) {
	const { x0: r, y0: s, x1: i, y1: a, x2: l, y2: c, x3: h, y3: f } = n, u = i - r, d = a - s, y = l - i, p = c - a, g = h - l, m = f - c, { px: M, py: x, t: w, s2: b, weight: A } = t;
	let k = 0;
	for (let v = 0; v < t.len; v++) {
		const t = M[v], n = x[v];
		let F = tg(w[v]);
		for (let e = 0; e < 3; e++) {
			const e = 1 - F, o = e * e * e, M = 3 * e * e * F, x = 3 * e * F * F, w = F * F * F, b = o * r + M * i + x * l + w * h - t, A = o * s + M * a + x * c + w * f - n, k = 3 * e * e, v = 6 * e * F, I = 3 * F * F, N = k * u + v * y + I * g, S = k * d + v * p + I * m, P = N * N + S * S;
			if (P < 1e-18) break;
			const C = tg(F - (b * N + A * S) / P);
			if (C === F) break;
			F = C;
		}
		const I = 1 - F, N = I * I * I, S = 3 * I * I * F, P = 3 * I * F * F, C = F * F * F, U = N * r + S * i + P * l + C * h - t, L = N * s + S * a + P * c + C * f - n;
		if (k += A * (U * U + L * L) / b[v], k >= e) return Jp = 1, k;
		if (k >= o.trigger && o.drops(k)) return Jp = 2, k;
	}
	return Jp = 0, k;
}
function eg(t, n, e, o, r, s, i, a) {
	const l = jp(t, n, e, o, r, s, i, a, !0);
	return l ? {
		kind: "exact",
		chi2: l.chi2,
		d0: l.d0,
		d1: l.d1
	} : Qp;
}
function og(t, n, e, o, r, s, i, a, l) {
	const c = t[2 * o], h = t[2 * o + 1], f = t[2 * r], u = t[2 * r + 1], d = Cp(c, h, f, u, s, i, a);
	if (!d) return Qp;
	if (!Vp.fill(t, n, e, o, r)) return eg(t, n, e, o, r, s, i, a);
	const y = Vp;
	let p = !1, g = 1 / 0, m = 0, M = 0, x = !1, w = !1, b = !0;
	const A = Lp(d.th0, d.th1, d.area, d.mx);
	for (let k = 0; k < A.length; k += 2) {
		const v = A[k], F = A[k + 1];
		if (v > 1 || F > 1) continue;
		x = !0;
		const I = ng(y, Rp(c, h, f, u, s, i, d.chord, v, F), p ? g : 1 / 0, l);
		if (0 === Jp) {
			if (!Number.isFinite(I)) return eg(t, n, e, o, r, s, i, a);
			if ((!p || I < g) && (p = !0, g = I, m = v, M = F), .5 * I <= l.overFloor && (b = !1, l.best === -1 / 0)) return _p;
		} else 2 === Jp && (w = !0);
	}
	return x ? !p || w && l.dead(g) ? p && g < l.gate ? eg(t, n, e, o, r, s, i, a) : b ? Yp : _p : {
		kind: "exact",
		chi2: g,
		d0: m,
		d1: M
	} : Qp;
}
var rg = class t {
	maxSpan;
	forced;
	constructor(t, n) {
		this.maxSpan = t, this.forced = n;
	}
	static FREE = new t(1 / 0, []);
	static capped(n) {
		return new t(n, []);
	}
	static pinned(n, e, o, r) {
		const s = [...new Set(r.filter((t) => t >= 0 && t < n))].toSorted((t, n) => t - n), i = e ? s : s.filter((t) => t > 0 && t + 1 < n);
		return new t(o >= n ? 1 / 0 : Math.max(o, 1), i);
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
const sg = Math.PI / 6;
function ig(t, n, e) {
	if (2 * n.length !== t.length) throw new Error("sigma must be per-point");
	const o = new Float64Array(n.length);
	for (let r = 0; r < o.length; r++) o[r] = ac(n[r], 1e-6);
	return {
		points: Float64Array.from(t),
		sigma: o,
		closed: e
	};
}
function ag(t) {
	return t.points.length >> 1;
}
var lg = class {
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
			let o = 0;
			for (let r = 1; r < n; r++) o += Math.hypot(t[2 * r] - t[2 * r - 2], t[2 * r + 1] - t[2 * r - 1]), e[r] = o;
			return e;
		}(t);
		const o = /* @__PURE__ */ new Float64Array(3);
		for (let r = 0; r < e; r++) {
			const s = t[2 * r], i = t[2 * r + 1], a = 1 / (n[r] * n[r]);
			this.w[r + 1] = this.w[r] + a, this.x[r + 1] = this.x[r] + s * a, this.y[r + 1] = this.y[r] + i * a, this.xx[r + 1] = this.xx[r] + s * s * a, this.yy[r + 1] = this.yy[r] + i * i * a, this.xy[r + 1] = this.xy[r] + s * i * a, r + 1 < e && (Sp(s, i, t[2 * r + 2], t[2 * r + 3], o), this.ga[r + 1] = this.ga[r] + o[0], this.gx[r + 1] = this.gx[r] + o[1], this.gy[r + 1] = this.gy[r] + o[2]);
		}
	}
	chi2Line(t, n) {
		if (n <= t) return 0;
		const e = t, o = n + 1, r = this.w[o] - this.w[e];
		return r <= 0 ? 0 : function(t, n, e, o, r, s) {
			const i = o - n * n / t, a = r - e * e / t, l = s - n * e / t, c = i + a, h = i - a, f = Math.sqrt(Math.max(h * h + 4 * l * l, 0));
			return Math.max(.5 * (c - f), 0);
		}(r, this.x[o] - this.x[e], this.y[o] - this.y[e], this.xx[o] - this.xx[e], this.yy[o] - this.yy[e], this.xy[o] - this.xy[e]);
	}
	rawMoments(t, n, e) {
		return e[0] = this.ga[n] - this.ga[t], e[1] = this.gx[n] - this.gx[t], e[2] = this.gy[n] - this.gy[t], e;
	}
};
function cg(t, n) {
	if (!t.closed || n.length < 2) return !1;
	if (n[0] === n[n.length - 1]) return !0;
	const e = ag(t), o = t.points;
	return 0 === n[0] && n[n.length - 1] === e - 1 && Math.hypot(o[0] - o[2 * e - 2], o[1] - o[2 * e - 1]) < 1e-9;
}
function hg(t, n, e) {
	let o = 0;
	for (const y of e) o += y;
	if (t.length < 2 || o <= 0) return null;
	let r = 0, s = 0;
	for (let y = 0; y < t.length; y++) r += t[y] * e[y];
	for (let y = 0; y < t.length; y++) s += n[y] * e[y];
	r /= o, s /= o;
	let i = 0, a = 0, l = 0;
	for (let y = 0; y < t.length; y++) {
		const o = t[y] - r, c = n[y] - s;
		i += e[y] * o * o, a += e[y] * c * c, l += e[y] * o * c;
	}
	const c = i - a, h = .5 * (i + a + Math.sqrt(Math.max(c * c + 4 * l * l, 0)));
	let f, u;
	Math.abs(l) > 1e-12 ? (f = h - a, u = l) : i >= a ? (f = 1, u = 0) : (f = 0, u = 1);
	const d = Math.hypot(f, u);
	return d <= 1e-12 ? null : {
		px: r,
		py: s,
		dx: f / d,
		dy: u / d
	};
}
function fg(t, n, e) {
	const o = ag(t), r = t.points, s = r[2 * n], i = r[2 * n + 1], a = r[2 * e], l = r[2 * e + 1], c = [], h = [], f = [];
	let u = n;
	for (; !(c.push(r[2 * u]), h.push(r[2 * u + 1]), f.push(1 / (t.sigma[u] * t.sigma[u])), u === e || (u = (u + 1) % o, c.length > o)););
	const d = [], y = [], p = [];
	for (let m = 0; m < c.length; m++) {
		const t = Math.hypot(c[m] - s, h[m] - i), n = Math.hypot(c[m] - a, h[m] - l);
		t > 1 && n > 1 && (d.push(c[m]), y.push(h[m]), p.push(f[m]));
	}
	const g = d.length >= 3 ? hg(d, y, p) : hg(c, h, f);
	return g && g.dx * (a - s) + g.dy * (l - i) < 0 && (g.dx = -g.dx, g.dy = -g.dy), g;
}
function ug(t) {
	let n = 0;
	for (const e of t.segments) n += dp(e);
	return 2 + n;
}
function dg(t, n, e) {
	const o = t.segments.map((t) => "C" === t.type ? {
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
		segments: o,
		closed: t.closed
	};
}
var yg = class {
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
}, pg = class {
	cost = 1 / 0;
	kind = "line";
	d0 = NaN;
	d1 = NaN;
	tans = null;
	arc = null;
}, gg = class {
	lastNo;
	pending = /* @__PURE__ */ new Int32Array(8);
	len = 0;
	constructor(t) {
		this.lastNo = t;
	}
	push(t, n, e, o) {
		if (0 === n ? (this.lastNo = t, this.len = 0) : 2 === n && (this.pending[this.len++] = t), t - this.lastNo < 8) return !1;
		for (; this.len > 0;) {
			this.len--;
			const t = this.pending[this.len];
			if (!e.cubicOver(o, t)) return this.lastNo = t, this.len = 0, !1;
		}
		return !0;
	}
};
const mg = /* @__PURE__ */ new Float64Array(1), Mg = new Uint32Array(mg.buffer), xg = 1 === new Uint8Array(new Uint16Array([1]).buffer)[0] ? 0 : 1, wg = 1 - xg;
function bg(t) {
	return Number.isNaN(t) || t === 1 / 0 ? t : 0 === t ? Number.MIN_VALUE : (mg[0] = t, t > 0 ? (Mg[xg] += 1, 0 === Mg[xg] && (Mg[wg] += 1)) : (0 === Mg[xg] && (Mg[wg] -= 1), Mg[xg] -= 1), mg[0]);
}
var Ag = class t {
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
	abandon = new Zp();
	abandonOver = new Zp();
	winner = new pg();
	rival = new pg();
	constructor(t, n, e, o, r, s, i) {
		this.pts = t, this.sigma = n, this.tan = e, this.pre = o, this.cfg = r, this.joinsAtEnds = s, this.ellipses = i, this.n = t.length >> 1, this.circles = new Ip(t, n), this.cubicFloor = r.lambda * nc(), this.arcFloor = r.lambda * oc(), this.ellipseFloor = 7 * r.lambda;
	}
	static ellipseAsked(t, n, e) {
		return !(null !== e && e.chi2 <= 4 * (n - t)) && n >= t + 2;
	}
	cutoffFloor(t, n) {
		return 4 * this.cfg.lambda * 2 * (n - t);
	}
	terms(t, n, e, o) {
		const { pts: r, tan: s, cfg: i } = this, a = this.pre.chi2Line(t, n), l = function(t, n, e, o, r, s, i) {
			Xp.x = t[2 * o] - t[2 * e], Xp.y = t[2 * o + 1] - t[2 * e + 1];
			const a = Hp(n, t.length >> 1, e, o, Xp, Xp, s.lambda, i);
			return .5 * r + 2 * s.lambda + a;
		}(r, s, t, n, a, i, this.joinsAtEnds);
		let c = null;
		!(e + this.arcFloor >= o && e + l >= o) && n >= t + 2 && (l > this.arcFloor || a > n - t) && (c = function(t, n, e, o, r, s, i) {
			const a = function(t, n, e, o) {
				if (o < e + 2) return null;
				const r = n.fit(e, o);
				if (!r) return null;
				const { cx: s, cy: i, r: a } = r;
				if (!Number.isFinite(a) || a <= 1e-6) return null;
				if (a > 1e3 * Math.max(n.scale(e, o), 1)) return null;
				const l = Math.max(Math.floor((o - e) / 8), 1), c = t[2 * e], h = t[2 * e + 1], f = t[2 * o], u = t[2 * o + 1];
				let d = 0, y = c - s, p = h - i, g = e;
				for (; g < o;) {
					g = Math.min(g + l, o);
					const n = t[2 * g] - s, e = t[2 * g + 1] - i, r = y * e - p * n;
					if (Math.abs(r) > 1e-12) {
						if (0 === d) d = ic(r);
						else if (ic(r) !== d) return null;
					}
					y = n, p = e;
				}
				if (0 === d) return null;
				const m = c - s, M = h - i, x = f - s, w = u - i;
				let b = Math.atan2(m * w - M * x, m * x + M * w);
				if (0 === b || ic(b) !== d) return null;
				if (b = Math.abs(b), !(b >= .001 && b <= Math.PI / 180 * 120)) return null;
				const A = d > 0, k = A ? pp(-M, m) : pp(M, -m), v = A ? pp(-w, x) : pp(w, -x);
				if (!k || !v) return null;
				const F = b > Math.PI, I = .5 * (Math.hypot(c - s, h - i) + Math.hypot(f - s, u - i)), N = function(t, n, e, o, r, s, i) {
					const a = xp(t, n, e, e, 0, o, r, s, i);
					return {
						cx: a.cx,
						cy: a.cy,
						r: a.rx,
						theta1: a.theta1,
						delta: a.delta
					};
				}(c, h, I, F, A, f, u);
				return {
					chi2: n.residualAbout(e, o, N.cx, N.cy, N.r),
					radius: I,
					largeArc: F,
					sweep: A,
					t0: k,
					t1: v
				};
			}(t, e, o, r);
			if (!a) return null;
			const l = Hp(n, t.length >> 1, o, r, a.t0, a.t1, s.lambda, i);
			return {
				cost: .5 * a.chi2 + s.lambda * oc() + l,
				chi2: a.chi2,
				radius: a.radius,
				largeArc: a.largeArc,
				sweep: a.sweep,
				t0: a.t0,
				t1: a.t1
			};
		}(r, s, this.circles, t, n, i, this.joinsAtEnds));
		const h = l + (c ? (f = a, 4 * c.chi2 < f ? (n - t) * Math.LN2 : 0) : 0);
		var f;
		const u = this.cutoffFloor(t, n), d = .5 * a > u;
		this.line = h, this.circle = c, this.hasG1 = !1, this.over = 0, n >= t + 2 && h > this.cubicFloor && this.cubicTerms(t, n, e, o, d, u);
	}
	cubicTerms(t, n, e, o, r, s) {
		const { pts: i, tan: a, cfg: l } = this;
		if (e + this.cubicFloor >= o) return void (r && (this.over = 2));
		const c = e + this.ellipseFloor >= o ? 0 : 2 * (this.ellipseFloor - this.cubicFloor + 1e-9 * (Math.abs(o) + l.lambda)), h = o === 1 / 0 ? Zp.NONE : this.abandon.reset(e, o, this.cubicFloor, c, r ? s : -1 / 0), f = a.outgoing[t], u = a.incoming[n], d = this.pre.rawMoments(t, n, this.raw), y = og(i, this.sigma, this.pre.s, t, n, f, u, d, h);
		if ("exact" === y.kind) {
			const e = i[2 * t], o = i[2 * t + 1], a = i[2 * n], c = i[2 * n + 1], h = Rp(e, o, a, c, f, u, Math.hypot(a - e, c - o), y.d0, y.d1);
			this.hasG1 = !0, this.g1Chi2 = y.chi2, this.g1Wobble = function(t, n) {
				let e = 0;
				(function(t) {
					const n = t.x1 - t.x0, e = t.y1 - t.y0, o = t.x2 - t.x1, r = t.y2 - t.y1, s = t.x3 - t.x2, i = n * r - e * o, a = o * (t.y3 - t.y2) - r * s, l = (t.x3 - t.x0) ** 2 + (t.y3 - t.y0) ** 2;
					return i * a < -1e-6 * Math.max(l, 1);
				})(t) && (e += 2 * n * 1);
				const o = function(t) {
					const n = (t.x3 - t.x0) ** 2 + (t.y3 - t.y0) ** 2;
					if (n <= 1e-12) return 0;
					const e = t.x2 - 2 * t.x1 + t.x0, o = t.y2 - 2 * t.y1 + t.y0, r = t.x3 - 2 * t.x2 + t.x1, s = t.y3 - 2 * t.y2 + t.y1;
					return 12 * (e * e + o * o + (e * r + o * s) + (r * r + s * s)) / n;
				}(t);
				return o > 2.5 && (e += Math.min(o - 2.5, 10) * n * 1 * .5), e;
			}(h, l.lambda), this.g1Turn = l.lambda * function(t, n) {
				const e = rc();
				return Number.isFinite(e) && Sc(t, n) > e ? nc() : 0;
			}(f, u), this.g1D0 = y.d0, this.g1D1 = y.d1, r && .5 * y.chi2 > s && (this.over = 1);
		} else "dead" === y.kind && r && y.over && (this.over = 1);
	}
	cubicOver(t, n) {
		const e = this.cutoffFloor(t, n), o = og(this.pts, this.sigma, this.pre.s, t, n, this.tan.outgoing[t], this.tan.incoming[n], this.pre.rawMoments(t, n, this.raw), this.abandonOver.overOnly(e));
		return "exact" === o.kind ? .5 * o.chi2 > e : "dead" === o.kind && o.over;
	}
	resolve(n, e, o, r, s) {
		const i = this.cubicFloor;
		let a = o + this.line, l = "line", c = NaN, h = NaN, f = null, u = null;
		if (this.hasG1) {
			const t = o + .5 * this.g1Chi2 + i + this.g1Wobble + this.g1Turn;
			t < a && (a = t, l = "cubic", c = this.g1D0, h = this.g1D1);
		}
		const d = this.circle;
		if (d) {
			const t = o + d.cost;
			t < a && (a = t, l = "arc", c = NaN, h = NaN, f = {
				t0: d.t0,
				t1: d.t1
			}, u = {
				rx: d.radius,
				ry: d.radius,
				phi: 0,
				largeArc: d.largeArc,
				sweep: d.sweep
			});
		}
		if (t.ellipseAsked(n, e, d) && a - o > this.ellipseFloor && !(this.bounds && o + this.ellipseFloor >= r)) {
			const t = function(t, n, e, o, r, s, i, a) {
				if (r < o + 24 || (r - o) % 16 != 0) return null;
				const l = t.subarray(2 * o, 2 * r + 2), c = n.subarray(o, r + 1), h = a ? a.fit(l, c, o, r) : Gc(l, c);
				if (!h) return null;
				if (!Number.isFinite(h.rx) || !Number.isFinite(h.ry) || h.rx <= 1e-6 || h.ry <= 1e-6) return null;
				const f = ac(h.rx, h.ry);
				if (f / lc(h.rx, h.ry) > 12) return null;
				const u = l.length >> 1;
				let d = 0;
				for (let C = 0; C < u; C++) d = ac(d, Math.hypot(l[2 * C] - l[0], l[2 * C + 1] - l[1]));
				if (f > 1e3 * ac(d, 1)) return null;
				const y = function(t, n) {
					const e = Math.sin(n.angle), o = Math.cos(n.angle), r = (r) => {
						const s = t[2 * r] - n.cx, i = t[2 * r + 1] - n.cy, a = o * s + e * i, l = -e * s + o * i;
						return Math.atan2(l / n.ry, a / n.rx);
					}, s = t.length >> 1;
					let i = r(0);
					const a = Wp(r(1), i) > 0;
					let l = 0;
					for (let h = 1; h < s; h++) {
						const t = r(h), n = Wp(t, i);
						if (a && n < -.001 || !a && n > .001) return null;
						l += n, i = t;
					}
					const c = Math.abs(l);
					return c >= .001 && c <= 120 * Kp ? {
						turn: c,
						ccw: a
					} : null;
				}(l, h);
				if (!y) return null;
				const p = Math.sin(h.angle), g = Math.cos(h.angle), m = (t, n) => {
					const e = t - h.cx, o = n - h.cy, r = -p * e + g * o, s = (g * e + p * o) / h.rx, i = r / h.ry;
					return Math.sqrt(s * s + i * i);
				}, M = l[0], x = l[1], w = l[2 * u - 2], b = l[2 * u - 1], A = .5 * (m(M, x) + m(w, b));
				if (!(A >= .5 && A <= 2)) return null;
				const k = y.turn > Math.PI, v = xp(M, x, h.rx * A, h.ry * A, h.angle, k, y.ccw, w, b);
				if (Math.abs(v.delta) <= 1e-6) return null;
				const F = function(t, n, e, o, r, s, i) {
					const a = Math.sin(i), l = Math.cos(i), c = 1 / (r * r), h = 1 / (s * s), f = t.length >> 1;
					let u = 0;
					for (let d = 0; d < f; d++) {
						const r = t[2 * d] - e, s = t[2 * d + 1] - o, i = l * r + a * s, f = -a * r + l * s, y = i * i * c + f * f * h - 1, p = Math.sqrt(4 * i * i * c * c + 4 * f * f * h * h);
						if (p < 1e-12) return 1 / 0;
						const g = y / p, m = ac(d < n.length ? n[d] : .5, .001);
						u += g / m * (g / m);
					}
					return u;
				}(l, c, v.cx, v.cy, v.rx, v.ry, v.phi);
				if (!Number.isFinite(F)) return null;
				const I = function(t) {
					const n = Math.sin(t.phi), e = Math.cos(t.phi), o = (o) => {
						const r = -t.rx * Math.sin(o), s = t.ry * Math.cos(o);
						let i = e * r - n * s, a = n * r + e * s;
						return t.delta > 0 || (i = -i, a = -a), pp(i, a);
					}, r = o(t.theta1);
					if (!r) return null;
					const s = o(t.theta1 + t.delta);
					return s ? [r, s] : null;
				}(v);
				if (!I) return null;
				const [N, S] = I, P = Hp(e, t.length >> 1, o, r, N, S, s.lambda, i);
				return {
					cost: .5 * F + 7 * s.lambda + P,
					rx: v.rx,
					ry: v.ry,
					phi: v.phi,
					largeArc: k,
					sweep: y.ccw,
					t0: N,
					t1: S
				};
			}(this.pts, this.sigma, this.tan, n, e, this.cfg, this.joinsAtEnds, this.ellipses);
			if (t) {
				const n = o + t.cost;
				n < a && (a = n, l = "arc", c = NaN, h = NaN, f = {
					t0: t.t0,
					t1: t.t1
				}, u = {
					rx: t.rx,
					ry: t.ry,
					phi: t.phi,
					largeArc: t.largeArc,
					sweep: t.sweep
				});
			}
		}
		s.cost = a, s.kind = l, s.d0 = c, s.d1 = h, s.tans = f, s.arc = u;
	}
	get lastOver() {
		return this.over;
	}
	score(t, n, e, o) {
		this.bounds ? this.terms(t.i, n, t.base, e) : this.terms(t.i, n, 0, 1 / 0);
		const r = this.over;
		this.resolve(t.i, n, t.base, e, o), t.stopped = t.cut.push(n, r, this, t.i);
	}
	fillTable(t) {
		if (!this.bounds) return this.fillPush(t);
		const n = this.n, e = new yg(n), o = [];
		for (let r = 1; r < n; r++) this.admit(e, o, r), kg(o, (n) => t.allows(n.i, r)), 0 !== o.length && (this.endpoint(e, o, r), kg(o, (t) => !t.stopped));
		return e;
	}
	admit(t, n, e) {
		const o = e - 1;
		if (!Number.isFinite(t.best[o])) return;
		const r = t.best[o] + (o > 0 ? Cc(this.tan, o, this.cfg) : 0);
		n.push({
			i: o,
			base: r,
			cut: new gg(o),
			stopped: !1
		});
	}
	endpoint(t, n, e) {
		let o = n.length - 1;
		const r = t.from[e - 1];
		for (let l = 0; l < n.length; l++) if (n[l].i === r) {
			o = l;
			break;
		}
		let s = this.winner, i = this.rival;
		this.score(n[o], e, 1 / 0, s);
		let a = n[o].i;
		for (let l = 0; l < n.length; l++) {
			if (l === o) continue;
			const t = n[l], r = t.i < a ? bg(s.cost) : s.cost;
			if (this.score(t, e, r, i), i.cost < s.cost || i.cost === s.cost && t.i < a) {
				const n = s;
				s = i, i = n, a = t.i;
			}
		}
		t.offer(a, e, s);
	}
	fillPush(t) {
		const n = this.n, e = new yg(n), o = this.winner;
		for (let r = 0; r < n - 1; r++) {
			if (!Number.isFinite(e.best[r])) continue;
			const s = e.best[r] + (r > 0 ? Cc(this.tan, r, this.cfg) : 0), i = new gg(r), a = Math.min(r + t.maxSpan + 1, t.wallAfter(r) + 1, n);
			for (let t = r + 1; t < a; t++) {
				this.terms(r, t, 0, 1 / 0);
				const n = this.over;
				if (this.resolve(r, t, s, 1 / 0, o), e.offer(r, t, o), i.push(t, n, this, r)) break;
			}
		}
		return e;
	}
};
function kg(t, n) {
	let e = 0;
	for (let o = 0; o < t.length; o++) n(t[o]) && (t[e++] = t[o]);
	t.length = e;
}
function vg(t, n, e, o, r = {}) {
	const s = ig(t, n, e), i = ag(s);
	return Fg(s, Ng(s, o, rg.pinned(i, e, r.maxSpan ?? 1 / 0, r.forced ?? []), r));
}
function Fg(t, n) {
	const e = ag(t), o = t.points, r = n.path.segments.slice();
	let s = n.path.x0, i = n.path.y0;
	if (r.length > 0) {
		const n = r.length - 1;
		t.closed ? e >= 3 && (r[n] = yp(r[n], s, i)) : (s = o[0], i = o[1], r[n] = yp(r[n], o[2 * e - 2], o[2 * e - 1]));
	}
	const a = {
		x0: s,
		y0: i,
		segments: r,
		closed: t.closed
	};
	let l = 0;
	if (r.length > 0) if (t.closed && n.vertices.length > 0 && 0 !== n.vertices[0]) {
		const a = n.vertices[0], c = new Float64Array(2 * e), h = new Float64Array(e);
		for (let n = 0; n < e; n++) {
			const r = (a + n) % e;
			c[2 * n] = o[2 * r], c[2 * n + 1] = o[2 * r + 1], h[n] = t.sigma[r];
		}
		l = vp(c, h, s, i, r);
	} else l = vp(o, t.sigma, s, i, r);
	return {
		x0: s,
		y0: i,
		segments: r,
		closed: t.closed,
		params: ug(a),
		chi2: l
	};
}
const Ig = /* @__PURE__ */ new WeakMap();
function Ng(t, n, e, o) {
	const r = ag(t);
	if (r < 2) return {
		path: {
			x0: r > 0 ? t.points[0] : 0,
			y0: r > 0 ? t.points[1] : 0,
			segments: [],
			closed: t.closed
		},
		vertices: Array.from({ length: r }, (t, n) => n),
		kinds: [],
		cost: 0
	};
	const s = Math.max(o.maxPoints ?? 768, 16);
	if (e.free && r > s) return function(t, n, e, o, r) {
		const s = function(t, n, e) {
			const o = ag(t), r = t.points, s = t.sigma;
			let i = Math.max(Math.ceil(o / e), 1);
			const a = [], l = [];
			for (;;) {
				const r = new Uint8Array(o);
				for (const e of Sg(t, i, n)) e >= 0 && (r[e] = 1);
				t.closed || (r[0] = 1, r[o - 1] = 1), a.length = 0, l.length = 0;
				let s = 0;
				const c = (t) => {
					const n = t - s;
					if (n <= 0) return;
					const e = Math.ceil(n / i);
					for (let o = 0; o < e; o++) a.push(s + Math.floor(o * n / e)), l.push(s + Math.floor((o + 1) * n / e));
				};
				for (let t = 0; t < o; t++) 0 !== r[t] && (c(t), a.push(t), l.push(t + 1), s = t + 1);
				if (c(o), a.length <= e || i >= o) break;
				i++;
			}
			const c = a.length, h = new Float64Array(2 * c), f = new Float64Array(c), u = [];
			for (let d = 0; d < c; d++) {
				let t = 0, n = 0, e = 0;
				for (let i = a[d]; i < l[d]; i++) {
					const o = ac(s[i], 1e-6), a = 1 / (o * o);
					t += a, n += a * r[2 * i], e += a * r[2 * i + 1];
				}
				const o = l[d] - a[d] === 1;
				h[2 * d] = o ? r[2 * a[d]] : n / t, h[2 * d + 1] = o ? r[2 * a[d] + 1] : e / t, f[d] = o ? s[a[d]] : 1 / Math.sqrt(t), u.push(a[d] + l[d] - 1 >> 1);
			}
			return {
				points: h,
				sigma: f,
				index: u
			};
		}(t, n, r), i = Ng({
			points: s.points,
			sigma: s.sigma,
			closed: t.closed
		}, n, e, { maxPoints: r });
		if (i.vertices = i.vertices.map((t) => s.index[t]), o.postFit) {
			const { cx: e, cy: r, shifted: s } = Pg(t);
			i.path = dg(o.postFit(dg(i.path, -e, -r), s, i.vertices, n, null), e, r);
		}
		return i;
	}(t, n, e, o, s);
	const { cx: i, cy: a, shifted: l } = Pg(t);
	let c, h = Ig.get(t);
	if (void 0 === h && (h = new Gp(r), Ig.set(t, h)), t.closed && r >= 3) c = function(t, n, e, o) {
		const r = ag(t), s = Nc(t, n), i = (e, i) => {
			const a = function(t, n, e) {
				const o = ag(t), r = new Float64Array(2 * (o + 1)), s = new Float64Array(o + 1), i = [], a = [];
				for (let l = 0; l <= o; l++) {
					const c = (e + l) % o;
					r[2 * l] = t.points[2 * c], r[2 * l + 1] = t.points[2 * c + 1], s[l] = t.sigma[c], i.push(n.incoming[c]), a.push(n.outgoing[c]);
				}
				return {
					poly: {
						points: r,
						sigma: s,
						closed: !0
					},
					tan: {
						incoming: i,
						outgoing: a
					}
				};
			}(t, s, e);
			o.offset = e;
			const { sol: l, path: c } = Lg(a.poly, a.tan, n, !0, i, o);
			return {
				path: c,
				vertices: l.vertices.map((t) => (e + t) % r),
				kinds: l.kinds,
				cost: l.cost + Cc(s, e, n)
			};
		};
		if (e.forced.length > 0) {
			const t = e.forced[0], n = e.forced.map((n) => (n + r - t) % r).filter((t) => t > 0).toSorted((t, n) => t - n);
			return i(t, new rg(e.maxSpan, n));
		}
		let a = 0, l = -1 / 0;
		for (let y = 0; y < r; y++) {
			const t = Sc(s.incoming[y], s.outgoing[y]);
			(t >= l || Number.isNaN(t)) && (l = t, a = y);
		}
		const c = l >= ec() ? a : function(t) {
			const n = t.length >> 1;
			let e = 0, o = 0;
			for (let l = 0; l < n; l++) e += t[2 * l];
			for (let l = 0; l < n; l++) o += t[2 * l + 1];
			const r = e / n, s = o / n;
			let i = 0, a = -1 / 0;
			for (let l = 0; l < n; l++) {
				const n = Math.hypot(t[2 * l] - r, t[2 * l + 1] - s);
				(n >= a || Number.isNaN(n)) && (a = n, i = l);
			}
			return i;
		}(t.points), h = i(c, e);
		let f = c, u = -1;
		for (const y of h.vertices) {
			const t = (y + r - c) % r, n = Math.min(t, r - t);
			n >= u && (u = n, f = y);
		}
		if (f === c) return h;
		const d = i(f, e);
		return d.cost < h.cost ? d : h;
	}(l, n, e, h);
	else {
		const t = Nc(l, n);
		h.offset = 0;
		const { sol: o, path: r } = Lg(l, t, n, !1, e, h);
		c = {
			path: r,
			vertices: o.vertices,
			kinds: o.kinds,
			cost: o.cost
		};
	}
	return o.postFit && (e.free ? c.path = o.postFit(c.path, l, c.vertices, n, null) : e.maxSpan === 1 / 0 && (c.path = o.postFit(c.path, l, c.vertices, n, e.forced))), c.path = dg(c.path, i, a), c;
}
function Sg(t, n, e) {
	const o = ag(t), r = t.points, s = [];
	for (let h = 0; h < o; h += n) s.push(h);
	t.closed || s[s.length - 1] === o - 1 || s.push(o - 1);
	const i = s.map(() => -1), a = s.length, l = (t) => (t % o + o) % o, c = ec();
	for (let h = 0; h < a; h++) {
		if (!t.closed && (0 === h || h + 1 === a)) continue;
		const n = s[h], f = 0 === h ? s[a - 1] - o : s[h - 1], u = h + 1 === a ? o : s[h + 1], d = l(f), y = l(u), p = r[2 * d], g = r[2 * d + 1], m = r[2 * y] - p, M = r[2 * y + 1] - g, x = m * m + M * M;
		if (x < 1e-12) continue;
		let w = e.tau * e.tau;
		const b = Math.floor((f + n + 1) / 2), A = Math.floor((n + u + 1) / 2);
		for (let e = b; e < A; e++) {
			const n = l(e), o = r[2 * n] - p, s = r[2 * n + 1] - g, a = r[2 * y] - r[2 * n], f = r[2 * y + 1] - r[2 * n + 1], u = Math.hypot(o, s) * Math.hypot(a, f);
			if (u < 1e-12) continue;
			const d = Math.min(Math.max((o * a + s * f) / u, -1), 1);
			if (Math.acos(d) < c) continue;
			const b = o * M - s * m, A = b * b / (x * ac(t.sigma[n] * t.sigma[n], 1e-12));
			A > w && (w = A, i[h] = n);
		}
	}
	return i;
}
function Pg(t) {
	const n = ag(t), e = t.points;
	let o = 1 / 0, r = 1 / 0, s = -1 / 0, i = -1 / 0;
	for (let h = 0; h < n; h++) o = lc(o, e[2 * h]), r = lc(r, e[2 * h + 1]), s = ac(s, e[2 * h]), i = ac(i, e[2 * h + 1]);
	const a = .5 * (o + s), l = .5 * (r + i), c = new Float64Array(2 * n);
	for (let h = 0; h < n; h++) c[2 * h] = e[2 * h] - a, c[2 * h + 1] = e[2 * h + 1] - l;
	return {
		cx: a,
		cy: l,
		shifted: {
			points: c,
			sigma: t.sigma,
			closed: t.closed
		}
	};
}
function Cg(t, n, e, o, r) {
	const s = o.vertices, i = s.length, a = cg(t, s), l = t.closed && i >= 2 && s[0] === s[i - 1], c = function(t, n, e) {
		const o = n.vertices.length, r = o - 1, s = n.kinds;
		let i = 0;
		for (let a = 0; a < t.sigma.length; a++) i = ac(i, t.sigma[a]);
		return function(t, n, e, o) {
			const r = n, s = t.points, i = new Float64Array(2 * r.length);
			for (let u = 0; u < r.length; u++) i[2 * u] = s[2 * r[u]], i[2 * u + 1] = s[2 * r[u] + 1];
			if (r.length < 3) return i;
			const a = cg(t, r), l = r.length, c = l - 1, h = [];
			for (let u = 0; u < c; u++) h.push(fg(t, r[u], r[u + 1]));
			const f = a ? c : l - 1;
			for (let u = a ? 0 : 1; u < f; u++) {
				if (!o(u)) continue;
				const t = a ? u % c : u, n = h[a ? (u + c - 1) % c : u - 1], r = h[t];
				if (!n || !r) continue;
				const s = n.dx * r.dy - n.dy * r.dx;
				if (Math.abs(s) < 1e-6) continue;
				const l = ((r.px - n.px) * r.dy - (r.py - n.py) * r.dx) / s, f = n.px + n.dx * l, d = n.py + n.dy * l, y = Math.atan2(Math.abs(s), n.dx * r.dx + n.dy * r.dy);
				let p = e;
				if (y >= sg) {
					const t = .5 * (Math.PI - y);
					p = e + lc(1 / ac(Math.sin(t), .2), 3);
				}
				Math.hypot(f - i[2 * u], d - i[2 * u + 1]) <= p && (i[2 * u] = f, i[2 * u + 1] = d);
			}
			return a && (i[2 * l - 2] = i[0], i[2 * l - 1] = i[1]), i;
		}(t, n.vertices, 3 * ac(i, .25), (t) => {
			let n, i;
			if (e) n = (t + r - 1) % r, i = t % r;
			else {
				if (0 === t || t >= o - 1) return !1;
				n = t - 1, i = t;
			}
			return "line" === s[n] && "line" === s[i];
		});
	}(t, o, a), h = function(t, n, e, o) {
		const r = o.vertices, s = r.length - 1, i = [], a = [], l = [], c = [];
		for (let h = 0; h < s; h++) {
			const s = o.tans[h];
			i.push(s ? s.t0 : n.outgoing[r[h]]), a.push(s ? s.t1 : n.incoming[r[h + 1]]);
			const f = o.arms[h];
			if (f) {
				const n = Dp(t.points, t.sigma, e.s, r[h], r[h + 1], i[h], a[h], f.d0, f.d1);
				l.push({
					d0: n.d0,
					d1: n.d1
				}), c.push(n.chi2);
			} else l.push(null), c.push(0);
		}
		return {
			tStart: i,
			tEnd: a,
			arms: l,
			chi2: c
		};
	}(t, n, e, o);
	return function(t, n, e, o, r, s, i) {
		const a = t.points, l = e.vertices, c = e.kinds, h = l.length - 1, f = /* @__PURE__ */ new Float64Array(3), u = (t) => pp(o[2 * t + 2] - o[2 * t], o[2 * t + 3] - o[2 * t + 1]), d = (e, o, r) => {
			const s = l[e], i = l[e + 1], c = jp(a, t.sigma, n.s, s, i, o, r, n.rawMoments(s, i, f), !1);
			return c ? Dp(a, t.sigma, n.s, s, i, o, r, c.d0, c.d1) : null;
		};
		for (let y = r ? 0 : 1; y < h; y++) {
			const n = r ? (y + h - 1) % h : y - 1, o = r ? y % h : y;
			if (n === o) continue;
			const a = "line" === c[n] ? u(n) : i.tEnd[n], l = "line" === c[o] ? u(o) : i.tStart[o];
			if (!a || !l) continue;
			const f = Ug(t, e, n, o, y, a, l, s);
			if (!f) continue;
			const p = Pc(a, l, s.lambda);
			let g = null, m = null, M = 0, x = 0;
			if ("cubic" === c[n]) {
				if (g = d(n, i.tStart[n], f), !g) continue;
				M += i.chi2[n], x += g.chi2;
			}
			if ("cubic" === c[o]) {
				if (m = d(o, f, i.tEnd[o]), !m) continue;
				M += i.chi2[o], x += m.chi2;
			}
			.5 * x <= .5 * M + p && (g && (i.tEnd[n] = f, i.arms[n] = {
				d0: g.d0,
				d1: g.d1
			}, i.chi2[n] = g.chi2), m && (i.tStart[o] = f, i.arms[o] = {
				d0: m.d0,
				d1: m.d1
			}, i.chi2[o] = m.chi2));
		}
	}(t, e, o, c, a, r, h), function(t, n, e, o, r) {
		const s = t.points, i = n.vertices, a = i.length - 1, l = [];
		for (let c = 0; c < a; c++) {
			const t = e[2 * c + 2], r = e[2 * c + 3], a = n.kinds[c], h = n.arcs[c], f = o.arms[c];
			if ("arc" === a && h) l.push(up(h.rx, h.ry, h.phi, h.largeArc, h.sweep, t, r));
			else if ("cubic" === a && f) {
				const n = i[c], e = i[c + 1], a = s[2 * n], h = s[2 * n + 1], u = s[2 * e], d = s[2 * e + 1], y = Math.hypot(a - u, h - d), p = Rp(a, h, u, d, o.tStart[c], o.tEnd[c], y, f.d0, f.d1);
				l.push(fp(p.x1, p.y1, p.x2, p.y2, t, r));
			} else l.push(hp(t, r));
		}
		return {
			x0: e[0],
			y0: e[1],
			segments: l,
			closed: r
		};
	}(t, o, c, h, l);
}
function Ug(t, n, e, o, r, s, i, a) {
	const l = n.vertices, c = n.kinds;
	if (Sc(s, i) >= ec()) return null;
	if ("arc" === c[e] || "arc" === c[o]) return null;
	if ("line" === c[e] && "line" === c[o]) return null;
	if ("line" === c[e]) return s;
	if ("line" === c[o]) return i;
	const h = Math.max(Math.min(Math.floor((l[e + 1] - l[e]) / 2), Math.floor((l[o + 1] - l[o]) / 2)), 1);
	return function(t, n, e, o) {
		return Ic({
			poly: t,
			n: t.points.length >> 1,
			edges: null
		}, n, e, o, new bc());
	}(t, l[r % l.length], h, a) ?? pp(s.x + i.x, s.y + i.y) ?? s;
}
function Lg(t, n, e, o, r, s) {
	const i = new lg(t.points, t.sigma), a = function(t, n, e, o, r, s, i) {
		const a = ag(t), l = new Ag(t.points, t.sigma, n, e, o, r, i).fillTable(s), c = [], h = [], f = [], u = [], d = [];
		let y = a - 1;
		for (; -1 !== y && (c.push(y), 0 !== y);) {
			h.push(l.kind[y]);
			const t = l.arms[2 * y];
			f.push(Number.isNaN(t) ? null : {
				d0: t,
				d1: l.arms[2 * y + 1]
			}), u.push(l.tans[y]), d.push(l.arcs[y]), y = l.from[y];
		}
		return c.reverse(), h.reverse(), f.reverse(), u.reverse(), d.reverse(), {
			vertices: c,
			kinds: h,
			arms: f,
			tans: u,
			arcs: d,
			cost: l.best[a - 1]
		};
	}(t, n, i, e, o, r, s);
	return {
		sol: a,
		path: Cg(t, n, i, a, e)
	};
}
const Rg = Math.PI / 180, $g = Object.freeze({
	scale: 100,
	x0: 0,
	y0: 0
});
function qg(t, n, e, o, r) {
	const s = r.x - o.x, i = r.y - o.y, a = Math.sqrt(s * s + i * i);
	if (a < 1e-12) return 1 / 0;
	const l = -i / a, c = s / a, h = t.points, f = Math.min(e, (h.length >> 1) - 1);
	let u = 0;
	for (let d = n; d <= f; d++) {
		const n = (h[2 * d] - o.x) * l + (h[2 * d + 1] - o.y) * c;
		u = ac(u, Math.abs(n / ac(t.sigma[d], 1e-6)));
	}
	return u;
}
function zg(t, n, e, o, r) {
	const s = r.x - o.x, i = r.y - o.y, a = Math.sqrt(s * s + i * i);
	if (a < 1e-12) return 1 / 0;
	const l = -i / a, c = s / a, h = t.points, f = Math.min(e, (h.length >> 1) - 1);
	let u = 0;
	for (let d = n; d <= f; d++) {
		const n = (h[2 * d] - o.x) * l + (h[2 * d + 1] - o.y) * c, e = ac(t.sigma[d], 1e-6);
		u += n / e * (n / e);
	}
	return u;
}
const Tg = {
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0,
	x2: 0,
	y2: 0,
	x3: 0,
	y3: 0
};
function Eg(t, n, e, o, r, s, i) {
	return Tg.x0 = o.x, Tg.y0 = o.y, Tg.x1 = r.x, Tg.y1 = r.y, Tg.x2 = s.x, Tg.y2 = s.y, Tg.x3 = i.x, Tg.y3 = i.y, Ep(t.poly.points, t.poly.sigma, t.s, n, e, Tg, !0);
}
function Bg(t) {
	const n = t.length >> 1, e = new Float64Array(n);
	let o = 0;
	for (let r = 1; r < n; r++) o += wc(t[2 * r - 2] - t[2 * r], t[2 * r - 1] - t[2 * r + 1]), e[r] = o;
	return e;
}
function jg(t, n) {
	const e = wc(t.x, t.y), o = wc(n.x, n.y);
	if (e < 1e-9 || o < 1e-9) return null;
	let r = (Math.atan2(t.y, t.x) - Math.atan2(n.y, n.x) + Math.PI) % (2 * Math.PI);
	return r < 0 && (r += 2 * Math.PI), r -= Math.PI, Math.abs(r) > 20 * Rg ? null : [e, o];
}
function Og(t, n, e, o) {
	let r = n, s = o(t);
	const i = new Float64Array(t.length);
	for (let a = 0; a < 12; a++) {
		let n = !1;
		for (let a = 0; a < t.length; a++) for (let l = -1; l <= 1; l += 2) {
			if (i.set(t), i[a] += l * r, !e(a, i)) continue;
			const c = o(i);
			c < s - 1e-9 && (s = c, t.set(i), n = !0);
		}
		if (!n && (r *= .5, r < 1e-4)) break;
	}
	return s;
}
function Dg(t, n, e) {
	const o = (t - n) * e, r = Math.round(o);
	if (Math.abs(o - r) < .5 - (2e-16 * Math.abs(o) + 1e-9)) return r;
	const s = Math.round(Math.log10(e));
	return 0 === n && s >= 0 && s <= 20 && 10 ** s === e ? Math.round(Number(t.toFixed(s)) * e) : r;
}
function Kg(t, n, e) {
	return n + t / e;
}
function Hg(t, n, e, o) {
	const { q0: r, q1: s } = n, i = {
		x: e.x1,
		y: e.y1
	}, a = {
		x: e.x2,
		y: e.y2
	}, l = {
		x: e.x,
		y: e.y
	}, c = {
		x: o.x1,
		y: o.y1
	}, h = {
		x: o.x2,
		y: o.y2
	}, f = {
		x: o.x,
		y: o.y
	};
	if (!jg({
		x: l.x - a.x,
		y: l.y - a.y
	}, {
		x: c.x - s.x,
		y: c.y - s.y
	})) return null;
	const u = (e, o, a) => Eg(t, n.a0, n.b0, r, i, e, l) + Eg(t, n.a1, n.b1, s, o, a, f), d = u(a, c, h), y = (t) => ({
		x: 2 * s.x - t.x,
		y: 2 * s.y - t.y
	}), p = Float64Array.of(a.x, a.y, h.x, h.y);
	let g = Og(p, ac(.25, .05 * wc(s.x - f.x, s.y - f.y)), () => !0, (t) => {
		const n = {
			x: t[0],
			y: t[1]
		};
		return u(n, y(n), {
			x: t[2],
			y: t[3]
		});
	}), m = {
		x: p[0],
		y: p[1]
	}, M = y(m);
	const x = {
		x: p[2],
		y: p[3]
	}, w = t.grid;
	if (w) {
		const t = Dg(m.x, w.x0, w.scale), n = Dg(m.y, w.y0, w.scale), e = Dg(s.x, w.x0, w.scale), o = Dg(s.y, w.y0, w.scale);
		m = {
			x: Kg(t, w.x0, w.scale),
			y: Kg(n, w.y0, w.scale)
		}, M = {
			x: Kg(2 * e - t, w.x0, w.scale),
			y: Kg(2 * o - n, w.y0, w.scale)
		}, g = u(m, M, x);
	}
	return g - d < t.budget ? [fp(i.x, i.y, m.x, m.y, l.x, l.y), fp(M.x, M.y, x.x, x.y, f.x, f.y)] : null;
}
function Xg(t, n, e) {
	const { q0: o, q1: r } = n, s = {
		x: e.x1,
		y: e.y1
	}, i = {
		x: e.x2,
		y: e.y2
	}, a = {
		x: e.x,
		y: e.y
	}, l = {
		x: r.x - o.x,
		y: r.y - o.y
	}, c = jg(l, {
		x: s.x - r.x,
		y: s.y - r.y
	});
	if (!c) return null;
	const h = l.x / c[0], f = l.y / c[0], u = Eg(t, n.a1, n.b1, r, s, i, a), d = Float64Array.of(c[1], i.x, i.y);
	return Og(d, ac(.25, .05 * wc(r.x - a.x, r.y - a.y)), (t, n) => !(0 === t && n[0] < 1e-4), (e) => Eg(t, n.a1, n.b1, r, {
		x: r.x + h * e[0],
		y: r.y + f * e[0]
	}, {
		x: e[1],
		y: e[2]
	}, a)) - u < t.lambda ? fp(r.x + h * d[0], r.y + f * d[0], d[1], d[2], a.x, a.y) : null;
}
function Wg(t, n, e, o) {
	const { q0: r, q1: s } = n, i = {
		x: e.x1,
		y: e.y1
	}, a = {
		x: e.x2,
		y: e.y2
	}, l = {
		x: e.x,
		y: e.y
	}, c = {
		x: o.x - s.x,
		y: o.y - s.y
	}, h = jg({
		x: l.x - a.x,
		y: l.y - a.y
	}, c);
	if (!h) return null;
	const f = c.x / h[1], u = c.y / h[1], d = Eg(t, n.a0, n.b0, r, i, a, l), y = Float64Array.of(i.x, i.y, h[0]);
	return Og(y, ac(.25, .05 * wc(r.x - s.x, r.y - s.y)), (t, n) => !(2 === t && n[2] < 1e-4), (e) => Eg(t, n.a0, n.b0, r, {
		x: e[0],
		y: e[1]
	}, {
		x: s.x - f * e[2],
		y: s.y - u * e[2]
	}, s)) - d < t.lambda ? fp(y[0], y[1], s.x - f * y[2], s.y - u * y[2], l.x, l.y) : null;
}
const Gg = [
	-90,
	-65,
	-45,
	-22,
	0,
	22,
	45,
	65,
	90
], Zg = [
	.15,
	.3,
	.45,
	.6,
	.8
], Qg = .02, Yg = sg, _g = 1 - 1e-12, Vg = 1 + 1e-12, Jg = Math.PI / 180, tm = /* @__PURE__ */ new Float64Array(194), nm = /* @__PURE__ */ new Uint8Array(97);
function em(t, n, e) {
	for (let o = 0; o <= n; o++) {
		const r = o / n, s = 1 - r, i = s * s * s, a = 3 * s * s * r, l = 3 * s * r * r, c = r * r * r;
		e[2 * o] = i * t.x0 + a * t.x1 + l * t.x2 + c * t.x3, e[2 * o + 1] = i * t.y0 + a * t.y1 + l * t.y2 + c * t.y3;
	}
}
function om(t, n, e, o) {
	let r = 1 / 0, s = 0;
	for (let i = 0; i < o; i++) {
		const o = t - e[2 * i], a = n - e[2 * i + 1], l = o * o + a * a;
		l < r && (r = l, s = i);
	}
	return s;
}
function rm(t, n, e, o, r) {
	const s = wc(t - o, n - r), i = e >= 1e-6 ? e : 1e-6;
	return s / i * (s / i);
}
function sm(t, n) {
	const e = n >= 1e-6 ? n : 1e-6, o = t / (e * e);
	return o >= 1e-290 && o <= 1e300 ? o * _g : 0;
}
function im(t, n, e, o, r, s) {
	let i = 0;
	for (let a = r; a <= s; a++) {
		const r = e[2 * a], s = e[2 * a + 1], l = om(r, s, t, n);
		i += rm(r, s, o[a], t[2 * l], t[2 * l + 1]);
	}
	return i;
}
function am(t, n, e, o, r, s, i) {
	if (Number.isNaN(i) || i === 1 / 0) return im(t, n, e, o, r, s);
	const a = s + 1 - r;
	if (a > 97 || i < 1e-250) {
		let a = 0;
		for (let l = r; l <= s; l++) {
			const r = e[2 * l], s = e[2 * l + 1], c = om(r, s, t, n);
			if (a += rm(r, s, o[l], t[2 * c], t[2 * c + 1]), a >= i) return 1 / 0;
		}
		return a;
	}
	const l = i * Vg, c = a - 1 >> 1, h = 2 * n;
	let f = 0;
	for (let d = 0; d < a; d++) {
		const n = d + 1 >> 1, s = 1 & ~d ? c - n : c + n, i = r + s, a = e[2 * i], u = e[2 * i + 1];
		let y = 1 / 0, p = 0;
		for (let e = 0; e < h; e += 2) {
			const n = a - t[e], o = u - t[e + 1], r = n * n + o * o;
			r < y && (y = r, p = e);
		}
		if (nm[s] = p >> 1, f += sm(y, o[i]), f >= l) return 1 / 0;
	}
	let u = 0;
	for (let d = 0; d < a; d++) {
		const n = r + d, s = nm[d];
		u += rm(e[2 * n], e[2 * n + 1], o[n], t[2 * s], t[2 * s + 1]);
	}
	return u;
}
function lm(t, n, e, o, r = 96) {
	const s = Math.min(Math.max(Math.floor(r), 1), 96);
	return em(t, s, tm), im(tm, s + 1, n.points, n.sigma, e, o);
}
const cm = 25, hm = Gg.length * Zg.length, fm = (() => {
	const t = /* @__PURE__ */ new Float64Array(100);
	for (let n = 0; n < cm; n++) {
		const e = n / 24, o = 1 - e;
		t[4 * n] = o * o * o, t[4 * n + 1] = 3 * o * o * e, t[4 * n + 2] = 3 * o * e * e, t[4 * n + 3] = e * e * e;
	}
	return t;
})(), um = ((Gg.indexOf(0) * Gg.length + Gg.indexOf(0)) * Zg.length + Zg.indexOf(.3)) * Zg.length + Zg.indexOf(.3), dm = Zg.map((t) => t >= Qg && t <= 1), ym = new Float64Array(hm * cm), pm = new Float64Array(hm * cm), gm = new Float64Array(hm * cm), mm = new Float64Array(hm * cm), Mm = new Float64Array(cm), xm = new Float64Array(cm), wm = new Float64Array(hm), bm = new Float64Array(hm), Am = new Float64Array(hm), km = new Float64Array(hm), vm = /* @__PURE__ */ new Float64Array(50), Fm = {
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0,
	x2: 0,
	y2: 0,
	x3: 0,
	y3: 0
}, Im = {
	x: 0,
	y: 0
};
function Nm(t, n, e, o) {
	const r = e * Jg, s = Math.sin(r), i = Math.cos(r);
	return o.x = t * i - n * s, o.y = t * s + n * i, o;
}
var Sm = class {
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
	constructor(t, n, e, o, r, s, i, a, l, c, h, f, u) {
		this.pts = t, this.sigma = n, this.a = e, this.b = o, this.p0x = r, this.p0y = s, this.p3x = i, this.p3y = a, this.chord = l, this.base0x = c, this.base0y = h, this.base1x = f, this.base1y = u;
	}
	build(t, n, e, o, r) {
		const s = this.chord;
		Nm(this.base0x, this.base0y, t, Im);
		const i = Im.x, a = Im.y;
		return Nm(this.base1x, this.base1y, n, Im), r.x0 = this.p0x, r.y0 = this.p0y, r.x1 = this.p0x + i * e * s, r.y1 = this.p0y + a * e * s, r.x2 = this.p3x - Im.x * o * s, r.y2 = this.p3y - Im.y * o * s, r.x3 = this.p3x, r.y3 = this.p3y, r;
	}
	score(t, n, e, o, r) {
		if (!(e >= Qg && e <= 1 && o >= Qg && o <= 1)) return 1 / 0;
		if (Math.abs(t) > 100 || Math.abs(n) > 100) return 1 / 0;
		const s = this.build(t, n, e, o, Fm);
		return gp(s) ? 1 / 0 : (em(s, 96, tm), am(tm, 97, this.pts, this.sigma, this.a, this.b, r));
	}
	grid(t) {
		const { p0x: n, p0y: e, p3x: o, p3y: r, chord: s } = this, i = Zg.length;
		for (let h = 0; h < Gg.length; h++) {
			Nm(this.base0x, this.base0y, Gg[h], Im);
			const t = Im.x, a = Im.y;
			Nm(this.base1x, this.base1y, Gg[h], Im);
			const l = Im.x, c = Im.y;
			for (let f = 0; f < i; f++) {
				const u = h * i + f, d = Zg[f];
				wm[u] = n + t * d * s, bm[u] = e + a * d * s, Am[u] = o - l * d * s, km[u] = r - c * d * s;
			}
		}
		for (let h = 0; h < hm; h++) {
			const t = wm[h], o = bm[h], r = Am[h], s = km[h];
			for (let i = 0; i < cm; i++) {
				const a = 4 * i;
				ym[h * cm + i] = fm[a] * n + fm[a + 1] * t, pm[h * cm + i] = fm[a] * e + fm[a + 1] * o, gm[h * cm + i] = fm[a + 2] * r, mm[h * cm + i] = fm[a + 2] * s;
			}
		}
		for (let h = 0; h < cm; h++) Mm[h] = fm[4 * h + 3] * o, xm[h] = fm[4 * h + 3] * r;
		let a = 1 / 0, l = -1;
		t[0] = 0, t[1] = 0, t[2] = .35, t[3] = .35;
		const c = Gg.length * Gg.length * i * i;
		for (let h = -1; h < c; h++) {
			const n = h < 0 ? um : h;
			if (h >= 0 && n === um) continue;
			const e = n % i, o = Math.floor(n / i) % i, r = Math.floor(n / (i * i)) % Gg.length, s = Math.floor(n / (i * i * Gg.length));
			if (!dm[o] || !dm[e]) continue;
			const c = s * i + o, f = r * i + e, u = c * cm, d = f * cm;
			for (let t = 0; t < cm; t++) vm[2 * t] = ym[u + t] + gm[d + t] + Mm[t], vm[2 * t + 1] = pm[u + t] + mm[d + t] + xm[t];
			const y = am(vm, cm, this.pts, this.sigma, this.a, this.b, bg(a));
			(y < a || y === a && n < l) && !this.crosses(c, f) && (a = y, l = n, t[0] = Gg[s], t[1] = Gg[r], t[2] = Zg[o], t[3] = Zg[e]);
		}
		return Number.isFinite(a);
	}
	crosses(t, n) {
		return Fm.x0 = this.p0x, Fm.y0 = this.p0y, Fm.x1 = wm[t], Fm.y1 = bm[t], Fm.x2 = Am[n], Fm.y2 = km[n], Fm.x3 = this.p3x, Fm.y3 = this.p3y, gp(Fm);
	}
	refine(t) {
		let n = this.score(t[0], t[1], t[2], t[3], 1 / 0);
		const e = [
			10,
			10,
			.1,
			.1
		], o = /* @__PURE__ */ new Float64Array(4), r = [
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
				for (let i = 0; i < 4; i++) for (let a = -1; a <= 1; a += 2) {
					o.set(t), o[i] += a * e[i];
					let l = NaN, c = !1;
					for (let t = 0; t < r.length; t += 5) if (r[t] === o[0] && r[t + 1] === o[1] && r[t + 2] === o[2] && r[t + 3] === o[3]) {
						l = r[t + 4], c = !0;
						break;
					}
					c || (l = this.score(o[0], o[1], o[2], o[3], n), r.push(o[0], o[1], o[2], o[3], l)), l < n && (n = l, t.set(o), s = !0);
				}
			}
			for (let t = 0; t < 4; t++) e[t] *= .5;
		}
		return n;
	}
};
function Pm(t, n, e, o, r, s, i) {
	const a = t.points, l = wc(o - s, r - i);
	if (l <= 1e-9 || e <= n + 1) return null;
	const c = Math.min(n + 2, e), h = a[2 * c] - o, f = a[2 * c + 1] - r, u = Math.max(e >= 2 ? e - 2 : 0, n), d = s - a[2 * u], y = i - a[2 * u + 1], p = wc(h, f), g = wc(d, y);
	if (p <= 1e-9 || g <= 1e-9) return null;
	let m = 0;
	for (let b = n; b < e; b++) m += wc(a[2 * b] - a[2 * b + 2], a[2 * b + 1] - a[2 * b + 3]);
	if (m <= 1e-9) return null;
	const M = new Sm(a, t.sigma, n, e, o, r, s, i, l, h / p, f / p, d / g, y / g), x = /* @__PURE__ */ new Float64Array(4);
	if (!M.grid(x)) return null;
	const w = M.refine(x);
	return Number.isFinite(w) ? {
		cubic: M.build(x[0], x[1], x[2], x[3], {
			x0: 0,
			y0: 0,
			x1: 0,
			y1: 0,
			x2: 0,
			y2: 0,
			x3: 0,
			y3: 0
		}),
		chi2: w
	} : null;
}
function Cm(t, n, e, o, r, s, i, a) {
	const l = rc();
	return Number.isFinite(l) && Sc(wc(e - t, o - n) > 1e-12 ? {
		x: e - t,
		y: o - n
	} : {
		x: r - t,
		y: s - n
	}, wc(i - r, a - s) > 1e-12 ? {
		x: i - r,
		y: a - s
	} : {
		x: i - e,
		y: a - o
	}) > l ? nc() : 0;
}
const Um = {
	x0: 0,
	y0: 0,
	x1: 0,
	y1: 0,
	x2: 0,
	y2: 0,
	x3: 0,
	y3: 0
};
function Lm(t, n, e, o, r, s) {
	const i = t.segments;
	let a = 0, l = 0;
	for (; l + 1 < i.length;) {
		let c = 0, h = null;
		for (let a = Math.min(4, i.length - l); a >= 2; a--) {
			if (l + a >= e.length) continue;
			const f = e[l], u = e[l + a];
			if (u <= f + 3 || u - f > 96) continue;
			if (s) {
				let t = !1;
				for (let n = l + 1; n < l + a; n++) s.has(e[n]) && (t = !0);
				if (t) continue;
			}
			let d = !1;
			for (let t = l; t < l + a; t++) "A" === i[t].type && (d = !0);
			if (d) continue;
			const y = e.slice(l, l + a + 1).join(",");
			if (r.has(y)) continue;
			let p = 0, g = 0, m = 0 === l ? t.x0 : i[l - 1].x, M = 0 === l ? t.y0 : i[l - 1].y;
			for (let t = l; t < l + a; t++) {
				const o = i[t];
				g += dp(o), Um.x0 = m, Um.y0 = M, "C" === o.type ? (g += Cm(m, M, o.x1, o.y1, o.x2, o.y2, o.x, o.y), Um.x1 = o.x1, Um.y1 = o.y1, Um.x2 = o.x2, Um.y2 = o.y2) : (Um.x1 = m, Um.y1 = M, Um.x2 = o.x, Um.y2 = o.y), Um.x3 = o.x, Um.y3 = o.y, p += lm(Um, n, e[t], e[t + 1]), m = o.x, M = o.y;
			}
			const x = .5 * p + o.lambda * g + 0 * o.lambda, w = o.lambda * (nc() + 2);
			if (w >= x) {
				r.add(y);
				continue;
			}
			const b = 0 === l ? t.x0 : i[l - 1].x, A = 0 === l ? t.y0 : i[l - 1].y, k = i[l + a - 1], v = Pm(n, f, u, b, A, k.x, k.y);
			if (!v || gp(v.cubic)) {
				r.add(y);
				continue;
			}
			const F = v.cubic;
			if (.5 * v.chi2 + w + o.lambda * Cm(F.x0, F.y0, F.x1, F.y1, F.x2, F.y2, F.x3, F.y3) < x) {
				c = a, h = F;
				break;
			}
			r.add(y);
		}
		if (h) {
			const t = h;
			i.splice(l, c, fp(t.x1, t.y1, t.x2, t.y2, t.x3, t.y3)), e.splice(l + 1, c - 1), a++;
		}
		l++;
	}
	return a;
}
function Rm(t, n) {
	const e = wc(t, n);
	return e > 1e-12 ? {
		x: t / e,
		y: n / e
	} : null;
}
function $m(t, n, e, o, r, s) {
	const i = n.x * r.y - n.y * r.x, a = Math.atan2(Math.abs(i), n.x * r.x + n.y * r.y);
	if (a < Yg || Math.abs(i) <= 1e-9) return null;
	const l = ((o.x - t.x) * r.y - (o.y - t.y) * r.x) / i, c = {
		x: t.x + n.x * l,
		y: t.y + n.y * l
	}, h = .5 * (Math.PI - a), f = lc(1 / ac(Math.sin(h), .2), 3) + .5, u = (c.x - e.x) * n.x + (c.y - e.y) * n.y >= -f, d = (s.x - c.x) * r.x + (s.y - c.y) * r.y >= -f;
	return u && d && wc(c.x - e.x, c.y - e.y) <= f && wc(c.x - s.x, c.y - s.y) <= f ? c : null;
}
function qm(t, n, e, o, r) {
	if (o < 0 || r < 0) return null;
	if ("L" !== t[o].type || "L" !== t[r].type) return null;
	const s = n[o], i = {
		x: t[r].x,
		y: t[r].y
	}, a = n[e], l = t[e], c = wc(a.x - l.x, a.y - l.y);
	if ("C" === l.type && c <= 8) {
		const t = Rm(a.x - s.x, a.y - s.y);
		if (!t) return null;
		const n = Rm(i.x - l.x, i.y - l.y);
		return n ? function(t, n, e, o, r) {
			const s = {
				x: t.x0,
				y: t.y0
			}, i = {
				x: t.x3,
				y: t.y3
			}, a = .125, l = .375, c = {
				x: a * t.x0 + l * t.x1 + l * t.x2 + a * t.x3,
				y: a * t.y0 + l * t.y1 + l * t.y2 + a * t.y3
			}, h = 3 * (.25 * (t.x1 - t.x0) + .5 * (t.x2 - t.x1) + .25 * (t.x3 - t.x2)), f = 3 * (.25 * (t.y1 - t.y0) + .5 * (t.y2 - t.y1) + .25 * (t.y3 - t.y2));
			if (wc(s.x - i.x, s.y - i.y) <= 2.5) {
				const t = $m(n, e, s, o, r, i);
				if (t) return {
					h1: t,
					h2: null
				};
			}
			const u = Rm(h, f);
			if (!u) return null;
			const d = $m(n, e, s, c, u, s), y = $m(c, u, i, o, r, i);
			if (d && y) {
				const t = wc(d.x - y.x, d.y - y.y);
				if (t >= 1 && t <= 8) return {
					h1: d,
					h2: y
				};
			}
			return null;
		}({
			x0: a.x,
			y0: a.y,
			x1: l.x1,
			y1: l.y1,
			x2: l.x2,
			y2: l.y2,
			x3: l.x,
			y3: l.y
		}, s, t, i, n) : null;
	}
	if ("L" === l.type && c <= 2.5) {
		const t = Rm(a.x - s.x, a.y - s.y);
		if (!t) return null;
		const n = Rm(i.x - l.x, i.y - l.y);
		if (!n) return null;
		const e = $m(s, t, a, i, n, {
			x: l.x,
			y: l.y
		});
		return e ? {
			h1: e,
			h2: null
		} : null;
	}
	return null;
}
function zm(t, n) {
	const e = t[t.length - 1];
	return !(!e || "L" !== e.type || (t[t.length - 1] = hp(n.x, n.y), 0));
}
function Tm(t, n, e, o) {
	let r = 1 / 0, s = e;
	for (let i = e; i <= o; i++) {
		const e = t[2 * i] - n.x, o = t[2 * i + 1] - n.y, a = e * e + o * o;
		a < r && (r = a, s = i);
	}
	return s;
}
function Em(t, n, e) {
	const o = Ap(t, n, e, .05), r = o.length >> 1;
	let s = 0;
	for (let i = 0; i < r; i++) {
		const t = i + 1 === r ? 0 : i + 1;
		s += o[2 * i] * o[2 * t + 1] - o[2 * t] * o[2 * i + 1];
	}
	return s / 2;
}
function Bm(t, n, e, o, r = {}) {
	const s = r.keep ?? [], i = {
		merged: 0,
		sharpened: 0,
		axisSnapped: 0,
		smoothSnapped: 0
	};
	if (i.merged = function(t, n, e, o, r = []) {
		if (t.segments.length < 2 || e.length !== t.segments.length + 1) return 0;
		const s = r.length > 0 ? new Set(r) : null, i = /* @__PURE__ */ new Set();
		let a = 0;
		for (let l = 0; l < 6; l++) {
			const r = Lm(t, n, e, o, i, s);
			if (a += r, 0 === r) break;
		}
		return a;
	}(t, n, e, o, s), i.sharpened = function(t, n) {
		const e = t.segments, o = e.length;
		if (o < 3) return 0;
		const r = n && n.vertices.length === o + 1 ? n.vertices : null, s = n ? n.poly.points : /* @__PURE__ */ new Float64Array(0), i = n?.keep && n.keep.length > 0 ? new Set(n.keep) : null, a = [];
		let l = t.x0, c = t.y0;
		for (const m of e) a.push({
			x: l,
			y: c
		}), l = m.x, c = m.y;
		const h = t.closed && wc(l - t.x0, c - t.y0) < 1e-9, f = [], u = r ? [r[0]] : [];
		let d = t.x0, y = t.y0, p = null, g = 0;
		for (let m = 0; m < o; m++) {
			const t = m >= 1 ? m - 1 : h ? o - 1 : -1, n = m + 1 < o ? m + 1 : h ? 0 : -1, l = null !== r && null !== i && (i.has(r[m]) || i.has(r[m + 1])) ? null : qm(e, a, m, t, n);
			if (!l) {
				f.push(e[m]), r && u.push(r[m + 1]);
				continue;
			}
			const { h1: c, h2: M } = l, x = m === o - 1 && h, w = M ? r && r[m + 1] - 1 : r && r[m + 1];
			if (0 === m ? (p = c, d = c.x, y = c.y) : zm(f, c) && r && null !== w && (u[u.length - 1] = x && !M ? r[m + 1] : Tm(s, c, r[m], w)), x && (d = (M ?? c).x, y = (M ?? c).y), M) {
				if (f.push(hp(M.x, M.y)), r) {
					const t = Math.min(u[u.length - 1] + 1, r[m + 1]);
					u.push(x ? r[m + 1] : Tm(s, M, t, r[m + 1]));
				}
				g++;
			}
			g++;
		}
		if (0 === g) return 0;
		if (f.length < (h ? 3 : 1)) return 0;
		if (p && (zm(f, p), d = p.x, y = p.y), h) {
			const n = Math.abs(Em(t.x0, t.y0, e));
			if (Math.abs(Em(d, y, f)) < .5 * n) return 0;
		}
		return t.x0 = d, t.y0 = y, t.segments = f, r && r.splice(0, r.length, ...u), g;
	}(t, {
		vertices: e,
		poly: n,
		keep: s
	}), 0 === s.length && (r.axisLines && (i.axisSnapped = function(t, n, e, o) {
		const r = t.segments;
		if (0 === r.length || e.length !== r.length + 1) return 0;
		const s = n.points.length >> 1, i = 2 * o.lambda * 1;
		let a = 0, l = {
			x: t.x0,
			y: t.y0
		};
		for (let c = 0; c < r.length; c++) {
			const t = r[c], o = {
				x: t.x,
				y: t.y
			};
			if ("L" !== t.type) {
				l = o;
				continue;
			}
			const h = o.x - l.x, f = o.y - l.y;
			if (0 === h && 0 === f) {
				l = o;
				continue;
			}
			const u = Math.abs(f) <= Math.abs(h) ? {
				x: o.x,
				y: l.y
			} : {
				x: l.x,
				y: o.y
			}, d = wc(u.x - o.x, u.y - o.y), y = c + 1 < r.length && "L" === r[c + 1].type, p = e[c], g = e[c + 1];
			if (d < 1e-12 || !y || g <= p || g >= s) {
				l = o;
				continue;
			}
			if (d > ac(n.sigma[g], 1e-6)) {
				l = o;
				continue;
			}
			if (qg(n, p, g, l, u) > 3) {
				l = o;
				continue;
			}
			const m = zg(n, p, g, l, o);
			zg(n, p, g, l, u) - m < i ? (r[c] = hp(u.x, u.y), a++, l = u) : l = o;
		}
		return a;
	}(t, n, e, o)), r.smoothJoins)) i.smoothSnapped = function(t, n, e, o, r = $g) {
		const s = t.segments;
		if (s.length < 2 || e.length !== s.length + 1) return 0;
		const i = n.points.length >> 1, a = {
			poly: n,
			s: Bg(n.points),
			budget: 2 * o.lambda * (nc() - 4),
			lambda: o.lambda,
			grid: r
		}, l = [];
		let c = t.x0, h = t.y0;
		for (const u of s) l.push({
			x: c,
			y: h
		}), c = u.x, h = u.y;
		let f = 0;
		for (let u = 1; u < s.length; u++) {
			const t = {
				a0: e[u - 1],
				b0: e[u],
				a1: e[u],
				b1: e[u + 1],
				q0: l[u - 1],
				q1: l[u]
			};
			if (t.b0 <= t.a0 || t.b1 <= t.a1 || t.b1 >= i) continue;
			const n = s[u - 1], o = s[u];
			if ("C" === n.type && "C" === o.type) {
				const e = Hg(a, t, n, o);
				e && (s[u - 1] = e[0], s[u] = e[1], f++);
			} else if ("L" === n.type && "C" === o.type) {
				const n = Xg(a, t, o);
				n && (s[u] = n, f++);
			} else if ("C" === n.type && "L" === o.type) {
				const e = Wg(a, t, n, {
					x: o.x,
					y: o.y
				});
				e && (s[u - 1] = e, f++);
			}
		}
		return f;
	}(t, n, e, o, void 0 === r.grid ? $g : r.grid);
	return i;
}
function jm(t) {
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
function Om(t, n, e, o, r, s) {
	const i = function(t, n, e, o) {
		const r = kh(t, n, e, o);
		return null === r || r.primitive ? r : {
			...r,
			params: r.params + 2,
			cost: r.cost + 2 * o.lambda
		};
	}(t, n, e, o);
	return r && null !== i && i.cost < function(t, n, e) {
		const o = e.lambda;
		if (Number.isNaN(o) || o < 0) return -1 / 0;
		const r = 6 * o, s = o * (2 + nc()), i = .5 * function(t, n) {
			const e = t.length >> 1, o = (t) => {
				const e = Math.max(t < n.length ? n[t] : .5, .001);
				return 1 / (e * e);
			};
			let r = 0, s = 0, i = 0, a = 0;
			for (let p = 0; p < e; p++) {
				const n = o(p), e = t[2 * p], l = t[2 * p + 1];
				r += n, s += n * e, i += n * l, a = Math.max(a, Math.abs(e), Math.abs(l));
			}
			if (Number.isNaN(r) || r <= 0) return 0;
			const l = s / r, c = i / r;
			let h = 0, f = 0, u = 0;
			for (let p = 0; p < e; p++) {
				const n = o(p), e = t[2 * p] - l, r = t[2 * p + 1] - c;
				h += n * e * e, f += n * e * r, u += n * r * r;
			}
			const d = .5 * (h - u), y = .5 * (.5 * (h + u) - Math.sqrt(d * d + f * f)) - 1e-9 * (h + u + r * a * a);
			return y > 0 && Number.isFinite(y) ? y : 0;
		}(t, n) + 4 * o;
		return Math.min(r, s, i);
	}(t, n, o) ? jm(i) : function(t, n, e) {
		return null !== n && n.cost < function(t, n) {
			return 0 !== t.segments.length || t.primitive ? .5 * t.chi2 + n.lambda * t.params : 1 / 0;
		}(t, e) ? jm(n) : t;
	}(s(), i, o);
}
const Dm = (t, n, e, o, r) => {
	const s = {
		x0: t.x0,
		y0: t.y0,
		segments: t.segments.slice(),
		closed: n.closed
	}, i = e.length - 1;
	if (n.closed && i >= 1 && e[0] === e[i]) {
		const t = ag(n), a = e[0];
		Bm(s, function(t, n) {
			const e = ag(t), o = new Float64Array(2 * (e + 1)), r = new Float64Array(e + 1);
			for (let s = 0; s <= e; s++) {
				const i = (n + s) % e;
				o[2 * s] = t.points[2 * i], o[2 * s + 1] = t.points[2 * i + 1], r[s] = t.sigma[i];
			}
			return {
				points: o,
				sigma: r,
				closed: !1
			};
		}(n, a), e.map((n, e) => e === i ? t : (n - a + t) % t), o, { keep: (r ?? []).flatMap((n) => {
			const e = (n - a + t) % t;
			return 0 === e ? [0, t] : [e];
		}).toSorted((t, n) => t - n) });
	} else Bm(s, n, e.slice(), o, { keep: r ?? [] });
	return s.closed = t.closed, s;
};
function Km(t, n) {
	const e = n.points, o = e.length, r = t.nodes[n.start], s = t.nodes[n.end];
	if (!r || !s || o < 2) return e;
	if (e[0] === r.x && e[1] === r.y && e[o - 2] === s.x && e[o - 1] === s.y) return e;
	const i = e.slice();
	return i[0] = r.x, i[1] = r.y, i[o - 2] = s.x, i[o - 1] = s.y, i;
}
function Hm(t, n) {
	const e = t.edges[n];
	return {
		points: e.closed ? e.points : Km(t, e),
		sigma: e.sigma,
		closed: e.closed
	};
}
function Xm(t, n, e, o = {}) {
	const { points: r, sigma: s, closed: i } = t, a = function(t, n) {
		return 1 === n ? t : {
			tau: t.tau,
			lambda: t.lambda * n
		};
	}(e, o.lambdaScale ?? 1), l = o.forced ?? [], c = () => vg(r, s, i, a, {
		forced: l,
		postFit: Dm
	});
	if (rg.pinned(r.length >> 1, i, 1 / 0, l).forced.length > 0) return c();
	return Om(r, s, i, a, i && function(t, n, e) {
		const o = t.length >> 1;
		if (0 === o) return !1;
		for (let r = 0; r < o; r++) {
			const o = t[2 * r], s = t[2 * r + 1];
			if (0 !== o && 0 !== s && o !== n && s !== e) return !1;
		}
		return !0;
	}(r, n.width, n.height), c);
}
function Wm(t, n, e, o, r, s) {
	let i = 1 / 0;
	for (let a = r; a <= s; a++) {
		const r = a % n, s = wc(t[2 * r] - e, t[2 * r + 1] - o);
		s < i && (i = s);
	}
	for (let a = r; a <= s; a++) {
		const r = a % n;
		if (wc(t[2 * r] - e, t[2 * r + 1] - o) <= i + 1e-6) return a;
	}
	return r;
}
function Gm(t, n, e, o) {
	const r = function(t, n) {
		const e = ag(n), o = t.segments;
		if (e < 2 || 0 === o.length) return null;
		const r = n.points, s = Wm(r, e, t.x0, t.y0, 0, e - 1), i = n.closed ? s + e : e - 1, a = [];
		let l = s;
		for (let c = 0; c < o.length; c++) {
			let t;
			if (n.closed && c + 1 === o.length) t = i;
			else {
				if (l + 1 > i) return null;
				t = Wm(r, e, o[c].x, o[c].y, l + 1, i);
			}
			a.push([l, t]), l = t;
		}
		return a;
	}(t, n);
	if (!r) return 0;
	const s = ag(n), i = n.points;
	let a = 0;
	for (const l of e) {
		const t = r[l.segment];
		if (!t) continue;
		const [n, e] = t;
		let c = -1, h = 1 / 0;
		for (let o = n + 1; o < e; o++) {
			const t = o % s, n = wc(i[2 * t] - l.x, i[2 * t + 1] - l.y);
			(c < 0 || n < h) && (c = t, h = n);
		}
		if (c < 0) continue;
		let f = 0, u = o.length;
		for (; f < u;) {
			const t = f + u >> 1;
			o[t] < c ? f = t + 1 : u = t;
		}
		o[f] !== c && (o.splice(f, 0, c), a++);
	}
	return a;
}
function Zm(t, n, e, o) {
	return 0 === o.length ? function(t, n, e, o = {}) {
		return Ng(t, n, rg.capped(e), o);
	}(t, n, e) : function(t, n, e, o, r = {}) {
		return Ng(t, n, rg.pinned(ag(t), t.closed, e, o), r);
	}(t, n, e, o, { postFit: Dm });
}
function Qm(t, n) {
	const e = n.segments;
	return t.x0 === n.x0 && t.y0 === n.y0 && t.segments.length === e.length && t.segments.every((t, n) => t === e[n]);
}
function Ym(t) {
	const n = t.trim().toLowerCase();
	if ("" === n || "none" === n || "transparent" === n) return null;
	if (n.startsWith("url(")) return null;
	const e = /^#([0-9a-f]{3})$/.exec(n);
	if (null !== e) {
		const t = e[1];
		return `#${t[0]}${t[0]}${t[1]}${t[1]}${t[2]}${t[2]}`;
	}
	return n;
}
function _m(t, n) {
	return t[n] ?? t[n + 1] ?? "";
}
function Vm(t, n) {
	const e = n.length, o = t.map((t, e) => [...t, n[e]]);
	for (let r = 0; r < e; r++) {
		let t = r;
		for (let n = r + 1; n < e; n++) Math.abs(o[n][r]) > Math.abs(o[t][r]) && (t = n);
		if (Math.abs(o[t][r]) < 1e-12) return null;
		[o[r], o[t]] = [o[t], o[r]];
		for (let n = 0; n < e; n++) {
			if (n === r) continue;
			const t = o[n][r] / o[r][r];
			for (let s = r; s <= e; s++) o[n][s] -= t * o[r][s];
		}
	}
	return o.map((t, n) => t[e] / t[n]);
}
function Jm(t) {
	const n = t.length;
	if (n < 3) return null;
	let e = 0, o = 0, r = 0, s = 0, i = 0, a = 0, l = 0, c = 0;
	for (const m of t) {
		const t = m.x * m.x + m.y * m.y;
		e += m.x * m.x, o += m.x * m.y, r += m.y * m.y, s += m.x, i += m.y, a += m.x * t, l += m.y * t, c += t;
	}
	const h = Vm([
		[
			e,
			o,
			s
		],
		[
			o,
			r,
			i
		],
		[
			s,
			i,
			n
		]
	], [
		-a,
		-l,
		-c
	]);
	if (!h) return null;
	const [f, u, d] = h, y = -f / 2, p = -u / 2, g = y * y + p * p - d;
	return g <= 0 ? null : {
		cx: y,
		cy: p,
		r: Math.sqrt(g)
	};
}
function tM(t) {
	const n = t.length;
	if (n < 6) return null;
	let e = 0, o = 0;
	for (const R of t) e += R.x, o += R.y;
	e /= n, o /= n;
	let r = 0;
	for (const R of t) r += (R.x - e) ** 2 + (R.y - o) ** 2;
	const s = Math.sqrt(r / n) || 1, i = Array.from({ length: 6 }, () => new Array(6).fill(0));
	for (const R of t) {
		const t = (R.x - e) / s, n = (R.y - o) / s, r = [
			t * t,
			t * n,
			n * n,
			t,
			n,
			1
		];
		for (let e = 0; e < 6; e++) for (let t = 0; t < 6; t++) i[e][t] += r[e] * r[t];
	}
	const { values: a, vectors: l } = function(t) {
		const n = t.map((t) => [...t]), e = Array.from({ length: 6 }, (t, n) => Array.from({ length: 6 }, (t, e) => n === e ? 1 : 0));
		for (let o = 0; o < 100; o++) {
			let t = 0;
			for (let e = 0; e < 6; e++) for (let o = e + 1; o < 6; o++) t += n[e][o] * n[e][o];
			if (t < 1e-20) break;
			for (let o = 0; o < 6; o++) for (let t = o + 1; t < 6; t++) {
				if (Math.abs(n[o][t]) < 1e-18) continue;
				const r = (n[t][t] - n[o][o]) / (2 * n[o][t]), s = Math.sign(r || 1) / (Math.abs(r) + Math.sqrt(r * r + 1)), i = 1 / Math.sqrt(s * s + 1), a = s * i;
				for (let e = 0; e < 6; e++) {
					const r = n[e][o], s = n[e][t];
					n[e][o] = i * r - a * s, n[e][t] = a * r + i * s;
				}
				for (let e = 0; e < 6; e++) {
					const r = n[o][e], s = n[t][e];
					n[o][e] = i * r - a * s, n[t][e] = a * r + i * s;
				}
				for (let n = 0; n < 6; n++) {
					const r = e[n][o], s = e[n][t];
					e[n][o] = i * r - a * s, e[n][t] = a * r + i * s;
				}
			}
		}
		return {
			values: n.map((t, n) => t[n]),
			vectors: e
		};
	}(i);
	let c = 0;
	for (let R = 1; R < 6; R++) a[R] < a[c] && (c = R);
	const [h, f, u, d, y, p] = l.map((t) => t[c]);
	if (f * f - 4 * h * u >= 0) return null;
	const g = Vm([[2 * h, f], [f, 2 * u]], [-d, -y]);
	if (!g) return null;
	const [m, M] = g, x = h * m * m + f * m * M + u * M * M + d * m + y * M + p, w = h + u, b = h * u - f * f / 4, A = Math.sqrt(Math.max(0, w * w / 4 - b)), k = w / 2 + A, v = w / 2 - A;
	if (0 === k || 0 === v) return null;
	const F = -x / k, I = -x / v;
	if (F <= 0 || I <= 0) return null;
	const N = Math.sqrt(F), S = Math.sqrt(I), P = Math.abs(f) < 1e-12 && Math.abs(h - k) < 1e-12 ? 0 : Math.atan2(k - h, f / 2);
	let C, U, L;
	for (N >= S ? (C = N, U = S, L = P) : (C = S, U = N, L = P + Math.PI / 2); L > Math.PI / 2;) L -= Math.PI;
	for (; L <= -Math.PI / 2;) L += Math.PI;
	return {
		cx: e + m * s,
		cy: o + M * s,
		rx: C * s,
		ry: U * s,
		angle: L
	};
}
function nM(t, n, e, o, r, s, i) {
	const a = Math.abs(t - e) - (r - i), l = Math.abs(n - o) - (s - i), c = Math.max(a, 0), h = Math.max(l, 0);
	return (0 === h ? c : 0 === c ? h : Math.hypot(c, h)) + Math.min(Math.max(a, l), 0) - i;
}
function eM(t) {
	const n = Math.max(t.hx, 0), e = Math.max(t.hy, 0);
	return {
		cx: t.cx,
		cy: t.cy,
		hx: n,
		hy: e,
		r: Math.min(Math.max(t.r, 0), n, e)
	};
}
function oM(t, n, e) {
	let o = 0;
	for (let r = 0; r < t.length; r++) {
		const s = nM(t[r], n[r], e.cx, e.cy, e.hx, e.hy, e.r);
		o += s * s;
	}
	return o;
}
function rM(t, n) {
	let e = t.toFixed(sM(n));
	return e.includes(".") && (e = e.replace(/\.?0+$/, "")), "-0" === e && (e = "0"), e;
}
function sM(t) {
	const n = Math.round(t);
	return n < 0 ? 0 : n > 4 ? 4 : n;
}
function iM(t, n, e) {
	const o = 1 - e, r = o * o * o, s = 3 * o * o * e, i = 3 * o * e * e, a = e * e * e;
	return {
		x: r * t.x + s * n.x1 + i * n.x2 + a * n.x,
		y: r * t.y + s * n.y1 + i * n.y2 + a * n.y
	};
}
function aM(t, n) {
	let e = t - n;
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e <= -Math.PI;) e += 2 * Math.PI;
	return e;
}
function lM(t, n, e, o, r, s) {
	const i = t * r + n * s, a = -t * s + n * r, l = i * i / (e * e) + a * a / (o * o) - 1, c = 2 * Math.hypot(i / (e * e), a / (o * o));
	return c > 0 ? Math.abs(l) / c : 1 / 0;
}
function cM(t, n, e, o) {
	const r = v(t.x, t.y, n);
	if (null === r) return !1;
	const { cx: s, cy: i, rx: a, ry: l, phi: c, theta1: h, dTheta: f } = r, u = Math.cos(c), d = Math.sin(c), y = Math.min(a, l), p = 2 * Math.PI, g = o / y, m = (t) => {
		let n = t - h;
		return f >= 0 ? (n = (n % p + p) % p, n <= f + g || n >= p - g) : (n = -(-n % p + p) % p, n >= f - g || n <= -p + g);
	}, M = (t) => Math.hypot(a * Math.sin(t), l * Math.cos(t));
	let x = h, w = t;
	for (const b of e) {
		const t = b.x - s, n = b.y - i;
		if (lM(t, n, a, l, u, d) > o) return !1;
		const e = (t * u + n * d) / a, r = (-t * d + n * u) / l, c = Math.atan2(r, e);
		if (!m(c)) return !1;
		let h = c - x;
		if (h = f >= 0 ? (h % p + p) % p : -(-h % p + p) % p, h > Math.PI && (h -= p), h < -Math.PI && (h += p), Math.abs(h) * M(x + h / 2) > hM * Math.hypot(b.x - w.x, b.y - w.y) + 2 * o) return !1;
		x = c, w = b;
	}
	return !0;
}
const hM = 1.5;
function fM(t, n, e) {
	const o = [t];
	let r = t;
	for (const A of n) {
		const t = Math.hypot(A.x1 - r.x, A.y1 - r.y) + Math.hypot(A.x2 - A.x1, A.y2 - A.y1) + Math.hypot(A.x - A.x2, A.y - A.y2), n = Math.max(4, Math.ceil(t / 1));
		for (let e = 1; e < n; e++) o.push(iM(r, A, e / n));
		o.push({
			x: A.x,
			y: A.y
		}), r = {
			x: A.x,
			y: A.y
		};
	}
	const s = r, i = function(t) {
		const n = Jm(t);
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
		const e = tM(t);
		if (null !== e && e.rx > 0 && e.ry > 0) {
			const n = .15, o = Math.cos(e.angle), r = Math.sin(e.angle);
			if (t.every((t) => lM(t.x - e.cx, t.y - e.cy, e.rx, e.ry, o, r) <= n)) return {
				cx: e.cx,
				cy: e.cy,
				rx: e.rx,
				ry: e.ry,
				angle: e.angle,
				tol: n
			};
		}
		return null;
	}(o);
	if (null === i) return uM;
	const { cx: a, cy: l, tol: c } = i, h = o.map((t) => Math.atan2(t.y - l, t.x - a));
	let f = 0, u = 0;
	for (let A = 1; A < h.length; A++) {
		const t = aM(h[A], h[A - 1]);
		if (Math.abs(t) > 1e-4) {
			const n = Math.sign(t);
			if (0 !== u && n !== u) return uM;
			u = n;
		}
		f += t;
	}
	const d = Math.abs(f);
	if (d < .5 || d > 2 * Math.PI - .2) return uM;
	const y = sM(e), p = (t) => Number(t.toFixed(y)), g = 10 ** -y, m = p(180 * i.angle / Math.PI), M = p(s.x), x = p(s.y), w = {
		x: p(t.x),
		y: p(t.y)
	};
	if (p(i.rx) <= 0 || p(i.ry) <= 0) return uM;
	const b = [];
	for (let A = -yM; A <= yM; A++) {
		const t = p(i.rx + A * g), n = p(t * (i.ry / i.rx));
		if (!(t <= 0 || n <= 0)) for (const e of [!1, !0]) for (const o of [!1, !0]) {
			const r = {
				type: "A",
				rx: t,
				ry: n,
				rotation: m,
				largeArc: e,
				sweep: o,
				x: M,
				y: x
			}, s = v(w.x, w.y, r);
			null !== s && b.push({
				arc: r,
				miss: Math.hypot(s.cx - a, s.cy - l),
				step: A
			});
		}
	}
	for (const { arc: A } of b.toSorted(pM)) if (cM(w, A, o, c)) return A;
	return dM;
}
const uM = 0, dM = 1, yM = 4;
function pM(t, n) {
	return Math.round(1e3 * t.miss) - Math.round(1e3 * n.miss) || Math.abs(t.step) - Math.abs(n.step);
}
function gM(t, n) {
	const e = [];
	let o = 0, r = 0, s = 0, i = 0, a = null;
	const l = () => {
		if (null !== a) {
			if (a.cubics.length >= 2) for (const t of function(t, n, e) {
				const o = [];
				let r = t, s = 0;
				for (; s < n.length;) {
					let t = null, i = 0;
					for (let o = 2; s + o <= n.length; o++) {
						const a = fM(r, n.slice(s, s + o), e);
						if (a === uM) break;
						a !== dM && (t = a, i = o);
					}
					if (null !== t) {
						o.push(t);
						const e = n[s + i - 1];
						r = {
							x: e.x,
							y: e.y
						}, s += i;
					} else o.push(n[s]), r = {
						x: n[s].x,
						y: n[s].y
					}, s++;
				}
				return o;
			}(a.start, a.cubics, n)) e.push(t);
			else for (const t of a.cubics) e.push(t);
			a = null;
		}
	};
	for (const c of t) if ("C" !== c.type) switch (l(), e.push(c), c.type) {
		case "M":
			o = c.x, r = c.y, s = c.x, i = c.y;
			break;
		case "L":
		case "Q":
		case "A":
			o = c.x, r = c.y;
			break;
		case "Z": o = s, r = i;
	}
	else null === a && (a = {
		start: {
			x: o,
			y: r
		},
		cubics: []
	}), a.cubics.push(c), o = c.x, r = c.y;
	return l(), e;
}
const mM = [
	1,
	10,
	100,
	1e3,
	1e4
], MM = [
	"",
	"0",
	"00",
	"000",
	"0000"
], xM = 0x38d7ea4c68000;
function wM(t) {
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
function bM(t, n) {
	const e = t < 0;
	let o = String(Math.abs(t));
	o.length <= n && (o = "0".repeat(n - o.length + 1) + o);
	const r = o.length - n, s = o.slice(0, r);
	let i = o.length;
	for (; i > r && 48 === o.charCodeAt(i - 1);) i--;
	const a = i > r ? `${s}.${o.slice(r, i)}` : s;
	return e && "0" !== a ? `-${a}` : a;
}
function AM(t, n) {
	if (0 === n) return String(0 | t);
	const e = t < 0 ? -t : t;
	if (!(e <= xM && Number.isInteger(e))) return bM(t, n);
	const o = mM[n], r = e % o, s = (e - r) / o;
	if (0 === r) return t < 0 ? `-${s}` : `${s}`;
	let i = r, a = n;
	for (; i % 10 == 0;) i /= 10, a--;
	const l = `${MM[a - wM(i)]}${i}`;
	return t < 0 ? `-${s}.${l}` : `${s}.${l}`;
}
function kM(t, n) {
	if (0 === n) {
		const n = 0 | t;
		return wM(n < 0 ? -n : n);
	}
	const e = t < 0 ? -t : t;
	if (!(e <= xM && Number.isInteger(e))) {
		const e = bM(t, n);
		return 45 === e.charCodeAt(0) ? e.length - 1 : e.length;
	}
	const o = mM[n], r = e % o, s = (e - r) / o;
	if (0 === r) return wM(s);
	let i = r, a = n;
	for (; i % 10 == 0;) i /= 10, a--;
	return wM(s) + 1 + a;
}
function vM(t, n, e) {
	const o = t * e, r = Math.round(o);
	return Math.abs(o - r) < .5 - (2e-16 * Math.abs(o) + 1e-9) ? r : Math.round(Number(t.toFixed(n)) * e);
}
function FM(t, n) {
	const e = AM(t, n);
	return e.startsWith("0.") ? e.slice(1) : e.startsWith("-0.") ? `-${e.slice(2)}` : e;
}
function IM(t) {
	return "Z" === t.type ? 0 : t.x;
}
function NM(t) {
	return "Z" === t.type ? 0 : t.y;
}
const SM = (t) => "L" === t.type, PM = (t) => "C" === t.type, CM = (t) => "L" === t.type || "C" === t.type;
function UM(t, n, e) {
	return Math.abs(t - n) * Math.abs(Math.sin(e * Math.PI / 180)) <= .0375;
}
function LM(t, n, e) {
	const o = 1 - e, r = o * o * o, s = 3 * o * o * e, i = 3 * o * e * e, a = e * e * e;
	return {
		x: r * t.x + s * n.x1 + i * n.x2 + a * n.x,
		y: r * t.y + s * n.y1 + i * n.y2 + a * n.y
	};
}
function RM(t, n, e, o) {
	const r = t.length;
	let s = 0;
	for (let a = 0; a < r; a++) {
		const e = a + 1 === r ? 0 : a + 1;
		s += t[a] * n[e] - t[e] * n[a];
	}
	const i = 4 * e * o - Math.abs(s) / 2;
	return Math.min(Math.sqrt(Math.max(i, 0) / (4 - Math.PI)), e, o);
}
function $M(t, n) {
	let e = t - n;
	for (; e > Math.PI;) e -= 2 * Math.PI;
	for (; e <= -Math.PI;) e += 2 * Math.PI;
	return e;
}
function qM(t, n, e, o, r, s) {
	const i = r - e, a = s - o, l = i * i + a * a;
	let c = l > 0 ? ((t - e) * i + (n - o) * a) / l : 0;
	return c = c < 0 ? 0 : c > 1 ? 1 : c, Math.hypot(t - (e + c * i), n - (o + c * a));
}
const zM = (t) => (t * (t - 1) >> 1) - 3;
function TM(t, n) {
	const e = sM(n), o = (t) => Number(t.toFixed(e));
	return "polygon" === t.kind ? {
		kind: "polygon",
		points: t.points.map((t) => ({
			x: o(t.x),
			y: o(t.y)
		}))
	} : "rect" === t.kind ? {
		kind: "rect",
		x: o(t.x),
		y: o(t.y),
		width: o(t.width),
		height: o(t.height)
	} : "rrect" === t.kind ? {
		kind: "rrect",
		x: o(t.x),
		y: o(t.y),
		width: o(t.width),
		height: o(t.height),
		r: o(t.r)
	} : "circle" === t.kind ? {
		kind: "circle",
		cx: o(t.cx),
		cy: o(t.cy),
		r: o(t.r)
	} : {
		kind: "ellipse",
		cx: o(t.cx),
		cy: o(t.cy),
		rx: o(t.rx),
		ry: o(t.ry),
		...void 0 !== t.angle ? { angle: o(t.angle) } : {}
	};
}
function EM(t, n, e) {
	const o = function(t) {
		if (t.length < 2 || "M" !== t[0].type) return null;
		const n = {
			x: t[0].x,
			y: t[0].y
		}, e = [];
		let o = !1;
		for (let r = 1; r < t.length; r++) {
			const n = t[r];
			if ("M" === n.type) return null;
			if ("Z" === n.type) {
				if (o = !0, r !== t.length - 1) return null;
				break;
			}
			e.push(n);
		}
		return o ? {
			start: n,
			ops: e
		} : null;
	}(t);
	if (!o) return null;
	const r = o.ops;
	if (r.every(SM)) {
		const t = function(t, n, e) {
			const o = function(t, n, e) {
				const o = [t];
				for (const i of n) o.push({
					x: i.x,
					y: i.y
				});
				const r = o[0], s = o[o.length - 1];
				return o.length > 1 && Math.round(r.x * e) === Math.round(s.x * e) && Math.round(r.y * e) === Math.round(s.y * e) && o.pop(), o;
			}(t, n, e);
			if (4 !== o.length) return null;
			const r = o.map((t) => Math.round(t.x * e)), s = o.map((t) => Math.round(t.y * e)), i = Math.min(...r), a = Math.max(...r), l = Math.min(...s), c = Math.max(...s);
			if (a === i || c === l) return null;
			for (let h = 0; h < 4; h++) {
				if (r[h] !== i && r[h] !== a || s[h] !== l && s[h] !== c) return null;
				const t = (h + 1) % 4;
				if (r[h] !== r[t] && s[h] !== s[t]) return null;
			}
			return 4 !== new Set(r.map((t, n) => `${t},${s[n]}`)).size ? null : {
				kind: "rect",
				x: i / e,
				y: l / e,
				width: (a - i) / e,
				height: (c - l) / e
			};
		}(o.start, r, 10 ** sM(n));
		if (t) return t;
	}
	if (!e) return null;
	if (r.length >= 3 && r.every(PM)) {
		const t = function(t, n, e) {
			const o = [t];
			let r = t;
			for (const a of n) {
				const t = Math.hypot(a.x1 - r.x, a.y1 - r.y) + Math.hypot(a.x2 - a.x1, a.y2 - a.y1) + Math.hypot(a.x - a.x2, a.y - a.y2), n = Math.max(4, Math.ceil(t / 1));
				for (let e = 1; e < n; e++) o.push(LM(r, a, e / n));
				o.push({
					x: a.x,
					y: a.y
				}), r = {
					x: a.x,
					y: a.y
				};
			}
			const s = Jm(o);
			if (s && s.r > 0) {
				const t = .15;
				if (o.every((n) => Math.abs(Math.hypot(n.x - s.cx, n.y - s.cy) - s.r) <= t)) return TM({
					kind: "circle",
					cx: s.cx,
					cy: s.cy,
					r: s.r
				}, e);
			}
			const i = tM(o);
			if (i && i.rx > 0 && i.ry > 0) {
				const t = Math.cos(i.angle), n = Math.sin(i.angle);
				if (o.every((e) => lM(e.x - i.cx, e.y - i.cy, i.rx, i.ry, t, n) <= .15)) {
					const t = 180 * i.angle / Math.PI, n = UM(i.rx, i.ry, t) ? void 0 : t;
					return TM({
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
		}(o.start, r, n);
		if (t) return t;
	}
	if (r.length >= 4 && r.some(PM) && r.every(CM)) {
		const t = function(t, n, e) {
			const { sx: o, sy: r } = function(t, n) {
				const e = [t.x], o = [t.y], r = (t, n, r, s) => {
					const i = Math.max(2, Math.ceil(Math.hypot(r - t, s - n) / 1));
					for (let a = 1; a <= i; a++) e.push(t + (r - t) * a / i), o.push(n + (s - n) * a / i);
				};
				let s = t;
				for (const i of n) {
					if ("C" === i.type) {
						const t = Math.hypot(i.x1 - s.x, i.y1 - s.y) + Math.hypot(i.x2 - i.x1, i.y2 - i.y1) + Math.hypot(i.x - i.x2, i.y - i.y2), n = Math.max(4, Math.ceil(t / 1));
						for (let r = 1; r < n; r++) {
							const t = LM(s, i, r / n);
							e.push(t.x), o.push(t.y);
						}
						e.push(i.x), o.push(i.y);
					} else r(s.x, s.y, i.x, i.y);
					s = {
						x: i.x,
						y: i.y
					};
				}
				return s.x === t.x && s.y === t.y || (r(s.x, s.y, t.x, t.y), e.pop(), o.pop()), {
					sx: Float64Array.from(e),
					sy: Float64Array.from(o)
				};
			}(t, n), s = o.length;
			let i = 1 / 0, a = -1 / 0, l = 1 / 0, c = -1 / 0;
			for (let m = 0; m < s; m++) o[m] < i && (i = o[m]), o[m] > a && (a = o[m]), r[m] < l && (l = r[m]), r[m] > c && (c = r[m]);
			const h = (i + a) / 2, f = (l + c) / 2, u = (a - i) / 2, d = (c - l) / 2;
			if (u <= 0 || d <= 0) return null;
			const y = .3, p = .3 * (Math.min(u, d) + y) + .6;
			for (let m = 0; m < s; m++) if (Math.min(u - Math.abs(o[m] - h), d - Math.abs(r[m] - f)) > p) return null;
			const g = function(t, n, e) {
				let o = eM(e), r = oM(t, n, o), s = .001;
				const i = Array.from({ length: 5 }, () => new Array(5).fill(0)), a = new Array(5).fill(0), l = new Array(5).fill(0);
				for (let c = 0; c < 50 && r > 0; c++) {
					for (let t = 0; t < 5; t++) a[t] = 0, i[t].fill(0);
					for (let r = 0; r < t.length; r++) {
						const e = t[r] - o.cx, s = n[r] - o.cy, c = e >= 0 ? 1 : -1, h = s >= 0 ? 1 : -1, f = Math.abs(e) - (o.hx - o.r), u = Math.abs(s) - (o.hy - o.r);
						let d;
						if (l.fill(0), f > 0 && u > 0) {
							const t = Math.hypot(f, u), n = f / t, e = u / t;
							d = t - o.r, l[0] = -c * n, l[1] = -h * e, l[2] = -n, l[3] = -e, l[4] = n + e - 1;
						} else f >= u ? (d = Math.abs(e) - o.hx, l[0] = -c, l[2] = -1) : (d = Math.abs(s) - o.hy, l[1] = -h, l[3] = -1);
						for (let t = 0; t < 5; t++) if (0 !== l[t]) {
							a[t] += l[t] * d;
							for (let n = 0; n < 5; n++) i[t][n] += l[t] * l[n];
						}
					}
					let e = 0;
					for (let t = 0; t < 5; t++) e += i[t][t];
					const c = 1e-9 * e + 1e-12;
					let h = !1;
					for (; s < 0xe8d4a51000;) {
						const e = Vm(i.map((t, n) => t.map((t, e) => n === e ? t + s * Math.max(t, c) : t)), a.map((t) => -t));
						if (e) {
							const i = eM({
								cx: o.cx + e[0],
								cy: o.cy + e[1],
								hx: o.hx + e[2],
								hy: o.hy + e[3],
								r: o.r + e[4]
							}), a = oM(t, n, i);
							if (a < r) {
								h = !0;
								const t = r - a;
								if (o = i, r = a, s = Math.max(s / 10, 1e-12), t <= 1e-12 * (r + t)) return o;
								break;
							}
						}
						s *= 10;
					}
					if (!h) break;
				}
				return o;
			}(o, r, {
				cx: h,
				cy: f,
				hx: u,
				hy: d,
				r: RM(o, r, u, d)
			});
			for (let m = 0; m < s; m++) if (Math.abs(nM(o[m], r[m], g.cx, g.cy, g.hx, g.hy, g.r)) > y) return null;
			return g.r < y ? null : function(t, n, e, o, r, s, i) {
				const a = t.length;
				let l = 0;
				const c = (e, o) => {
					for (let r = 0; r < a; r++) {
						const s = ((l + (r % 2 == 1 ? (r + 1) / 2 : -r / 2)) % a + a) % a, i = s + 1 === a ? 0 : s + 1;
						if (qM(e, o, t[s], n[s], t[i], n[i]) <= .3) return l = s, !0;
					}
					return !1;
				}, h = r - i, f = s - i, u = [
					[
						e + h,
						o - f,
						-Math.PI / 2
					],
					[
						e + h,
						o + f,
						0
					],
					[
						e - h,
						o + f,
						Math.PI / 2
					],
					[
						e - h,
						o - f,
						Math.PI
					]
				], d = Math.max(2, Math.ceil(.5 * Math.PI * i / .5));
				for (let y = 0; y < 4; y++) {
					const [t, n, e] = u[y];
					for (let u = 0; u < d; u++) {
						const o = e + .5 * Math.PI * u / d;
						if (!c(t + i * Math.cos(o), n + i * Math.sin(o))) return !1;
					}
					const o = e + .5 * Math.PI, r = t + i * Math.cos(o), s = n + i * Math.sin(o), [a, l, h] = u[(y + 1) % 4], f = a + i * Math.cos(h), p = l + i * Math.sin(h), g = Math.max(1, Math.ceil(Math.hypot(f - r, p - s) / .5));
					for (let i = 0; i < g; i++) if (!c(r + (f - r) * i / g, s + (p - s) * i / g)) return !1;
				}
				return !0;
			}(o, r, g.cx, g.cy, g.hx, g.hy, g.r) ? TM({
				kind: "rrect",
				x: g.cx - g.hx,
				y: g.cy - g.hy,
				width: 2 * g.hx,
				height: 2 * g.hy,
				r: g.r
			}, e) : null;
		}(o.start, r, n);
		if (t) return t;
	}
	return r.length < 3 ? null : function(t, n, e) {
		const o = [], r = [];
		(function(t, n, e, o) {
			let r = t.x, s = t.y;
			for (const i of n) {
				if ("A" === i.type) {
					const t = v(r, s, i);
					if (null === t) e.push(r), o.push(s);
					else {
						const n = Math.cos(t.phi), r = Math.sin(t.phi), s = Math.abs(t.dTheta) * Math.max(t.rx, t.ry), i = Math.max(2, Math.ceil(s / 1));
						for (let a = 0; a < i; a++) {
							const s = t.theta1 + t.dTheta * a / i, l = t.rx * Math.cos(s), c = t.ry * Math.sin(s);
							e.push(t.cx + n * l - r * c), o.push(t.cy + r * l + n * c);
						}
					}
					r = i.x, s = i.y;
					continue;
				}
				if ("C" === i.type) {
					for (let t = 0; t < 8; t++) {
						const n = t / 8, a = 1 - n, l = a * a * a, c = 3 * a * a * n, h = 3 * a * n * n, f = n * n * n;
						e.push(l * r + c * i.x1 + h * i.x2 + f * i.x), o.push(l * s + c * i.y1 + h * i.y2 + f * i.y);
					}
					r = i.x, s = i.y;
				} else if ("Q" === i.type) {
					for (let t = 0; t < 8; t++) {
						const n = t / 8, a = 1 - n;
						e.push(a * a * r + 2 * a * n * i.x1 + n * n * i.x), o.push(a * a * s + 2 * a * n * i.y1 + n * n * i.y);
					}
					r = i.x, s = i.y;
				} else if ("L" === i.type) {
					const t = Math.max(1, Math.round(Math.hypot(i.x - r, i.y - s) / 2));
					for (let n = 0; n < t; n++) e.push(r + (i.x - r) * n / t), o.push(s + (i.y - s) * n / t);
					r = i.x, s = i.y;
				}
			}
			if (Math.hypot(r - t.x, s - t.y) > 1e-6) {
				const n = Math.max(1, Math.round(Math.hypot(t.x - r, t.y - s) / 2));
				for (let i = 0; i < n; i++) e.push(r + (t.x - r) * i / n), o.push(s + (t.y - s) * i / n);
			}
		})(t, n, o, r);
		const s = o.length;
		if (s < 24) return null;
		let i = 0, a = 0, l = 0, c = 0, h = 0;
		for (let v = 0; v < s; v++) {
			const t = v + 1 < s ? v + 1 : 0, n = o[v] * r[t] - o[t] * r[v];
			l += n, c += (o[v] + o[t]) * n, h += (r[v] + r[t]) * n, i += o[v], a += r[v];
		}
		const f = Math.abs(l) < 1e-6, u = f ? i / s : c / (3 * l), d = f ? a / s : h / (3 * l), y = new Float64Array(s), p = new Float64Array(s);
		let g = -1 / 0, m = 1 / 0, M = -1 / 0, x = 1 / 0, w = -1 / 0;
		for (let v = 0; v < s; v++) y[v] = Math.hypot(o[v] - u, r[v] - d), p[v] = Math.atan2(r[v] - d, o[v] - u), g = Math.max(g, y[v]), m = Math.min(m, o[v]), M = Math.max(M, o[v]), x = Math.min(x, r[v]), w = Math.max(w, r[v]);
		if (g < 3) return null;
		const b = (t, n, e) => {
			let o = 1 / 0, r = -1 / 0, s = 1 / 0, i = -1 / 0;
			for (let l = 0; l < e; l++) t[l] < o && (o = t[l]), t[l] > r && (r = t[l]), n[l] < s && (s = n[l]), n[l] > i && (i = n[l]);
			const a = .6;
			return Math.abs(o - m) <= a && Math.abs(r - M) <= a && Math.abs(s - x) <= a && Math.abs(i - w) <= a;
		}, A = (t, n, e, i, a) => {
			let l = 0;
			for (let c = 0; c < s; c++) {
				const s = p[c];
				let h = !1;
				for (let t = 0; t < i; t++) if (Math.abs($M(s, e[t])) < a) {
					h = !0;
					break;
				}
				if (h) continue;
				let f = 1 / 0;
				for (let e = 0; e < i && f > .3; e++) {
					const s = (e + 1) % i, a = qM(o[c], r[c], t[e], n[e], t[s], n[s]);
					a < f && (f = a);
				}
				if (f > .3) return !1;
				l++;
			}
			return l >= i;
		};
		let k = 0;
		for (let v = 1; v < s; v++) y[v] > y[k] && (k = v);
		const F = p[k], I = /* @__PURE__ */ new Float64Array(75), N = /* @__PURE__ */ new Float64Array(75), S = /* @__PURE__ */ new Uint8Array(75), P = /* @__PURE__ */ new Uint8Array(75), C = /* @__PURE__ */ new Uint8Array(13), U = (t) => {
			if (1 === C[t]) return;
			C[t] = 1;
			const n = zM(t), e = 2 * Math.PI / t, o = e / 5;
			for (let r = 0; r < t; r++) I[n + r] = -1 / 0, N[n + r] = 1 / 0;
			for (let r = 0; r < s; r++) {
				const s = p[r], i = (s - F) / e, a = Math.floor(i), l = i - a;
				if (l < .200000001 || l > .799999999) {
					let i = (0 | (l < .5 ? a : a + 1)) % t;
					i < 0 && (i += t), Math.abs($M(s, F + i * e)) <= o && (S[n + i] = 1, y[r] > I[n + i] && (I[n + i] = y[r]));
				} else if (l > .29999999899999996 && l < .700000001) {
					let i = (0 | a) % t;
					i < 0 && (i += t), Math.abs($M(s, F + (i + .5) * e)) <= o && (P[n + i] = 1, y[r] < N[n + i] && (N[n + i] = y[r]));
				}
			}
		}, L = (t) => {
			const n = zM(t);
			for (let e = 0; e < t; e++) if (0 === S[n + e] || 0 === P[n + e]) return !1;
			return !0;
		}, R = /* @__PURE__ */ new Float64Array(24), $ = /* @__PURE__ */ new Float64Array(24), q = /* @__PURE__ */ new Float64Array(24), z = (t) => {
			const n = [];
			for (let e = 0; e < t; e++) n.push({
				x: R[e],
				y: $[e]
			});
			return n;
		};
		for (let v = 3; v <= 12; v++) {
			if (U(v), !L(v)) continue;
			const t = zM(v), n = 2 * Math.PI / v;
			let o = 0;
			for (let e = 0; e < v; e++) o += N[t + e];
			const r = o / v / Math.cos(Math.PI / v);
			for (let e = 0; e < v; e++) {
				const t = F + e * n;
				q[e] = t, R[e] = u + r * Math.cos(t), $[e] = d + r * Math.sin(t);
			}
			if (4 === v) {
				const t = Math.atan2(Math.abs($[1] - $[0]), Math.abs(R[1] - R[0]));
				if (t < Math.PI / 12 || t > Math.PI / 2 - Math.PI / 12) continue;
			}
			if (b(R, $, v) && A(R, $, q, v, .18 * n)) return TM({
				kind: "polygon",
				points: z(v)
			}, e);
		}
		for (let v = 3; v <= 12; v++) {
			if (U(v), !L(v)) continue;
			const t = zM(v), n = 2 * Math.PI / v;
			let o = 0, r = 0;
			for (let e = 0; e < v; e++) o += I[t + e], r += N[t + e];
			const s = o / v, i = r / v;
			if (!(i >= s * Math.cos(Math.PI / v) - .3)) {
				for (let t = 0; t < 2 * v; t++) {
					const e = F + t * n / 2;
					q[t] = e;
					const o = t % 2 == 0 ? s : i;
					R[t] = u + o * Math.cos(e), $[t] = d + o * Math.sin(e);
				}
				if (b(R, $, 2 * v) && A(R, $, q, 2 * v, .09 * n)) return TM({
					kind: "polygon",
					points: z(2 * v)
				}, e);
			}
		}
		return null;
	}(o.start, r, n);
}
function BM(t, n, e = .1) {
	if ("circle" === t.kind && "circle" === n.kind) {
		const o = t.r - n.r;
		return o <= 0 || Math.hypot(t.cx - n.cx, t.cy - n.cy) / 2 > e ? null : {
			primitive: {
				kind: "circle",
				cx: (t.cx + n.cx) / 2,
				cy: (t.cy + n.cy) / 2,
				r: (t.r + n.r) / 2
			},
			width: o
		};
	}
	const o = jM(t), r = jM(n);
	if (null === o || null === r) return null;
	const s = [
		r.x - o.x,
		r.y - o.y,
		o.x + o.width - (r.x + r.width),
		o.y + o.height - (r.y + r.height)
	];
	if (s.some((t) => t <= 0)) return null;
	const i = (s[0] + s[1] + s[2] + s[3]) / 4;
	let a = Math.max(...s.map((t) => Math.abs(t - i) / 2));
	const l = Math.SQRT2 - 1, c = Math.max(o.r, 0), h = Math.max(r.r, 0);
	let f = 0;
	if (c < e / l && h < e / l) a = Math.max(a, Math.max(c, h) * l);
	else {
		if (f = h > e / l ? (c + h) / 2 : c - i / 2, f <= 0) return null;
		const t = f + i / 2, n = Math.max(f - i / 2, 0);
		a = Math.max(a, Math.max(Math.abs(t - c), Math.abs(n - h)) * l);
	}
	const u = (o.x + r.x) / 2, d = (o.y + r.y) / 2, y = (o.x + o.width + r.x + r.width) / 2, p = (o.y + o.height + r.y + r.height) / 2;
	if (a > e || 2 * f > Math.min(y - u, p - d)) return null;
	const g = {
		x: u,
		y: d,
		width: y - u,
		height: p - d
	};
	return {
		primitive: f > 0 ? {
			kind: "rrect",
			...g,
			r: f
		} : {
			kind: "rect",
			...g
		},
		width: i
	};
}
function jM(t) {
	return "rect" === t.kind ? {
		x: t.x,
		y: t.y,
		width: t.width,
		height: t.height,
		r: 0
	} : "rrect" === t.kind ? {
		x: t.x,
		y: t.y,
		width: t.width,
		height: t.height,
		r: t.r
	} : null;
}
const OM = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&apos;"
};
function DM(t) {
	return t.replace(/[&<>"']/g, (t) => OM[t]);
}
function KM(t, n) {
	if (t.includes("<") || t.includes("\"")) throw new Error(`unsafe ${n} in SVG output: ${JSON.stringify(t)}`);
	return t;
}
function HM(t, n, e) {
	let o = "";
	return o += ` fill="${void 0 === t.fill ? "none" : KM(t.fill, "fill")}"`, void 0 !== t.fillOpacity && t.fillOpacity < 1 && (o += ` fill-opacity="${rM(t.fillOpacity, 3)}"`), e && void 0 !== t.fillRule && (o += ` fill-rule="${t.fillRule}"`), void 0 !== t.stroke && (o += ` stroke="${KM(t.stroke, "stroke")}"`), void 0 !== t.strokeWidth && (o += ` stroke-width="${rM(t.strokeWidth, n)}"`), void 0 !== t.strokeLinecap && (o += ` stroke-linecap="${t.strokeLinecap}"`), void 0 !== t.strokeLinejoin && (o += ` stroke-linejoin="${t.strokeLinejoin}"`), void 0 !== t.id && "" !== t.id && (o += ` id="${DM(t.id)}"`), o;
}
function XM(t, n, e, o, r) {
	const s = (t) => Number(rM(t, r)), i = s(t), a = s(n);
	return [
		rM(i, r),
		rM(a, r),
		rM(s(t + e) - i, r),
		rM(s(n + o) - a, r)
	];
}
function WM(t, n, e) {
	const o = HM(n, e, !1), r = (t) => rM(t, e);
	switch (t.kind) {
		case "rect": {
			const [n, r, s, i] = XM(t.x, t.y, t.width, t.height, e);
			return `<rect x="${n}" y="${r}" width="${s}" height="${i}"${o}/>`;
		}
		case "rrect": {
			const [n, s, i, a] = XM(t.x, t.y, t.width, t.height, e);
			return `<rect x="${n}" y="${s}" width="${i}" height="${a}" rx="${r(t.r)}"${o}/>`;
		}
		case "circle": return `<circle cx="${r(t.cx)}" cy="${r(t.cy)}" r="${r(t.r)}"${o}/>`;
		case "ellipse": {
			const n = void 0 === t.angle || UM(t.rx, t.ry, t.angle) ? "" : ` transform="rotate(${r(t.angle)} ${r(t.cx)} ${r(t.cy)})"`;
			return `<ellipse cx="${r(t.cx)}" cy="${r(t.cy)}" rx="${r(t.rx)}" ry="${r(t.ry)}"${n}${o}/>`;
		}
		case "polygon": return `<polygon points="${t.points.map((t) => `${r(t.x)},${r(t.y)}`).join(" ")}"${o}/>`;
	}
}
function GM(t, n) {
	if ("" === t.content) return "";
	const e = (t) => rM(t, n);
	let o = `x="${e(t.x)}" y="${e(t.y)}"`;
	return void 0 !== t.angle && Math.abs(t.angle) > .05 && (o += ` transform="rotate(${e(t.angle)} ${e(t.x)} ${e(t.y)})"`), o += ` font-family="${DM(t.fontFamily)}" font-size="${e(t.fontSize)}"`, o += ` font-weight="${rM(t.fontWeight, 0)}"`, "italic" === t.fontStyle && (o += " font-style=\"italic\""), void 0 !== t.anchor && "start" !== t.anchor && (o += ` text-anchor="${t.anchor}"`), o += ` fill="${KM(t.fill, "text fill")}"`, `<text ${o}>${DM(t.content)}</text>`;
}
function ZM(t, n, e, o, r = !1) {
	if (0 === t.commands.length) return null;
	if (void 0 === t.fill && void 0 === t.stroke) return null;
	if (e) {
		const e = t.strokedPrimitive;
		if (void 0 !== e && void 0 === t.stroke && void 0 !== t.fill && t.fill.startsWith("#") && (void 0 === t.fillOpacity || t.fillOpacity >= 1)) {
			const o = {
				commands: t.commands,
				fill: "none",
				stroke: t.fill,
				strokeWidth: e.width,
				...void 0 !== t.id ? { id: t.id } : {}
			};
			return {
				kind: "element",
				svg: WM(e.primitive, o, n)
			};
		}
		if (void 0 !== t.primitive && void 0 === t.stroke) return {
			kind: "element",
			svg: WM(t.primitive, t, n)
		};
		const s = function(t, n) {
			const e = 10 ** sM(n);
			return function(t) {
				const n = [];
				let e = null;
				for (const o of t) "M" === o.type ? (e && n.push(e), e = {
					start: {
						x: o.x,
						y: o.y
					},
					ops: [],
					closed: !1
				}) : "Z" === o.type ? e && (e.closed = !0) : e && e.ops.push(o);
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
				const e = (t) => Math.round(t * n), o = [{
					x: t.start.x,
					y: t.start.y,
					edge: "M",
					op: null
				}];
				for (const i of t.ops) o.push({
					x: IM(i),
					y: NM(i),
					edge: i.type,
					op: i
				});
				const r = o.slice(0, 1);
				for (let i = 1; i < o.length; i++) {
					let t = o[i];
					for (; r.length >= 2 && "L" === r[r.length - 1].edge && "L" === t.edge;) {
						const n = r[r.length - 2], o = r[r.length - 1], s = e(n.x), i = e(n.y), a = e(o.x), l = e(o.y), c = e(t.x), h = e(t.y), f = (a - s) * (c - s) + (l - i) * (h - i);
						if (!(0 === (a - s) * (h - i) - (l - i) * (c - s) && f >= 0 && f <= (c - s) * (c - s) + (h - i) * (h - i))) break;
						r.pop(), t = {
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
					r.push(t);
				}
				const s = [];
				for (let i = 1; i < r.length; i++) s.push(r[i].op);
				return {
					start: t.start,
					ops: s,
					closed: t.closed
				};
			}(t, e)));
		}(t.commands, n), i = EM(s, n, o);
		if (null !== i) return {
			kind: "element",
			svg: WM(i, t, n)
		};
		const a = KM(function(t, n, e = !1) {
			const o = sM(n), r = mM[o], s = e ? FM : AM, i = e ? (t, n) => kM(t, n) - (0 !== t && t > -r && t < r ? 1 : 0) : kM;
			let a = 0, l = 0, c = 0, h = 0, f = !1, u = "";
			const d = /* @__PURE__ */ new Float64Array(6), y = /* @__PURE__ */ new Float64Array(6);
			let p = "", g = !1;
			const m = (t, n) => {
				const o = t.charCodeAt(0);
				e ? (n || 45 === o || 46 === o && g || (u += " "), g = t.includes(".")) : 45 !== o && (u += " "), u += t;
			}, M = (t, n, r, i) => {
				let a = !0;
				e ? t === p && "M" !== t && "m" !== t ? a = !1 : u += t : u += "" === u ? t : ` ${t}`, p = t;
				for (let e = r; e < r + i; e++) m(s(n[e], o), a), a = !1;
			}, x = (t, n, e, r) => {
				M(t, d, 0, 3), u += ` ${e} ${r}`, g = !1;
				for (let i = 3; i < 5; i++) {
					const t = s(n[i], o);
					45 !== t.charCodeAt(0) && (u += " "), u += t, g = t.includes(".");
				}
			};
			for (const w of t) switch (w.type) {
				case "M": {
					const t = vM(w.x, o, r), n = vM(w.y, o, r);
					if (d[0] = t, d[1] = n, f) {
						y[0] = t - a, y[1] = n - l;
						const e = i(t, o) + i(n, o);
						i(y[0], o) + i(y[1], o) < e ? M("m", y, 0, 2) : M("M", d, 0, 2);
					} else M("M", d, 0, 2), f = !0;
					a = t, l = n, c = t, h = n;
					break;
				}
				case "L": {
					const t = vM(w.x, o, r), n = vM(w.y, o, r);
					d[0] = t, d[1] = n, y[0] = t - a, y[1] = n - l;
					let e = "L", s = d, c = 0, h = 2, f = i(t, o) + i(n, o) + 2;
					const u = i(y[0], o) + i(y[1], o) + 2;
					if (u < f && (f = u, e = "l", s = y), n === l) {
						const n = i(t, o) + 1;
						n < f && (f = n, e = "H", s = d, c = 0, h = 1);
						const r = i(y[0], o) + 1;
						r < f && (f = r, e = "h", s = y, c = 0, h = 1);
					}
					if (t === a) {
						const t = i(n, o) + 1;
						t < f && (f = t, e = "V", s = d, c = 1, h = 1);
						const r = i(y[1], o) + 1;
						r < f && (f = r, e = "v", s = y, c = 1, h = 1);
					}
					M(e, s, c, h), a = t, l = n;
					break;
				}
				case "Q": {
					d[0] = vM(w.x1, o, r), d[1] = vM(w.y1, o, r), d[2] = vM(w.x, o, r), d[3] = vM(w.y, o, r), y[0] = d[0] - a, y[1] = d[1] - l, y[2] = d[2] - a, y[3] = d[3] - l;
					let t = 0, n = 0;
					for (let e = 0; e < 4; e++) t += i(d[e], o), n += i(y[e], o);
					n < t ? M("q", y, 0, 4) : M("Q", d, 0, 4), a = d[2], l = d[3];
					break;
				}
				case "C": {
					d[0] = vM(w.x1, o, r), d[1] = vM(w.y1, o, r), d[2] = vM(w.x2, o, r), d[3] = vM(w.y2, o, r), d[4] = vM(w.x, o, r), d[5] = vM(w.y, o, r);
					for (let e = 0; e < 6; e += 2) y[e] = d[e] - a, y[e + 1] = d[e + 1] - l;
					let t = 0, n = 0;
					for (let e = 0; e < 6; e++) t += i(d[e], o), n += i(y[e], o);
					n < t ? M("c", y, 0, 6) : M("C", d, 0, 6), a = d[4], l = d[5];
					break;
				}
				case "A": {
					d[0] = vM(w.rx, o, r), d[1] = vM(w.ry, o, r), d[2] = vM(w.rotation, o, r), d[3] = vM(w.x, o, r), d[4] = vM(w.y, o, r), y[3] = d[3] - a, y[4] = d[4] - l;
					const t = i(d[3], o) + i(d[4], o);
					i(y[3], o) + i(y[4], o) < t ? x("a", y, w.largeArc ? 1 : 0, w.sweep ? 1 : 0) : x("A", d, w.largeArc ? 1 : 0, w.sweep ? 1 : 0), a = d[3], l = d[4];
					break;
				}
				case "Z": u += e || "" === u ? "Z" : " Z", p = "Z", g = !1, a = c, l = h;
			}
			return u;
		}(o ? gM(s, n) : s, n, r), "path data");
		return "" === a ? null : {
			kind: "path",
			d: a,
			paint: HM(t, n, !0)
		};
	}
	const s = KM(function(t, n) {
		const e = sM(n);
		let o = "";
		const r = (t) => {
			"" !== o && 45 !== t.charCodeAt(0) && (o += " "), o += t;
		}, s = (t) => {
			r(rM(t, e));
		};
		for (const i of t) switch (i.type) {
			case "M":
			case "L":
				r(i.type), s(i.x), s(i.y);
				break;
			case "Q":
				r("Q"), s(i.x1), s(i.y1), s(i.x), s(i.y);
				break;
			case "C":
				r("C"), s(i.x1), s(i.y1), s(i.x2), s(i.y2), s(i.x), s(i.y);
				break;
			case "A":
				r("A"), s(i.rx), s(i.ry), s(i.rotation), r(i.largeArc ? "1" : "0"), r(i.sweep ? "1" : "0"), s(i.x), s(i.y);
				break;
			case "Z": r("Z");
		}
		return o;
	}(t.commands, n), "path data");
	return "" === s ? null : {
		kind: "element",
		svg: `<path d="${s}"${HM(t, n, !0)}/>`
	};
}
function QM(t, n, e, o, r, s, i) {
	const a = [];
	let l = null;
	const c = () => {
		null !== l && (a.push(`<path d="${l.d}"${l.paint}/>`), l = null);
	};
	for (const h of n) {
		const n = void 0 !== i && h < i.length ? i[h] : ZM(t[h], e, o, r, s);
		null !== n && ("element" === n.kind ? (c(), a.push(n.svg)) : !0 === t[h].unfoldable ? (c(), a.push(`<path d="${n.d}"${n.paint}/>`)) : null !== l && l.paint === n.paint ? l.d += s ? n.d : ` ${n.d}` : (c(), l = {
			d: n.d,
			paint: n.paint
		}));
	}
	return c(), a;
}
function YM(t) {
	return void 0 !== t.fill && "none" !== t.fill ? t.fill : t.stroke ?? "";
}
function _M(t) {
	return [t.data.buffer, t.offsets.buffer];
}
function VM(t) {
	const n = new Int32Array(t.length + 1);
	let e = 0;
	for (let s = 0; s < t.length; s++) e += t[s].length, n[s + 1] = e;
	const o = new Float64Array(e);
	let r = 0;
	for (const s of t) o.set(s, r), r += s.length;
	return {
		data: o,
		offsets: n
	};
}
function JM(t, n) {
	const { data: e } = t, o = t.offsets[n + 1], r = [];
	let s = t.offsets[n];
	for (; s < o;) switch (e[s]) {
		case 0:
			r.push({
				type: "M",
				x: e[s + 1],
				y: e[s + 2]
			}), s += 3;
			break;
		case 1:
			r.push({
				type: "L",
				x: e[s + 1],
				y: e[s + 2]
			}), s += 3;
			break;
		case 2:
			r.push({
				type: "Q",
				x1: e[s + 1],
				y1: e[s + 2],
				x: e[s + 3],
				y: e[s + 4]
			}), s += 5;
			break;
		case 3:
			r.push({
				type: "C",
				x1: e[s + 1],
				y1: e[s + 2],
				x2: e[s + 3],
				y2: e[s + 4],
				x: e[s + 5],
				y: e[s + 6]
			}), s += 7;
			break;
		case 4:
			r.push({
				type: "A",
				rx: e[s + 1],
				ry: e[s + 2],
				rotation: e[s + 3],
				largeArc: 0 !== e[s + 4],
				sweep: 0 !== e[s + 5],
				x: e[s + 6],
				y: e[s + 7]
			}), s += 8;
			break;
		case 5:
			r.push({ type: "Z" }), s += 1;
			break;
		default: throw new Error(`unknown path command tag ${e[s]}`);
	}
	return r;
}
function tx(t, n, e) {
	const o = n.subarray(12 * e, 12 * (e + 1)), r = {
		x0: o[0],
		y0: o[1],
		segments: JM(t, e),
		closed: 0 !== o[2],
		params: o[3],
		chi2: o[4]
	}, s = function(t) {
		switch (t[5]) {
			case 1: return {
				kind: "circle",
				cx: t[6],
				cy: t[7],
				r: t[8]
			};
			case 2: return {
				kind: "ellipse",
				cx: t[6],
				cy: t[7],
				rx: t[8],
				ry: t[9],
				rotation: t[10]
			};
			case 3: return {
				kind: "rect",
				cx: t[6],
				cy: t[7],
				w: t[8],
				h: t[9],
				r: t[10],
				rotation: t[11]
			};
			default: return null;
		}
	}(o);
	return null !== s && (r.primitive = s), r;
}
function nx(t, n) {
	const e = new Int32Array(t.length);
	if (n <= 1) return e;
	const o = t.map((t, n) => n).toSorted((n, e) => t[e] - t[n] || n - e), r = new Float64Array(n);
	for (const s of o) {
		let o = 0;
		for (let t = 1; t < n; t++) r[t] < r[o] && (o = t);
		e[s] = o, r[o] += t[s];
	}
	return e;
}
var ex = class {
	slots;
	jobs = /* @__PURE__ */ new Map();
	nextJobId = 1;
	constructor(t) {
		this.slots = t.map((t) => ({
			endpoint: t,
			imageKey: null,
			stackKey: null,
			ringKey: null,
			chainKey: null,
			edgeKey: null,
			bandKey: null
		}));
		for (let n = 0; n < this.slots.length; n++) {
			const t = this.slots[n];
			t.endpoint.addEventListener("message", (t) => {
				this.handleMessage(n, t.data);
			}), t.endpoint.start?.();
		}
	}
	get size() {
		return this.slots.length;
	}
	helperOf(t) {
		return t % this.slots.length;
	}
	setImage(t, n, e) {
		for (const o of this.slots) {
			if (o.imageKey === t) continue;
			const r = n.data.slice().buffer, s = e ? e.slice().buffer : void 0;
			this.send(o, {
				type: "helper-image",
				key: t,
				width: n.width,
				height: n.height,
				buffer: r,
				alpha: s
			}, s ? [r, s] : [r]), o.imageKey = t;
		}
	}
	setStackPlan(t, n) {
		for (const e of this.slots) {
			if (e.stackKey === t) continue;
			const o = n.stackLabels.slice().buffer, r = n.order.slice().buffer, s = n.islandLabels.slice().buffer, i = n.islandPixels.slice().buffer, a = n.islandOffsets.slice().buffer;
			this.send(e, {
				type: "helper-stack",
				key: t,
				width: n.width,
				height: n.height,
				labelCount: n.labelCount,
				stackLabels: o,
				order: r,
				islandLabels: s,
				islandPixels: i,
				islandOffsets: a,
				scale: n.scale,
				whole: n.whole,
				turnPolicy: n.turnPolicy,
				minArea: n.minArea
			}, [
				o,
				r,
				s,
				i,
				a
			]), e.stackKey = t;
		}
	}
	setRingUnits(t, n) {
		for (let e = 0; e < this.slots.length; e++) {
			const o = this.slots[e];
			if (o.ringKey === t) continue;
			const r = [], s = [];
			for (let t = 0; t < n.rings.length; t++) this.helperOf(t) === e && (r.push(t), s.push(n.rings[t]));
			const i = VM(s), a = new Int32Array(r).buffer, l = n.coverage ? n.coverage.data.slice().buffer : void 0;
			this.send(o, {
				type: "helper-rings",
				key: t,
				width: n.width,
				height: n.height,
				units: a,
				rings: i,
				coverage: l
			}, [
				a,
				..._M(i),
				...l ? [l] : []
			]), o.ringKey = t;
		}
	}
	setChains(t, n) {
		for (let e = 0; e < this.slots.length; e++) {
			const o = this.slots[e];
			if (o.chainKey === t) continue;
			const r = [], s = [], i = [], a = [], l = [];
			for (let t = 0; t < n.chains.length; t++) {
				if (this.helperOf(t) !== e) continue;
				const o = n.chains[t];
				r.push(t), s.push(o.points), i.push(o.left), a.push(o.right), l.push(o.loop ? 1 : 0);
			}
			const c = VM(s), h = new Int32Array(r).buffer, f = new Int32Array(i).buffer, u = new Int32Array(a).buffer, d = new Uint8Array(l).buffer;
			this.send(o, {
				type: "helper-chains",
				key: t,
				width: n.width,
				height: n.height,
				units: h,
				left: f,
				right: u,
				loop: d,
				points: c
			}, [
				h,
				f,
				u,
				d,
				..._M(c)
			]), o.chainKey = t;
		}
	}
	setEdges(t, n, e) {
		for (let o = 0; o < this.slots.length; o++) {
			const r = this.slots[o];
			if (r.edgeKey === t) continue;
			const s = [], i = [], a = [], l = [];
			for (let t = 0; t < n.edges.length; t++) {
				if (e[t] !== o) continue;
				const r = n.edges[t];
				s.push(t), i.push(r.closed ? 1 : 0), a.push(r.points), l.push(r.sigma);
			}
			const c = VM(a), h = VM(l), f = new Int32Array(s).buffer, u = new Uint8Array(i).buffer;
			this.send(r, {
				type: "helper-edges",
				key: t,
				width: n.width,
				height: n.height,
				tau: n.cfg.tau,
				lambda: n.cfg.lambda,
				units: f,
				closed: u,
				points: c,
				sigma: h
			}, [
				f,
				u,
				..._M(c),
				..._M(h)
			]), r.edgeKey = t;
		}
	}
	setBands(t, n) {
		for (const e of this.slots) {
			if (e.bandKey === t) continue;
			const o = n.labels.slice().buffer, r = n.rgb.slice().buffer, s = n.inkRgb.slice().buffer;
			this.send(e, {
				type: "helper-bands",
				key: t,
				width: n.w,
				height: n.h,
				labels: o,
				rgb: r,
				inkRgb: s,
				sigmaNoise: n.sigmaNoise,
				lambda: n.lambda,
				regionRecovery: n.regionRecovery,
				gradients: n.gradients,
				scale: n.scale,
				stopGeometries: n.search.stopGeometries,
				radialsPerSpace: n.search.radialsPerSpace
			}, [
				o,
				r,
				s
			]), e.bandKey = t;
		}
	}
	setBandBatch(t, n, e) {
		for (const o of this.slots) {
			const r = e.merges.slice().buffer, s = e.a.slice().buffer, i = e.b.slice().buffer, a = e.inner.slice().buffer;
			this.send(o, {
				type: "helper-band-batch",
				bands: t,
				key: n,
				merges: r,
				a: s,
				b: i,
				inner: a
			}, [
				r,
				s,
				i,
				a
			]);
		}
	}
	async *dispatch(t) {
		if (0 === this.slots.length) throw new Error("helper pool is empty");
		const n = this.nextJobId++, e = {
			id: n,
			pending: /* @__PURE__ */ new Set(),
			results: /* @__PURE__ */ new Map(),
			error: null,
			wake: null
		};
		this.jobs.set(n, e);
		const o = () => this.abort(e);
		t.signal?.addEventListener("abort", o);
		try {
			const o = this.slots.map(() => []), r = t.owners, s = (t) => !r || r[t] < this.slots.length;
			for (let n = 0; n < t.total; n++) s(n) && o[r ? r[n] : this.helperOf(n)].push(n);
			for (let i = 0; i < this.slots.length; i++) {
				const r = o[i];
				if (0 === r.length) continue;
				e.pending.add(i);
				const s = t.paletteRgb ? t.paletteRgb.slice().buffer : void 0;
				this.send(this.slots[i], {
					type: "helper-job",
					id: n,
					kind: t.kind,
					units: r,
					stateKey: t.stateKey,
					curve: t.curve,
					batch: Math.max(1, t.batch ?? 1),
					meta: t.meta ? r.map(t.meta) : void 0,
					serialize: t.serialize,
					paletteRgb: s,
					alphaThreshold: t.alphaThreshold,
					arcPrecision: t.arcPrecision
				}, s ? [s] : []);
			}
			for (let n = 0; n < t.total; n++) {
				if (!s(n)) continue;
				for (; !e.results.has(n);) {
					if (e.error) throw e.error;
					if (0 === e.pending.size) throw new Error(`helper pool: unit ${n} was never produced`);
					await new Promise((t) => e.wake = t);
				}
				const t = e.results.get(n);
				e.results.delete(n), yield t;
			}
		} finally {
			if (t.signal?.removeEventListener("abort", o), this.jobs.delete(n), e.pending.size > 0) for (const t of e.pending) this.send(this.slots[t], {
				type: "helper-cancel",
				id: n
			});
		}
	}
	cancel() {
		for (const t of this.jobs.values()) this.abort(t);
	}
	abort(t) {
		t.error = new g();
		for (const n of t.pending) this.send(this.slots[n], {
			type: "helper-cancel",
			id: t.id
		});
		t.wake?.(), t.wake = null;
	}
	send(t, n, e) {
		t.endpoint.postMessage(n, e);
	}
	handleMessage(t, n) {
		const e = this.jobs.get(n.id);
		if (e) {
			switch (n.type) {
				case "helper-batch": {
					const t = n.fits ? new Float64Array(n.fits) : void 0;
					let o = 0, r = 0;
					for (let s = 0; s < n.units.length; s++) {
						const i = n.counts[s], a = n.svgCounts?.[s] ?? i, l = t ? tx(n.commands, t, o) : void 0, c = new Array(i);
						for (let t = 0; t < i; t++) c[t] = l && 0 === t ? l.segments : JM(n.commands, o + t);
						const h = n.svg ? n.svg.slice(r, r + a) : void 0;
						o += i, r += a;
						const f = n.fills?.[s];
						e.results.set(n.units[s], {
							unit: n.units[s],
							shapes: c,
							svg: h,
							fit: l,
							fill: f
						});
					}
					break;
				}
				case "helper-done":
					e.pending.delete(t);
					break;
				case "helper-error": e.pending.delete(t), e.error ??= new Error(n.message);
			}
			e.wake?.(), e.wake = null;
		}
	}
};
function ox(t, n, e) {
	const o = t.length;
	let r = -1;
	for (let a = 0; a < o; a++) if (t[a] !== n) {
		r = a;
		break;
	}
	if (r < 0) return;
	const s = 1 === n ? 0 : 1;
	let i = 0;
	for (; i < o;) {
		const a = (r + i) % o;
		if (t[a] !== n) {
			i++;
			continue;
		}
		let l = 0;
		for (; l < o && t[(a + l) % o] === n;) l++;
		if (l < e) for (let n = 0; n < l; n++) t[(a + n) % o] = s;
		i += l;
	}
}
const rx = [
	1,
	-1,
	0
];
function sx(t, n) {
	const { stackLabels: e, order: o, labelCount: r } = t, s = e.length, i = n, a = new Int32Array(r).fill(-1);
	for (let F = 0; F < o.length; F++) a[o[F]] = F;
	const l = new Int32Array(s).fill(-1), c = new Int32Array(s), h = [], f = [];
	let u = 0;
	for (let F = 0; F < s; F++) {
		const t = e[F];
		if (l[F] >= 0 || t < 0 || a[t] < 0) continue;
		const n = f.length;
		f.push(a[t]), h.push(u);
		let o = u;
		for (c[u++] = F, l[F] = n; o < u;) {
			const r = c[o++], a = r % i;
			a > 0 && e[r - 1] === t && l[r - 1] < 0 && (l[r - 1] = n, c[u++] = r - 1), a < i - 1 && e[r + 1] === t && l[r + 1] < 0 && (l[r + 1] = n, c[u++] = r + 1), r >= i && e[r - i] === t && l[r - i] < 0 && (l[r - i] = n, c[u++] = r - i), r < s - i && e[r + i] === t && l[r + i] < 0 && (l[r + i] = n, c[u++] = r + i);
		}
	}
	h.push(u);
	const d = f.length, y = Int32Array.from(f), p = new Int32Array(o.length + 1);
	for (let F = 0; F < d; F++) p[y[F] + 1]++;
	for (let F = 0; F < o.length; F++) p[F + 1] += p[F];
	const g = new Int32Array(d), m = p.slice(0, o.length);
	for (let F = 0; F < d; F++) g[m[y[F]]++] = F;
	const M = new Int32Array(d), x = new Int32Array(d), w = Int32Array.from({ length: d }, (t, n) => n), b = (t) => {
		for (; w[t] !== t;) w[t] = w[w[t]], t = w[t];
		return t;
	}, A = (t, n) => {
		if (t !== n) if (t < 0) M[n]++;
		else if (n < 0) M[t]++;
		else {
			x[t]++, x[n]++, M[y[t] < y[n] ? n : t]++;
			const e = b(t), o = b(n);
			y[e] <= y[o] ? w[o] = e : w[e] = o;
		}
	};
	for (let F = 0; F < s; F++) F % i < i - 1 && A(l[F], l[F + 1]), F < s - i && A(l[F], l[F + i]);
	const k = new Uint8Array(d);
	for (let F = 0; F < d; F++) M[F] > 0 || (k[F] = 1, M[F] = x[F]);
	const v = Math.round(4 * t.scale);
	return {
		plan: t,
		width: n,
		position: a,
		lap: v,
		piece: l,
		pixels: c,
		start: Int32Array.from(h),
		level: y,
		byLayer: g,
		layerStart: p,
		border: M,
		pocket: k,
		floor: Int32Array.from(y, (t, n) => y[b(n)]),
		fills: 0,
		held: new Int32Array(d),
		heldBy: new Int32Array(d),
		under: new Int32Array(d),
		laid: new Int32Array(d),
		queue: new Int32Array(d),
		wave: new Int32Array(s),
		rings: new Int32Array(v + 1),
		shore: new Uint8Array(s)
	};
}
function ix(t, n, e) {
	const { width: o, lap: r, piece: s, pixels: i, start: a, level: l, border: c, pocket: h, floor: f } = t, { held: u, heldBy: d, under: y, laid: p, queue: g, wave: m, rings: M, shore: x } = t, { whole: w } = t.plan, b = s.length, A = ++t.fills;
	e.fill(0);
	let k = 0;
	for (let C = t.layerStart[n]; C < t.layerStart[n + 1]; C++) {
		const n = t.byLayer[C];
		y[n] = A, g[k++] = n;
	}
	let v = 0, F = 0;
	const I = (t, o) => {
		const r = s[o];
		if (r !== t && (F += r >= 0 && p[r] === A ? -1 : 1, !(r < 0 || y[r] === A || l[r] <= n))) {
			if (0 === e[o] && (e[o] = 2, m[v++] = o), !w && f[r] !== n) {
				if (0 === h[r] && l[t] > l[r]) return;
				if (d[r] !== A && (d[r] = A, u[r] = 0), ++u[r] < .5 * c[r]) return;
			}
			y[r] = A, g[k++] = r;
		}
	};
	for (let C = 0; C < k; C++) {
		const t = g[C];
		for (let n = a[t]; n < a[t + 1]; n++) {
			const r = i[n];
			e[r] = 1;
			const s = r % o;
			s > 0 ? I(t, r - 1) : F++, s < o - 1 ? I(t, r + 1) : F++, r >= o ? I(t, r - o) : F++, r < b - o ? I(t, r + o) : F++;
		}
		p[t] = A;
	}
	let N = function({ width: t, wave: n, lap: e, plan: o }, r, s) {
		const i = [];
		for (let l = 0; l < s; l++) if (2 === r[n[l]]) {
			i.length = 0, i.push(n[l]), r[n[l]] = 3;
			for (let n = 0; n < i.length; n++) {
				const e = i[n] % t, o = (i[n] - e) / t, s = Math.min(t - 1, e + 1), a = Math.min(r.length - 1, (o + 1) * t + s);
				for (let n = Math.max(0, o - 1) * t; n <= a; n += t) for (let t = n + Math.max(0, e - 1); t <= n + s; t++) 2 === r[t] && (r[t] = 3, i.push(t));
			}
			if (i.length < e && ax(r, t, i, o.scale)) for (const t of i) r[t] = 0;
		}
		let a = 0;
		for (let l = 0; l < s; l++) {
			const t = n[l];
			3 === r[t] && (r[t] = 2, n[a++] = t);
		}
		return a;
	}(t, e, v);
	if (0 === N) return F;
	const S = (t) => {
		0 !== e[t] || s[t] < 0 || l[s[t]] <= n || (e[t] = 2, m[N++] = t);
	};
	M[1] = N;
	for (let C = 2; C <= r; C++) {
		for (let t = M[C - 2]; t < M[C - 1]; t++) {
			const n = m[t], e = n % o;
			e > 0 && S(n - 1), e < o - 1 && S(n + 1), n >= o && S(n - o), n < b - o && S(n + o);
		}
		M[C] = N;
	}
	const P = (t) => s[t] < 0 || l[s[t]] < n;
	for (let C = 0; C < N; C++) {
		const t = m[C], n = t % o;
		(n > 0 && P(t - 1) || n < o - 1 && P(t + 1) || t >= o && P(t - o) || t < b - o && P(t + o)) && (x[t] = 1);
	}
	for (let C = 1; C < r - 1; C++) for (let t = 0; t < N; t++) {
		const n = m[t];
		if (0 !== x[n]) continue;
		const e = n % o;
		(e > 0 && x[n - 1] === C || e < o - 1 && x[n + 1] === C || n >= o && x[n - o] === C || n < b - o && x[n + o] === C) && (x[n] = C + 1);
	}
	for (let C = 2; C <= r; C++) for (let t = M[C - 1]; t < M[C]; t++) {
		const n = m[t];
		x[n] > 0 && x[n] < C && (e[n] = 0);
	}
	for (let C = 0; C < N; C++) {
		const t = m[C];
		if (x[t] = 0, 0 === e[t]) continue;
		const n = t % o;
		F += n > 0 ? rx[e[t - 1]] : 1, F += n < o - 1 ? rx[e[t + 1]] : 1, F += t >= o ? rx[e[t - o]] : 1, F += t < b - o ? rx[e[t + o]] : 1;
	}
	for (let C = 0; C < N; C++) 2 === e[m[C]] && (e[m[C]] = 1);
	return F;
}
function ax(t, n, e, o) {
	const r = t.length / n;
	let s = 0, i = 0, a = 0, l = 0;
	for (const d of e) {
		const o = d % n, c = (d - o) / n;
		s += o / e.length, i += c / e.length, o > 0 && 1 === t[d - 1] && a--, o < n - 1 && 1 === t[d + 1] && a++, c > 0 && 1 === t[d - n] && l--, c < r - 1 && 1 === t[d + n] && l++;
	}
	const c = Math.hypot(a, l);
	if (0 === c) return !0;
	a /= c, l /= c;
	let h = 0, f = 0;
	for (const d of e) {
		const t = d % n, e = ((d - t) / n - i) * a - (t - s) * l;
		h = Math.min(h, e), f = Math.max(f, e);
	}
	const u = (e) => {
		const c = Math.round(s + a * o - l * e), h = Math.round(i + l * o + a * e);
		return c < 0 || h < 0 || c >= n || h >= r || 1 === t[h * n + c];
	};
	return u(h - 2 * o) && u(f + 2 * o);
}
function lx(t, n) {
	const { width: e, height: o, data: r } = t, s = e * o, i = new Float32Array(4 * s);
	for (let a = 0, l = 0; a < s; a++, l += 4) {
		const t = null === n ? 1 : n[a] / 255, e = 1 - t;
		i[l] = Math.max(0, r[l] / 255 - e), i[l + 1] = Math.max(0, r[l + 1] / 255 - e), i[l + 2] = Math.max(0, r[l + 2] / 255 - e), i[l + 3] = t;
	}
	return {
		width: e,
		height: o,
		data: i
	};
}
function cx(t) {
	const n = a(t) ?? [
		255,
		255,
		255
	];
	return [
		n[0] / 255,
		n[1] / 255,
		n[2] / 255
	];
}
function hx(t) {
	const n = t.segments, e = [];
	for (let o = n.length - 1; o >= 0; o--) {
		const r = n[o], s = o > 0 ? n[o - 1] : {
			x: t.x0,
			y: t.y0
		};
		switch (r.type) {
			case "L":
				e.push({
					type: "L",
					x: s.x,
					y: s.y
				});
				break;
			case "Q":
				e.push({
					type: "Q",
					x1: r.x1,
					y1: r.y1,
					x: s.x,
					y: s.y
				});
				break;
			case "C":
				e.push({
					type: "C",
					x1: r.x2,
					y1: r.y2,
					x2: r.x1,
					y2: r.y1,
					x: s.x,
					y: s.y
				});
				break;
			case "A": e.push({
				type: "A",
				rx: r.rx,
				ry: r.ry,
				rotation: r.rotation,
				largeArc: r.largeArc,
				sweep: !r.sweep,
				x: s.x,
				y: s.y
			});
		}
	}
	return e;
}
function fx(t, n) {
	const e = [];
	for (let o = 0; o < t.edges.length; o++) {
		const r = n[t.edges[o]], s = t.reversed[o];
		if (0 === o) if (s) {
			const t = r.segments[r.segments.length - 1];
			e.push({
				type: "M",
				x: t?.x ?? r.x0,
				y: t?.y ?? r.y0
			});
		} else e.push({
			type: "M",
			x: r.x0,
			y: r.y0
		});
		for (const t of s ? hx(r) : r.segments) e.push(t);
	}
	return e.push({ type: "Z" }), e;
}
function ux(t, n, e) {
	switch (t.kind) {
		case "circle": return {
			kind: "circle",
			cx: t.cx * n + e,
			cy: t.cy * n + e,
			r: t.r * n
		};
		case "ellipse": return {
			...t,
			cx: t.cx * n + e,
			cy: t.cy * n + e,
			rx: t.rx * n,
			ry: t.ry * n
		};
		case "rect": return {
			kind: "rect",
			x: t.x * n + e,
			y: t.y * n + e,
			width: t.width * n,
			height: t.height * n
		};
		case "rrect": return {
			...t,
			x: t.x * n + e,
			y: t.y * n + e,
			width: t.width * n,
			height: t.height * n,
			r: t.r * n
		};
		case "polygon": return {
			kind: "polygon",
			points: t.points.map((t) => ({
				x: t.x * n + e,
				y: t.y * n + e
			}))
		};
	}
}
function dx(t, n) {
	if (1 !== t.edges.length) return null;
	const e = n[t.edges[0]].primitive;
	return void 0 === e ? null : function(t) {
		switch (t.kind) {
			case "circle": return {
				kind: "circle",
				cx: t.cx,
				cy: t.cy,
				r: t.r
			};
			case "ellipse": {
				const n = 180 * t.rotation / Math.PI;
				return {
					kind: "ellipse",
					cx: t.cx,
					cy: t.cy,
					rx: t.rx,
					ry: t.ry,
					...0 !== n ? { angle: n } : {}
				};
			}
			case "rect": {
				const n = t.rotation / (Math.PI / 2), e = Math.round(n);
				if (Math.abs(n - e) > 1e-9) return null;
				const [o, r] = e % 2 == 0 ? [t.w, t.h] : [t.h, t.w], s = {
					x: t.cx - o / 2,
					y: t.cy - r / 2,
					width: o,
					height: r
				};
				return t.r > 0 ? {
					kind: "rrect",
					...s,
					r: t.r
				} : {
					kind: "rect",
					...s
				};
			}
		}
	}(e);
}
function yx(t, n, e) {
	const o = dx(t, e), r = null === o ? null : dx(n, e);
	return null === o || null === r ? null : BM(o, r);
}
function px(t, n, e) {
	const o = Mx(t, n, e), r = .25 * e, s = /* @__PURE__ */ new Map(), i = (t) => {
		const n = t.length >> 1;
		if (n <= 3) {
			const e = [];
			for (let o = 1; o < n; o++) e.push({
				type: "L",
				x: t[2 * o],
				y: t[2 * o + 1]
			});
			return e;
		}
		const a = function(t) {
			const n = new Uint16Array(t.buffer, t.byteOffset, 4 * t.length);
			let e = "";
			for (let o = 0; o < n.length; o += 4096) e += String.fromCharCode(...n.subarray(o, o + 4096));
			return e;
		}(t), l = s.get(a);
		if (void 0 !== l) return l.slice();
		const c = function(t, n, e) {
			return vg(t, n, !1, e, { postFit: Dm });
		}(t, new Float64Array(n).fill(r), o).segments, h = n >> 1, f = function(t, n, e) {
			const o = t.length >> 1, r = Sx({
				x0: t[0],
				y0: t[1],
				segments: [...n],
				closed: !1,
				params: 0,
				chi2: 0
			}, e / 2).points, s = r.length >> 1;
			if (s < 2) return o < 2;
			const i = Math.max(8, Math.ceil(.15 * s)), a = (n, o, i) => {
				const a = t[2 * n], l = t[2 * n + 1];
				for (let t = Math.max(0, o); t < Math.min(s - 1, i); t++) {
					const n = r[2 * t], o = r[2 * t + 1], s = r[2 * t + 2] - n, i = r[2 * t + 3] - o, c = s * s + i * i, h = c > 0 ? Math.max(0, Math.min(1, ((a - n) * s + (l - o) * i) / c)) : 0;
					if (Math.hypot(a - n - h * s, l - o - h * i) <= e) return !0;
				}
				return !1;
			};
			for (let l = 0; l < o; l++) {
				const t = Math.round(l / Math.max(1, o - 1) * (s - 1));
				if (!a(l, t - i, t + i) && !a(l, 0, s - 1)) return !1;
			}
			return !0;
		}(t, c, e) ? c : [...i(t.subarray(0, 2 * (h + 1))), ...i(t.subarray(2 * h))];
		return s.set(a, f.slice()), f;
	};
	return i;
}
function gx(t) {
	const n = function(t) {
		const { width: n, height: e, ids: o } = t, r = (n + 1) * (e + 1), { segs: s, count: i } = function(t, n, e) {
			const o = new cd(4 * (2 * t.face.length + 2 * n + 2 * e)), { x0: r, x1: s, face: i, start: a, sameAsAbove: l } = t;
			if (n > 0 && e > 0) {
				for (let t = 0; t < e; t++) {
					const e = a[t], s = a[t + 1];
					o.pushSegment(hd(0, t, n), hd(0, t + 1, n), i[e], -1);
					for (let a = e + 1; a < s; a++) o.pushSegment(hd(r[a], t, n), hd(r[a], t + 1, n), i[a], i[a - 1]);
					o.pushSegment(hd(n, t, n), hd(n, t + 1, n), -1, i[s - 1]);
				}
				for (let t = a[0]; t < a[1]; t++) for (let e = r[t]; e < s[t]; e++) o.pushSegment(hd(e, 0, n), hd(e + 1, 0, n), -1, i[t]);
				for (let t = 1; t < e; t++) {
					if (l[t]) continue;
					let e = a[t - 1], c = a[t];
					const h = a[t], f = a[t + 1];
					for (; e < h && c < f;) {
						const a = Math.max(r[e], r[c]), l = Math.min(s[e], s[c]);
						if (l > a && i[e] !== i[c]) for (let r = a; r < l; r++) o.pushSegment(hd(r, t, n), hd(r + 1, t, n), i[e], i[c]);
						s[e] <= s[c] ? e++ : c++;
					}
				}
				for (let t = a[e - 1]; t < a[e]; t++) for (let a = r[t]; a < s[t]; a++) o.pushSegment(hd(a, e, n), hd(a + 1, e, n), i[t], -1);
			}
			return {
				segs: o.data,
				count: o.length >> 2
			};
		}(function(t, n, e) {
			let o = 0;
			if (n > 0) for (let h = 0; h < e; h++) {
				const e = h * n;
				o++;
				for (let r = 1; r < n; r++) t[e + r] !== t[e + r - 1] && o++;
			}
			const r = new Int32Array(o), s = new Int32Array(o), i = new Int32Array(o), a = new Int32Array(e + 1), l = new Uint8Array(e);
			let c = 0;
			for (let h = 0; h < e; h++) {
				const e = h * n;
				a[h] = c;
				let o = 0;
				for (; o < n;) {
					const a = t[e + o], l = o;
					for (o++; o < n && t[e + o] === a;) o++;
					r[c] = l, s[c] = o, i[c] = a, c++;
				}
				if (h > 0) {
					const t = a[h - 1], n = c - a[h];
					let e = n === a[h] - t;
					for (let o = 0; e && o < n; o++) e = s[t + o] === s[a[h] + o] && i[t + o] === i[a[h] + o];
					l[h] = e ? 1 : 0;
				}
			}
			return a[e] = c, {
				x0: r,
				x1: s,
				face: i,
				start: a,
				sameAsAbove: l
			};
		}(o, n, e), n, e);
		(function(t, n, e, o, r) {
			const s = (o + 1) * (r + 1), i = ud(t, n);
			for (let a = 0; a < i.count; a++) {
				const n = i.start[a];
				if (i.start[a + 1] - n !== 4) continue;
				const l = i.nodes[a], c = l % (o + 1), h = (l - c) / (o + 1), f = fd(e, o, r, c - 1, h - 1), u = fd(e, o, r, c, h - 1), d = fd(e, o, r, c - 1, h);
				if (f === fd(e, o, r, c, h) == (u === d)) continue;
				let y = -1, p = -1, g = -1;
				for (let e = n; e < n + 4; e++) {
					const n = i.list[e], r = t[4 * n], a = (r === l ? t[4 * n + 1] : r) % s, f = a % (o + 1), u = (a - f) / (o + 1);
					u === h && f > c ? p = n : u === h && f < c ? y = n : f === c && u > h && (g = n);
				}
				const m = u === d ? p : y;
				if (!(m < 0 || g < 0)) for (const e of [m, g]) t[4 * e] === l ? t[4 * e] += s : t[4 * e + 1] += s;
			}
		})(s, i, o, n, e);
		const a = ud(s, i), l = new Uint8Array(i), c = new yd();
		(function(t, n, e, o) {
			for (let r = 0; r < n.count; r++) {
				if (!dd(n, r)) continue;
				const s = n.nodes[r];
				for (let i = n.start[r]; i < n.start[r + 1]; i++) {
					const a = n.list[i];
					if (e[a]) continue;
					o.ids.push(s);
					const l = t[4 * a] === s, c = l ? t[4 * a + 2] : t[4 * a + 3], h = l ? t[4 * a + 3] : t[4 * a + 2];
					let f = a, u = s, d = r;
					for (;;) {
						e[f] = 1;
						const r = t[4 * f] === u, s = r ? t[4 * f + 1] : t[4 * f];
						if (o.ids.push(s), u = s, d = n.nodeOf[2 * f + (r ? 1 : 0)], dd(n, d)) break;
						let i = -1;
						for (let t = n.start[d]; t < n.start[d + 1]; t++) {
							const o = n.list[t];
							if (o !== f && !e[o]) {
								i = o;
								break;
							}
						}
						if (i < 0) break;
						f = i;
					}
					o.finish(c, h, r, d);
				}
			}
		})(s, a, l, c), function(t, n, e, o, r) {
			for (let s = 0; s < n; s++) {
				if (o[s]) continue;
				const n = t[4 * s], i = r.ids.length;
				r.ids.push(n);
				let a = s, l = n;
				for (;;) {
					o[a] = 1;
					const s = t[4 * a] === l, i = s ? t[4 * a + 1] : t[4 * a];
					if (i === n) break;
					r.ids.push(i);
					const c = e.nodeOf[2 * a + (s ? 1 : 0)];
					let h = -1;
					for (let t = e.start[c]; t < e.start[c + 1]; t++) {
						const n = e.list[t];
						if (n !== a && !o[n]) {
							h = n;
							break;
						}
					}
					if (h < 0) break;
					a = h, l = i;
				}
				r.ids.length - i >= 3 ? r.finish(t[4 * s + 2], t[4 * s + 3], -1, -1) : r.discard();
			}
		}(s, i, a, l, c);
		const { ids: h, offset: f, left: u, right: d, from: y, to: p } = c, g = h.data, m = c.count, M = new Int32Array(a.count).fill(-1);
		for (let A = 0; A < m; A++) y.data[A] < 0 || (M[y.data[A]] = 0, M[p.data[A]] = 0);
		const x = [];
		for (let A = 0; A < a.count; A++) {
			if (M[A] < 0) continue;
			M[A] = x.length;
			const t = a.nodes[A] % r, e = t % (n + 1);
			x.push({
				x: e,
				y: (t - e) / (n + 1),
				ends: []
			});
		}
		const w = [], b = new Int32Array(4 * x.length).fill(-1);
		for (let A = 0; A < m; A++) {
			const t = f.data[A], o = f.data[A + 1] - t, s = new Float64Array(2 * o), i = new Uint8Array(o);
			for (let h = 0; h < o; h++) {
				const o = g[t + h] % r, a = o % (n + 1), l = (o - a) / (n + 1);
				s[2 * h] = a, s[2 * h + 1] = l, 0 !== a && a !== n && 0 !== l && l !== e || (i[h] = 1);
			}
			const a = y.data[A] < 0;
			let l = -1, c = -1;
			if (!a) {
				l = M[y.data[A]], c = M[p.data[A]], i[0] = 1, i[o - 1] = 1;
				const t = 2 * o;
				b[4 * l + pd(s[2] - s[0], s[3] - s[1])] = 2 * A, b[4 * c + pd(s[t - 4] - s[t - 2], s[t - 3] - s[t - 1])] = 2 * A + 1;
			}
			w.push({
				points: s,
				sigma: new Float64Array(o).fill(.5),
				fixed: i,
				left: u.data[A],
				right: d.data[A],
				start: l,
				end: c,
				closed: a
			});
		}
		for (let A = 0; A < x.length; A++) for (let t = 0; t < 4; t++) b[4 * A + t] >= 0 && x[A].ends.push(b[4 * A + t]);
		return {
			width: n,
			height: e,
			faces: t,
			edges: w,
			nodes: x
		};
	}(function(t) {
		const { width: n, height: e, data: o } = t, r = n * e;
		let s = 0;
		if (n > 0) for (let p = 0; p < e; p++) {
			const t = p * n;
			s++;
			for (let e = 1; e < n; e++) o[t + e] !== o[t + e - 1] && s++;
		}
		const i = new Int32Array(s), a = new Int32Array(s);
		let l = 0, c = 0, h = 0;
		for (let p = 0; p < e; p++) {
			const t = p * n, e = t - n, r = l;
			let s = c, f = 0;
			for (; f < n;) {
				const r = o[t + f], c = f;
				for (f++; f < n && o[t + f] === r;) f++;
				for (i[l] = t + c, a[l] = l; s < h && i[s + 1] - e <= c;) s++;
				for (let t = s; t < h && i[t] - e < f; t++) {
					if (o[i[t]] !== r) continue;
					const n = ld(a, l), e = ld(a, t);
					n < e ? a[e] = n : e < n && (a[n] = e);
				}
				l++;
			}
			c = r, h = l;
		}
		let f = 0;
		for (let p = 0; p < s; p++) a[p] = a[p] === p ? f++ : a[a[p]];
		const u = new Int32Array(r), d = new Int32Array(f), y = new Uint32Array(f);
		for (let p = 0; p < s; p++) {
			const t = a[p], n = i[p], e = p + 1 < s ? i[p + 1] : r;
			u.fill(t, n, e), y[t] += e - n, d[t] = o[n];
		}
		return {
			width: n,
			height: e,
			ids: u,
			count: f,
			label: d,
			area: y
		};
	}(t)), e = xd(n);
	return {
		map: n,
		rings: e,
		nesting: wd(n, e)
	};
}
const mx = .1;
function Mx(t, n, e) {
	const o = function(t, n = .1, e = 2) {
		return {
			tau: e,
			lambda: Math.log(Math.max(Math.E, t / Math.max(n, 1e-300)))
		};
	}(Math.max(t, n), mx * e);
	return {
		tau: o.tau,
		lambda: o.lambda * e
	};
}
async function xx(t) {
	const n = gx(t.labels), { map: e } = n;
	t.onStage?.("lattice", e);
	const o = lx(t.image, t.alpha), r = function(t, n) {
		const e = n.map((t) => {
			if (t.gradient) {
				const n = t.gradient, e = void 0 !== t.under ? cx(t.under) : null, o = (t, o, r) => {
					if (function(t, n, e, o) {
						let r;
						if ("linear" === t.kind) {
							const o = t.x2 - t.x1, s = t.y2 - t.y1, i = o * o + s * s;
							r = i > 0 ? ((n - t.x1) * o + (e - t.y1) * s) / i : 0;
						} else if (t.r <= 0) r = 0;
						else if (void 0 === t.aspect || 1 === t.aspect) r = Math.hypot(n - t.cx, e - t.cy) / t.r;
						else {
							const o = Math.cos(t.angle ?? 0), s = Math.sin(t.angle ?? 0), i = n - t.cx, a = e - t.cy;
							r = Math.hypot(i * o + a * s, (a * o - i * s) * t.aspect) / t.r;
						}
						const s = t.stops;
						let i = s[0], a = s[s.length - 1], l = 0;
						if (r <= i.offset) a = i;
						else if (r >= a.offset) i = a;
						else for (let d = 1; d < s.length; d++) if (r <= s[d].offset) {
							i = s[d - 1], a = s[d];
							const t = a.offset - i.offset;
							l = t > 0 ? (r - i.offset) / t : 0;
							break;
						}
						const c = cx(i.color), h = cx(a.color), f = i.opacity ?? 1, u = f + ((a.opacity ?? 1) - f) * l;
						o[0] = (c[0] + (h[0] - c[0]) * l) * u, o[1] = (c[1] + (h[1] - c[1]) * l) * u, o[2] = (c[2] + (h[2] - c[2]) * l) * u, o[3] = u;
					}(n, t, o, r), null !== e) {
						const t = 1 - r[3];
						r[0] += e[0] * t, r[1] += e[1] * t, r[2] += e[2] * t, r[3] = 1;
					}
				}, [r, s, i] = cx(t.hex);
				return {
					r,
					g: s,
					b: i,
					a: 1,
					at: o
				};
			}
			if (void 0 !== t.opacity && void 0 !== t.ink) {
				const [n, e, o] = cx(t.ink);
				return {
					r: n * t.opacity,
					g: e * t.opacity,
					b: o * t.opacity,
					a: t.opacity
				};
			}
			const [n, e, o] = cx(t.hex);
			return {
				r: n,
				g: e,
				b: o,
				a: 1
			};
		}), o = {
			r: 0,
			g: 0,
			b: 0,
			a: 0
		}, r = new Array(t.length);
		for (let s = 0; s < t.length; s++) {
			const n = t[s];
			r[s] = n >= 0 && n < e.length ? e[n] : o;
		}
		return r;
	}(e.faces.label, t.paints), s = t.scale ?? 1, i = s > 1 && void 0 !== t.source ? {
		image: lx(t.source.image, t.source.alpha),
		scale: s
	} : void 0;
	if (xl(e, o, r, void 0 !== t.sigmaNoise ? { sigmaNoise: t.sigmaNoise } : {}), t.onStage?.("subpixel", e), function(t) {
		const { edges: n, nodes: e } = t, o = e.map(() => []);
		for (let r = 0; r < n.length; r++) {
			const t = n[r];
			t.closed || t.points.length < 4 || (o[t.start].push(2 * r), o[t.end].push(2 * r + 1));
		}
		for (let r = 0; r < e.length; r++) {
			const s = o[r];
			if (s.length < 2) continue;
			const i = e[r], a = i.x, l = i.y, c = [];
			for (const t of s) {
				const e = Pd(n[t >> 1], !(1 & t), a, l);
				null !== e && c.push(e);
			}
			const h = Ud(c, a, l), f = null === h ? null : Bd(t, a, l, h);
			let u = null;
			if (null === f) {
				const n = zd(t, s, a, l);
				u = null === n ? null : Bd(t, a, l, n);
			}
			const d = u ?? f ?? {
				x: a,
				y: l,
				sigma: .5
			};
			null !== u && Ed(t, s, a, l, d.x, d.y);
			for (const t of s) {
				const e = n[t >> 1], o = 1 & t ? (e.points.length >> 1) - 1 : 0;
				e.points[2 * o] = d.x, e.points[2 * o + 1] = d.y, e.sigma[o] = d.sigma;
			}
			i.x = d.x, i.y = d.y;
		}
		cl(t);
	}(e), t.onStage?.("junctions", e), function(t, n, e, o = {}) {
		const r = o.source;
		if (void 0 === r || 1 === r.scale) return sp(t, n, e, o, 1);
		const s = r.scale;
		if (!(Number.isInteger(s) && s > 1) || r.image.width * s !== t.width || r.image.height * s !== t.height) throw new Error("solveBoundaries: the source is not the map divided by its scale");
		const i = function(t, n) {
			return {
				width: t.width * n,
				height: t.height * n,
				faces: t.faces,
				edges: t.edges.map((t) => ({
					...t,
					points: t.points.map((t) => t * n)
				})),
				nodes: t.nodes.map((t) => ({
					x: t.x * n,
					y: t.y * n,
					ends: t.ends
				}))
			};
		}(t, 1 / s), a = e.map((t) => {
			const n = t.at;
			return void 0 === n ? t : {
				r: t.r,
				g: t.g,
				b: t.b,
				a: t.a,
				at: (t, e, o) => n(t * s, e * s, o)
			};
		}), l = sp(i, r.image, a, o, s);
		if ("solved" !== l.outcome) return l;
		for (let c = 0; c < t.edges.length; c++) {
			const n = i.edges[c].points, e = t.edges[c].points;
			for (let t = 0; t < e.length; t++) e[t] = n[t] * s;
		}
		for (let c = 0; c < t.nodes.length; c++) t.nodes[c].x = i.nodes[c].x * s, t.nodes[c].y = i.nodes[c].y * s;
		cl(t);
	}(e, o, r, {
		...void 0 !== i ? { source: i } : {},
		...void 0 !== t.solveKernel ? { kernel: t.solveKernel } : {}
	}), t.onStage?.("solve", e), 1 !== s) for (const h of e.edges) h.sigma = h.sigma.map((t) => t * s);
	const a = Mx(e.width, e.height, s), l = t.fitEdges ? await t.fitEdges(e, a) : function(t, n, e = {}) {
		const o = e.lambdaScales;
		return t.edges.map((e, r) => function(t, n, e, o = {}) {
			return Xm(Hm(t, n), t, e, o);
		}(t, r, n, { lambdaScale: o ? o[r] : 1 }));
	}(e, a);
	t.onStage?.("fit", e, l);
	const { fits: c } = function(t, n, e, o) {
		if (e.length !== t.edges.length) throw new Error("one fit per edge of the map");
		const r = n.flat(), s = e.length, i = e.slice(), a = e.slice(), l = i.map(Ey), c = l.slice(), h = new Array(s), f = Int32Array.from(t.edges, (t) => Math.max(t.points.length >> 1, 2)), u = Array.from({ length: s }, () => []), d = new Int32Array(s), y = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), g = (n) => {
			let e = h[n];
			if (!e) {
				const o = t.edges[n];
				e = ig(o.closed ? o.points : Km(t, o), o.sigma, o.closed), h[n] = e;
			}
			return e;
		}, m = {
			refits: 0,
			pinned: 0,
			halved: 0,
			rounds: 0,
			edges: [],
			crossing: 0
		};
		let M;
		for (let I = 0; I < 10; I++) {
			const t = Jy(r, l, {
				changed: M,
				limit: 32
			}), n = /* @__PURE__ */ new Map();
			for (const o of t) {
				if (f[o.edge] <= 1) continue;
				const t = n.get(o.edge);
				t ? t[t.length - 1].segment !== o.segment && t.push(o) : n.set(o.edge, [o]);
			}
			if (0 === n.size) break;
			const e = [...n.keys()].toSorted((t, n) => t - n);
			m.rounds++;
			const s = /* @__PURE__ */ new Map();
			for (const o of e) {
				if (d[o] >= 4) continue;
				const t = u[o].slice();
				Gm(i[o], g(o), n.get(o) ?? [], t) > 0 && (y.set(o, t), s.set(o, t));
			}
			for (const r of e) {
				const t = g(r), n = Zm(t, o, Math.max(f[r] >> 1, 1), u[r]), e = s.get(r), a = e ? Zm(t, o, f[r], e) : null;
				let c;
				!e || !a || n.cost < a.cost ? (c = n, f[r] = Math.max(f[r] >> 1, 1), m.halved++) : (c = a, u[r] = e, d[r]++, m.pinned++), i[r] = Fg(t, c), l[r] = Ey(i[r]), p.set(r, c.vertices), m.refits++;
			}
			M = new Set(e);
		}
		if (0 === p.size) return {
			fits: i,
			report: m
		};
		const x = /* @__PURE__ */ new Map();
		for (const I of p.keys()) x.set(I, []);
		r.forEach((t, n) => {
			for (const e of new Set(t.edges)) x.get(e)?.push(n);
		});
		const w = [...p.keys()].toSorted((t, n) => t - n), b = /* @__PURE__ */ new Set();
		let A = 0;
		const k = w.toSorted((t, n) => i[t].segments.length - i[n].segments.length || t - n);
		for (const I of k) {
			const t = i[I].segments.length;
			t <= 96 && A + t <= 384 && (A += t, b.add(I));
		}
		const v = (t) => (x.get(t) ?? []).every((n) => 0 === Vy(r[n], l, {
			touching: t,
			limit: 1
		}).length);
		for (const I of w) {
			const t = i[I], n = l[I], e = t.segments.length;
			if (e > 32 && e > 4 * Math.max(a[I].segments.length, 1)) {
				i[I] = a[I], l[I] = c[I], m.edges.push({
					edge: I,
					kept: "exploded",
					pinned: d[I],
					cap: f[I],
					pins: []
				});
				continue;
			}
			const r = g(I), s = p.get(I) ?? [], h = y.get(I) ?? u[I], M = h.length > 0 && f[I] < Math.max(ag(r), 2), x = [
				["full", () => a[I]],
				["pins", () => M ? Fg(r, Zm(r, o, 1 / 0, h)) : null],
				["smoothed", () => {
					if (!b.has(I)) return null;
					const n = Dm({
						x0: (e = t).x0,
						y0: e.y0,
						segments: e.segments.slice(),
						closed: e.closed
					}, r, s, o, null);
					var e;
					return Qm(n, t) ? null : Fg(r, {
						path: n,
						vertices: s
					});
				}]
			];
			let w = "refit";
			for (const [o, a] of x) {
				const e = a();
				if (e) {
					if (i[I] = e, l[I] = "full" === o ? c[I] : Ey(e), v(I)) {
						w = o;
						break;
					}
					i[I] = t, l[I] = n;
				}
			}
			const A = "pins" === w ? h : "refit" === w ? u[I] : [];
			m.edges.push({
				edge: I,
				kept: w,
				pinned: d[I],
				cap: f[I],
				pins: A
			});
		}
		const F = /* @__PURE__ */ new Set();
		for (const I of w) for (const t of x.get(I) ?? []) F.add(t);
		for (const I of F) Vy(r[I], l, { limit: 1 }).length > 0 && m.crossing++;
		return {
			fits: i,
			report: m
		};
	}(e, n.rings, l, a);
	return t.onStage?.("repair", e, c), {
		geo: n,
		fits: c
	};
}
function wx(t) {
	let n = 0;
	for (let e = 0, o = t.length - 2; e < t.length; o = e, e += 2) n += t[o] * t[e + 1] - t[e] * t[o + 1];
	return n;
}
function bx(t, n, e) {
	const { edges: o, faces: r } = t.map;
	for (let s = 0; s < n.edges.length; s++) {
		const t = o[n.edges[s]], i = n.reversed[s] ? t.left : t.right;
		if (i < 0) continue;
		const a = r.label[i];
		if (a < 0 || void 0 !== e && e(a)) return !0;
	}
	return !1;
}
function Ax(t, n, e) {
	let o = !1;
	for (let r = 0, s = e.length - 2; r < e.length; s = r, r += 2) {
		const i = e[r + 1], a = e[s + 1];
		i > n != a > n && t < (e[s] - e[r]) * (n - i) / (a - i) + e[r] && (o = !o);
	}
	return o;
}
function kx(t) {
	return Math.abs(function(t) {
		let n = 0, e = 0, o = 0, r = 0, s = 0;
		for (const i of t) switch (i.type) {
			case "M":
				e = r = i.x, o = s = i.y;
				break;
			case "Z":
				n += e * s - r * o, e = r, o = s;
				break;
			case "L":
				n += e * i.y - i.x * o, e = i.x, o = i.y;
				break;
			case "Q":
			case "C": {
				const t = "Q" === i.type ? [
					e,
					i.x1,
					i.x
				] : [
					e,
					i.x1,
					i.x2,
					i.x
				], r = "Q" === i.type ? [
					o,
					i.y1,
					i.y
				] : [
					o,
					i.y1,
					i.y2,
					i.y
				], s = t.length - 1;
				for (let e = 0; e < 3; e++) {
					const o = vx[e];
					let i = t.slice(), a = r.slice(), l = 0, c = 0;
					for (let t = s; t > 0; t--) {
						1 === t && (l = s * (i[1] - i[0]), c = s * (a[1] - a[0]));
						for (let n = 0; n < t; n++) i[n] += (i[n + 1] - i[n]) * o, a[n] += (a[n + 1] - a[n]) * o;
						i = i.slice(0, t), a = a.slice(0, t);
					}
					n += Fx[e] * (i[0] * c - a[0] * l);
				}
				e = i.x, o = i.y;
				break;
			}
			case "A": {
				const t = v(e, o, i);
				if (null === t) n += e * i.y - i.x * o;
				else {
					const e = Math.cos(t.phi), o = Math.sin(t.phi), r = 32, s = t.dTheta / r;
					for (let i = 0; i <= r; i++) {
						const a = t.theta1 + i * s, l = t.rx * Math.cos(a), c = t.ry * Math.sin(a), h = t.cx + e * l - o * c, f = t.cy + o * l + e * c, u = -e * t.rx * Math.sin(a) - o * t.ry * Math.cos(a);
						n += (0 === i || i === r ? 1 : i % 2 == 1 ? 4 : 2) * s / 3 * (h * (-o * t.rx * Math.sin(a) + e * t.ry * Math.cos(a)) - f * u);
					}
				}
				e = i.x, o = i.y;
				break;
			}
		}
		return n / 2;
	}(t)) >= 1e-6;
}
const vx = [
	.5 - Math.sqrt(15) / 10,
	.5,
	.5 + Math.sqrt(15) / 10
], Fx = [
	5 / 18,
	8 / 18,
	5 / 18
];
function Ix(t) {
	const n = t.filter((t) => kx(t.commands)), e = n.map((t) => wx(t.poly)), o = [];
	for (let i = 0; i < n.length; i++) e[i] < 0 && o.push(i);
	const r = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
	for (const i of o) r.set(i, [...n[i].commands]), s.set(i, []);
	for (let i = 0; i < n.length; i++) {
		if (e[i] < 0) continue;
		const t = n[i].poly[0], a = n[i].poly[1];
		let l = -1;
		for (const r of o) Ax(t, a, n[r].poly) && (l < 0 || -e[r] < -e[l]) && (l = r);
		if (!(l < 0)) {
			for (const t of n[i].commands) r.get(l)?.push(t);
			s.get(l)?.push(i);
		}
	}
	return o.map((t) => {
		const e = s.get(t), o = n[t].primitive, i = 1 === e.length ? n[e[0]].primitive : null;
		return {
			commands: r.get(t),
			primitive: 0 === e.length ? o : null,
			stroked: null !== o && null !== i ? BM(o, i) : null
		};
	});
}
function Nx(t, n, e) {
	const o = Math.floor(n), r = Math.floor(e);
	return o < 0 || r < 0 || o >= t.width || r >= t.height ? -1 : t.faceIds[r * t.width + o];
}
function Sx(t, n) {
	const e = [t.x0, t.y0], o = new Int32Array(t.segments.length);
	let r = t.x0, s = t.y0;
	for (let i = 0; i < t.segments.length; i++) {
		const a = t.segments[i];
		if ("M" !== a.type && "Z" !== a.type) {
			if ("C" === a.type || "Q" === a.type) {
				const t = "C" === a.type ? a.x1 : r + 2 / 3 * (a.x1 - r), o = "C" === a.type ? a.y1 : s + 2 / 3 * (a.y1 - s), i = "C" === a.type ? a.x2 : a.x + 2 / 3 * (a.x1 - a.x), l = "C" === a.type ? a.y2 : a.y + 2 / 3 * (a.y1 - a.y), c = Math.hypot(t - r, o - s) + Math.hypot(i - t, l - o) + Math.hypot(a.x - i, a.y - l), h = Math.max(1, Math.ceil(c / n));
				for (let n = 1; n < h; n++) {
					const c = n / h, f = 1 - c;
					e.push(f * f * f * r + 3 * f * f * c * t + 3 * f * c * c * i + c * c * c * a.x, f * f * f * s + 3 * f * f * c * o + 3 * f * c * c * l + c * c * c * a.y);
				}
			} else if ("A" === a.type) {
				const t = v(r, s, a);
				if (null !== t) {
					const o = Math.max(1, Math.ceil(Math.abs(t.dTheta) * Math.max(t.rx, t.ry) / n)), r = Math.cos(t.phi), s = Math.sin(t.phi);
					for (let n = 1; n < o; n++) {
						const i = t.theta1 + t.dTheta * n / o, a = t.rx * Math.cos(i), l = t.ry * Math.sin(i);
						e.push(t.cx + r * a - s * l, t.cy + s * a + r * l);
					}
				}
			} else {
				const t = Math.max(1, Math.ceil(Math.hypot(a.x - r, a.y - s) / n));
				for (let n = 1; n < t; n++) e.push(r + (a.x - r) * n / t, s + (a.y - s) * n / t);
			}
			e.push(a.x, a.y), o[i] = e.length / 2 - 1, r = a.x, s = a.y;
		} else o[i] = e.length / 2 - 1;
	}
	return t.closed && e.length > 2 && (e.length -= 2), {
		points: Float64Array.from(e),
		ends: o
	};
}
function Px(t, n, e, o, r) {
	const s = t.points.length >> 1, i = Float64Array.from(t.points), a = new Float64Array(s);
	for (let b = 1; b < s; b++) a[b] = a[b - 1] + Math.hypot(i[2 * b] - i[2 * b - 2], i[2 * b + 1] - i[2 * b - 1]);
	const l = t.closed ? a[s - 1] + Math.hypot(i[0] - i[2 * s - 2], i[1] - i[2 * s - 1]) : 0, c = new Float64Array(2 * s), h = new Uint8Array(s), f = 2 * r.distance, u = t.closed ? s - 1 >> 1 : s, d = (t) => {
		const n = t + 1 < s ? t + 1 : 0;
		return Math.hypot(i[2 * n] - i[2 * t], i[2 * n + 1] - i[2 * t + 1]);
	}, y = r.distance + .5;
	for (let b = 0; b < s; b++) {
		let e = b, o = 0;
		for (let n = 0; n < u && o < f && (t.closed || 0 !== e); n++) {
			const t = 0 === e ? s - 1 : e - 1;
			o += d(t), e = t;
		}
		let a = b, l = 0;
		for (let n = 0; n < u && l < f && (t.closed || a !== s - 1); n++) l += d(a), a = a + 1 < s ? a + 1 : 0;
		const p = i[2 * a] - i[2 * e], g = i[2 * a + 1] - i[2 * e + 1], m = Math.hypot(p, g);
		if (0 === m) {
			h[b] = 1;
			continue;
		}
		const M = g / m, x = -p / m;
		c[2 * b] = M, c[2 * b + 1] = x;
		const w = i[2 * b], A = i[2 * b + 1];
		Nx(r, w + r.distance * M, A + r.distance * x) === n && Nx(r, w + y * M, A + y * x) === n || (h[b] = 1);
	}
	const p = new Float64Array(s).fill(1 / 0), g = t.closed ? 2 : 1;
	let m = -1 / 0;
	for (let b = 0; b < g * s; b++) {
		const t = b % s, n = a[t] + Math.floor(b / s) * l;
		h[t] && (m = n), p[t] = Math.min(p[t], n - m);
	}
	let M = 1 / 0;
	for (let b = g * s - 1; b >= 0; b--) {
		const t = b % s, n = a[t] + Math.floor(b / s) * l;
		h[t] && (M = n), p[t] = Math.min(p[t], M - n);
	}
	const x = a[s - 1], w = new Float64Array(2 * s);
	for (let b = 0; b < s; b++) {
		let n = 1 / 0;
		!t.closed && e && (n = a[b]), !t.closed && o && (n = Math.min(n, x - a[b]));
		const s = r.distance * Math.min(1, p[b] / Math.max(r.distance, 1e-9), n / r.ramp);
		w[2 * b] = i[2 * b] + s * c[2 * b], w[2 * b + 1] = i[2 * b + 1] + s * c[2 * b + 1];
	}
	return w;
}
const Cx = 10 * Math.PI / 180;
function Ux(t, n, e) {
	switch (e.type) {
		case "C": {
			const [o, r] = e.x1 !== t || e.y1 !== n ? [e.x1, e.y1] : [e.x2, e.y2], [s, i] = e.x2 !== e.x || e.y2 !== e.y ? [e.x2, e.y2] : [e.x1, e.y1];
			return [
				o - t,
				r - n,
				e.x - s,
				e.y - i
			];
		}
		case "Q": return [
			e.x1 - t,
			e.y1 - n,
			e.x - e.x1,
			e.y - e.y1
		];
		case "A": {
			const o = v(t, n, e);
			if (null !== o && 0 !== o.dTheta) {
				const t = (t) => {
					const n = -o.rx * Math.sin(t) * Math.sign(o.dTheta), e = o.ry * Math.cos(t) * Math.sign(o.dTheta);
					return [Math.cos(o.phi) * n - Math.sin(o.phi) * e, Math.sin(o.phi) * n + Math.cos(o.phi) * e];
				};
				return [...t(o.theta1), ...t(o.theta1 + o.dTheta)];
			}
			return [
				e.x - t,
				e.y - n,
				e.x - t,
				e.y - n
			];
		}
		case "L": return [
			e.x - t,
			e.y - n,
			e.x - t,
			e.y - n
		];
		default: return [
			0,
			0,
			0,
			0
		];
	}
}
function Lx(t) {
	const n = t.segments, e = new Float64Array(4 * n.length);
	let o = t.x0, r = t.y0;
	for (let i = 0; i < n.length; i++) {
		const t = n[i];
		e.set(Ux(o, r, t), 4 * i), "Z" !== t.type && (o = t.x, r = t.y);
	}
	const s = new Float64Array(n.length);
	for (let i = 0; i + 1 < n.length; i++) {
		const t = e[4 * i + 2], n = e[4 * i + 3], o = e[4 * i + 4], r = e[4 * i + 5];
		s[i] = Math.abs(Math.atan2(t * r - n * o, t * o + n * r));
	}
	return s;
}
function Rx(t, n, e, o, r) {
	const s = n.edges.length, i = n.edges.map((e, o) => n.reversed[o] ? t.edges[e].right : t.edges[e].left), a = i.map((e, r) => {
		const s = t.edges[n.edges[r]], i = n.reversed[r] ? s.left : s.right;
		return e >= 0 && -1 !== i && o(e);
	}), l = [];
	let c = NaN, h = NaN;
	const f = (t, n) => {
		0 === l.length ? l.push({
			type: "M",
			x: t,
			y: n
		}) : t === c && n === h || l.push({
			type: "L",
			x: t,
			y: n
		}), c = t, h = n;
	}, u = (t) => {
		for (const n of t) l.push(n), "Z" !== n.type && "M" !== n.type && (c = n.x, h = n.y);
	}, d = n.edges.map((o, l) => {
		const c = e[o], h = c.segments[c.segments.length - 1], f = n.reversed[l] ? {
			...c,
			x0: h?.x ?? c.x0,
			y0: h?.y ?? c.y0,
			segments: hx(c)
		} : c;
		if (!a[l]) return {
			walk: f,
			points: null,
			ends: null,
			back: null
		};
		const { points: u, ends: d } = Sx(f, 1);
		return {
			walk: f,
			points: u,
			ends: d,
			back: Px({
				points: u,
				closed: t.edges[o].closed
			}, i[l], !a[(l + s - 1) % s], !a[(l + 1) % s], r)
		};
	});
	for (let y = 0; y < s; y++) {
		const t = d[y].back, n = d[(y + 1) % s].back;
		if (1 === s || null === t || null === n) continue;
		const e = t.length - 2, o = (t[e] + n[0]) / 2, r = (t[e + 1] + n[1]) / 2;
		t[e] = n[0] = o, t[e + 1] = n[1] = r;
	}
	for (let y = 0; y < s; y++) {
		const { walk: t, points: n, ends: e, back: o } = d[y];
		if (null === n || null === e || null === o) {
			f(t.x0, t.y0), u(t.segments);
			continue;
		}
		const s = n.length >> 1, i = (t, e) => {
			for (let r = t; r <= e; r++) {
				const t = r % s * 2;
				if (o[t] !== n[t] || o[t + 1] !== n[t + 1]) return !0;
			}
			return !1;
		}, a = t.segments, l = Lx(t);
		f(o[0], o[1]);
		for (let c = 0; c < a.length;) {
			const t = 0 === c ? 0 : e[c - 1];
			if (!i(t, e[c])) {
				u([a[c]]), c++;
				continue;
			}
			let n = c;
			for (; n + 1 < a.length && l[n] <= Cx && i(e[n], e[n + 1]);) n++;
			const h = e[n], f = new Float64Array(2 * (h - t + 1));
			for (let e = t; e <= h; e++) f[2 * (e - t)] = o[e % s * 2], f[2 * (e - t) + 1] = o[e % s * 2 + 1];
			u(r.fit(f)), c = n + 1;
		}
	}
	return l.push({ type: "Z" }), l;
}
function $x(t) {
	const { width: n, height: e } = t, o = n * e, { rgb: r } = Is(t), s = new Float32Array(o);
	for (let l = 0; l < o; l++) s[l] = .2126 * r[3 * l] + .7152 * r[3 * l + 1] + .0722 * r[3 * l + 2];
	const i = Rr(r), a = Wr(r, n, e, .035, 64, sr(q(s, n, e), o, !1), i);
	return {
		width: n,
		height: e,
		rgb: r,
		palette: a,
		labels: Gr(r, a, i)
	};
}
function qx(t, n, e) {
	const { width: o, height: r, data: s } = t, i = o * r, a = e.length / 3, l = new Float32Array(3 * i), c = new Float32Array(i), h = new Int32Array(i);
	for (let d = 0; d < i; d++) {
		const t = Math.fround(s[4 * d] / 255), e = Math.fround(s[4 * d + 1] / 255), o = Math.fround(s[4 * d + 2] / 255);
		l[3 * d] = t, l[3 * d + 1] = e, l[3 * d + 2] = o, c[d] = .2126 * t + .7152 * e + .0722 * o;
		const r = n.data[d];
		h[d] = r >= 0 && r < a ? r : a;
	}
	const f = new Float64Array(3 * (a + 1)).fill(1);
	for (let d = 0; d < 3 * a; d++) f[d] = e[d] / 255;
	const u = Math.min(1 * bs(l, h, o, r, f), 8 / 255);
	return Math.max(q(c, o, r), u);
}
function* zx(t, n, e, o, r, s, i, a, l, c) {
	const h = Vo(e * o, a), { fills: f, ink: u } = yield* function* (t, n, e, o, r, s, i, a = {}) {
		const l = a.regionRecovery ?? !0, c = a.sameClass ?? null, h = a.gradients ?? !0, f = a.scale ?? 1, u = a.budget ?? new ri(e, o), d = a.search ?? Yo, y = new ii({
			labels: t.slice(),
			rgb: n,
			w: e,
			h: o,
			inkRgb: Float64Array.from(r),
			sigmaNoise: s,
			lambda: i,
			regionRecovery: l,
			gradients: h,
			scale: f,
			search: d
		}), { adj: p, smooth: g, sharp: m } = function(t, n, e, o, r, s, i) {
			const a = n.length, l = [], c = [], h = [];
			for (let u = 0; u < a; u++) l.push(/* @__PURE__ */ new Map()), c.push(/* @__PURE__ */ new Map()), h.push(/* @__PURE__ */ new Map());
			const f = (o, r) => {
				const a = t[o], f = t[r];
				a === f || null !== s && !s(n[a], n[f]) || (ai(l, a, f), i && function(t, n, e) {
					return _s(t[3 * n], t[3 * n + 1], t[3 * n + 2], Vs), _s(t[3 * e], t[3 * e + 1], t[3 * e + 2], Js), ti(1) < 9;
				}(e, o, r) && ai(c, a, f), function(t, n, e) {
					return Qs(t[3 * n], t[3 * n + 1], t[3 * n + 2], Vs), Qs(t[3 * e], t[3 * e + 1], t[3 * e + 2], Js), ti(100) > 36;
				}(e, o, r) && ai(h, a, f));
			};
			for (let u = 0; u < r; u++) for (let n = 0; n < o; n++) {
				const e = u * o + n;
				n + 1 < o && t[e] !== t[e + 1] && f(e, e + 1), u + 1 < r && t[e] !== t[e + o] && f(e, e + o);
			}
			return {
				adj: l,
				smooth: c,
				sharp: h
			};
		}(y.group, y.compLabel, n, e, o, c, l), M = new li(y, p, g, m, l, u, 3 * f);
		yield* M.fitComponents(), h && (yield* M.run());
		const { fills: x, inks: w } = M.writeBack(t, y.nInk, y.nPal);
		return {
			fills: x,
			ink: w,
			budget: u
		};
	}(t, n, e, o, r.inkRgb, s, h, {
		gradients: l,
		sameClass: c?.sameClass ?? null,
		scale: a
	}), d = f.length;
	(function(t, n, e, o, r, s, i, a, l, c, h = null, f = !0, u = 1) {
		const d = e * o;
		if (0 === s.length || 0 === d) return 0;
		const y = Float32Array.from(r), p = function(t, n, e, o, r, s, i, a) {
			const l = e * o, c = s.length, h = ci(Math.max(8 * i, .06)), f = null === a ? 0 : ci(Math.max(8 * a, .06)), u = Ks(n, e, o, t, hi(r, s), i), d = new Int32Array(c);
			for (let m = 0; m < l; m++) {
				const n = t[m];
				n >= 0 && n < c && 1 === u[m] && fi(t, e, o, m) && d[n]++;
			}
			const y = Array.from({ length: c }, () => null), p = /* @__PURE__ */ new Float64Array(3), g = new Uint8Array(l);
			for (let m = 0; m < l; m++) {
				const r = t[m];
				if (r < 0 || r >= c || d[r] < 8) continue;
				if (!fi(t, e, o, m) || 0 === u[m]) continue;
				const i = m % e, l = (m - i) / e;
				let M = y[r];
				null === M && (M = new Ee(De(s[r].model)), y[r] = M), M.colorAt(i, l, p, 0);
				let x = 0;
				for (let t = 0; t < 3; t++) {
					const e = Math.abs(ci(n[3 * m + t] - p[t]));
					e > x && (x = e);
				}
				x > (null !== a && ui(t, e, o, i, l, r) ? f : h) && (g[m] = 1);
			}
			return g;
		}(t, n, e, o, y, s, a, h), g = [];
		0 === function(t, n, e, o, r, s, i, a, l, c, h) {
			const f = e * o, u = new Uint8Array(f), d = new Int32Array(f), y = new Int32Array(f), p = Math.max(l, 4);
			let g = 0;
			for (let m = 0; m < f; m++) {
				if (0 === a[m] || 1 === u[m]) continue;
				const l = t[m], f = di(a, u, t, e, o, m, d, y);
				if (f < p || g >= 64) continue;
				const M = y.subarray(0, f), x = yi(n, M), w = s.length;
				if (w >= 65535) break;
				for (let n = 0; n < f; n++) t[M[n]] = w;
				s.push(Oe(x, c)), i.push(pi(r, x, l)), h.includes(l) || h.push(l), g++;
			}
			return g;
		}(t, n, e, o, y, s, i, p, c, l, g) || function(t, n, e, o, r, s, i, a, l, c, h) {
			const f = Ks(n, e, o, t, hi(r, s), a);
			for (const u of i) s[u] = tr(nr(n, e, o, er(t, u), (n) => t[n] === u, (t) => 1 === f[t], a, l, c, h));
		}(t, n, e, o, y, s, g, a, l, f, 16 * u * u);
	})(t, n, e, o, r.inkRgb, f, u, s, h, Math.max(i, 2), null, l, a);
	let y = [];
	null !== c && (function(t, n, e, o, r, s) {
		const i = (t) => t < 0 || t >= o.alpha.length || o.alpha[t] <= Fi, a = [];
		for (let p = s; p < r.length; p++) i(r[p]) && a.push(p);
		const l = [];
		for (let p = 0; p < o.count; p++) i(p) || l.push(p);
		if (0 === a.length || 0 === l.length) return;
		const c = new Int32Array(r.length - s).fill(-1);
		for (let p = 0; p < a.length; p++) c[a[p] - s] = p;
		const h = new Float64Array(3 * a.length), f = new Float64Array(a.length), u = new Float64Array(a.length);
		for (let p = 0; p < t.length; p++) {
			const o = t[p];
			if (o < s || o >= r.length) continue;
			const i = c[o - s];
			i < 0 || (h[3 * i] += n[3 * p], h[3 * i + 1] += n[3 * p + 1], h[3 * i + 2] += n[3 * p + 2], f[i] += e[p], u[i]++);
		}
		const d = qi(o), y = /* @__PURE__ */ new Float64Array(6);
		for (let p = 0; p < a.length; p++) {
			const t = u[p];
			if (0 === t) continue;
			const n = ki(f[p] / t);
			if (n < Ii) continue;
			$i(ki(h[3 * p] / t), ki(h[3 * p + 1] / t), ki(h[3 * p + 2] / t), n, y, 0);
			let e = l[0], o = zi(y, 0, d, 6 * e);
			for (let r = 1; r < l.length; r++) {
				const t = zi(y, 0, d, 6 * l[r]);
				t < o && (e = l[r], o = t);
			}
			r[a[p]] = e;
		}
	}(t, n, c.alpha, r, u, d), l && (y = function(t, n, e, o, r, s, i, a, l, c) {
		const h = s * i;
		let f = Math.max(n.length, e.length, a.count);
		for (let S = 0; S < h; S++) t[S] + 1 > f && (f = t[S] + 1);
		const u = (t) => t < e.length ? e[t] : t, d = (t) => {
			const n = u(t);
			return n >= 0 && n < a.alpha.length ? a.alpha[n] : 1;
		}, y = new Float64Array(4 * f);
		for (let S = 0; S < h; S++) {
			const n = r[S], e = Ma(1 - n), s = 4 * t[S];
			y[s] += Ma(o[3 * S] - e), y[s + 1] += Ma(o[3 * S + 1] - e), y[s + 2] += Ma(o[3 * S + 2] - e), y[s + 3] += n;
		}
		const p = new Uint8Array(f);
		let g = !1;
		for (let S = 0; S < f; S++) {
			const t = d(S);
			t >= ba && t < wa && null !== Pa(y, S) && (p[S] = 1, g = !0);
		}
		const m = new Array(f).fill(null);
		if (!g) return m;
		const M = new Int32Array(h).fill(-1), x = [], w = new Int32Array(h), b = new Int32Array(h);
		let A = 0;
		const k = (n, e) => {
			-1 === M[n] && 1 === p[t[n]] && (M[n] = e, w[A++] = n);
		};
		for (let S = 0; S < h; S++) {
			if (0 === p[t[S]] || -1 !== M[S]) continue;
			const n = x.length;
			let e = 0;
			for (A = 0, w[A++] = S, M[S] = n; A > 0;) {
				const t = w[--A];
				b[e++] = t;
				const o = t % s;
				o > 0 && k(t - 1, n), o + 1 < s && k(t + 1, n), t >= s && k(t - s, n), t + s < h && k(t + s, n);
			}
			x.push(b.subarray(0, e).toSorted());
		}
		const v = new Float32Array(3 * h);
		for (let S = 0; S < h; S++) v[3 * S] = r[S], v[3 * S + 1] = r[S], v[3 * S + 2] = r[S];
		const F = /* @__PURE__ */ new Float64Array(3);
		let I = f;
		for (let S = 0; S < x.length; S++) {
			const h = x[S];
			if (h.length < 16 || I >= 65535) continue;
			const f = Array.from(new Set(Array.from(h, (n) => t[n]))).toSorted((t, n) => t - n), { model: d } = Sa(v, s, i, h, (t) => M[t] === S, l, c, !1);
			if (!qe(d)) continue;
			const p = Fa(d, h, o, r, s), g = Aa(d).length, w = new Ee(De(p)), b = new Ee(De(d)), A = Ia(h, o, r, l, (t, n) => {
				const e = t % s, o = (t - e) / s;
				return w.colorAt(e, o, n, 0), b.colorAt(e, o, F, 0), F[0];
			}), k = .5 * A + c * (Na(d) + 3 * g);
			let N = 0;
			for (const n of f) {
				const e = Pa(y, n);
				if (null === e) continue;
				const s = h.filter((e) => t[e] === n), i = new Float32Array(s.length);
				for (let t = 0; t < s.length; t++) i[t] = r[s[t]];
				const a = i.toSorted()[s.length >> 1];
				N += .5 * Ia(s, o, r, l, (t, n) => (n[0] = e[0], n[1] = e[1], n[2] = e[2], a)) + 4 * c;
			}
			if (k >= N) continue;
			const P = {
				color: p,
				alpha: d
			}, C = I++, U = u(f[0]);
			for (let n = 0; n < h.length; n++) t[h[n]] = C;
			for (; n.length <= C;) n.push(Ca(Ua(a, n.length)));
			for (n[C] = {
				model: va(P),
				chi2: A,
				params: Na(d) + 3 * g,
				cost: k
			}; e.length <= C;) e.push(e.length);
			for (e[C] = U; m.length <= C;) m.push(null);
			m[C] = P;
		}
		const N = new Uint8Array(I);
		for (let S = 0; S < h; S++) N[t[S]] = 1;
		for (let S = 0; S < f; S++) {
			if (0 === p[S] || 0 === N[S]) continue;
			const t = Pa(y, S), e = u(S);
			if (null === t || e < 0 || e >= a.alpha.length) continue;
			const o = a.alpha[e];
			for (; n.length <= S;) n.push(Ca(Ua(a, n.length)));
			n[S] = {
				...n[S],
				model: {
					kind: "flat",
					color: [
						Ma(Ma(Ma(t[0] * o) + 1) - o),
						Ma(Ma(Ma(t[1] * o) + 1) - o),
						Ma(Ma(Ma(t[2] * o) + 1) - o)
					]
				}
			};
		}
		return m;
	}(t, f, u, n, c.alpha, e, o, r, s, h)));
	const { faces: p, faceLabel: g, count: m } = function(t, n, e) {
		let o = t, r = Qr(o, n, e);
		r.count > 65535 && (o = t.slice(0, n * e), ms(o, n, e, Vr), r = Qr(o, n, e));
		const s = new Int32Array(r.count);
		for (let i = 0; i < r.runStart.length; i++) s[r.runComp[i]] = o[r.runStart[i]];
		return {
			faces: r.comp,
			faceLabel: s,
			count: r.count
		};
	}(t, e, o), M = [], x = [];
	for (let A = 0; A < m; A++) {
		const t = g[A];
		M.push(f[t] ?? Tx(r, t, null !== c)), x.push(u[t] ?? t);
	}
	(function(t, n, e, o, r, s, i = () => !1) {
		const a = Math.min(o.length, r.length);
		if (0 === a || 0 === s.count) return 0;
		const l = function(t, n, e, o) {
			const r = new Int32Array(o);
			if (n < 3 || e < 3 || t.length < n * e) return r;
			for (let s = 1; s < e - 1; s++) {
				const e = s * n;
				for (let s = 1; s < n - 1; s++) {
					const i = e + s, a = t[i];
					a >= 0 && a < o && t[i - 1] === a && t[i + 1] === a && t[i - n] === a && t[i + n] === a && r[a]++;
				}
			}
			return r;
		}(t, n, e, a), c = s.inkRgb, h = (t) => {
			const n = o[t].model, e = r[t];
			return "flat" === n.kind && e >= 0 && e < s.count && !i(t) ? n.color : null;
		}, f = new Int32Array(s.count).fill(-1), u = Array.from({ length: s.count }, () => null);
		for (let y = 0; y < a; y++) {
			const t = h(y);
			if (null === t) continue;
			const n = r[y];
			0 !== l[y] && (Ir(t[0], t[1], t[2], c[3 * n], c[3 * n + 1], c[3 * n + 2]) >= 1.5 || (null === u[n] || l[y] > f[n]) && (f[n] = l[y], u[n] = t));
		}
		let d = 0;
		for (let y = 0; y < a; y++) {
			const t = h(y);
			if (null === t) continue;
			const n = u[r[y]];
			null !== n && (t[0] !== n[0] || t[1] !== n[1] || t[2] !== n[2]) && Ir(t[0], t[1], t[2], n[0], n[1], n[2]) < .5 && (o[y] = {
				...o[y],
				model: {
					kind: "flat",
					color: n
				}
			}, d++);
		}
	})(p, e, o, M, x, r, (t) => null !== (y[g[t]] ?? null));
	const w = f.map((t) => t.model);
	for (let A = 0; A < m; A++) w[g[A]] = M[A].model;
	const b = [];
	for (let A = 0; A < w.length; A++) b.push(u[A] ?? A);
	return {
		models: w,
		inks: b,
		fades: y
	};
}
function Tx(t, n, e) {
	const o = n < t.count ? 3 * n : -1, r = e ? 1 : 0;
	return {
		model: {
			kind: "flat",
			color: o >= 0 ? [
				t.inkRgb[o],
				t.inkRgb[o + 1],
				t.inkRgb[o + 2]
			] : [
				r,
				r,
				r
			]
		},
		chi2: 0,
		params: 3,
		cost: 0
	};
}
function Ex(t) {
	const n = a(t) ?? [
		0,
		0,
		0
	];
	return [
		n[0] / 255,
		n[1] / 255,
		n[2] / 255
	];
}
function Bx(t) {
	return Math.round(255 * Math.min(1, Math.max(0, t)));
}
function jx(t) {
	return [
		Bx(t[0]),
		Bx(t[1]),
		Bx(t[2])
	];
}
function Ox(t, n) {
	return [
		0,
		1,
		2
	].map((e) => Math.min(1, Math.max(0, (t[e] - 1 + n) / n)));
}
function Dx(t, n, e, o, r, s, i, a) {
	const l = n * e;
	let h = Math.max(o.count, r.models.length);
	for (let c = 0; c < l; c++) t[c] + 1 > h && (h = t[c] + 1);
	const f = new Uint32Array(h);
	for (let c = 0; c < l; c++) f[t[c]]++;
	const u = new Int32Array(h).fill(-1), d = /* @__PURE__ */ new Map(), y = [], p = [], g = [], m = [], M = [], x = [];
	let w = !1;
	for (let A = 0; A < h; A++) {
		if (0 === f[A]) continue;
		const t = r.models[A] ?? Tx(o, A, a).model, n = r.inks[A] ?? A, e = r.fades[A] ?? null, s = n >= 0 && n < o.alpha.length ? o.alpha[n] : 1;
		if (null === e && a && s <= .02) continue;
		let i, l = 1, h = null;
		null !== e ? (i = bi(e.alpha, e.color), null === i && (l = Math.min(1, Math.max(0, Be(e.alpha)[0])), h = [...Be(e.color)])) : (l = s >= .999 ? 1 : s, i = wi(t), null !== i && l < 1 && (i = {
			...i,
			stops: i.stops.map((t) => {
				const n = Ox(Ex(t.color), l);
				return {
					...t,
					color: mi(n),
					opacity: Math.round(1e3 * l) / 1e3
				};
			})
		}), null === i && l < 1 && (h = Ox(Be(t), l)));
		const b = jx(Be(t)), k = c(b[0], b[1], b[2]), v = null === i ? `${k}|${l}` : null, F = null !== v ? d.get(v) : void 0;
		if (void 0 !== F) {
			u[A] = F, g[F] += f[A];
			continue;
		}
		u[A] = y.length, null !== v && d.set(v, y.length), y.push(k), p.push(b[0], b[1], b[2]), g.push(f[A]), m.push(i);
		const I = null === i && l < 1;
		I && (w = !0), M.push(I ? Math.round(1e3 * l) / 1e3 : void 0);
		const N = I && null !== h ? jx(h) : null;
		x.push(null !== N ? c(N[0], N[1], N[2]) : void 0);
	}
	const b = new Int32Array(l);
	for (let c = 0; c < l; c++) b[c] = u[t[c]];
	return {
		labels: {
			width: n,
			height: e,
			data: b,
			count: y.length
		},
		paletteHex: y,
		paletteRgb: Uint8Array.from(p),
		counts: Uint32Array.from(g),
		sigmaNoise: s,
		gradients: i ? m : void 0,
		...w ? {
			fillOpacity: M,
			inkHex: x
		} : {}
	};
}
function Kx(t) {
	const { width: n, height: e, data: o } = t, r = n * e, s = new Float32Array(3 * r), i = new Float32Array(r);
	for (let a = 0; a < r; a++) {
		const t = Math.fround(o[4 * a] / 255), n = Math.fround(o[4 * a + 1] / 255), e = Math.fround(o[4 * a + 2] / 255);
		s[3 * a] = t, s[3 * a + 1] = n, s[3 * a + 2] = e, i[a] = .2126 * t + .7152 * n + .0722 * e;
	}
	return {
		rgb: s,
		lum: i
	};
}
function Hx(t, n) {
	return {
		fill: t.fill,
		fillRule: "evenodd",
		layerId: n,
		...t.unfoldable ? { unfoldable: !0 } : {}
	};
}
function Xx(t, n, e) {
	if (!t) return null;
	const o = t.width === n && t.height === e ? t : function(t, n, e) {
		const { width: o, height: r, data: s } = t;
		if (n <= 0 || e <= 0) throw new RangeError("resize target must be positive");
		if (n === o && e === r) return {
			width: n,
			height: e,
			data: new Float32Array(s)
		};
		const i = new Float32Array(n * e), a = o / n, l = r / e;
		for (let c = 0; c < e; c++) {
			const t = z((c + .5) * l - .5, r - 1), e = Math.floor(t), h = Math.min(r - 1, e + 1), f = t - e;
			for (let r = 0; r < n; r++) {
				const t = z((r + .5) * a - .5, o - 1), l = Math.floor(t), u = Math.min(o - 1, l + 1), d = t - l, y = s[e * o + l] + (s[e * o + u] - s[e * o + l]) * d, p = s[h * o + l] + (s[h * o + u] - s[h * o + l]) * d;
				i[c * n + r] = y + (p - y) * f;
			}
		}
		return {
			width: n,
			height: e,
			data: i
		};
	}(t, n, e), r = new Uint8Array(n * e);
	for (let s = 0; s < r.length; s++) r[s] = o.data[s] > .5 ? 1 : 0;
	return {
		width: n,
		height: e,
		data: r
	};
}
const Wx = {
	preprocess: .12,
	palette: .2,
	segment: .08,
	trace: .48,
	fit: 0,
	svg: .12
}, Gx = [
	"preprocess",
	"palette",
	"segment",
	"trace",
	"svg"
];
var Zx = class {
	ctx;
	timings = [];
	stageStart = 0;
	currentStage = null;
	stepIndex = 0;
	lastMark = 0;
	constructor(t) {
		this.ctx = t;
	}
	get tracing() {
		return void 0 !== this.ctx?.onTrace;
	}
	stage(t) {
		this.closeStage(), this.currentStage = t, this.stageStart = U(), this.lastMark = this.stageStart, this.progress(0);
	}
	emitStep(t) {
		const n = this.ctx?.onTrace;
		if (!n || !this.currentStage) return;
		const e = this.lastMark, o = U();
		this.lastMark = o;
		const r = t();
		n({
			index: this.stepIndex++,
			stage: this.currentStage,
			startMs: e,
			endMs: o,
			code: r.code,
			label: r.label,
			notes: r.notes,
			metrics: r.metrics,
			rasters: r.rasters,
			charts: r.charts
		});
	}
	progress(t) {
		if (!this.currentStage || !this.ctx?.onProgress) return;
		let n = 0;
		for (const e of Gx) {
			if (e === this.currentStage) break;
			n += Wx[e];
		}
		n += Wx[this.currentStage] * Math.min(1, Math.max(0, t)), this.ctx.onProgress(this.currentStage, Math.min(1, n));
	}
	checkCancel() {
		if (this.ctx?.shouldCancel?.()) throw new g();
	}
	async tick() {
		this.checkCancel(), await new Promise((t) => setTimeout(t, 0)), this.checkCancel();
	}
	finish() {
		return this.closeStage(), this.timings;
	}
	closeStage() {
		this.currentStage && (this.timings.push({
			stage: this.currentStage,
			ms: U() - this.stageStart
		}), this.currentStage = null);
	}
};
function Qx(t) {
	return t.stats ??= {
		preHits: 0,
		preMisses: 0,
		palHits: 0,
		palMisses: 0,
		stackHits: 0,
		stackMisses: 0,
		ringHits: 0,
		ringMisses: 0,
		polyHits: 0,
		polyMisses: 0,
		inkHits: 0,
		inkMisses: 0
	};
}
function Yx(t, n, e) {
	const o = t.palette ??= /* @__PURE__ */ new Map();
	for (o.delete(n), o.set(n, e); o.size > 4;) {
		const t = o.keys().next().value;
		if (void 0 === t) break;
		o.delete(t);
	}
}
function _x(t, n, e, o, r) {
	const s = n.map((t) => ({
		id: t.id,
		kind: t.kind,
		stops: t.stops.map((t) => void 0 === t.opacity ? {
			offset: t.offset,
			color: t.color
		} : {
			offset: t.offset,
			color: t.color,
			opacity: t.opacity
		})
	})), i = t.map((t) => ({
		commands: t.commands,
		fill: t.fill,
		fillRule: t.fillRule,
		fillOpacity: t.fillOpacity,
		stroke: t.stroke,
		strokeWidth: t.strokeWidth,
		layerId: t.layerId
	}));
	return {
		width: e,
		height: o,
		unit: r.unit,
		widthMm: "mm" === r.unit ? r.widthMm : void 0,
		shapes: i,
		gradients: s.length > 0 ? s : void 0
	};
}
function Vx(t, n, e) {
	return "linear" === t.kind ? {
		...t,
		x1: t.x1 * n + e,
		y1: t.y1 * n + e,
		x2: t.x2 * n + e,
		y2: t.y2 * n + e
	} : {
		...t,
		cx: t.cx * n + e,
		cy: t.cy * n + e,
		r: t.r * n
	};
}
function Jx(t) {
	return t.optimizeSvg && "px" === t.unit;
}
function tw(t) {
	return t.autoPaletteSize && "stacked" === t.layering && !t.groupByColor;
}
let nw = 0;
async function ew(t, r, s, i) {
	const l = function(t = {}, n = L) {
		const e = {
			...n,
			...t
		};
		if (e.maxDimension = 0 === e.maxDimension ? 0 : P(e.maxDimension, 64, 8192), e.supersample = P(e.supersample, 1, 4), e.blurRadius = S(e.blurRadius, 0, 10), e.alphaThreshold = P(e.alphaThreshold, 0, 255), e.paletteSize = P(e.paletteSize, 2, 64), e.quantizeQuality = P(e.quantizeQuality, 1, 10), null !== e.palette) {
			const t = /* @__PURE__ */ new Set(), n = [];
			for (const o of e.palette) {
				if (/^#[0-9a-f]{6}$/i.test(o)) {
					const e = o.toLowerCase();
					t.has(e) || (t.add(e), n.push(e));
				}
				if (n.length >= 64) break;
			}
			e.palette = n.length > 0 ? n : null;
		}
		return e.segmentation = "regions" === e.segmentation ? "regions" : "quantize", e.geometry = "planar" === e.geometry ? "planar" : "classic", e.frontEnd = "ink" === e.frontEnd ? "ink" : "classic", e.minRegionArea = P(e.minRegionArea, 0, 4096), e.dissolveBands = P(e.dissolveBands, 0, 4), e.colorCoherence = S(e.colorCoherence, 0, 1), e.gradientStrength = S(e.gradientStrength, 0, 1), e.gradientMinArea = P(e.gradientMinArea, 0, 1e6), e.gradientMaxDimension = 0 === e.gradientMaxDimension ? 0 : P(e.gradientMaxDimension, 128, 4096), e.gapFill = S(e.gapFill, 0, 5), e.threshold = P(e.threshold, 0, 255), e.adaptiveRadius = P(e.adaptiveRadius, 2, 128), e.adaptiveBias = S(e.adaptiveBias, -64, 64), e.smoothing = S(e.smoothing, 0, 1), e.optTolerance = S(e.optTolerance, 0, 5), e.cornerThreshold = S(e.cornerThreshold, 0, 180), e.fitTolerance = S(e.fitTolerance, .1, 10), e.simplifyTolerance = S(e.simplifyTolerance, 0, 10), e.strokeWidth = S(e.strokeWidth, 0, 64), e.pruneLength = S(e.pruneLength, 0, 256), e.precision = P(e.precision, 0, 4), e.widthMm = S(e.widthMm, 0, 1e4), e;
	}(r), h = function(t, n) {
		return function(t, n, e, o) {
			const r = Math.max(t, n), s = e > 0 && r > e ? e / r : 1, i = Math.max(1, Math.round(t * s)) * Math.max(1, Math.round(n * s));
			let a = o;
			for (; a > 1 && i * a * a > 16777216;) a--;
			return a;
		}(t.width, t.height, n.maxDimension, n.supersample);
	}(t, l), f = h === l.supersample ? l : {
		...l,
		supersample: h
	}, u = 1 === h ? f : function(t, n) {
		const e = n * n;
		return {
			...t,
			minRegionArea: t.minRegionArea * e,
			gradientMinArea: t.gradientMinArea * e,
			adaptiveRadius: t.adaptiveRadius * n,
			pruneLength: t.pruneLength * n,
			fitTolerance: t.fitTolerance * n,
			simplifyTolerance: t.simplifyTolerance * n,
			strokeWidth: t.strokeWidth * n
		};
	}(f, h), y = i?.geometry ?? u.geometry, g = "planar" === y ? i?.frontEnd ?? u.frontEnd : "classic", m = U(), x = new Zx(s), b = [];
	h < l.supersample && b.push({
		code: "supersample-limited",
		severity: "info",
		message: `Supersampled ${h}× instead of ${l.supersample}×: the enlarged image would pass 4096² pixels.`,
		params: {
			requested: l.supersample,
			applied: h,
			side: 4096
		}
	});
	const k = i?.cache, v = i?.imageId, F = void 0 !== k && void 0 !== v, R = void 0 !== i?.helpers && i.helpers.size > 0 ? i.helpers : void 0, $ = ++nw;
	x.stage("preprocess");
	const T = "planar" === y && "custom" !== u.background && !u.omitBackground && void 0 === s?.edgeHint && function(t) {
		const { width: n, height: e, data: o } = t;
		if (0 === n || 0 === e) return !1;
		let r = !1;
		for (let s = 3; s < o.length; s += 4) if (o[s] < 255) {
			r = !0;
			break;
		}
		if (!r) return !1;
		for (let s = 0; s < n; s++) if (o[4 * s + 3] > 0 || o[4 * ((e - 1) * n + s) + 3] > 0) return !0;
		for (let s = 0; s < e; s++) if (o[s * n * 4 + 3] > 0 || o[4 * (s * n + n - 1) + 3] > 0) return !0;
		return !1;
	}(t) ? 2 : 0, O = `${K = u, [
		K.maxDimension,
		K.supersample,
		K.denoise,
		K.blurRadius,
		K.background,
		K.backgroundColor,
		K.alphaThreshold,
		"grayscale" === K.mode ? "g" : K.supersample > 1 && "color" !== K.mode ? "i" : "c"
	].join("|")}|${T}|${y}|${g}`;
	var K;
	let H, G, Z, Q, Y, _, V = !1;
	if (F && k.imageId === v && k.preKey === O && k.workImage) H = k.workImage, G = k.opaque ?? null, Z = k.alpha ?? null, V = k.intakeSoft ?? !1, Q = k.intakeEdgeNoise, Y = k.intakeClean, _ = k.planarSource, Qx(k).preHits++, x.progress(1);
	else {
		let n = E(t, u.maxDimension);
		if (T > 0 && (n = function(t, n) {
			const { width: e, height: o, data: r } = t, s = e + 2 * n, i = o + 2 * n, a = new Uint8ClampedArray(s * i * 4);
			for (let l = 0; l < o; l++) a.set(r.subarray(l * e * 4, (l + 1) * e * 4), 4 * ((l + n) * s + n));
			return {
				width: s,
				height: i,
				data: a
			};
		}(n, T)), "planar" === y && (V = function(t) {
			const { rgb: n } = Is(t);
			return Ts(n, t.width, t.height, !1).soft;
		}(n), !V && "ink" === g && "color" === u.mode)) {
			const t = $x(n);
			Q = function(t, n = $x(t)) {
				const { width: e, height: o, rgb: r, palette: s, labels: i } = n, { level: a, samples: l } = function(t, n, e, o, r) {
					if (e < 3 || o < 3) return {
						level: 0,
						samples: 0
					};
					const { boundary: s } = As(t, n, e, o, r);
					return {
						level: s.length > 0 ? ws(s) : 0,
						samples: s.length
					};
				}(r, i, e, o, s.inkRgb);
				if (!(l < 256 || a < .013725490196078431)) return Math.min(a, 8 / 255);
			}(n, t), V = void 0 !== Q, V || 1 !== h || (Y = t);
		}
		x.progress(.3), "median" === u.denoise ? n = function(t) {
			const { width: n, height: e, data: o } = t, r = Math.max(1, Math.round(1)), i = 9, a = new Int32Array(i), l = new Int32Array(i), c = new Int32Array(i), h = new Uint8ClampedArray(n * e * 4);
			for (let f = 0; f < e; f++) {
				const t = f - r < 0 ? 0 : f - r, s = f + r >= e ? e - 1 : f + r;
				for (let e = 0; e < n; e++) {
					const i = e - r < 0 ? 0 : e - r, u = e + r >= n ? n - 1 : e + r;
					let d = 0;
					for (let e = t; e <= s; e++) {
						const t = e * n;
						for (let n = i; n <= u; n++) {
							const e = 4 * (t + n);
							a[d] = o[e], l[d] = o[e + 1], c[d] = o[e + 2], d++;
						}
					}
					j(a, d), j(l, d), j(c, d);
					const y = d >> 1, p = 4 * (f * n + e);
					h[p] = a[y], h[p + 1] = l[y], h[p + 2] = c[y], h[p + 3] = o[p + 3];
				}
			}
			return {
				width: n,
				height: e,
				data: h
			};
		}(n) : "bilateral" === u.denoise && (n = function(t) {
			const { width: n, height: e, data: o } = t;
			const r = Math.max(1, Math.round(2)), s = 5, i = /* @__PURE__ */ new Float64Array(25);
			for (let c = -2; c <= r; c++) for (let t = -2; t <= r; t++) i[(c + r) * s + (t + r)] = Math.exp(-(t * t + c * c) / 8);
			const a = /* @__PURE__ */ new Float64Array(256);
			for (let c = 0; c < 256; c++) a[c] = Math.exp(-c * c / 2450);
			const l = new Uint8ClampedArray(n * e * 4);
			for (let c = 0; c < e; c++) for (let t = 0; t < n; t++) {
				const h = 4 * (c * n + t), f = o[h], u = o[h + 1], d = o[h + 2];
				let y = 0, p = 0, g = 0, m = 0;
				for (let l = -2; l <= r; l++) {
					const h = c + l;
					if (h < 0 || h >= e) continue;
					const M = h * n, x = (l + r) * s;
					for (let e = -2; e <= r; e++) {
						const s = t + e;
						if (s < 0 || s >= n) continue;
						const l = 4 * (M + s), c = o[l], h = o[l + 1], w = o[l + 2], b = c - f, A = h - u, k = w - d;
						let v = Math.round(Math.sqrt(b * b + A * A + k * k));
						v > 255 && (v = 255);
						const F = i[x + (e + r)] * a[v];
						y += F, p += c * F, g += h * F, m += w * F;
					}
				}
				l[h] = Math.round(p / y), l[h + 1] = Math.round(g / y), l[h + 2] = Math.round(m / y), l[h + 3] = o[h + 3];
			}
			return {
				width: n,
				height: e,
				data: l
			};
		}(n)), u.blurRadius > 0 && (n = function(t, n) {
			const { width: e, height: o, data: r } = t;
			if (n <= 0) return N(t);
			const s = n / 2, i = Math.ceil(3 * s), a = new Float64Array(2 * i + 1);
			let l = 0;
			for (let f = -i; f <= i; f++) {
				const t = Math.exp(-f * f / (2 * s * s));
				a[f + i] = t, l += t;
			}
			for (let f = 0; f < a.length; f++) a[f] /= l;
			const c = new Float32Array(e * o * 4);
			for (let f = 0; f < o; f++) {
				const t = f * e;
				for (let n = 0; n < e; n++) {
					let o = 0, s = 0, l = 0, h = 0;
					for (let c = -i; c <= i; c++) {
						let f = n + c;
						f < 0 ? f = 0 : f >= e && (f = e - 1);
						const u = a[c + i], d = 4 * (t + f);
						o += r[d] * u, s += r[d + 1] * u, l += r[d + 2] * u, h += r[d + 3] * u;
					}
					const f = 4 * (t + n);
					c[f] = o, c[f + 1] = s, c[f + 2] = l, c[f + 3] = h;
				}
			}
			const h = new Uint8ClampedArray(e * o * 4);
			for (let f = 0; f < o; f++) for (let t = 0; t < e; t++) {
				let n = 0, r = 0, s = 0, l = 0;
				for (let h = -i; h <= i; h++) {
					let u = f + h;
					u < 0 ? u = 0 : u >= o && (u = o - 1);
					const d = a[h + i], y = 4 * (u * e + t);
					n += c[y] * d, r += c[y + 1] * d, s += c[y + 2] * d, l += c[y + 3] * d;
				}
				const u = 4 * (f * e + t);
				h[u] = Math.round(n), h[u + 1] = Math.round(r), h[u + 2] = Math.round(s), h[u + 3] = Math.round(l);
			}
			return {
				width: e,
				height: o,
				data: h
			};
		}(n, u.blurRadius));
		const e = n;
		h > 1 && (n = function(t, n, e = !0) {
			const o = Math.round(n);
			if (o <= 1) return t;
			const { width: r, height: s, data: i } = t, a = r * o, l = s * o, c = [], h = [];
			for (let M = 0; M < o; M++) {
				const t = (M + .5) / o - .5, n = Math.floor(t);
				h.push(n), c.push(B(t - n));
			}
			const f = new Float32Array(r * s * 4);
			for (let M = 0, x = 0; M < r * s; M++, x += 4) {
				const t = i[x + 3] / 255;
				f[x] = i[x] * t, f[x + 1] = i[x + 1] * t, f[x + 2] = i[x + 2] * t, f[x + 3] = i[x + 3];
			}
			const u = /* @__PURE__ */ new Float64Array(4), d = (t, n, o, r, s, i) => {
				for (let a = 0; a < 4; a++) {
					const l = t[o + a], c = t[r + a], h = t[n + a] * i[0] + l * i[1] + c * i[2] + t[s + a] * i[3];
					if (!e) {
						u[a] = h;
						continue;
					}
					const f = l < c ? l : c, d = l < c ? c : l;
					u[a] = h < f ? f : h > d ? d : h;
				}
			}, y = new Float32Array(a * s * 4), p = (t) => t < 0 ? 0 : t >= r ? r - 1 : t;
			for (let M = 0; M < s; M++) {
				const t = M * r, n = M * a;
				for (let e = 0; e < a; e++) {
					const r = Math.floor(e / o), s = e - r * o, i = r + h[s] - 1;
					d(f, 4 * (t + p(i)), 4 * (t + p(i + 1)), 4 * (t + p(i + 2)), 4 * (t + p(i + 3)), c[s]);
					const a = 4 * (n + e);
					y[a] = u[0], y[a + 1] = u[1], y[a + 2] = u[2], y[a + 3] = u[3];
				}
			}
			const g = new Uint8ClampedArray(a * l * 4), m = (t) => (t < 0 ? 0 : t >= s ? s - 1 : t) * a;
			for (let M = 0; M < l; M++) {
				const t = Math.floor(M / o), n = M - t * o, e = t + h[n] - 1, r = m(e), s = m(e + 1), i = m(e + 2), l = m(e + 3);
				for (let o = 0; o < a; o++) {
					d(y, 4 * (r + o), 4 * (s + o), 4 * (i + o), 4 * (l + o), c[n]);
					const t = 4 * (M * a + o), e = u[3];
					if (g[t + 3] = Math.round(z(e, 255)), e <= 0) continue;
					const h = 255 / e;
					g[t] = Math.round(z(u[0] * h, 255)), g[t + 1] = Math.round(z(u[1] * h, 255)), g[t + 2] = Math.round(z(u[2] * h, 255));
				}
			}
			return {
				width: a,
				height: l,
				data: g
			};
		}(n, h, "color" === u.mode || "grayscale" === u.mode)), x.progress(.7);
		const o = D(n, u, h);
		if (n = o.image, G = o.opaque, Z = o.alpha, null !== Z && (Y = void 0), "grayscale" === u.mode && Fw(n), H = n, "planar" === y && h > 1) {
			const t = D(e, u, 1);
			"grayscale" === u.mode && Fw(t.image), _ = {
				image: t.image,
				alpha: null === Z ? null : t.alpha ?? new Uint8Array(t.image.width * t.image.height).fill(255)
			};
		}
		F && (Qx(k).preMisses++, k.imageId = v, k.preKey = O, k.workImage = H, k.opaque = G, k.alpha = Z, k.intakeSoft = V, k.intakeEdgeNoise = Q, k.intakeClean = Y, k.planarSource = _, k.palette = /* @__PURE__ */ new Map(), k.ink = void 0);
	}
	const { width: J, height: tt } = H, nt = J / h - 2 * T, et = tt / h - 2 * T;
	await x.tick(), x.tracing && x.emitStep(() => {
		const n = [];
		return J === t.width && tt === t.height || n.push(`Resized ${t.width}×${t.height} → ${J}×${tt}.`), "none" !== u.denoise && n.push(`Denoise: ${u.denoise}.`), u.blurRadius > 0 && n.push(`Blur radius ${u.blurRadius}.`), h > 1 && n.push(`Supersampled ×${h} (bicubic) for tracing.`), "grayscale" === u.mode && n.push("Desaturated for grayscale tracing."), {
			code: "preprocess",
			label: "Preprocess",
			rasters: [za(t, "Source"), za(H, "grayscale" === u.mode ? "Working (gray)" : "Working")],
			charts: [Ba(H)],
			metrics: {
				sourceWidth: t.width,
				sourceHeight: t.height,
				workWidth: J,
				workHeight: tt,
				scalePercent: Math.round(J / t.width * 100)
			},
			notes: n.length > 0 ? n : void 0
		};
	});
	const ot = [], rt = [];
	let st = [];
	const it = [], at = u.optimizeSvg && "stacked" === u.layering, lt = u.optimizeSvg && "px" === u.unit, ct = {
		precision: u.precision,
		optimize: u.optimizeSvg,
		roundPrimitives: at,
		compact: lt,
		scale: 1 / h,
		offset: -T
	}, ht = F ? `${v}|${O}` : `#${$}`;
	if ("color" === u.mode || "grayscale" === u.mode ? await async function(t, n, r, s, i, l, h, f, u, y, g, m, M, x, w) {
		t.stage("palette");
		const b = void 0 !== m && void 0 !== M && void 0 === g, A = "ink" === w?.frontEnd && "color" === i.mode, k = b ? `${function(t) {
			return [
				t.segmentation,
				"regions" === t.segmentation && tw(t) ? "v" : "-",
				t.paletteSize,
				t.autoPaletteSize,
				t.colorSpace,
				t.quantizeQuality,
				t.palette ? t.palette.join(",") : "-",
				t.minRegionArea,
				t.preserveDetails,
				t.dissolveBands,
				t.colorCoherence,
				t.omitBackground,
				t.gradients ? "g" : "-",
				t.gradients ? t.gradientStrength : 0,
				t.gradients ? t.gradientMinArea : 0,
				t.gradients ? t.gradientMaxDimension : 0,
				"pixel" === t.curveMode ? "px" : "-"
			].join("|");
		}(i)}${A ? "|ink" : ""}` : void 0, v = Xx(g, n.width, n.height);
		let F, I, N, S, U, L, R, $, z, T;
		const E = b && m && m.imageId === M && void 0 !== k ? function(t, n) {
			const e = t.palette;
			if (!e) return;
			const o = e.get(n);
			return o && (e.delete(n), e.set(n, o)), o;
		}(m, k) : void 0;
		let B = E;
		if (E) F = E.labels, I = E.paletteHex, N = E.paletteRgb, S = E.counts, U = E.paletteClampedTo, L = E.gradients, R = E.underlays, $ = E.fillOpacity, z = E.inkHex, T = E.sigmaNoise, Qx(m).palHits++, await t.tick(), t.stage("segment"), await t.tick();
		else if (A) {
			b && Qx(m).palMisses++;
			const e = w?.soft ?? !1, o = w?.edgeNoise, r = null !== s ? function* (t, n, e, o, r, s) {
				const { width: i, height: a } = t, l = i * a, { rgb: c, lum: h } = Kx(t), f = new Float32Array(l);
				for (let g = 0; g < l; g++) f[g] = Math.fround(n[g] / 255);
				const u = 2 * e * e, d = ma(c, f, i, a, {
					sigmaNoise: q(h, i, a),
					soft: o,
					edgeNoise: s
				}, {
					minRegion: u,
					scale: e
				}), y = d.labels;
				Qr(y, i, a).count > 65535 && ms(y, i, a, Vr);
				const p = yield* zx(y, c, i, a, d.palette, d.sigmaNoise, u, e, r, {
					alpha: f,
					sameClass: d.sameClass
				});
				return Dx(y, i, a, d.palette, p, d.sigmaNoise, r, !0);
			}(n, s, i.supersample, e, i.gradients, o) : function* (t, n, e, o, r, s) {
				const { width: i, height: a } = t, l = i * a, { rgb: c, lum: h } = Kx(t);
				let f, u, d = q(h, i, a);
				if (void 0 !== s && !e && 1 === n && function(t, n, e, o) {
					if (t.width !== e || t.height !== o || t.rgb.length !== n.length) return !1;
					const r = new Uint32Array(t.rgb.buffer, t.rgb.byteOffset, t.rgb.length), s = new Uint32Array(n.buffer, n.byteOffset, n.length);
					for (let i = 0; i < r.length; i++) if (r[i] !== s[i]) return !1;
					return !0;
				}(s, c, i, a)) f = s.palette, u = s.labels.slice();
				else {
					const t = Rr(c);
					f = Wr(c, i, a, .035, 64, sr(d, l, e, n), t), u = Gr(c, f, t);
				}
				if (e) {
					const t = r ?? Math.min(1 * bs(c, u, i, a, f.inkRgb), 8 / 255);
					d = Math.max(d, t);
				}
				const y = 2 * n * n, p = {
					px: c,
					inks: f.inkRgb,
					channels: 3
				};
				ys(u, i, a, y, p);
				const g = function(t, n, e, o, r, s, i, a = 1) {
					const l = Math.floor(s.length / 3), c = o * r, h = {
						rgb: n,
						alpha: e,
						w: o,
						h: r,
						inkRgb: s,
						inkCount: l,
						tol: es(i),
						reach: Math.max(1, Math.round(a)),
						tally: new rs(1),
						top: /* @__PURE__ */ new Int32Array(3),
						cols: /* @__PURE__ */ new Float64Array(12),
						dest: new Int32Array(c),
						mix: {
							r: 0,
							who: -1
						}
					};
					let f = 0;
					for (let u = 0; u < 2; u++) {
						const { comps: n, thin: e } = as(t, o, r, h.reach);
						h.tally = new rs(ss(t, l));
						let s = 0;
						for (let o = 0; o < n.count; o++) {
							const r = e.offset[o], i = e.offset[o + 1];
							r !== i && cs(h, e.pixels, r, i, n.comp, t) && s++;
						}
						if (f += s, 0 === s) break;
					}
					return f;
				}(u, c, null, i, a, f.inkRgb, d, n), m = function(t, n, e, o, r, s, i) {
					const a = Math.floor(s.length / 3), l = es(i), c = /* @__PURE__ */ new Int32Array(4), h = /* @__PURE__ */ new Int32Array(5), f = /* @__PURE__ */ new Float64Array(15), u = {
						r: 0,
						who: -1
					};
					return hs(t, o, r, 4, (t, e) => {
						const i = t[e], d = ds(t, e, o, r, c);
						if (d < 2 || i >= a) return -1;
						const y = 3 * e, p = ts(n[y] - ts(s[3 * i])), g = ts(n[y + 1] - ts(s[3 * i + 1])), m = ts(n[y + 2] - ts(s[3 * i + 2])), M = ts(Math.sqrt(ts(ts(ts(p * p) + ts(g * g)) + ts(m * m))));
						let x = 0;
						for (let n = 0; n < d; n++) {
							const t = c[n];
							t >= a || (f[3 * x] = ts(s[3 * t]), f[3 * x + 1] = ts(s[3 * t + 1]), f[3 * x + 2] = ts(s[3 * t + 2]), f[3 * x] === Jr[0] && f[3 * x + 1] === Jr[1] && (f[3 * x + 2], Jr[2]), h[x++] = t);
						}
						if (!os(n, y, f, x, 3, u)) return -1;
						const b = u.r;
						let A = h[u.who];
						if (A < 0) {
							if (!os(n, y, f, x - 1, 3, u)) return -1;
							A = h[u.who];
						}
						return A !== i && b <= l && b < .5 * M ? A : -1;
					});
				}(u, c, 0, i, a, f.inkRgb, d);
				return (g > 0 || m > 0) && ys(u, i, a, y, p), Qr(u, i, a).count > 65535 && ms(u, i, a, Vr), Dx(u, i, a, f, yield* zx(u, c, i, a, f, d, y, n, o, null), d, o, !1);
			}(n, i.supersample, e, i.gradients, o, w?.clean), a = x.helpers ? await async function(t, n, e, o) {
				const r = /* @__PURE__ */ new Map();
				let s = 0;
				for (let i = o.next();;) {
					if (i.done) return i.value;
					const a = i.value;
					let l = r.get(a.source);
					void 0 === l && (l = `#${e}|bands${r.size}`, r.set(a.source, l), n.setBands(l, a.source));
					const c = `${l}#${s++}`;
					n.setBandBatch(l, c, a);
					const h = a.a.length, f = n.size, u = nx(Array.from(a.work), f + 1).map((t) => 0 === t ? f : t - 1), d = new Array(h);
					await uw(t, n, {
						kind: "fit-bands",
						total: h,
						stateKey: c,
						owners: u,
						batch: Mw
					}, (t) => d[t] = a.fit(t), (t) => d[t.unit] = t.fill, a.work, xw), i = o.next(d);
				}
			}(t, x.helpers, x.serial, r) : function(t) {
				for (let n = t.next();;) {
					if (n.done) return n.value;
					const e = n.value, o = [];
					for (let t = 0; t < e.a.length; t++) o.push(e.fit(t));
					n = t.next(o);
				}
			}(r);
			({labels: F, paletteHex: I, paletteRgb: N, counts: S, sigmaNoise: T, gradients: L} = a), $ = a.fillOpacity, z = a.inkHex, await t.tick(), t.stage("segment"), await t.tick(), b && void 0 !== k && (B = {
				labels: F,
				paletteHex: I,
				paletteRgb: N,
				counts: S,
				sigmaNoise: T,
				gradients: L,
				fillOpacity: $,
				inkHex: z
			}, Yx(m, k, B));
		} else if ("regions" === i.segmentation && null === i.palette) {
			b && Qx(m).palMisses++;
			const e = te(n, {
				mergeThreshold: .1,
				mergeSizeBias: .8,
				minRegionArea: i.minRegionArea,
				maxRegions: i.paletteSize,
				keepVisibleColors: tw(i),
				mask: r,
				scale: i.supersample
			});
			await t.tick(), t.stage("segment"), await t.tick(), F = e.labels, I = e.paletteHex, N = e.paletteRgb, S = e.counts;
			const o = i.omitBackground ? $w(n, I) : -1;
			if (o >= 0) {
				const t = he(F, o);
				S[o] = Math.max(0, S[o] - t);
			}
			const a = Sw(n, F, I, N, s, i);
			a && ({labels: F, paletteHex: I, paletteRgb: N} = a, L = a.gradients, R = a.underlays, S = Pw(F));
			{
				const t = Lw(n, F, s, I.length, L, i.supersample ** 2);
				$ = t?.opacity, z = t?.inkHex;
			}
			b && void 0 !== k && (B = {
				labels: F,
				paletteHex: I,
				paletteRgb: N,
				counts: S,
				paletteClampedTo: U,
				gradients: L,
				underlays: R,
				fillOpacity: $,
				inkHex: z
			}, Yx(m, k, B));
		} else {
			let l;
			if (b && Qx(m).palMisses++, "pixel" !== i.curveMode) {
				const t = function(t, n, e = 1) {
					const { width: o, height: r, data: s } = t, i = new Uint8Array(o * r), a = (t, n) => Math.abs(s[t] - s[n]) + Math.abs(s[t + 1] - s[n + 1]) + Math.abs(s[t + 2] - s[n + 2]), l = 4 * e, c = e * o * 4;
					for (let h = 0; h < r; h++) for (let t = 0; t < o; t++) {
						const s = h * o + t, f = 4 * s;
						let u = !1;
						(t + e < o && a(f, f + l) >= n || t >= e && a(f, f - l) >= n || h + e < r && a(f, f + c) >= n || h >= e && a(f, f - c) >= n) && (u = !0), i[s] = u ? 1 : 0;
					}
					return {
						width: o,
						height: r,
						data: i
					};
				}(n, 40, i.supersample);
				l = {
					width: n.width,
					height: n.height,
					data: new Uint8Array(n.width * n.height)
				};
				for (let n = 0; n < l.data.length; n++) l.data[n] = 0 === t.data[n] ? 1 : 0;
			}
			const f = function(t, n) {
				const { width: r, height: s, data: i } = t, l = r * s, h = P(n.k, 2, 64), f = P(n.quality, 1, 10), u = n.mask ? n.mask.data : null, y = "oklab" === n.colorSpace, g = new Int32Array(l), m = n.fixedPalette;
				if (null != m && m.length > 0) {
					const n = [];
					for (const t of m) {
						const e = a(t);
						null !== e && n.push(e);
					}
					if (n.length > 0) {
						const o = n.length, a = new Float32Array(3 * o), h = new Uint8Array(3 * o), f = [];
						for (let t = 0; t < o; t++) {
							const [o, r, s] = n[t];
							if (h[3 * t] = o, h[3 * t + 1] = r, h[3 * t + 2] = s, f.push(c(o, r, s)), y) {
								const [n, i, l] = e(o / 255, r / 255, s / 255);
								a[3 * t] = n, a[3 * t + 1] = i, a[3 * t + 2] = l;
							} else a[3 * t] = o / 255, a[3 * t + 1] = r / 255, a[3 * t + 2] = s / 255;
						}
						return {
							labels: {
								width: r,
								height: s,
								data: g,
								count: o
							},
							paletteHex: f,
							paletteRgb: h,
							counts: Vt(g, a, o, i, y ? W(t) : null, u, l, null, !1)
						};
					}
				}
				const M = /* @__PURE__ */ new Map();
				let x = 0, w = !1;
				for (let e = 0, o = 0; e < l; e++, o += 4) {
					if (null !== u) {
						if (0 === u[e]) continue;
						x++;
					}
					if (w) continue;
					const t = i[o] << 16 | i[o + 1] << 8 | i[o + 2], n = M.get(t);
					if (void 0 === n) {
						if (M.size === h) {
							if (w = !0, M.clear(), null === u) break;
							continue;
						}
						M.set(t, 1);
					} else M.set(t, n + 1);
				}
				if (null === u && (x = l), 0 === x) return g.fill(-1), {
					labels: {
						width: r,
						height: s,
						data: g,
						count: 0
					},
					paletteHex: [],
					paletteRgb: /* @__PURE__ */ new Uint8Array(0),
					counts: /* @__PURE__ */ new Uint32Array(0)
				};
				if (!w) {
					const t = M.size, n = new Int32Array(t), e = new Uint32Array(t), o = /* @__PURE__ */ new Map();
					let a = 0;
					for (const [r, s] of M) n[a] = r, e[a] = s, o.set(r, a), a++;
					const h = Jt(e, t), f = new Int32Array(t), d = new Uint8Array(3 * t), y = [], p = new Uint32Array(t);
					for (let r = 0; r < t; r++) {
						const t = h[r];
						f[t] = r;
						const o = n[t], s = o >> 16 & 255, i = o >> 8 & 255, a = 255 & o;
						d[3 * r] = s, d[3 * r + 1] = i, d[3 * r + 2] = a, y.push(c(s, i, a)), p[r] = e[t];
					}
					for (let r = 0, s = 0; r < l; r++, s += 4) {
						if (null !== u && 0 === u[r]) {
							g[r] = -1;
							continue;
						}
						const t = i[s] << 16 | i[s + 1] << 8 | i[s + 2];
						g[r] = f[o.get(t)];
					}
					return {
						labels: {
							width: r,
							height: s,
							data: g,
							count: t
						},
						paletteHex: y,
						paletteRgb: d,
						counts: p
					};
				}
				const b = y ? W(t) : null, A = function(t) {
					let n = t >>> 0;
					return () => {
						n = n + 1831565813 | 0;
						let t = Math.imul(n ^ n >>> 15, 1 | n);
						return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
					};
				}(n.seed), k = n.sampleMask ? n.sampleMask.data : null;
				let v = null, F = x;
				if (null !== k) {
					let t = 0;
					for (let n = 0; n < l; n++) null !== u && 0 === u[n] || 0 === k[n] || t++;
					if (t >= Math.max(h, 256)) {
						const n = new Int32Array(t);
						let e = 0;
						for (let t = 0; t < l; t++) null !== u && 0 === u[t] || 0 === k[t] || (n[e++] = t);
						v = n, F = t;
					}
				}
				const I = Math.min(F, 2e4 + 2e4 * f), N = new Int32Array(I);
				if (null !== v) if (F <= I) for (let e = 0; e < F; e++) N[e] = v[e];
				else for (let e = 0; e < I; e++) N[e] = v[A() * F | 0];
				else if (x <= I) {
					let t = 0;
					for (let n = 0; n < l; n++) null !== u && 0 === u[n] || (N[t++] = n);
				} else if (null === u) for (let e = 0; e < I; e++) N[e] = A() * l | 0;
				else {
					const t = new Int32Array(x);
					let n = 0;
					for (let e = 0; e < l; e++) 0 !== u[e] && (t[n++] = e);
					for (let e = 0; e < I; e++) N[e] = t[A() * x | 0];
				}
				const S = new Float32Array(3 * I);
				if (null !== b) for (let e = 0, o = 0; e < I; e++, o += 3) {
					const t = 3 * N[e];
					S[o] = b[t], S[o + 1] = b[t + 1], S[o + 2] = b[t + 2];
				}
				else for (let e = 0, o = 0; e < I; e++, o += 3) {
					const t = 4 * N[e];
					S[o] = i[t] / 255, S[o + 1] = i[t + 1] / 255, S[o + 2] = i[t + 2] / 255;
				}
				const C = new Float32Array(3 * h), U = new Float64Array(I).fill(1 / 0), L = 3 * (A() * I | 0);
				C[0] = S[L], C[1] = S[L + 1], C[2] = S[L + 2];
				for (let e = 1; e < h; e++) {
					const t = C[3 * (e - 1)], n = C[3 * (e - 1) + 1], o = C[3 * (e - 1) + 2];
					let r = 0;
					for (let e = 0, i = 0; e < I; e++, i += 3) {
						const s = S[i] - t, a = S[i + 1] - n, l = S[i + 2] - o, c = s * s + a * a + l * l;
						c < U[e] && (U[e] = c), r += U[e];
					}
					let s = I - 1;
					if (r > 0) {
						const t = A() * r;
						let n = 0;
						for (let e = 0; e < I; e++) if (n += U[e], n >= t) {
							s = e;
							break;
						}
					} else s = A() * I | 0;
					C[3 * e] = S[3 * s], C[3 * e + 1] = S[3 * s + 1], C[3 * e + 2] = S[3 * s + 2];
				}
				const R = 8 + 3 * f, $ = new Float64Array(3 * h), q = new Uint32Array(h);
				for (let e = 0; e < R; e++) {
					$.fill(0), q.fill(0);
					for (let n = 0, e = 0; n < I; n++, e += 3) {
						const t = S[e], n = S[e + 1], o = S[e + 2];
						let r = 0, s = 1 / 0;
						for (let e = 0, a = 0; e < h; e++, a += 3) {
							const i = t - C[a], l = n - C[a + 1], c = o - C[a + 2], h = i * i + l * l + c * c;
							h < s && (s = h, r = e);
						}
						const i = 3 * r;
						$[i] += t, $[i + 1] += n, $[i + 2] += o, q[r]++;
					}
					let t = 0;
					for (let n = 0, e = 0; n < h; n++, e += 3) {
						if (0 === q[n]) continue;
						const o = 1 / q[n], r = $[e] * o, s = $[e + 1] * o, i = $[e + 2] * o, a = r - C[e], l = s - C[e + 1], c = i - C[e + 2], h = Math.sqrt(a * a + l * l + c * c);
						h > t && (t = h), C[e] = r, C[e + 1] = s, C[e + 2] = i;
					}
					if (t < 1e-4) break;
				}
				null !== v && null !== k && function(t, n, e, r, s, i, a, l) {
					let c = 0;
					for (let o = 0; o < l; o++) null !== i && 0 === i[o] || c++;
					const h = Math.max(16, .001 * c), f = (t, n) => {
						null !== s ? (n[0] = s[3 * t], n[1] = s[3 * t + 1], n[2] = s[3 * t + 2]) : (n[0] = r[4 * t] / 255, n[1] = r[4 * t + 1] / 255, n[2] = r[4 * t + 2] / 255);
					}, u = /* @__PURE__ */ new Float64Array(3), d = new Uint8Array(n);
					for (let o = 0; o < n; o++) d[o] = e[o] > 0 ? 1 : 0;
					let y = 0;
					const p = [
						0,
						0,
						0
					];
					if (null !== i) for (let o = 0; o < l; o++) 0 === i[o] && (p[0] += r[4 * o], p[1] += r[4 * o + 1], p[2] += r[4 * o + 2], y++);
					for (let g = 0; g < 4; g++) {
						const c = new Float64Array(3 * n);
						for (let e = 0; e < n; e++) if (null !== s) {
							const [n, r, s] = o(t[3 * e], t[3 * e + 1], t[3 * e + 2]);
							c[3 * e] = n, c[3 * e + 1] = r, c[3 * e + 2] = s;
						} else c[3 * e] = t[3 * e], c[3 * e + 1] = t[3 * e + 1], c[3 * e + 2] = t[3 * e + 2];
						const g = [];
						for (let t = 0; t < n; t++) d[t] && g.push(t);
						const m = [];
						for (const t of g) m.push(c[3 * t], c[3 * t + 1], c[3 * t + 2]);
						y > 0 && m.push(p[0] / y / 255, p[1] / y / 255, p[2] / y / 255);
						const M = m.length / 3, x = [], w = [];
						for (let n = 0; n < l; n++) {
							if (0 !== a[n] || null !== i && 0 === i[n]) continue;
							f(n, u);
							let e = 1 / 0;
							for (const n of g) {
								const o = u[0] - t[3 * n], r = u[1] - t[3 * n + 1], s = u[2] - t[3 * n + 2], i = o * o + r * r + s * s;
								i < e && (e = i);
							}
							if (e <= .0225) continue;
							const o = r[4 * n] / 255, s = r[4 * n + 1] / 255, l = r[4 * n + 2] / 255;
							let c = !1;
							for (let t = 0; t < M && !c; t++) for (let n = t + 1; n < M; n++) {
								const e = m[3 * n] - m[3 * t], r = m[3 * n + 1] - m[3 * t + 1], i = m[3 * n + 2] - m[3 * t + 2], a = e * e + r * r + i * i;
								if (a < 1e-9) continue;
								let h = ((o - m[3 * t]) * e + (s - m[3 * t + 1]) * r + (l - m[3 * t + 2]) * i) / a;
								h = h < 0 ? 0 : h > 1 ? 1 : h;
								const f = o - m[3 * t] - h * e, u = s - m[3 * t + 1] - h * r, d = l - m[3 * t + 2] - h * i;
								if (f * f + u * u + d * d < .0036) {
									c = !0;
									break;
								}
							}
							c || (x.push(n), w.push(e));
						}
						if (x.length < h) return;
						let b = -1;
						for (let t = 0; t < n; t++) if (!d[t]) {
							b = t;
							break;
						}
						if (b < 0) {
							let n = .0036;
							for (let o = 0; o < g.length; o++) for (let r = o + 1; r < g.length; r++) {
								const s = g[o], i = g[r], a = t[3 * s] - t[3 * i], l = t[3 * s + 1] - t[3 * i + 1], c = t[3 * s + 2] - t[3 * i + 2], h = a * a + l * l + c * c;
								h < n && (n = h, b = e[s] < e[i] ? s : i);
							}
						}
						if (b < 0) return;
						const A = x.map((t, n) => n).toSorted((t, n) => w[n] - w[t] || x[t] - x[n]), k = Math.max(1, A.length >> 2);
						let v = 0, F = 0, I = 0;
						for (let t = 0; t < k; t++) f(x[A[t]], u), v += u[0], F += u[1], I += u[2];
						t[3 * b] = v / k, t[3 * b + 1] = F / k, t[3 * b + 2] = I / k, d[b] = 1, e[b] = k;
					}
				}(C, h, q, i, b, u, k, l);
				const z = new Float64Array(3 * h);
				let T = Vt(g, C, h, i, b, u, l, z, y), E = 0;
				const B = new Int32Array(h);
				for (let e = 0; e < h; e++) 0 !== T[e] ? (B[e] = E, C[3 * E] = C[3 * e], C[3 * E + 1] = C[3 * e + 1], C[3 * E + 2] = C[3 * e + 2], z[3 * E] = z[3 * e], z[3 * E + 1] = z[3 * e + 1], z[3 * E + 2] = z[3 * e + 2], T[E] = T[e], E++) : B[e] = -1;
				if (E < h) {
					for (let t = 0; t < l; t++) g[t] >= 0 && (g[t] = B[g[t]]);
					T = T.slice(0, E);
				}
				if (!0 === n.autoK && E > 1) {
					const t = new Float64Array(3 * E), n = new Float64Array(3 * E), o = (n) => {
						if (y) t[3 * n] = C[3 * n], t[3 * n + 1] = C[3 * n + 1], t[3 * n + 2] = C[3 * n + 2];
						else {
							const [o, r, s] = e(C[3 * n], C[3 * n + 1], C[3 * n + 2]);
							t[3 * n] = o, t[3 * n + 1] = r, t[3 * n + 2] = s;
						}
					}, r = (t) => {
						const e = 1 / T[t], [o, r, s] = d(z[3 * t] * e / 255, z[3 * t + 1] * e / 255, z[3 * t + 2] * e / 255);
						n[3 * t] = o, n[3 * t + 1] = r, n[3 * t + 2] = s;
					};
					for (let e = 0; e < E; e++) o(e), r(e);
					const s = new Uint8Array(E).fill(1), i = new Int32Array(E);
					for (let e = 0; e < E; e++) i[e] = e;
					const a = 9e-4, c = (t, n) => {
						const e = T[t], a = T[n], l = e + a;
						C[3 * t] = (C[3 * t] * e + C[3 * n] * a) / l, C[3 * t + 1] = (C[3 * t + 1] * e + C[3 * n + 1] * a) / l, C[3 * t + 2] = (C[3 * t + 2] * e + C[3 * n + 2] * a) / l, z[3 * t] += z[3 * n], z[3 * t + 1] += z[3 * n + 1], z[3 * t + 2] += z[3 * n + 2], T[t] = l, s[n] = 0, i[n] = t, o(t), r(t);
					};
					for (;;) {
						let n = -1, e = -1, o = 1 / 0;
						for (let r = 0; r < E; r++) if (0 !== s[r]) for (let i = r + 1; i < E; i++) {
							if (0 === s[i]) continue;
							const a = t[3 * r] - t[3 * i], l = t[3 * r + 1] - t[3 * i + 1], c = t[3 * r + 2] - t[3 * i + 2], h = a * a + l * l + c * c;
							h < o && (o = h, n = r, e = i);
						}
						if (n < 0 || o >= a) break;
						c(n, e);
					}
					for (;;) {
						let t = -1, e = -1, o = 1 / 0;
						for (let r = 0; r < E; r++) if (0 !== s[r]) for (let i = r + 1; i < E; i++) {
							if (0 === s[i]) continue;
							const a = p(n[3 * r], n[3 * r + 1], n[3 * r + 2], n[3 * i], n[3 * i + 1], n[3 * i + 2]);
							a < o && (o = a, t = r, e = i);
						}
						if (t < 0 || o >= 1.5) break;
						c(t, e);
					}
					const h = new Int32Array(E);
					let f = 0;
					for (let e = 0; e < E; e++) 0 !== s[e] && (h[e] = f, C[3 * f] = C[3 * e], C[3 * f + 1] = C[3 * e + 1], C[3 * f + 2] = C[3 * e + 2], z[3 * f] = z[3 * e], z[3 * f + 1] = z[3 * e + 1], z[3 * f + 2] = z[3 * e + 2], T[f] = T[e], f++);
					if (f < E) {
						const t = new Int32Array(E);
						for (let n = 0; n < E; n++) {
							let e = n;
							for (; i[e] !== e;) e = i[e];
							t[n] = h[e];
						}
						for (let n = 0; n < l; n++) g[n] >= 0 && (g[n] = t[g[n]]);
						T = T.slice(0, f), E = f;
					}
				}
				const j = Jt(T, E), O = new Int32Array(E), D = new Uint8Array(3 * E), K = [], H = new Uint32Array(E);
				for (let e = 0; e < E; e++) {
					const t = j[e];
					O[t] = e;
					const n = 1 / T[t], o = Math.round(z[3 * t] * n), r = Math.round(z[3 * t + 1] * n), s = Math.round(z[3 * t + 2] * n);
					D[3 * e] = o, D[3 * e + 1] = r, D[3 * e + 2] = s, K.push(c(o, r, s)), H[e] = T[t];
				}
				for (let e = 0; e < l; e++) g[e] >= 0 && (g[e] = O[g[e]]);
				return {
					labels: {
						width: r,
						height: s,
						data: g,
						count: E
					},
					paletteHex: K,
					paletteRgb: D,
					counts: H
				};
			}(n, {
				k: i.paletteSize,
				colorSpace: i.colorSpace,
				quality: i.quantizeQuality,
				seed: 49734321,
				mask: r,
				sampleMask: l,
				autoK: i.autoPaletteSize,
				fixedPalette: i.palette
			});
			if (U = i.autoPaletteSize && f.paletteHex.length < i.paletteSize ? f.paletteHex.length : void 0, await t.tick(), t.stage("segment"), i.colorCoherence > 0 && function(t, n, e, o, r, s) {
				const { width: i, height: a, data: l } = t;
				if (o <= 0 || 0 === i * a) return t;
				const c = s?.data ?? null, h = /* @__PURE__ */ new Int32Array(8), f = /* @__PURE__ */ new Int32Array(9);
				let u = l.slice();
				for (let d = 0; d < 4; d++) {
					let t = !1;
					for (let r = 0; r < a; r++) for (let s = 0; s < i; s++) {
						const d = r * i + s, y = u[d];
						if (-1 === y || null !== c && 0 !== c[d]) continue;
						let p = 0, g = 1;
						f[0] = y;
						for (let t = -1; t <= 1; t++) {
							const n = r + t;
							if (!(n < 0 || n >= a)) for (let e = -1; e <= 1; e++) {
								if (0 === e && 0 === t) continue;
								const o = s + e;
								if (o < 0 || o >= i) continue;
								const r = u[n * i + o];
								if (-1 === r) continue;
								h[p++] = r;
								let a = !1;
								for (let t = 0; t < g; t++) if (f[t] === r) {
									a = !0;
									break;
								}
								a || (f[g++] = r);
							}
						}
						const m = 3 * d, M = n[m], x = n[m + 1], w = n[m + 2];
						let b = y, A = 1 / 0;
						for (let t = 0; t < g; t++) {
							const n = f[t], r = 3 * n, s = M - e[r], i = x - e[r + 1], a = w - e[r + 2];
							let l = 0;
							for (let t = 0; t < p; t++) h[t] === n && l++;
							const c = s * s + i * i + a * a + o * (p - l);
							c < A && (A = c, b = n);
						}
						b !== y && (l[d] = b, t = !0);
					}
					if (!t) break;
					d + 1 < 4 && (u = l.slice());
				}
			}(f.labels, W(n), function(t) {
				const n = t.length / 3 | 0, o = new Float32Array(3 * n);
				for (let r = 0; r < n; r++) {
					const [n, s, i] = e(t[3 * r] / 255, t[3 * r + 1] / 255, t[3 * r + 2] / 255);
					o[3 * r] = n, o[3 * r + 1] = s, o[3 * r + 2] = i;
				}
				return o;
			}(f.paletteRgb), .03 * i.colorCoherence, 0, v ?? void 0), i.dissolveBands > 0 && function(t, n, e) {
				const { width: o, height: r, data: s } = t;
				if (n <= 0 || 0 === o * r) return t;
				const i = e?.data ?? null, a = /* @__PURE__ */ new Int32Array(8);
				let l = s.slice();
				for (let c = 0; c < n; c++) {
					let t = !1;
					for (let n = 0; n < r; n++) for (let e = 0; e < o; e++) {
						const c = n * o + e, h = l[c];
						if (-1 === h || null !== i && 0 !== i[c]) continue;
						let f = 0;
						for (let t = -1; t <= 1; t++) {
							const s = n + t;
							if (!(s < 0 || s >= r)) for (let n = -1; n <= 1; n++) {
								if (0 === n && 0 === t) continue;
								const r = e + n;
								if (r < 0 || r >= o) continue;
								const i = l[s * o + r];
								-1 !== i && (a[f++] = i);
							}
						}
						let u = 0, d = -1, y = 0;
						for (let t = 0; t < f; t++) {
							const n = a[t];
							if (n === h) {
								u++;
								continue;
							}
							let e = 0;
							for (let t = 0; t < f; t++) a[t] === n && e++;
							(e > y || e === y && (-1 === d || n < d)) && (y = e, d = n);
						}
						u <= 2 && y >= 3 && -1 !== d && (s[c] = d, t = !0);
					}
					if (!t) break;
					c + 1 < n && (l = s.slice());
				}
			}(f.labels, i.dissolveBands, v ?? void 0), "color" !== i.mode || null !== i.palette || "pixel" === i.curveMode || null !== v || i.gradients || function(t, n, e) {
				const { width: o, height: r, data: s } = n, i = n.count, a = o * r;
				if (i < 3 || 0 === a) return n;
				const l = t.data, c = new Uint32Array(i), h = new Uint32Array(i), f = new Uint32Array(i * i);
				for (let m = 0; m < r; m++) {
					const t = m * o;
					for (let n = 0; n < o; n++) {
						const e = t + n, a = s[e];
						if (a < 0 || a >= i) continue;
						c[a]++;
						let l = !0;
						const u = a * i;
						if (n > 0) {
							const t = s[e - 1];
							t !== a && (l = !1, t >= 0 && t < i && f[u + t]++);
						}
						if (n < o - 1) {
							const t = s[e + 1];
							t !== a && (l = !1, t >= 0 && t < i && f[u + t]++);
						}
						if (m > 0) {
							const t = s[e - o];
							t !== a && (l = !1, t >= 0 && t < i && f[u + t]++);
						}
						if (m < r - 1) {
							const t = s[e + o];
							t !== a && (l = !1, t >= 0 && t < i && f[u + t]++);
						}
						l && h[a]++;
					}
				}
				const u = new Int32Array(i).fill(-1), d = new Int32Array(i).fill(-1);
				for (let m = 0; m < i; m++) {
					if (c[m] < 8) continue;
					if (h[m] >= .5 * c[m]) continue;
					const t = m * i;
					let n = -1, e = -1, o = 0, r = 0, s = 0;
					for (let a = 0; a < i; a++) {
						const i = f[t + a];
						0 !== i && (s += i, i > o || i === o && a < n ? (e = n, r = o, n = a, o = i) : (i > r || i === r && a < e) && (e = a, r = i));
					}
					n < 0 || e < 0 || 0 === s || o + r < .7 * s || (u[m] = n, d[m] = e);
				}
				const y = new Uint32Array(i);
				for (let m = 0; m < a; m++) {
					const t = s[m];
					if (t < 0 || t >= i || u[t] < 0) continue;
					const { t: n, resid2: o } = zt(l, m, e, u[t], d[t]);
					n < 0 || o <= 144 && n >= .1 && n <= .9 && y[t]++;
				}
				const p = new Uint8Array(i);
				let g = !1;
				for (let m = 0; m < i; m++) u[m] < 0 || y[m] < .8 * c[m] || (p[m] = 1, g = !0);
				if (!g) return n;
				for (let m = 0; m < a; m++) {
					const t = s[m];
					if (t < 0 || t >= i || 0 === p[t]) continue;
					const { t: n } = zt(l, m, e, u[t], d[t]);
					s[m] = n >= .5 ? u[t] : d[t];
				}
			}(n, f.labels, f.paletteRgb), i.preserveDetails) {
				const t = new Float32Array(3 * f.paletteHex.length);
				for (let n = 0; n < f.paletteHex.length; n++) {
					const [o, r, s] = e(f.paletteRgb[3 * n] / 255, f.paletteRgb[3 * n + 1] / 255, f.paletteRgb[3 * n + 2] / 255);
					t[3 * n] = o, t[3 * n + 1] = r, t[3 * n + 2] = s;
				}
				le(f.labels, i.minRegionArea, {
					oklab: t,
					keepContrast: .1,
					protect: v ?? void 0
				});
			} else v ? le(f.labels, i.minRegionArea, { protect: v }) : le(f.labels, i.minRegionArea);
			if (F = f.labels, null === i.palette) {
				const t = function(t, n, e) {
					const { width: o, height: r, data: s } = n, i = t.data, a = n.count, l = new Uint32Array(768 * a), h = new Uint32Array(768 * a), f = new Uint32Array(a), u = new Uint32Array(a);
					for (let c = 0; c < r; c++) {
						const t = c * o;
						for (let n = 0; n < o; n++) {
							const e = t + n, d = s[e];
							if (d < 0 || d >= a) continue;
							const y = 4 * e, p = 768 * d;
							h[p + i[y]]++, h[p + 256 + i[y + 1]]++, h[p + 512 + i[y + 2]]++, u[d]++, n > 0 && n < o - 1 && c > 0 && c < r - 1 && s[e - 1] === d && s[e + 1] === d && s[e - o] === d && s[e + o] === d && (l[p + i[y]]++, l[p + 256 + i[y + 1]]++, l[p + 512 + i[y + 2]]++, f[d]++);
						}
					}
					const d = new Uint8Array(3 * a);
					d.set(e.subarray(0, Math.min(e.length, 3 * a)));
					const y = new Array(a);
					for (let p = 0; p < a; p++) {
						const t = f[p] >= 16, n = t ? l : h, e = t ? f[p] : u[p];
						if (e > 0) {
							const t = 768 * p;
							for (let o = 0; o < 3; o++) {
								const r = e + 1 >> 1;
								let s = 0, i = 0;
								for (; i < 255 && (s += n[t + 256 * o + i], !(s >= r)); i++);
								d[3 * p + o] = i;
							}
						}
						y[p] = c(d[3 * p], d[3 * p + 1], d[3 * p + 2]);
					}
					return {
						paletteRgb: d,
						paletteHex: y
					};
				}(n, F, f.paletteRgb);
				I = t.paletteHex, N = t.paletteRgb;
			} else I = f.paletteHex, N = f.paletteRgb;
			S = new Uint32Array(F.count);
			for (let t = 0; t < F.data.length; t++) {
				const n = F.data[t];
				n >= 0 && S[n]++;
			}
			const u = i.omitBackground ? $w(n, I) : -1;
			if (u >= 0) {
				const t = he(F, u);
				S[u] = Math.max(0, S[u] - t);
			}
			const y = Sw(n, F, I, N, s, i);
			if (y && ({labels: F, paletteHex: I, paletteRgb: N} = y, L = y.gradients, R = y.underlays, S = Pw(F)), null === i.palette) {
				const t = Lw(n, F, s, I.length, L, i.supersample ** 2);
				$ = t?.opacity, z = t?.inkHex;
			}
			await t.tick(), b && void 0 !== k && (B = {
				labels: F,
				paletteHex: I,
				paletteRgb: N,
				counts: S,
				paletteClampedTo: U,
				gradients: L,
				underlays: R,
				fillOpacity: $,
				inkHex: z
			}, Yx(m, k, B));
		}
		void 0 !== U && u.push({
			code: "palette-clamped",
			severity: "info",
			message: `Palette reduced to ${U} colors (near-duplicates merged).`,
			params: { count: U }
		});
		const j = new Array(I.length), O = new Array(I.length);
		for (let e = 0; e < I.length; e++) {
			const t = L?.[e];
			if (t) {
				const n = `g${f.length}`;
				f.push({
					id: n,
					...t
				}), j[e] = `url(#${n})`, O[e] = t.stops.map((t) => t.color);
			} else j[e] = I[e], O[e] = [I[e]];
		}
		const D = (t) => R?.[t] ?? -1, K = (t) => $?.[t], H = (t) => z?.[t], X = (t) => {
			const n = {
				fill: j[t],
				colors: O[t]
			}, e = D(t);
			return e >= 0 ? [{
				fill: j[e],
				unfoldable: !0,
				colors: O[e]
			}, n] : [n];
		}, G = (t) => void 0 !== K(t) || (L?.[t]?.stops.some((t) => (t.opacity ?? 1) < 1) ?? !1), Z = (t) => {
			const n = K(t), e = H(t);
			return void 0 !== n && void 0 !== e ? [{
				fill: e,
				colors: [e],
				opacity: n
			}] : X(t);
		};
		t.tracing && t.emitStep(() => {
			const t = [ja(I, S)], n = function(t, n = 24) {
				const e = [];
				for (const a of t) a > 0 && e.push(Math.log10(a));
				if (0 === e.length) return null;
				let o = e[0], r = e[0];
				for (const a of e) a < o && (o = a), a > r && (r = a);
				o = Math.floor(o), r = Math.max(o + 1, Math.ceil(r));
				const s = new Array(n).fill(0), i = r - o;
				for (const a of e) s[Math.min(n - 1, Math.floor((a - o) / i * n))]++;
				return {
					kind: "histogram",
					label: "Region sizes",
					values: s,
					min: o,
					max: r,
					xLabel: "log₁₀ pixels",
					log: !0
				};
			}(S);
			return n && t.push(n), {
				code: "segment",
				label: "Palette & regions",
				rasters: [Ta(F, I, "Label map")],
				charts: t,
				metrics: {
					colors: I.length,
					regions: Wa(S),
					gradients: L ? L.filter(Boolean).length : 0
				},
				notes: [`Segmentation: ${i.segmentation}; min region ${i.minRegionArea}px.`]
			};
		}), t.stage("trace");
		const Q = {
			curveMode: i.curveMode,
			smoothing: i.smoothing,
			curveOptimize: i.curveOptimize,
			optTolerance: i.optTolerance,
			cornerThreshold: i.cornerThreshold,
			scale: i.supersample
		}, Y = i.preserveDetails || v ? 1 : Math.max(1, i.minRegionArea), _ = [], V = x.helpers, J = void 0 !== k ? `${x.scope}|${k}` : `#${x.serial}`, tt = "pixel" !== i.curveMode, nt = tt && null !== s && i.alphaThreshold > 0 ? function(t, n, e, o) {
			const r = Math.min(255, Math.max(0, o)) / 255, s = .5 / Math.max(1 - r, 1e-6), i = .5 / Math.max(r, 1e-6), a = new Float32Array(t.length);
			for (let l = 0; l < t.length; l++) {
				const n = t[l] / 255 - r;
				a[l] = n * (n > 0 ? s : i);
			}
			return {
				width: n,
				height: e,
				data: a
			};
		}(s, n.width, n.height, i.alphaThreshold) : void 0, et = tt && (I.length > 1 || void 0 !== nt), ot = void 0 !== nt ? i.alphaThreshold : void 0, rt = w && "pixel" !== i.curveMode ? await xx({
			labels: F,
			image: n,
			alpha: s,
			paints: I.map((t, n) => ({
				hex: t,
				gradient: L?.[n] ?? void 0,
				under: D(n) >= 0 ? I[D(n)] : void 0,
				opacity: K(n),
				ink: H(n)
			})),
			scale: i.supersample,
			source: w.source,
			sigmaNoise: T ?? (w.soft ? qx(n, F, N) : void 0),
			onStage: w.onStage,
			solveKernel: w.solveKernel,
			fitEdges: fw(t, x)
		}) : void 0, it = rt?.geo, at = rt?.fits;
		if ("cutout" === i.layering || "nested" === i.layering) {
			const e = i.optimizeSvg ? i.precision : void 0, o = et ? {
				pixels: n.data,
				paletteRgb: N,
				alpha: nt
			} : void 0, r = {
				...Q,
				colorField: o,
				refineChain: void 0 === e ? void 0 : (t) => gM(t, e)
			};
			let a, c;
			if (it || (V ? {network: a, fits: c} = await async function(t, n, e, o, r, s, i, a, l, c, h) {
				const f = Xu(e);
				s && n.setImage(c.scope, o, r), n.setChains(h, f);
				const u = new Array(f.chains.length);
				let d = 0;
				for await (const y of n.dispatch({
					kind: "fit-chains",
					total: f.chains.length,
					stateKey: h,
					curve: a,
					batch: Aw,
					paletteRgb: s,
					alphaThreshold: i,
					arcPrecision: l
				})) u[y.unit] = {
					open: y.shapes[0],
					closed: y.shapes[1]
				}, d++, 0 === (d & bw) && (t.progress(d / f.chains.length), await t.tick());
				return {
					network: f,
					fits: u
				};
			}(t, V, F, n, s, et ? N : void 0, ot, Q, e, x, J) : (a = Xu(F), c = function(t, n) {
				const e = new Array(t.chains.length);
				for (let o = 0; o < t.chains.length; o++) e[o] = Wu(t, o, n);
				return e;
			}(a, r))), "nested" === i.layering) (function(t, n, e, o, r, s, i) {
				const a = t.map(() => []), l = [];
				for (let d = 0; d < t.length; d++) t[d].parent >= 0 ? a[t[d].parent].push(d) : l.push(d);
				const c = (n, e) => t[e].area - t[n].area || n - e;
				l.sort(c);
				for (const d of a) d.sort(c);
				const h = (n) => {
					const e = i?.(t[n].label);
					return void 0 !== e && 1 === e.length && void 0 !== e[0].opacity ? e[0] : void 0;
				}, f = (e) => o(t[e].label) < 0 && n[t[e].label].startsWith("#") && void 0 === h(e), u = (i) => {
					const l = new Uint8Array(i.length);
					for (let c = 0; c < i.length; c++) {
						if (l[c]) continue;
						l[c] = 1;
						const d = i[c], y = t[d].label, p = o(y);
						if (!f(d)) {
							const o = ww(t[d]), i = h(d);
							for (const a of p >= 0 ? [p, y] : [y]) {
								const l = a === y && void 0 !== i;
								Rw(r, l ? i.colors : e[a]), s.push({
									commands: t[d].commands,
									fill: l ? i.fill : n[a],
									fillRule: "evenodd",
									...l ? { fillOpacity: i.opacity } : {},
									...o ? { primitive: o } : {},
									...a === p ? { unfoldable: !0 } : {}
								});
							}
							u(a[d]);
							continue;
						}
						const g = [d];
						for (let e = c + 1; e < i.length; e++) {
							if (l[e]) continue;
							const o = i[e];
							f(o) && n[t[o].label] === n[y] && (l[e] = 1, g.push(o));
						}
						const m = [];
						for (const n of g) m.push(...t[n].commands);
						Rw(r, e[y]);
						const M = 1 === g.length ? ww(t[d]) : null;
						s.push({
							commands: m,
							fill: n[y],
							fillRule: "evenodd",
							...M ? { primitive: M } : {}
						});
						for (const t of g) u(a[t]);
					}
				};
				u(l);
			})(it && at ? function(t, n, e) {
				const { faces: o } = t.map, r = new Int32Array(o.count).fill(-1), s = [];
				for (let i = 0; i < o.count; i++) {
					const a = o.label[i];
					if (a < 0) continue;
					r[i] = s.length;
					const l = [], c = [];
					let h = 0;
					for (const o of t.rings[i]) {
						if (!o.outer && !bx(t, o, e)) continue;
						const r = fx(o, n);
						if (kx(r)) {
							o.outer && (h = Math.abs(wx(bd(t.map, o))) / 2);
							for (const t of r) l.push(t);
							c.push(o);
						}
					}
					const f = 1 === c.length ? dx(c[0], n) : null;
					s.push({
						label: a,
						commands: l,
						area: h,
						parent: -1,
						primitive: f
					});
				}
				for (let i = 0; i < o.count; i++) {
					if (r[i] < 0) continue;
					let n = t.nesting.parent[i];
					for (; n >= 0 && r[n] < 0;) n = t.nesting.parent[n];
					s[r[i]].parent = n >= 0 ? r[n] : -1;
				}
				return s;
			}(it, at, G) : function(t, n) {
				const { chains: e } = t, o = t.width + 1, r = new Array(e.length).fill(null), s = (t) => {
					const e = t.chain, o = n[e].closed;
					return t.forward ? o : r[e] ??= al(o);
				}, i = (t) => {
					const o = t.chain;
					return t.forward ? n[o].open : r[o] ??= ed(al([{
						type: "M",
						x: e[o].points[0],
						y: e[o].points[1]
					}, ...n[o].open]));
				}, a = /* @__PURE__ */ new Map(), l = (t, n) => n * o + t, c = (t, n) => {
					if (t < 0) return;
					const o = e[n.chain].points, r = n.forward ? o[0] : o[o.length - 2], s = n.forward ? o[1] : o[o.length - 1];
					let i = a.get(t);
					i || (i = /* @__PURE__ */ new Map(), a.set(t, i));
					const c = l(r, s);
					let h = i.get(c);
					h || (h = [], i.set(c, h)), h.push(n);
				};
				for (let m = 0; m < e.length; m++) c(e[m].right, {
					chain: m,
					forward: !0,
					used: !1
				}), c(e[m].left, {
					chain: m,
					forward: !1,
					used: !1
				});
				const h = [];
				for (const [m, M] of a) for (const t of M.values()) for (const n of t) {
					if (n.used) continue;
					const t = e[n.chain], o = t.points, r = n.forward ? o[0] : o[o.length - 2], a = n.forward ? o[1] : o[o.length - 1], c = Ju(e, n), [f, u] = Yu(r, a, c), [d, y] = _u(r, a, c);
					if (t.loop) {
						n.used = !0;
						const o = (n.forward ? t.shoelace : -t.shoelace) / 2, r = [];
						Zu(e, n, r, !1), r.length >= 2 && (r.length -= 2);
						const i = n.forward ? t.left : t.right, a = s(n);
						h.push({
							label: m,
							commands: Gu(a, o) ? Du(r) : a,
							area: o,
							poly: r,
							probeX: f,
							probeY: u,
							holeX: d,
							holeY: y,
							touchesTransparent: i < 0
						});
						continue;
					}
					let p = 0;
					const g = [], x = [];
					g.push({
						type: "M",
						x: r,
						y: a
					});
					let w = !1, b = n, A = !0;
					for (;;) {
						b.used = !0;
						const t = e[b.chain];
						p += b.forward ? t.shoelace : -t.shoelace, (b.forward ? t.left : t.right) < 0 && (w = !0), g.push(...i(b)), Zu(e, b, x, !A), A = !1;
						const [o, r] = nd(e, b), s = Vu(e, M.get(l(o, r)), td(e, b), n);
						if (!s || s === n) break;
						b = s;
					}
					g.push({ type: "Z" }), x.length >= 2 && (x.length -= 2), h.push({
						label: m,
						commands: Gu(g, p / 2) ? Du(x) : g,
						area: p / 2,
						poly: x,
						probeX: f,
						probeY: u,
						holeX: d,
						holeY: y,
						touchesTransparent: w
					});
				}
				const f = h.length, u = new Float64Array(4 * f);
				for (let m = 0; m < f; m++) {
					let t = 1 / 0, n = 1 / 0, e = -1 / 0, o = -1 / 0;
					const r = h[m].poly;
					for (let s = 0; s < r.length; s += 2) r[s] < t && (t = r[s]), r[s] > e && (e = r[s]), r[s + 1] < n && (n = r[s + 1]), r[s + 1] > o && (o = r[s + 1]);
					u[4 * m] = t, u[4 * m + 1] = n, u[4 * m + 2] = e, u[4 * m + 3] = o;
				}
				const d = (t, n, e) => n >= u[4 * t] && n <= u[4 * t + 2] && e >= u[4 * t + 1] && e <= u[4 * t + 3] && function(t, n, e) {
					let o = !1;
					const r = e.length >> 1;
					for (let s = 0, i = r - 1; s < r; i = s++) {
						const r = e[2 * s + 1], a = e[2 * i + 1];
						if (r > n != a > n) {
							const l = e[2 * s];
							t < l + (n - r) / (a - r) * (e[2 * i] - l) && (o = !o);
						}
					}
					return o;
				}(n, e, h[t].poly), y = new Int32Array(f).fill(-1), p = [];
				for (let m = 0; m < f; m++) h[m].area > 0 && (y[m] = p.length, p.push({
					label: h[m].label,
					commands: h[m].commands,
					area: h[m].area,
					parent: -1
				}));
				const g = [];
				for (let m = 0; m < f; m++) h[m].area < 0 && h[m].touchesTransparent && g.push(m);
				for (const m of g) {
					const t = h[m].holeX, n = h[m].holeY, e = -h[m].area;
					let o = 1 / 0;
					for (const r of g) {
						if (r === m) continue;
						const s = -h[r].area;
						s > e && s < o && d(r, t, n) && (o = s);
					}
					for (let r = 0; r < f; r++) y[r] < 0 || h[r].area < e || h[r].area >= o || d(r, t, n) && p[y[r]].commands.push(...h[m].commands);
				}
				for (let m = 0; m < f; m++) {
					const t = y[m];
					if (t < 0) continue;
					let n = -1, e = 1 / 0;
					for (let o = 0; o < f; o++) o === m || y[o] < 0 || h[o].area < h[m].area || h[o].area >= e || d(o, h[m].probeX, h[m].probeY) && (n = y[o], e = h[o].area);
					p[t].parent = n;
				}
				return p;
			}(a, c), j, O, D, _, l, it && at ? Z : void 0);
			else {
				const t = it && at ? function(t, n) {
					const { faces: e } = t.map, o = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
					for (let s = 0; s < e.count; s++) {
						const i = e.label[s];
						if (i < 0) continue;
						let a = o.get(i);
						void 0 === a && (a = {
							label: i,
							commands: [],
							area: 0,
							holeCount: 0,
							primitive: null
						}, o.set(i, a));
						const l = t.rings[s], c = (r.get(i) ?? 0) + 1;
						r.set(i, c), a.primitive = 1 === c && 1 === l.length ? dx(l[0], n) : null, a.area += e.area[s];
						for (const t of l) {
							const e = fx(t, n);
							if (kx(e)) {
								for (const t of e) a.commands.push(t);
								t.outer || a.holeCount++;
							}
						}
					}
					return [...o.values()].toSorted((t, n) => t.label - n.label);
				}(it, at) : function(t, n) {
					const { chains: e, areas: o } = t, r = t.width + 1, s = new Array(e.length).fill(null), i = (t) => {
						const e = t.chain, o = n[e].closed;
						return t.forward ? o : s[e] ??= al(o);
					}, a = (t) => {
						const o = t.chain;
						return t.forward ? n[o].open : s[o] ??= ed(al([{
							type: "M",
							x: e[o].points[0],
							y: e[o].points[1]
						}, ...n[o].open]));
					}, l = /* @__PURE__ */ new Map(), c = (t, n) => n * r + t, h = (t, n) => {
						if (t < 0) return;
						const o = e[n.chain].points, r = n.forward ? o[0] : o[o.length - 2], s = n.forward ? o[1] : o[o.length - 1];
						let i = l.get(t);
						i || (i = /* @__PURE__ */ new Map(), l.set(t, i));
						const a = c(r, s);
						let h = i.get(a);
						h || (h = [], i.set(a, h)), h.push(n);
					};
					for (let u = 0; u < e.length; u++) h(e[u].right, {
						chain: u,
						forward: !0,
						used: !1
					}), h(e[u].left, {
						chain: u,
						forward: !1,
						used: !1
					});
					const f = [];
					for (const [u, d] of l) {
						const t = [];
						let n = 0;
						for (const o of d.values()) for (const r of o) {
							if (r.used) continue;
							const o = e[r.chain];
							if (o.loop) {
								r.used = !0;
								const s = (r.forward ? o.shoelace : -o.shoelace) / 2;
								s < 0 && n++;
								const a = i(r);
								t.push(...Gu(a, s) ? Qu(e, [r]) : a);
								continue;
							}
							let s = 0;
							const l = [], h = o.points, f = r.forward ? h[0] : h[h.length - 2], u = r.forward ? h[1] : h[h.length - 1];
							l.push({
								type: "M",
								x: f,
								y: u
							});
							const y = [];
							let p = r;
							for (;;) {
								p.used = !0, y.push(p);
								const t = e[p.chain];
								s += p.forward ? t.shoelace : -t.shoelace, l.push(...a(p));
								const [n, o] = nd(e, p), i = Vu(e, d.get(c(n, o)), td(e, p), r);
								if (!i || i === r) break;
								p = i;
							}
							l.push({ type: "Z" }), s / 2 < 0 && n++, t.push(...Gu(l, s / 2) ? Qu(e, y) : l);
						}
						t.length > 0 && f.push({
							label: u,
							commands: t,
							area: o.get(u) ?? 0,
							holeCount: n
						});
					}
					return f;
				}(a, c);
				t.sort((t, n) => n.area - t.area);
				const e = i.supersample, o = C(n.width / e + 2 * x.serialize.offset, i.widthMm), r = i.gapFill <= 0 ? 0 : "mm" === i.unit ? o > 0 ? i.gapFill / o * e : 0 : i.gapFill * e;
				for (const n of t) {
					const t = D(n.label);
					for (const e of t >= 0 ? [t, n.label] : [n.label]) {
						const o = e === t ? void 0 : K(e), s = void 0 !== o ? H(e) : void 0, i = s ?? j[e];
						Rw(_, void 0 !== o && void 0 !== s ? [s] : O[e]);
						const a = "primitive" in n ? n.primitive : null;
						l.push({
							commands: n.commands,
							fill: i,
							fillRule: "evenodd",
							...a ? { primitive: a } : {},
							...void 0 !== o ? { fillOpacity: o } : {},
							...e === t ? { unfoldable: !0 } : {},
							...r > 0 ? {
								stroke: i,
								strokeWidth: r,
								strokeLinejoin: "round"
							} : {}
						});
					}
				}
			}
			t.progress(1);
		} else {
			const e = function(t, n) {
				return [
					t.layering,
					t.groupByColor,
					t.turnPolicy,
					n
				].join("|");
			}(i, Y), o = B?.rings, r = "pixel" !== i.curveMode, a = void 0 === o || o.key !== e || r && et && void 0 === o.polygons ? void 0 : o.layers, c = a && r ? o?.polygons : void 0, f = (t, e, o, r, s) => et ? function(t) {
				const { width: n, height: e, mask: o, labels: r, pixels: s, paletteRgb: i, label: a, alpha: l, position: c, layer: h } = t, f = l?.data, u = (t, n, e, o) => {
					const r = Cl(s, 4 * t, i, 3 * n, 3 * e);
					return r < 0 ? o : r - .5;
				}, d = (t, n) => {
					if (void 0 === f) return n;
					const e = f[t];
					return e < wl ? e : n;
				}, y = (t, r, s, i) => r > 0 && o[t - 1] === i ? t - 1 : r < n - 1 && o[t + 1] === i ? t + 1 : s > 0 && o[t - n] === i ? t - n : s < e - 1 && o[t + n] === i ? t + n : -1;
				let p = -1;
				const g = () => (p < 0 && (p = function(t, n, e) {
					let o = Pl.get(t);
					if (void 0 === o) {
						const r = new Float32Array(n * e);
						for (let n = 0, e = 0; n < r.length; n++, e += 4) {
							const o = t[e + 3] / 255, s = (.2126 * t[e] + .7152 * t[e + 1] + .0722 * t[e + 2]) / 255;
							r[n] = s * o + 1 - o;
						}
						o = q(r, n, e), Pl.set(t, o);
					}
					return o;
				}(s, n, e)), p), m = [0, 0], M = (t, e) => {
					const s = e * n + t, i = 0 !== o[s], l = y(s, t, e, i ? 0 : 1);
					if (l < 0) return !1;
					const [c, h] = i ? [s, l] : [l, s];
					return m[0] = a >= 0 ? a : r[c], m[1] = r[h], m[0] >= 0 && m[1] >= 0;
				}, x = (t, n) => {
					const e = i[3 * t] - i[3 * n], o = i[3 * t + 1] - i[3 * n + 1], r = i[3 * t + 2] - i[3 * n + 2], s = e * e + o * o + r * r;
					return s < 1 ? NaN : 255 * g() / Math.sqrt(s);
				}, w = (t) => void 0 !== f && f[t] < wl ? g() : NaN;
				return {
					width: n,
					height: e,
					at(t, e) {
						const s = e * n + t, i = r[s];
						if (0 !== o[s]) {
							const n = y(s, t, e, 0);
							if (n >= 0 && r[n] >= 0) {
								const t = a >= 0 ? a : i;
								return t < 0 ? .5 : u(s, t, r[n], .5);
							}
							return d(s, .5);
						}
						if (i < 0) return d(s, -.5);
						const l = y(s, t, e, 1);
						if (l < 0) return -.5;
						const c = a >= 0 ? a : r[l];
						return c < 0 ? -.5 : u(s, c, i, -.5);
					},
					along(t, e, o, r) {
						if (!M(o, r)) return NaN;
						const a = Cl(s, 4 * (e * n + t), i, 3 * m[0], 3 * m[1]);
						return a < 0 ? NaN : a - .5;
					},
					blends(t, e, o, r) {
						if (!M(o, r)) return !1;
						const [a, l] = m, c = 4 * (e * n + t), h = Cl(s, c, i, 3 * a, 3 * l);
						if (h < 0) return !1;
						let f = 0, u = 0;
						for (let n = 0; n < 3; n++) {
							const t = i[3 * l + n], e = i[3 * a + n] - t;
							f += (s[c + n] - t - h * e) ** 2, u += e * e;
						}
						return f <= Math.max(144, .2 ** 2 * u);
					},
					underlaid(t, e) {
						if (void 0 === c || void 0 === h) return !1;
						const s = e * n + t, i = r[s];
						return 0 === o[s] && i >= 0 && c[i] >= 0 && c[i] < h - 1;
					},
					uncertainty(t, e) {
						const s = e * n + t, i = r[s];
						if (0 !== o[s]) {
							const n = y(s, t, e, 0);
							if (n >= 0 && r[n] >= 0) {
								const t = a >= 0 ? a : i;
								return t < 0 ? NaN : x(t, r[n]);
							}
							return w(s);
						}
						if (i < 0) return w(s);
						const l = y(s, t, e, 1);
						if (l < 0) return NaN;
						const c = a >= 0 ? a : r[l];
						return c < 0 ? NaN : x(c, i);
					}
				};
			}({
				width: n.width,
				height: n.height,
				mask: t,
				labels: e,
				pixels: n.data,
				paletteRgb: N,
				label: o,
				alpha: r ? void 0 : nt,
				position: s?.position,
				layer: s?.layer
			}) : void 0;
			let u = 0, d = 0, y = 1;
			const p = () => t.emitStep(() => ({
				code: "trace",
				label: `Trace layer ${u}/${d}`,
				metrics: {
					shapes: l.length,
					nodes: Ha(l),
					layer: u,
					layersTotal: d
				}
			})), g = (t) => {
				d = t, y = Math.max(1, Math.ceil(t / 10));
			}, M = (t, n) => {
				const e = X(t), o = void 0 !== K(t);
				return 2 === e.length ? {
					under: Hx(e[0], n),
					own: Hx(e[1], n),
					translucent: o
				} : {
					own: Hx(e[0], n),
					translucent: o
				};
			}, w = void 0 !== it && void 0 !== at, A = async (n, e, o, r, s) => {
				const a = u;
				let c = 0;
				for (const t of w ? Z(n) : X(n)) {
					e.length > 0 && Rw(_, t.colors);
					for (let n = 0; n < e.length; n++) {
						const f = r?.[n] ?? null, u = Jx(i) ? s?.[n] ?? null : null;
						l.push({
							commands: e[n],
							fill: t.fill,
							fillRule: "evenodd",
							layerId: a,
							...void 0 !== t.opacity ? { fillOpacity: t.opacity } : {},
							...t.unfoldable ? { unfoldable: !0 } : {},
							...null !== f ? { primitive: f } : {},
							...null !== u ? { strokedPrimitive: u } : {}
						}), o && h.push(o[c] ?? null), c++;
					}
				}
				u++, t.progress(u / d), t.tracing && u < d && u % y === 0 && p(), await t.tick();
			}, k = (t, n, e) => A(t, qu(n, Q, e).map((t) => t.commands), void 0);
			if (it && at) {
				const t = hw(F, S, rw(i, void 0 !== it), B, b ? m : void 0), { faces: n } = it.map, e = new Int32Array(n.count).fill(-1);
				for (let i = 0; i < n.ids.length; i++) {
					const o = n.ids[i];
					e[o] < 0 && (e[o] = t.stackLabels[i]);
				}
				const o = t.islands.map((t) => {
					const e = /* @__PURE__ */ new Set();
					for (const o of t.pixels) e.add(n.ids[o]);
					return {
						label: t.label,
						faces: [...e].toSorted((t, n) => t - n)
					};
				}), r = i.supersample, s = function(t, n, e, o, r, s, i) {
					const { map: a } = t, { faces: l, edges: c } = a, h = new Int32Array(Math.max(1, ...o.map((t) => t + 1))).fill(-1);
					o.forEach((t, n) => h[t] = n);
					const f = (t) => {
						const n = e[t];
						return n >= 0 && n < h.length ? h[n] : -1;
					}, u = new Uint8Array(l.count);
					if (i) for (let b = 0; b < l.count; b++) e[b] >= 0 && i(e[b]) && (u[b] = 1);
					const d = new Int32Array(l.count + 1);
					for (const b of c) b.left >= 0 && b.right >= 0 && (d[b.left + 1]++, d[b.right + 1]++);
					for (let b = 0; b < l.count; b++) d[b + 1] += d[b];
					const y = new Int32Array(d[l.count]), p = d.slice(0, l.count);
					for (const b of c) b.left >= 0 && b.right >= 0 && (y[p[b.left]++] = b.right, y[p[b.right]++] = b.left);
					const g = new Uint8Array(l.count);
					for (const b of c) b.left < 0 && b.right >= 0 && (g[b.right] = 1), b.right < 0 && b.left >= 0 && (g[b.left] = 1);
					const m = [], M = new Uint8Array(l.count), x = new Uint8Array(l.count), w = [];
					for (let b = 0; b < o.length; b++) {
						const t = (t) => {
							for (let n = d[t]; n < d[t + 1]; n++) if (f(y[n]) < b) return !0;
							return !1;
						};
						M.fill(0);
						for (let n = 0; n < l.count; n++) f(n) === b && (M[n] = 1, w.push(n));
						for (; w.length > 0;) {
							const n = w.pop();
							if (f(n) === b || !t(n)) for (let t = d[n]; t < d[n + 1]; t++) {
								const n = y[t];
								0 === M[n] && f(n) > b && 0 === u[n] && (M[n] = 1, w.push(n));
							}
						}
						x.fill(0);
						for (let n = 0; n < l.count; n++) {
							if (1 === M[n] || 1 === x[n]) continue;
							const t = [n];
							x[n] = 1;
							let e = !0;
							for (let n = 0; n < t.length; n++) {
								const o = t[n];
								(f(o) <= b || 1 === u[o] || 1 === g[o]) && (e = !1);
								for (let n = d[o]; n < d[o + 1]; n++) {
									const e = y[n];
									0 === M[e] && 0 === x[e] && (x[e] = 1, t.push(e));
								}
							}
							if (e) for (const n of t) M[n] = 1;
						}
						const r = o[b], i = Fd(a, M).map((t) => ({
							commands: s ? Rx(a, t, n, (t) => e[t] !== r, s) : fx(t, n),
							poly: bd(a, t),
							primitive: s && e[Id(a, t)[0]] !== r ? null : dx(t, n)
						}));
						m.push({
							label: r,
							shapes: Ix(i)
						});
					}
					for (const b of r) {
						M.fill(0);
						for (const n of b.faces) M[n] = 1;
						const t = Fd(a, M).map((t) => ({
							commands: fx(t, n),
							poly: bd(a, t),
							primitive: dx(t, n)
						}));
						m.push({
							label: b.label,
							shapes: Ix(t)
						});
					}
					return m;
				}(it, at, e, t.order, o, {
					faceIds: n.ids,
					width: n.width,
					height: n.height,
					distance: r,
					ramp: 3 * r,
					fit: px(n.width, n.height, r)
				}, G);
				g(s.length);
				for (const i of s) await A(i.label, i.shapes.map((t) => t.commands), void 0, i.shapes.map((t) => t.primitive), i.shapes.map((t) => t.stroked));
			} else if (V) {
				const t = hw(F, S, rw(i, void 0 !== it), B, b ? m : void 0), o = (n) => n < t.order.length ? t.order[n] : t.islands[n - t.order.length].label, r = t.order.length + t.islands.length, a = `${J}|${e}`;
				et && V.setImage(x.scope, n, s), V.setStackPlan(a, function(t, n, e, o) {
					const r = new Int32Array(n.islands.length + 1);
					for (let a = 0; a < n.islands.length; a++) r[a + 1] = r[a] + n.islands[a].pixels.length;
					const s = new Int32Array(n.islands.length), i = new Int32Array(r[n.islands.length]);
					for (let a = 0; a < n.islands.length; a++) s[a] = n.islands[a].label, i.set(n.islands[a].pixels, r[a]);
					return {
						width: t.width,
						height: t.height,
						labelCount: n.labelCount,
						stackLabels: n.stackLabels,
						order: new Int32Array(n.order),
						islandLabels: s,
						islandPixels: i,
						islandOffsets: r,
						scale: n.scale,
						whole: n.whole,
						turnPolicy: e,
						minArea: o
					};
				}(F, t, i.turnPolicy, Y)), g(r);
				for await (const n of V.dispatch({
					kind: "trace-layers",
					total: r,
					stateKey: a,
					curve: Q,
					meta: (t) => M(o(t), t),
					serialize: x.serialize,
					paletteRgb: et ? N : void 0,
					alphaThreshold: ot
				})) await A(o(n.unit), n.shapes, n.svg);
			} else if (a) {
				Qx(m).ringHits++, r && (c ? Qx(m).polyHits++ : Qx(m).polyMisses++);
				const t = r && !c ? [] : void 0;
				g(a.length);
				for (let n = 0; n < a.length; n++) {
					const e = a[n];
					let o = c?.[n];
					t && (o = ow(e.paths), t.push(o)), await k(e.label, e.paths, o);
				}
				t && o && (o.polygons = t);
			} else {
				b && (Qx(m).ringMisses++, r && Qx(m).polyMisses++);
				const t = b ? [] : void 0, o = t && r ? [] : void 0, s = hw(F, S, rw(i, void 0 !== it), B, b ? m : void 0), a = sx(s, F.width), { position: l } = a;
				if (await async function(t, n, e, o, r, s, i) {
					const a = Math.max(1, r), { width: l, height: c } = t, h = {
						width: l,
						height: c,
						data: new Uint8Array(l * c)
					}, f = h.data;
					s(n.order.length + n.islands.length);
					for (let u = 0; u < n.order.length; u++) {
						ix(e, u, f);
						const t = Za(h, o, a);
						await i(n.order[u], t, f, !1);
					}
					for (const u of n.islands) {
						f.fill(0);
						for (const n of u.pixels) f[n] = 1;
						const t = Za(h, o, a);
						await i(u.label, t, f, !0);
					}
				}(F, s, a, i.turnPolicy, Y, g, async (e, a, c, h) => {
					const u = f(c, s.stackLabels, h ? e : -1, void 0 !== K(e), h ? void 0 : {
						position: l,
						layer: l[e]
					}), d = u && !h ? {
						mask: c,
						labels: s.stackLabels,
						position: l,
						layer: l[e],
						width: n.width,
						height: n.height,
						scale: i.supersample
					} : void 0, y = r ? ow(a, u, d, i.supersample) : void 0;
					t?.push({
						label: e,
						paths: a
					}), o && y && o.push(y), await k(e, a, y);
				}), t && B) {
					for (const t of m.palette?.values() ?? []) t !== B && (t.rings = void 0);
					B.rings = {
						key: e,
						layers: t,
						polygons: o
					};
				}
			}
		}
		st = _, t.progress(1);
	}(x, H, G, Z, u, ot, it, rt, b, 0, s?.edgeHint, F ? k : void 0, v, {
		helpers: R,
		scope: ht,
		serial: $,
		serialize: ct
	}, "planar" === y ? {
		onStage: i?.onPlanarStage,
		solveKernel: i?.solveKernel,
		frontEnd: g,
		soft: V,
		edgeNoise: Q,
		clean: Y,
		source: _
	} : void 0) : await async function(t, e, o, r, s, i, l, h, f, u, d, y, p) {
		t.stage("palette");
		const g = void 0 !== f && void 0 !== u && f.imageId === u && void 0 === h, m = g ? function(t) {
			return [
				t.thresholdMode,
				t.threshold,
				t.adaptiveRadius,
				t.adaptiveBias,
				t.invert,
				t.minRegionArea,
				"pixel" === t.curveMode ? "px" : "-"
			].join("|");
		}(r) : void 0;
		let x = g && f.ink?.key === m ? f.ink : void 0;
		const b = Xx(h, e.width, e.height);
		let A, k;
		if (x) A = x.mask, k = x.coverage, Qx(f).inkHits++, await t.tick(), t.stage("segment"), await t.tick();
		else {
			g && Qx(f).inkMisses++;
			const s = function(t) {
				const { width: n, height: e, data: o } = t, r = n * e, s = new Float32Array(r);
				for (let i = 0, a = 0; i < r; i++, a += 4) {
					const t = X[o[a]], n = X[o[a + 1]], e = X[o[a + 2]], r = .2104542553 * Math.cbrt(.4122214708 * t + .5363325363 * n + .0514459929 * e) + .793617785 * Math.cbrt(.2119034982 * t + .6806995451 * n + .1073969566 * e) - .0040720468 * Math.cbrt(.0883024619 * t + .2817188376 * n + .6299787005 * e);
					s[i] = r < 0 ? 0 : r > 1 ? 1 : r;
				}
				return {
					width: n,
					height: e,
					data: s
				};
			}(e);
			if ("adaptive" === r.thresholdMode) A = function(t, n, e, o, r) {
				const { width: s, height: i, data: a } = t, l = r ? r.data : null, c = Math.max(1, Math.round(n)), h = o ? 1 : 0, f = s + 1, u = new Float64Array(f * (i + 1));
				for (let y = 0; y < i; y++) {
					let t = 0;
					const n = y * s, e = y * f, o = (y + 1) * f;
					for (let r = 0; r < s; r++) t += a[n + r], u[o + r + 1] = u[e + r + 1] + t;
				}
				const d = new Uint8Array(s * i);
				for (let y = 0; y < i; y++) {
					const t = y - c < 0 ? 0 : y - c, n = y + c >= i ? i - 1 : y + c, o = t * f, r = (n + 1) * f;
					for (let i = 0; i < s; i++) {
						const f = y * s + i;
						if (null !== l && 0 === l[f]) continue;
						const p = i - c < 0 ? 0 : i - c, g = i + c >= s ? s - 1 : i + c, m = (g - p + 1) * (n - t + 1), M = u[r + g + 1] - u[o + g + 1] - u[r + p] + u[o + p];
						d[f] = (a[f] < M / m - e ? 1 : 0) ^ h;
					}
				}
				return {
					width: s,
					height: i,
					data: d
				};
			}(s, r.adaptiveRadius, r.adaptiveBias / 255, r.invert, o), "pixel" !== r.curveMode && (k = function(t, n, e, o) {
				const { width: r, height: s, data: i } = t, a = Math.max(1, Math.round(n)), l = o ? -1 : 1, c = r + 1, h = new Float64Array(c * (s + 1));
				for (let u = 0; u < s; u++) {
					let t = 0;
					const n = u * r, e = u * c, o = (u + 1) * c;
					for (let s = 0; s < r; s++) t += i[n + s], h[o + s + 1] = h[e + s + 1] + t;
				}
				const f = new Float32Array(r * s);
				for (let u = 0; u < s; u++) {
					const t = u - a < 0 ? 0 : u - a, n = u + a >= s ? s - 1 : u + a, o = t * c, d = (n + 1) * c;
					for (let s = 0; s < r; s++) {
						const c = u * r + s, y = s - a < 0 ? 0 : s - a, p = s + a >= r ? r - 1 : s + a, g = (p - y + 1) * (n - t + 1), m = (h[d + p + 1] - h[o + p + 1] - h[d + y] + h[o + y]) / g - e, M = m - i[c], x = M > 0 ? .5 / Math.max(m, 1e-6) : .5 / Math.max(1 - m, 1e-6);
						f[c] = l * M * x;
					}
				}
				return {
					width: r,
					height: s,
					data: f
				};
			}(s, r.adaptiveRadius, r.adaptiveBias / 255, r.invert));
			else {
				const t = "auto" === r.thresholdMode ? function(t, n) {
					const { data: e } = t, o = n ? n.data : null, r = /* @__PURE__ */ new Float64Array(256);
					let s = 0;
					for (let u = 0; u < e.length; u++) null !== o && 0 === o[u] || (r[ae(e[u])]++, s++);
					if (0 === s) return .5;
					let i = 0;
					for (let u = 0; u < 256; u++) i += u * r[u];
					let a = 0, l = 0, c = 0, h = -1, f = -1;
					for (let u = 0; u < 256; u++) {
						if (a += r[u], 0 === a) continue;
						const t = s - a;
						if (0 === t) break;
						l += u * r[u];
						const n = l / a - (i - l) / t, e = a * t * n * n;
						e > c ? (c = e, h = u, f = u) : e === c && h >= 0 && (f = u);
					}
					return h < 0 || 0 === c ? .5 : ((h + f) / 2 + 1) / 256;
				}(s, o) : r.threshold / 255, i = function(t) {
					const { width: n, height: e, data: o } = t, r = n * e, s = new Float32Array(r);
					for (let i = 0, a = 0; i < r; i++, a += 4) s[i] = (.2126 * o[a] + .7152 * o[a + 1] + .0722 * o[a + 2]) / 255;
					return {
						width: n,
						height: e,
						data: s
					};
				}(e), a = function(t) {
					const e = t < 0 ? 0 : t > 1 ? 1 : t;
					return n(e * e * e);
				}(t);
				A = function(t, n, e, o) {
					const { width: r, height: s, data: i } = t, a = o ? o.data : null, l = new Uint8Array(r * s), c = e ? 1 : 0;
					for (let h = 0; h < l.length; h++) null !== a && 0 === a[h] || (l[h] = (i[h] < n ? 1 : 0) ^ c);
					return {
						width: r,
						height: s,
						data: l
					};
				}(i, a, r.invert, o), "pixel" !== r.curveMode && (k = function(t, n, e) {
					const { width: o, height: r, data: s } = t, i = new Float32Array(s.length), a = e ? -1 : 1, l = .5 / Math.max(n, 1e-6), c = .5 / Math.max(1 - n, 1e-6);
					for (let h = 0; h < s.length; h++) {
						const t = n - s[h];
						i[h] = a * t * (t > 0 ? l : c);
					}
					return {
						width: o,
						height: r,
						data: i
					};
				}(i, a, r.invert));
			}
			await t.tick(), t.stage("segment"), A = function(t, n, e) {
				const { width: o, height: r, data: s } = t, i = o * r, a = I(o, r);
				if (a.data.set(s), n <= 1) return a;
				const l = e?.data ?? null, c = new Uint8Array(i), h = new Int32Array(i), f = new Int32Array(i);
				for (let u = 0; u < i; u++) {
					if (0 === s[u] || 0 !== c[u]) continue;
					let t = 0, e = 0, i = !1;
					for (h[t++] = u, c[u] = 1; t > 0;) {
						const n = h[--t];
						f[e++] = n, null !== l && 0 !== l[n] && (i = !0);
						const a = n - (n / o | 0) * o, u = n / o | 0;
						for (let e = -1; e <= 1; e++) {
							const n = u + e;
							if (!(n < 0 || n >= r)) for (let r = -1; r <= 1; r++) {
								if (0 === r && 0 === e) continue;
								const i = a + r;
								if (i < 0 || i >= o) continue;
								const l = n * o + i;
								0 === c[l] && 0 !== s[l] && (c[l] = 1, h[t++] = l);
							}
						}
					}
					if (e < n && !i) for (let n = 0; n < e; n++) a.data[f[n]] = 0;
				}
				c.fill(0);
				for (let u = 0; u < i; u++) {
					if (0 !== s[u] || 0 !== c[u]) continue;
					let t = 0, e = 0, i = !1, d = !1;
					for (h[t++] = u, c[u] = 1; t > 0;) {
						const n = h[--t];
						f[e++] = n, null !== l && 0 !== l[n] && (d = !0);
						const a = n - (n / o | 0) * o, u = n / o | 0;
						0 !== a && 0 !== u && a !== o - 1 && u !== r - 1 || (i = !0), a > 0 && 0 === c[n - 1] && 0 === s[n - 1] && (c[n - 1] = 1, h[t++] = n - 1), a < o - 1 && 0 === c[n + 1] && 0 === s[n + 1] && (c[n + 1] = 1, h[t++] = n + 1), u > 0 && 0 === c[n - o] && 0 === s[n - o] && (c[n - o] = 1, h[t++] = n - o), u < r - 1 && 0 === c[n + o] && 0 === s[n + o] && (c[n + o] = 1, h[t++] = n + o);
					}
					if (!i && e < n && !d) for (let n = 0; n < e; n++) a.data[f[n]] = 1;
				}
				return a;
			}(A, r.minRegionArea, b), await t.tick(), g && void 0 !== m && (x = {
				key: m,
				mask: A,
				coverage: k
			}, f.ink = x);
		}
		if (t.tracing && t.emitStep(() => ({
			code: "threshold",
			label: "Threshold",
			rasters: [Ea(A, "Binary mask")],
			charts: [Ba(e)],
			metrics: {
				blackFraction: Math.round(1e3 * Xa(A)) / 1e3,
				threshold: r.threshold
			},
			notes: [`Threshold mode: ${r.thresholdMode}${r.invert ? " (inverted)" : ""}.`]
		})), t.stage("trace"), v = [r.fillColor], st = v, "bw" === r.mode && y && "pixel" !== r.curveMode) {
			const { width: n, height: i } = A, l = new Int32Array(n * i);
			for (let t = 0; t < l.length; t++) l[t] = A.data[t] ? 0 : null !== o && 0 === o.data[t] ? -1 : 1;
			const h = {
				width: n,
				height: i,
				data: l,
				count: 2
			}, f = function(t, n) {
				const { width: e, height: o, data: r } = t, s = /* @__PURE__ */ new Float64Array(8), i = /* @__PURE__ */ new Float64Array(8);
				for (let l = 0; l < o; l++) for (let t = 0; t < e; t++) {
					const a = l * e + t, c = n[a];
					c < 0 || c >= 2 || (i[4 * c] += r[4 * a], i[4 * c + 1] += r[4 * a + 1], i[4 * c + 2] += r[4 * a + 2], i[4 * c + 3]++, 0 !== t && n[a - 1] !== c || t !== e - 1 && n[a + 1] !== c || 0 !== l && n[a - e] !== c || l !== o - 1 && n[a + e] !== c || (s[4 * c] += r[4 * a], s[4 * c + 1] += r[4 * a + 1], s[4 * c + 2] += r[4 * a + 2], s[4 * c + 3]++));
				}
				const a = [];
				for (let l = 0; l < 2; l++) {
					const t = s[4 * l + 3] > 0 ? s : i, n = Math.max(1, t[4 * l + 3]);
					a.push(c(Math.round(t[4 * l] / n), Math.round(t[4 * l + 1] / n), Math.round(t[4 * l + 2] / n)));
				}
				return a;
			}(e, l), u = Uint8Array.from(f.flatMap((t) => a(t) ?? [
				255,
				255,
				255
			])), { geo: g, fits: m } = await xx({
				labels: h,
				image: e,
				alpha: p,
				paints: f.map((t) => ({ hex: t })),
				scale: r.supersample,
				source: y.source,
				sigmaNoise: y.soft ? qx(e, h, u) : void 0,
				onStage: y.onStage,
				solveKernel: y.solveKernel,
				fitEdges: fw(t, d)
			}), { faces: M } = g.map, x = [];
			for (let t = 0; t < M.count; t++) 0 === M.label[t] && x.push(t);
			x.sort((t, n) => M.area[n] - M.area[t] || t - n);
			for (const t of x) {
				const n = [], e = g.rings[t].filter((t) => {
					const e = fx(t, m);
					return !!kx(e) && (n.push(...e), !0);
				}), o = 1 === e.length ? dx(e[0], m) : null, i = Jx(r) && 2 === e.length ? yx(e[0], e[1], m) : null;
				s.push({
					commands: n,
					fill: r.fillColor,
					fillRule: "evenodd",
					...null !== o ? { primitive: o } : {},
					...null !== i ? { strokedPrimitive: i } : {}
				});
			}
			t.progress(1);
		} else if ("bw" === r.mode) {
			const n = b ? 1 : Math.max(1, r.minRegionArea), e = `${r.turnPolicy}|${n}`, o = "pixel" !== r.curveMode;
			let a, l;
			x?.rings && x.ringKey === e ? (a = x.rings, l = o ? x.polygons : void 0, Qx(f).ringHits++) : (a = Za(A, r.turnPolicy, n), x && (x.ringKey = e, x.rings = a, x.polygons = void 0, Qx(f).ringMisses++));
			const c = {
				curveMode: r.curveMode,
				smoothing: r.smoothing,
				curveOptimize: r.curveOptimize,
				optTolerance: r.optTolerance,
				cornerThreshold: r.cornerThreshold,
				scale: r.supersample
			}, h = d.helpers;
			let u;
			if (h) {
				const n = function(t) {
					const n = [], e = new Int32Array(t.length);
					for (let o = 0; o < t.length; o++) {
						const r = t[o];
						if (r.area > 0) e[o] = n.length, n.push({
							rings: [o],
							area: r.area,
							holeCount: 0
						});
						else if (r.parent >= 0) {
							const t = n[e[r.parent]];
							t.rings.push(o), t.holeCount++;
						}
					}
					return n.sort((t, n) => n.area - t.area), n;
				}(a), i = `${void 0 !== m ? `${d.scope}|${m}` : `#${d.serial}`}|${e}`;
				h.setRingUnits(i, {
					width: A.width,
					height: A.height,
					rings: a.map((t) => t.points),
					coverage: o ? k : void 0
				});
				const l = new Array(a.length);
				let f = 0;
				for await (const e of h.dispatch({
					kind: "trace-rings",
					total: a.length,
					stateKey: i,
					curve: c,
					batch: vw
				})) l[e.unit] = e.shapes[0], f++, 0 === (f & kw) && (t.progress(f / a.length), await t.tick());
				u = n.map((t) => {
					const n = [];
					for (const e of t.rings) n.push(...l[e]);
					return {
						commands: n,
						area: t.area,
						holeCount: t.holeCount
					};
				});
				for (const t of u) s.push({
					commands: t.commands,
					fill: r.fillColor,
					fillRule: "evenodd"
				});
			} else {
				o && (l ? Qx(f).polyHits++ : (l = a.map((t) => Bu(t.points, k, void 0, r.supersample)), x && (x.polygons = l, Qx(f).polyMisses++))), u = qu(a, {
					...c,
					coverage: k
				}, l);
				for (const t of u) s.push({
					commands: t.commands,
					fill: r.fillColor,
					fillRule: "evenodd"
				});
			}
			r.detectIslands && function(t, n) {
				let e = 0;
				for (const o of t) e += o.holeCount;
				e > 0 && n.push({
					code: "stencil-islands",
					severity: "warning",
					message: `${e} enclosed island${1 === e ? "" : "s"} would fall out of a physical stencil — add bridges in your editor.`,
					params: { count: e }
				});
			}(u, i), t.progress(1);
		} else {
			(function(t, n) {
				const { data: e } = t;
				if (0 === e.length) return;
				let o = 0;
				for (let s = 0; s < e.length; s++) o += e[s];
				const r = o / e.length;
				r > qw && n.push({
					code: "centerline-input",
					severity: "warning",
					message: `Centerline traces the middle of thin lines, but ~${Math.round(100 * r)}% of this image is filled — expect a skeleton, not matching outlines. Use B&W or Color mode for solid shapes.`,
					params: { percent: Math.round(100 * r) }
				});
			})(A, i);
			const n = function(t) {
				const { width: n, height: e } = t, o = n * e, r = new Uint8Array(o);
				for (let a = 0; a < o; a++) r[a] = 0 !== t.data[a] ? 1 : 0;
				const s = new Int32Array(o);
				let i = !0;
				for (; i;) {
					i = !1;
					for (let t = 0; t < 2; t++) {
						let o = 0;
						for (let i = 0; i < e; i++) {
							const a = i > 0, l = i < e - 1;
							for (let e = 0; e < n; e++) {
								const c = i * n + e;
								if (0 === r[c]) continue;
								const h = e > 0, f = e < n - 1, u = a ? r[c - n] : 0, d = a && f ? r[c - n + 1] : 0, y = f ? r[c + 1] : 0, p = l && f ? r[c + n + 1] : 0, g = l ? r[c + n] : 0, m = l && h ? r[c + n - 1] : 0, M = h ? r[c - 1] : 0, x = a && h ? r[c - n - 1] : 0, w = u + d + y + p + g + m + M + x;
								if (w < 2 || w > 6) continue;
								let b = 0;
								if (0 === u && 1 === d && b++, 0 === d && 1 === y && b++, 0 === y && 1 === p && b++, 0 === p && 1 === g && b++, 0 === g && 1 === m && b++, 0 === m && 1 === M && b++, 0 === M && 1 === x && b++, 0 === x && 1 === u && b++, 1 === b) {
									if (0 === t) {
										if (u * y * g !== 0 || y * g * M !== 0) continue;
									} else if (u * y * M !== 0 || u * g * M !== 0) continue;
									s[o++] = c;
								}
							}
						}
						if (o > 0) {
							i = !0;
							for (let t = 0; t < o; t++) r[s[t]] = 0;
						}
					}
				}
				return {
					width: n,
					height: e,
					data: r
				};
			}(A);
			t.progress(.4), await t.tick(), t.tracing && t.emitStep(() => ({
				code: "thin",
				label: "Skeleton",
				rasters: [Ea(n, "Zhang–Suen skeleton")],
				metrics: { strokePixels: Math.round(Xa(n) * n.data.length) }
			}));
			const e = r.strokeWidth <= 0, o = e ? ue(A) : void 0, a = e ? function(t, n) {
				const e = ue(t), o = n.data, r = new Float32Array(e.length);
				let s = 0;
				for (let l = 0; l < o.length; l++) 0 !== o[l] && (r[s++] = 2 * e[l]);
				if (0 === s) return 1;
				const i = r.subarray(0, s);
				i.sort();
				const a = s >> 1;
				return s % 2 == 1 ? i[a] : (i[a - 1] + i[a]) / 2;
			}(A, n) : r.strokeWidth, l = function(t, n) {
				const { width: e, height: o, data: r } = t, s = (t, n) => t >= 0 && t < e && n >= 0 && n < o ? r[n * e + t] : 0, i = (t, n, e) => {
					let o = 0;
					for (let r = -1; r <= 1; r++) for (let i = -1; i <= 1; i++) 0 === i && 0 === r || 0 !== s(t + i, n + r) && (0 === i || 0 === r || 0 === s(t + i, n) && 0 === s(t, n + r)) && (e[2 * o] = t + i, e[2 * o + 1] = n + r, o++);
					return o;
				}, a = (t, n) => n * e + t, l = new Int8Array(e * o), c = new Array(16);
				for (let M = 0; M < o; M++) for (let t = 0; t < e; t++) 0 !== r[a(t, M)] && (l[a(t, M)] = i(t, M, c));
				const h = new Uint16Array(e * o), f = (t, n, e, o) => {
					h[a(t, n)] |= 1 << sd(e - t, o - n), h[a(e, o)] |= 1 << sd(t - e, n - o);
				}, u = (t, n, e, o) => !!(h[a(t, n)] & 1 << sd(e - t, o - n)), d = [], y = (t, n) => 2 !== l[a(t, n)], p = (t, n, e, o) => {
					const r = [t + .5, n + .5];
					let s = t, h = n, u = e, d = o;
					for (f(s, h, u, d); r.push(u + .5, d + .5), !(y(u, d) || u === t && d === n);) {
						const t = i(u, d, c);
						let n = -1, e = -1;
						for (let o = 0; o < t; o++) {
							const t = c[2 * o], r = c[2 * o + 1];
							if (t !== s || r !== h) {
								n = t, e = r;
								break;
							}
						}
						if (-1 === n) break;
						f(u, d, n, e), s = u, h = d, u = n, d = e;
					}
					const p = u === t && d === n && r.length > 4;
					return {
						points: r,
						startKind: l[a(t, n)] >= 3 ? 1 : 0,
						endKind: p || l[a(u, d)] >= 3 ? 1 : 0,
						closed: p,
						merged: !1
					};
				};
				for (let M = 0; M < o; M++) for (let t = 0; t < e; t++) {
					if (0 === r[a(t, M)] || !y(t, M)) continue;
					const n = i(t, M, c), e = c.slice(0, 2 * n);
					for (let o = 0; o < n; o++) {
						const n = e[2 * o], r = e[2 * o + 1];
						u(t, M, n, r) || d.push(p(t, M, n, r));
					}
				}
				for (let M = 0; M < o; M++) for (let t = 0; t < e; t++) {
					if (0 === r[a(t, M)] || 2 !== l[a(t, M)]) continue;
					const n = i(t, M, c), e = c.slice(0, 2 * n);
					for (let o = 0; o < n; o++) {
						const n = e[2 * o], r = e[2 * o + 1];
						if (!u(t, M, n, r)) {
							const e = p(t, M, n, r);
							e.closed = !0, d.push(e);
						}
					}
				}
				const g = d.filter((t) => {
					if (t.closed) return !0;
					const e = M(t.points), o = 0 === t.startKind != (0 === t.endKind) && e < n.pruneLength, r = 0 === t.startKind && 0 === t.endKind && e < Math.min(2, n.pruneLength);
					return !o && !r;
				});
				(function(t) {
					const n = /* @__PURE__ */ new Map();
					for (const o of t) {
						if (o.closed) continue;
						const t = o.points, e = t.length >> 1;
						if (!(e < 2)) {
							if (1 === o.startKind) {
								const r = a(Math.floor(t[0]), Math.floor(t[1])), s = Math.min(3, e - 1);
								n.set(r, [...n.get(r) ?? [], {
									chain: o,
									atStart: !0,
									key: r,
									dirX: t[2 * s] - t[0],
									dirY: t[2 * s + 1] - t[1]
								}]);
							}
							if (1 === o.endKind) {
								const r = a(Math.floor(t[2 * (e - 1)]), Math.floor(t[2 * (e - 1) + 1])), s = Math.min(3, e - 1);
								n.set(r, [...n.get(r) ?? [], {
									chain: o,
									atStart: !1,
									key: r,
									dirX: t[2 * (e - 1 - s)] - t[2 * (e - 1)],
									dirY: t[2 * (e - 1 - s) + 1] - t[2 * (e - 1) + 1]
								}]);
							}
						}
					}
					const e = /* @__PURE__ */ new Set();
					for (const o of n.values()) {
						const t = o.filter((t) => !t.chain.merged && !e.has(t.chain)), n = [];
						for (let e = 0; e < t.length; e++) for (let o = e + 1; o < t.length; o++) {
							const r = t[e], s = t[o];
							if (r.chain === s.chain) continue;
							const i = Math.hypot(r.dirX, r.dirY) || 1, a = Math.hypot(s.dirX, s.dirY) || 1, l = (r.dirX * s.dirX + r.dirY * s.dirY) / (i * a);
							n.push([
								r,
								s,
								l
							]);
						}
						n.sort((t, n) => t[2] - n[2]);
						for (const [o, r, s] of n) {
							if (s > -.5) break;
							e.has(o.chain) || e.has(r.chain) || o.chain.merged || r.chain.merged || (x(o, r), e.add(o.chain), e.add(r.chain));
						}
					}
				})(g);
				const m = [];
				for (const b of g) {
					if (b.merged) continue;
					const t = n.distanceField ? rd(b.points, n.distanceField, e, o) : void 0;
					let r = b.points;
					if (n.smoothing > 0 && (r = ad(r, Math.round(2 * n.smoothing), b.closed)), n.simplifyTolerance > 0 && (r = od(r, n.simplifyTolerance)), r.length < 4) continue;
					const s = [], i = r.length >> 1;
					for (let e = 1; e < i - 1; e++) w(r[2 * (e - 1)], r[2 * (e - 1) + 1], r[2 * e], r[2 * e + 1], r[2 * (e + 1)], r[2 * (e + 1) + 1]) < n.cornerThreshold && s.push(e);
					const a = [{
						type: "M",
						x: r[0],
						y: r[1]
					}];
					a.push(...Xl(r, n.fitTolerance, s)), b.closed && a.push({ type: "Z" }), m.push({
						commands: a,
						closed: b.closed,
						length: M(r),
						width: t
					});
				}
				return m.sort((t, n) => n.length - t.length), m;
				function x(t, n) {
					const e = t.atStart ? id(t.chain.points) : t.chain.points.slice(), o = n.atStart ? n.chain.points.slice() : id(n.chain.points), r = e.concat(o.slice(2)), s = t.chain;
					s.points = r, s.startKind = t.atStart ? t.chain.endKind : t.chain.startKind, s.endKind = n.atStart ? n.chain.endKind : n.chain.startKind, n.chain.merged = !0;
				}
			}(n, {
				pruneLength: r.pruneLength,
				cornerThreshold: r.cornerThreshold,
				fitTolerance: r.fitTolerance,
				simplifyTolerance: r.simplifyTolerance,
				smoothing: r.smoothing,
				distanceField: o
			});
			for (const t of l) {
				const n = e ? t.width ?? a : a;
				s.push({
					commands: t.commands,
					stroke: r.fillColor,
					strokeWidth: zw(n),
					strokeLinecap: "round",
					strokeLinejoin: "round"
				});
			}
			t.progress(1);
		}
		var v;
	}(x, H, G, u, ot, b, 0, s?.edgeHint, F ? k : void 0, v, {
		helpers: R,
		scope: ht,
		serial: $,
		serialize: ct
	}, "planar" === y ? {
		onStage: i?.onPlanarStage,
		solveKernel: i?.solveKernel,
		frontEnd: g,
		soft: V,
		edgeNoise: Q,
		clean: Y,
		source: _
	} : void 0, Z), h > 1 || T > 0) {
		const t = 1 / h;
		for (let n = 0; n < ot.length; n++) {
			const e = ot[n];
			ot[n] = {
				...e,
				commands: A(e.commands, t, -T, -T),
				...void 0 !== e.strokeWidth ? { strokeWidth: e.strokeWidth * t } : {},
				...void 0 !== e.primitive ? { primitive: ux(e.primitive, t, -T) } : {},
				...void 0 !== e.strokedPrimitive ? { strokedPrimitive: {
					primitive: ux(e.strokedPrimitive.primitive, t, -T),
					width: e.strokedPrimitive.width * t
				} } : {}
			};
		}
		for (let n = 0; n < rt.length; n++) rt[n] = Vx(rt[n], t, -T);
	}
	x.tracing && x.emitStep(() => ({
		code: "trace",
		label: "Trace & fit",
		charts: [Da(ot)],
		metrics: {
			shapes: ot.length,
			nodes: Ha(ot),
			gradients: rt.length
		},
		notes: ["centerline" === u.mode ? "Centerline strokes fitted from the skeleton." : `Layering: ${u.layering}; curves: ${u.curveMode}.`]
	})), x.stage("svg");
	const ft = u.groupByColor && ("color" === u.mode || "grayscale" === u.mode), ut = function(t, n, e) {
		const o = sM(n.precision), r = !0 === n.optimizePaths, s = !0 === n.roundPrimitives, i = r && !0 === n.compactPaths, a = rM(t.width, o), l = rM(t.height, o);
		let c, h;
		if ("mm" === t.unit) {
			const n = void 0 !== t.widthMm && t.widthMm > 0 ? t.widthMm : t.width / 96 * 25.4, e = t.width > 0 ? n * (t.height / t.width) : 0;
			c = `${rM(n, 3)}mm`, h = `${rM(e, 3)}mm`;
		} else c = a, h = l;
		const f = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a} ${l}" width="${c}" height="${h}">`, u = ["<!-- Trazor: traced client-side -->"];
		if (void 0 !== t.title && "" !== t.title && u.push(`<title>${DM(t.title)}</title>`), void 0 !== t.desc && "" !== t.desc && u.push(`<desc>${DM(t.desc)}</desc>`), void 0 !== t.defs && t.defs.length > 0) {
			const e = t.defs.map((t) => function(t, n) {
				const e = (t) => rM(t, n), o = t.stops.map((t) => {
					const n = void 0 !== t.opacity && t.opacity < 1 ? ` stop-opacity="${rM(t.opacity, 3)}"` : "";
					return `<stop offset="${rM(t.offset, 3)}" stop-color="${KM(t.color, "stop-color")}"${n}/>`;
				}).join(""), r = DM(t.id);
				return "linear" === t.kind ? `<linearGradient id="${r}" gradientUnits="userSpaceOnUse" x1="${e(t.x1)}" y1="${e(t.y1)}" x2="${e(t.x2)}" y2="${e(t.y2)}">${o}</linearGradient>` : `<radialGradient id="${r}" gradientUnits="userSpaceOnUse"${void 0 !== t.aspect && 1 !== t.aspect ? ` gradientTransform="translate(${e(t.cx)} ${e(t.cy)}) rotate(${rM(180 * (t.angle ?? 0) / Math.PI, 2)}) scale(1 ${rM(1 / t.aspect, 4)}) translate(${e(-t.cx)} ${e(-t.cy)})"` : ""} cx="${e(t.cx)}" cy="${e(t.cy)}" r="${e(t.r)}">${o}</radialGradient>`;
			}(t, o));
			u.push(!0 === n.pretty ? `<defs>\n    ${e.join("\n    ")}\n  </defs>` : `<defs>${e.join("")}</defs>`);
		}
		if (!0 === n.groupByLayer || !0 === n.groupByColor) {
			const a = !0 === n.groupByLayer ? function(t) {
				const n = [];
				let e = null;
				for (let o = 0; o < t.length; o++) {
					const r = t[o].layerId;
					null === e || void 0 === r || r !== e.id ? (e = {
						indices: [o],
						id: r
					}, n.push({
						key: YM(t[o]),
						indices: e.indices
					})) : e.indices.push(o);
				}
				return n;
			}(t.shapes) : function(t) {
				const n = [], e = /* @__PURE__ */ new Map();
				for (let o = 0; o < t.length; o++) {
					const r = YM(t[o]);
					let s = e.get(r);
					void 0 === s && (s = [], e.set(r, s), n.push({
						key: r,
						indices: s
					})), s.push(o);
				}
				return n;
			}(t.shapes);
			let l = 0;
			for (const c of a) {
				const a = QM(t.shapes, c.indices, o, r, s, i, e);
				if (0 === a.length) continue;
				l++;
				const h = `<g id="layer-${l}"><title>${DM(c.key)}</title>`;
				u.push(!0 === n.pretty ? `${h}\n    ${a.join("\n    ")}\n  </g>` : `${h}${a.join("")}</g>`);
			}
		} else {
			const n = t.shapes.map((t, n) => n);
			for (const a of QM(t.shapes, n, o, r, s, i, e)) u.push(a);
		}
		if (void 0 !== t.texts) for (const d of t.texts) {
			const t = GM(d, o);
			"" !== t && u.push(t);
		}
		return !0 === n.pretty ? `${f}\n  ${u.join("\n  ")}\n</svg>\n` : `${f}${u.join("")}</svg>`;
	}({
		width: nt,
		height: et,
		unit: u.unit,
		widthMm: "mm" === u.unit ? u.widthMm : void 0,
		title: u.svgTitle || void 0,
		defs: rt.length > 0 ? rt : void 0,
		shapes: ot
	}, {
		precision: u.precision,
		optimizePaths: u.optimizeSvg,
		compactPaths: lt,
		roundPrimitives: at,
		groupByColor: ft && "cutout" === u.layering,
		groupByLayer: ft && "cutout" !== u.layering
	}, it.length === ot.length ? it : void 0);
	x.progress(.6);
	const dt = function(t) {
		const n = (t.match(/<(?:path|rect|circle|ellipse|line|polyline|polygon)\b/g) ?? []).length;
		let e = 0;
		for (const c of t.matchAll(/(?<![\w-])d\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) e += (_m(c, 1).match(/[MLHVQCTSAmlhvqctsa]/g) ?? []).length;
		const o = [];
		for (const c of t.matchAll(/(?<![\w-])(?:fill|stroke|stop-color)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) o.push({
			index: c.index ?? 0,
			value: _m(c, 1)
		});
		for (const c of t.matchAll(/(?<![\w-])style\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
			const t = _m(c, 1);
			for (const n of t.matchAll(/(?<![\w-])(?:fill|stroke|stop-color)\s*:\s*([^;"']+)/g)) o.push({
				index: (c.index ?? 0) + (n.index ?? 0),
				value: n[1]
			});
		}
		o.sort((t, n) => t.index - n.index);
		const r = [], s = /* @__PURE__ */ new Set();
		for (const { value: c } of o) {
			const t = Ym(c);
			null === t || s.has(t) || (s.add(t), r.push(t));
		}
		let i = null, a = null;
		const l = /(?<![\w-])viewBox\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(t);
		if (null !== l) {
			const t = _m(l, 1).trim().split(/[\s,]+/);
			if (t.length >= 4) {
				const n = Number(t[2]), e = Number(t[3]);
				Number.isFinite(n) && (i = n), Number.isFinite(e) && (a = e);
			}
		}
		return {
			pathCount: n,
			nodeCount: e,
			colorCount: r.length,
			palette: r,
			byteLength: new TextEncoder().encode(t).length,
			width: i,
			height: a
		};
	}(ut);
	x.tracing && x.emitStep(() => ({
		code: "serialize",
		label: "Serialize SVG",
		charts: [Ka(ot)],
		metrics: {
			paths: dt.pathCount,
			nodes: dt.nodeCount,
			colors: dt.colorCount,
			bytes: dt.byteLength
		},
		notes: [u.optimizeSvg ? "Path optimization on." : "Path optimization off."]
	})), 0 === ot.length && b.push({
		code: "empty-result",
		severity: "warning",
		message: "No shapes were produced — check threshold/background settings."
	}), dt.nodeCount > 2e4 && b.push({
		code: "node-count",
		severity: "info",
		message: `${dt.nodeCount.toLocaleString()} nodes — consider more smoothing or a smaller max size for editing/cutting.`,
		params: { count: dt.nodeCount }
	}), "mm" === u.unit && function(t, n, e, o) {
		const r = C(n, e.widthMm);
		let s = 1 / 0;
		for (const i of t) {
			let t = 1 / 0, n = 1 / 0, e = -1 / 0, o = -1 / 0;
			for (const r of i.commands) "Z" !== r.type && (r.x < t && (t = r.x), r.y < n && (n = r.y), r.x > e && (e = r.x), r.y > o && (o = r.y));
			t < 1 / 0 && (s = Math.min(s, Math.min(e - t, o - n)));
		}
		s < 1 / 0 && s * r < 1 && o.push({
			code: "tiny-features",
			severity: "warning",
			message: `Smallest shape is ~${(s * r).toFixed(2)} mm — most blades/lasers cannot cut below 1 mm cleanly.`,
			params: { mm: (s * r).toFixed(2) }
		});
	}(ot, nt, u, b), rt.length > 0 && ("mm" === u.unit || u.groupByColor) && b.push({
		code: "gradient-spot-color",
		severity: "info",
		message: `${rt.length} gradient fill${1 === rt.length ? "" : "s"} won't reproduce on spot-color cutters/printers — turn off gradient detection for those outputs.`,
		params: { count: rt.length }
	});
	const yt = x.finish();
	return {
		svg: ut,
		width: nt,
		height: et,
		palette: st,
		stats: {
			pathCount: dt.pathCount,
			nodeCount: dt.nodeCount,
			colorCount: dt.colorCount,
			byteLength: dt.byteLength,
			durationMs: U() - m,
			stages: yt
		},
		warnings: b,
		document: i?.withDocument ? _x(ot, rt, nt, et, u) : void 0
	};
}
function ow(t, n, e, o = 1) {
	return t.map((t) => Bu(t.points, n, e ? function(t, n, e, o, r, s, i, a = 1) {
		const l = t.length >> 1, c = 1 * a, h = .75 * a, f = c / Math.max(1, Math.round(3 * a)), u = Math.max(1, Math.round(4 * a)), d = Math.min(l >> 1, Math.max(1, Math.round(2 * a))), y = new Uint8Array(l), p = new Int8Array(l), g = new Float64Array(l).fill(1 / 0);
		let m = !1;
		const M = (t, n) => t >= 0 && n >= 0 && t < s && n < i, x = (t, n) => {
			if (!M(t, n)) return !1;
			const i = e[n * s + t];
			return i >= 0 && o[i] > r;
		};
		for (let b = 0; b < l; b++) {
			const e = b + 1 < l ? b + 1 : 0, o = t[2 * b], r = t[2 * b + 1], i = t[2 * e] - o, a = t[2 * e + 1] - r;
			let f, u, w, A;
			if (i > 0 ? (f = o, u = r, w = o, A = r - 1) : i < 0 ? (f = o - 1, u = r - 1, w = o - 1, A = r) : a > 0 ? (f = o - 1, u = r, w = o, A = r) : (f = o, u = r - 1, w = o - 1, A = r - 1), !M(f, u) || !M(w, A)) continue;
			const k = 0 !== n[u * s + f];
			if (k === (0 !== n[A * s + w])) continue;
			if (p[b] = k ? 1 : -1, !x(k ? f : w, k ? u : A)) continue;
			y[b] = 1, m = !0;
			const v = (b - d + l) % l, F = (e + d) % l;
			let I = t[2 * F + 1] - t[2 * v + 1], N = t[2 * v] - t[2 * F];
			const S = Math.hypot(I, N), P = p[b] * (f - w), C = p[b] * (u - A);
			I *= -p[b] / S, N *= -p[b] / S;
			const U = .5 * (I * P + N * C), L = (k ? f : w) + .5 - U * I, R = (k ? u : A) + .5 - U * N;
			let $ = 0;
			for (; $ < c + h;) {
				const t = $ + .499;
				if (!x(Math.floor(L + t * I), Math.floor(R + t * N))) break;
				$ += .5;
			}
			g[b] = Math.max(0, $ - h);
		}
		if (!m) return;
		ox(y, 0, u), ox(y, 1, u);
		const w = new Float64Array(l);
		for (let b = 0; b < l; b++) {
			const t = b > 0 ? b - 1 : l - 1;
			w[b] = 1 === y[t] && 1 === y[b] ? Math.min(c, g[t], g[b]) : 0;
		}
		for (let b = 0; b < 2; b++) {
			for (let t = 0; t < l; t++) w[t] = Math.min(w[t], w[t > 0 ? t - 1 : l - 1] + f);
			for (let t = l - 1; t >= 0; t--) w[t] = Math.min(w[t], w[t + 1 < l ? t + 1 : 0] + f);
		}
		m = !1;
		for (let b = 0; b < l; b++) w[b] *= p[b], 0 !== w[b] && (m = !0);
		return m ? w : void 0;
	}(t.points, e.mask, e.labels, e.position, e.layer, e.width, e.height, e.scale) : void 0, o));
}
function rw(t, n) {
	return {
		scale: t.supersample,
		whole: t.groupByColor || n
	};
}
function sw(t, n, e, o, r) {
	const s = r(t, n), i = new Int32Array(n.length).fill(-1);
	s.forEach((t, n) => i[t] = n);
	const a = o.filter((t) => {
		const n = i[t.surround] - i[t.label];
		return i[t.label] >= 0 && i[t.surround] >= 0 && n >= 2;
	});
	let l = t.data, c = s;
	if (a.length > 0) {
		const e = new Int32Array(t.data);
		for (const t of a) for (const n of t.pixels) e[n] = t.surround;
		const o = new Uint32Array(n.length);
		for (let t = 0; t < e.length; t++) {
			const n = e[t];
			n >= 0 && o[n]++;
		}
		l = e, c = r({
			width: t.width,
			height: t.height,
			data: e,
			count: t.count
		}, o);
	}
	const h = /* @__PURE__ */ new Map();
	for (const u of a) {
		let t = h.get(u.label);
		void 0 === t && (t = [], h.set(u.label, t));
		for (const n of u.pixels) t.push(n);
	}
	const f = [...h.keys()].toSorted((t, n) => t - n).map((t) => ({
		label: t,
		pixels: h.get(t)
	}));
	return {
		stackLabels: l,
		labelCount: n.length,
		order: c,
		islands: f,
		scale: e.scale,
		whole: e.whole
	};
}
const iw = .8, aw = 3;
function lw(t, n, e, o, r = fe(t)) {
	return sw(t, n, e, r, (t, n) => function(t, n) {
		const e = [];
		for (let o = 0; o < t.length; o++) t[o] > 0 && o !== n && e.push(o);
		return e.sort((n, e) => t[e] - t[n]), e.unshift(n), e;
	}(n, o));
}
function cw(t, n) {
	const e = t.stackLabels.length, o = sx(t, n), r = new Uint8Array(e);
	let s = 0;
	for (let a = 0; a < t.order.length; a++) s += ix(o, a, r);
	const i = new Uint8Array(e);
	for (const a of t.islands) {
		for (const t of a.pixels) i[t] = 1;
		for (const t of a.pixels) {
			const o = t - (t / n | 0) * n;
			0 !== o && 0 !== i[t - 1] || s++, o !== n - 1 && 0 !== i[t + 1] || s++, (t < n || 0 === i[t - n]) && s++, (t >= e - n || 0 === i[t + n]) && s++;
		}
		for (const t of a.pixels) i[t] = 0;
	}
	return s;
}
function hw(t, n, e, o, r) {
	const s = o?.stack;
	if (s && s.whole === e.whole) return r && Qx(r).stackHits++, s;
	r && Qx(r).stackMisses++;
	const i = function(t, n, e) {
		const o = Iw(t), r = fe(t), s = function(t, n) {
			const e = [];
			for (let r = 0; r < n.length; r++) n[r] > 0 && e.push(r);
			if (e.sort((e, o) => t[o] - t[e] || n[o] - n[e] || e - o), 0 === e.length) return [];
			const o = iw * t[e[0]];
			return e.filter((n) => t[n] >= o).slice(0, aw);
		}(o, n);
		if (s.length < 2) return sw(t, n, e, r, Nw);
		let i, a = 1 / 0;
		for (const l of s) {
			const o = lw(t, n, e, l, r), s = cw(o, t.width);
			s < a && (a = s, i = o);
		}
		return i;
	}(t, n, e);
	if (o) {
		for (const t of r?.palette?.values() ?? []) t !== o && (t.stack = void 0);
		o.stack = i;
	}
	return i;
}
function fw(t, n) {
	const e = n.helpers;
	if (!e) return;
	const o = `#${n.serial}|edges`;
	return async (n, r) => {
		const s = n.edges.length, i = n.edges.map((t, e) => Hm(n, e)), a = n.edges.map(dw), l = nx(a, e.size + 1);
		e.setEdges(o, {
			width: n.width,
			height: n.height,
			cfg: r,
			edges: i
		}, l);
		const c = new Array(s);
		return await uw(t, e, {
			kind: "fit-edges",
			total: s,
			stateKey: o,
			owners: l,
			batch: mw
		}, (t) => c[t] = Xm(i[t], n, r), (t) => c[t.unit] = t.fit, a, gw), c;
	};
}
async function uw(t, n, e, o, r, s, i) {
	const a = n.size, l = new AbortController(), c = async function(t, n, e) {
		let o = 0;
		for await (const r of n) e(r), o++, 0 === (o & pw) && await t.tick();
	}(t, n.dispatch({
		...e,
		signal: l.signal
	}), r);
	c.catch(() => {});
	try {
		let n = 0;
		for (let r = 0; r < e.total; r++) e.owners[r] === a && (o(r), n += s[r], n >= i && (n = 0, await t.tick()));
	} catch (h) {
		throw l.abort(), h;
	}
	await c;
}
function dw(t) {
	const n = t.points.length >> 1;
	return -1 === t.left || -1 === t.right ? 2 * n : n * Math.min(n, yw) * (t.closed ? 2 : 1);
}
const yw = 32, pw = 63, gw = 6e3, mw = 16, Mw = 16, xw = 5e4;
function ww(t) {
	return "primitive" in t ? t.primitive : null;
}
const bw = 255, Aw = 256, kw = 255, vw = 64;
function Fw(t) {
	const { data: o } = t;
	for (let r = 0; r < o.length; r += 4) {
		const t = e(o[r] / 255, o[r + 1] / 255, o[r + 2] / 255)[0], s = Math.round(255 * n(Math.min(1, Math.max(0, t * t * t))));
		o[r] = s, o[r + 1] = s, o[r + 2] = s;
	}
}
function Iw(t) {
	const { data: n, width: e, height: o } = t, r = new Float64Array(t.count);
	for (let s = 0; s < o; s++) for (let t = 0; t < e; t++) {
		const i = s * e + t, a = n[i];
		a < 0 || ((t + 1 >= e || n[i + 1] !== a) && r[a]++, (t - 1 < 0 || n[i - 1] !== a) && r[a]++, (s + 1 >= o || n[i + e] !== a) && r[a]++, (s - 1 < 0 || n[i - e] !== a) && r[a]++);
	}
	return r;
}
function Nw(t, n) {
	const e = [];
	for (let o = 0; o < n.length; o++) n[o] > 0 && e.push(o);
	if (e.sort((t, e) => n[e] - n[t]), e.length > 1) {
		const n = Iw(t);
		let o = e[0], r = n[o];
		for (const t of e) n[t] > r && (r = n[t], o = t);
		const s = e.indexOf(o);
		s > 0 && (e.splice(s, 1), e.unshift(o));
	}
	return e;
}
function Sw(t, n, e, o, r, s) {
	if (!s.gradients || null !== s.palette || "pixel" === s.curveMode) return;
	const i = s.gradientStrength, a = $t(t, n, {
		alpha: r ?? void 0,
		minArea: s.gradientMinArea > 0 ? s.gradientMinArea : Math.max(64 * s.supersample ** 2, s.minRegionArea),
		maxBacktrack: .06 + .18 * i,
		minColorSpan: .09 - .08 * i,
		detectMaxDimension: s.gradientMaxDimension
	});
	if (!a.gradients.some((t) => null !== t)) return;
	const l = a.labels.count, c = e.slice(), h = new Uint8Array(3 * l);
	h.set(o.subarray(0, Math.min(o.length, 3 * l)));
	for (let f = e.length; f < l; f++) {
		const t = a.parentLabel[f];
		c.push(e[t]), h[3 * f] = o[3 * t], h[3 * f + 1] = o[3 * t + 1], h[3 * f + 2] = o[3 * t + 2];
	}
	return {
		gradients: a.gradients,
		underlays: a.underlays,
		labels: a.labels,
		paletteHex: c,
		paletteRgb: h
	};
}
function Pw(t) {
	const n = new Uint32Array(t.count);
	for (let e = 0; e < t.data.length; e++) {
		const o = t.data[e];
		o >= 0 && n[o]++;
	}
	return n;
}
const Cw = 16;
function Uw(t, n, e) {
	const o = e + 1 >> 1;
	let r = 0, s = 0;
	for (; s < 255 && (r += t[n + s], !(r >= o)); s++);
	return s;
}
function Lw(t, n, e, o, r, s) {
	if (null === e) return;
	const i = n.data, a = t.data, l = new Uint32Array(o), h = new Uint32Array(o), f = new Uint32Array(256 * o), u = new Uint32Array(768 * o);
	for (let c = 0; c < i.length; c++) {
		const t = i[c];
		if (t < 0 || t >= o) continue;
		h[t]++;
		const n = e[c];
		if (n < 8 || n >= 250) continue;
		l[t]++, f[256 * t + n]++;
		const r = 4 * c, s = 255 / n;
		let d = Math.round((a[r] - 255) * s + 255), y = Math.round((a[r + 1] - 255) * s + 255), p = Math.round((a[r + 2] - 255) * s + 255);
		d = d < 0 ? 0 : d > 255 ? 255 : d, y = y < 0 ? 0 : y > 255 ? 255 : y, p = p < 0 ? 0 : p > 255 ? 255 : p;
		const g = 768 * t;
		u[g + d]++, u[g + 256 + y]++, u[g + 512 + p]++;
	}
	let d, y;
	for (let p = 0; p < o; p++) {
		if (r?.[p]) continue;
		if (l[p] < Cw * s || 2 * l[p] < h[p]) continue;
		const t = Uw(f, 256 * p, l[p]);
		if (t < 8 || t >= 250) continue;
		const n = Uw(u, 768 * p, l[p]), e = Uw(u, 768 * p + 256, l[p]), i = Uw(u, 768 * p + 512, l[p]);
		(d ??= new Array(o))[p] = Math.round(t / 255 * 1e3) / 1e3, (y ??= new Array(o))[p] = c(n, e, i);
	}
	return d && y ? {
		opacity: d,
		inkHex: y
	} : void 0;
}
function Rw(t, n) {
	for (const e of n) t.includes(e) || t.push(e);
}
function $w(t, n) {
	const [o, r, i] = function(t) {
		const { width: n, height: e, data: o } = t;
		if (n <= 0 || e <= 0) return [
			255,
			255,
			255
		];
		const r = /* @__PURE__ */ new Map(), s = (t) => {
			const n = 4 * t, e = o[n] << 16 | o[n + 1] << 8 | o[n + 2];
			r.set(e, (r.get(e) ?? 0) + 1);
		};
		for (let l = 0; l < n; l++) s(l);
		if (e > 1) for (let l = 0; l < n; l++) s((e - 1) * n + l);
		for (let l = 1; l < e - 1; l++) s(l * n), n > 1 && s(l * n + n - 1);
		let i = 0, a = -1;
		for (const [l, c] of r) c > a && (a = c, i = l);
		return [
			i >> 16 & 255,
			i >> 8 & 255,
			255 & i
		];
	}(t), [l, c, h] = e(o / 255, r / 255, i / 255);
	let f = -1, u = 1 / 0;
	for (let d = 0; d < n.length; d++) {
		const t = a(n[d]);
		if (!t) continue;
		const [o, r, i] = e(t[0] / 255, t[1] / 255, t[2] / 255), y = s(o, r, i, l, c, h);
		y < u && (u = y, f = d);
	}
	return f;
}
const qw = .35;
function zw(t) {
	return Math.round(100 * t) / 100;
}
(function(t) {
	const n = /* @__PURE__ */ new Set();
	let e = 0;
	const o = {};
	let r, s, i;
	const a = (n, e) => t.postMessage(n, e);
	t.addEventListener("message", (t) => {
		const l = t.data;
		if ("cancel" === l.type) return void n.add(l.id);
		if ("helpers" === l.type) return void (r = l.ports.length > 0 ? new ex(l.ports) : void 0);
		if ("solve-kernel" === l.type) {
			const t = l.module, n = i;
			i = (async () => {
				await n, s = null === t ? void 0 : await async function(t) {
					const n = t instanceof WebAssembly.Module ? t : await WebAssembly.compile(t), e = (await WebAssembly.instantiate(n, { env: { memory: new WebAssembly.Memory({ initial: 256 }) } })).exports.__heap_base.value;
					return new ap(n, e);
				}(t).catch(() => {});
			})();
			return;
		}
		if ("vectorize" !== l.type) return;
		const { id: c, width: h, height: f, buffer: u, settings: d, edgeHint: y, imageId: p, trace: m } = l;
		(async function(t, l, c, h, f, u, d) {
			try {
				void 0 !== i && await i;
				const y = await ew(l, c, {
					edgeHint: h,
					shouldCancel: () => n.has(t),
					onProgress: (n, o) => {
						const r = Date.now();
						(o >= 1 || r - e > 40) && (e = r, a({
							type: "progress",
							id: t,
							stage: n,
							overall: o
						}));
					},
					onTrace: u ? (n) => {
						return a({
							type: "trace-step",
							id: t,
							step: n
						}, (e = n.rasters) ? e.map((t) => t.data.buffer) : []);
						var e;
					} : void 0
				}, {
					imageId: f,
					cache: o,
					withDocument: d,
					helpers: r,
					solveKernel: s
				});
				n.has(t) ? a({
					type: "error",
					id: t,
					message: "cancelled",
					cancelled: !0
				}) : a({
					type: "result",
					id: t,
					result: y
				});
			} catch (y) {
				const n = y instanceof g;
				a({
					type: "error",
					id: t,
					message: n ? "cancelled" : y instanceof Error ? y.message : String(y),
					cancelled: n
				});
			} finally {
				n.delete(t);
			}
		})(c, {
			width: h,
			height: f,
			data: new Uint8ClampedArray(u)
		}, d, y ? {
			width: h,
			height: f,
			data: new Float32Array(y)
		} : void 0, p, m, l.withDocument);
	});
})(self);
