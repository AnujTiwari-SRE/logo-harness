#!/usr/bin/env node
// export-icon-bundle.mjs — build the complete 2026 deliverable bundle
// from a master mark.svg + brand background token. Stage 5 of the
// pipeline (0 hydrate, 1 brief, 2 concepts, 3 diverge/eliminate,
// 4 architect+craft, 5 export, 6 verify, 7 present): the deliverable
// is a responsive SYSTEM, not one file — detail, colour and the
// wordmark are removed as size shrinks.
//
// Outputs (into --out; the original 20 are preserved, additions are
// additive only so old verify gates keep working):
//   mark.svg, mark-mono.svg, mark-dark.svg, lockup-horizontal.svg
//   (+ -dark, -mono), lockup-stacked.svg (+ -dark, -mono),
//   favicon.svg, favicon-16.png, favicon-32.png,
//   android-foreground.svg, android-background.svg,
//   android-monochrome.svg, icon-master.svg (full-bleed 1024, no rx,
//   no <filter>), ios-appstore-1024.png, mark-64.png, mark-256.png,
//   proof-sheet.html, bundle.json
//   + wordmark-only.svg (+ -dark, -mono), mark-reversed.svg,
//   icon-dark.svg, icon-tinted.svg (iOS tinted: greyscale on dark),
//   icon-mono.svg (Android themed: light mark on black, all 1024
//   full-bleed rx=0 no <filter>), favicon-simplified.svg,
//   brand-spec.json (clear space + minimum sizes derived from the
//   measured mark), construction-diagram.svg, presentation.html
//   (Stage 7, via scripts/present-brand.mjs), and copies of any
//   --brief/--concepts/--scores/--trail inputs provided.
// Reversed/mono light paint is #F8FAFC, not pure #FFFFFF: verify-logo
// gate 2 bans white fills outside masks/backgrounds (fake cutouts),
// and #F8FAFC is the harness's established on-dark white (lockups).
// Lockup ratios follow references/vector-geometry-and-optical-rules.md:
// horizontal mark : cap-height = 1.618 : 1, stacked = 2.0 : 1.
// Wordmarks are outlined from a real font by scripts/outline-text.mjs
// (Plus Jakarta Sans SemiBold) — NEVER hand-drawn stick paths.
// icon-master.svg is a full-bleed 1024x1024 opaque square (rx="0",
// zero <filter>); ios-appstore-1024.png is rendered FROM it.
// PNGs need resvg (PATH or ~/.local/bin/resvg, see scripts/install-resvg.sh);
// without it the SVGs are still written and the proof sheet falls back to
// inline SVG with a warning banner.
//
// Usage: node scripts/export-icon-bundle.mjs --mark <mark.svg>
//        --name <Brand> --bg <hex|oklch(...)> --out <dir>
//        [--mono <mark-mono.svg>] [--mark-dark <mark-dark.svg>]
//        [--variant light|dark|mono] [--primary-dark <hex>] [--font <ttf>]
//        [--brief <brand-brief.json>] [--concepts <concepts.json>]
//        [--scores <scores.json>] [--trail <authorship-trail.json>]
//        [--favicon-mark <simplified-mark.svg>]
//        [--customisations "tilt:9:-8"] [--case lower|title|upper]
//        [--tracking <em>] [--compact-letter <char>]
//        [--distinctiveness <distinctiveness.json>]
//        [--name-analysis <name-analysis.json>]
// Wordmark system (references/wordmark-system.md): 1-2 letter
// customisations from --customisations or brief.customisations,
// case/tracking feeling controls from brief.wordmarkControls,
// compact symbol derived from a wordmark letter, future-state +
// evolution.json (10-year simplification path).
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPresentation } from "./present-brand.mjs";

const run = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");

const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const markPath = opt("--mark"), name = opt("--name"), bgRaw = opt("--bg");
const outDir = opt("--out"), monoPath = opt("--mono"), markDarkPath = opt("--mark-dark");
const variant = opt("--variant", "light");
const primaryDarkRaw = opt("--primary-dark");
const fontPath = opt("--font", join(ROOT, "references/fonts/PlusJakartaSans-SemiBold.ttf"));
const briefPath = opt("--brief"), conceptsPath = opt("--concepts");
const scoresPath = opt("--scores"), trailPath = opt("--trail");
const faviconMarkPath = opt("--favicon-mark");
const distinctivenessPath = opt("--distinctiveness");
const nameAnalysisPath = opt("--name-analysis");
// Brief read early: wordmark controls/customisations drive lockups.
let briefEarly = null;
if (briefPath) { try { briefEarly = JSON.parse(await readFile(briefPath, "utf-8")); } catch { /* rationale copy reports it later */ } }
const customisations = opt("--customisations")
  || (Array.isArray(briefEarly?.customisations) ? briefEarly.customisations.join(",") : null);
const caseMode = opt("--case") || briefEarly?.wordmarkControls?.case || null;
const tracking = opt("--tracking") || (typeof briefEarly?.wordmarkControls?.trackingEm === "number"
  ? String(briefEarly.wordmarkControls.trackingEm) : null);
const compactLetter = opt("--compact-letter") || name.replace(/[^A-Za-z]/g, "")[0] || "A";
const wmArgs = [...(customisations ? ["--customise", customisations] : []),
  ...(caseMode ? ["--case", caseMode] : []), ...(tracking ? ["--tracking", tracking] : [])];
if (!customisations) console.log("export-icon-bundle: warning: no letter customisations — wordmark is typed-font output and will fail font-typing distance (wordmark-system.md §2)");
if (!markPath || !name || !bgRaw || !outDir) {
  console.error("usage: node scripts/export-icon-bundle.mjs --mark <mark.svg> --name <Brand> --bg <hex|oklch(...)> --out <dir> [--mono <mark-mono.svg>] [--mark-dark <mark-dark.svg>] [--variant light|dark|mono] [--primary-dark <hex>] [--brief <brand-brief.json>] [--concepts <concepts.json>] [--scores <scores.json>] [--trail <authorship-trail.json>] [--favicon-mark <simplified-mark.svg>]");
  process.exit(1);
}

// --- colour helpers ---
function oklchToHex(L, C, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  const srgb = (c) => { c = Math.max(0, Math.min(1, c)); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
  const hex = (c) => Math.round(srgb(c) * 255).toString(16).padStart(2, "0").toUpperCase();
  return `#${hex(r)}${hex(g)}${hex(bl)}`;
}
function toHex(token) {
  const t = token.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(t)) return t.toUpperCase();
  const m = t.match(/oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)/);
  if (m) return oklchToHex(Number(m[1]), Number(m[2]), Number(m[3]));
  throw new Error("unsupported colour token: " + token + " (use #RRGGBB or oklch(L C H))");
}
function lighten(hex, f) {
  const n = (i) => parseInt(hex.slice(i, i + 2), 16);
  const mix = (c) => Math.round(c + (255 - c) * f).toString(16).padStart(2, "0").toUpperCase();
  return `#${mix(n(1))}${mix(n(3))}${mix(n(5))}`;
}
async function findResvg() {
  for (const c of ["resvg", join(process.env.HOME || "~", ".local/bin/resvg")]) {
    try { await run(process.platform === "win32" ? "where" : "which", [c]); return c; } catch { /* next */ }
  }
  return null;
}
async function resvg(resvgBin, src, out, extra = []) {
  await run(resvgBin, [...extra, src, out]);
}

// --- path helpers ---
function innerContent(svg) {
  const m = svg.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i);
  let inner = m ? m[1].trim() : svg;
  // Strip the source file's <title>/<desc>: the embedding document
  // supplies its own, and a nested second <title> is invalid.
  inner = inner.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "").replace(/<desc\b[^>]*>[\s\S]*?<\/desc>/gi, "").trim();
  return inner;
}
function viewBoxOf(svg) {
  const m = svg.match(/viewBox="([^"]+)"/);
  if (!m) return null;
  return m[1].split(/[\s,]+/).map(Number);
}
function mostFrequentFill(svg) {
  // Mask logic (white rect / black cutout) is not paint — strip <mask>
  // blocks before counting, or a cutout mark's "white" wins the tie.
  const clean = svg.replace(/<mask\b[\s\S]*?<\/mask>/g, "");
  const counts = {};
  for (const m of clean.matchAll(/fill\s*=\s*"([^"]*)"/gi)) {
    const f = m[1].trim();
    if (f && f !== "none" && !f.startsWith("url(")) counts[f] = (counts[f] || 0) + 1;
  }
  let best = null, n = 0;
  for (const [f, c] of Object.entries(counts)) if (c > n) { best = f; n = c; }
  return best;
}
function monoVersion(svg) {
  // Replace fills/strokes with currentColor everywhere EXCEPT inside
  // <mask> blocks: a mask's white rect and black cutout are its logic,
  // not paint — recolouring them breaks the hole.
  const maskSpans = [...svg.matchAll(/<mask\b[\s\S]*?<\/mask>/g)].map((m) => [m.index, m.index + m[0].length]);
  const inMask = (idx) => maskSpans.some(([a, b]) => idx >= a && idx < b);
  let out = svg;
  out = out.replace(/<linearGradient\b[\s\S]*?<\/linearGradient>/g, "");
  out = out.replace(/<radialGradient\b[\s\S]*?<\/radialGradient>/g, "");
  out = out.replace(/fill\s*=\s*"([^"]*)"/gi, (m, f, off) => (f.trim() === "none" || inMask(off) ? m : 'fill="currentColor"'));
  out = out.replace(/stroke\s*=\s*"([^"]*)"/gi, (m, f, off) => (f.trim() === "none" || inMask(off) ? m : 'stroke="currentColor"'));
  out = out.replace(/style\s*=\s*"[^"]*"/gi, "");
  return out;
}
function svgDoc(vb, label, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${label}">\n  <title>${label}</title>\n  ${inner}\n</svg>\n`;
}
const r2 = (n) => Math.round(n * 100) / 100;
// Recolour paint outside <mask> blocks (mask white/black is logic, not
// paint). mapPaint(value) returns the replacement, or null to keep.
function recolor(inner, mapPaint) {
  const maskSpans = [...inner.matchAll(/<mask\b[\s\S]*?<\/mask>/g)].map((m) => [m.index, m.index + m[0].length]);
  const inMask = (idx) => maskSpans.some(([a, b]) => idx >= a && idx < b);
  return inner.replace(/(fill|stroke|stop-color)\s*=\s*"([^"]*)"/gi, (m, attr, v, off) => {
    if (inMask(off) || v.trim() === "none") return m;
    const next = mapPaint(v.trim());
    return next ? `${attr}="${next}"` : m;
  });
}
const ON_DARK_WHITE = "#F8FAFC"; // gate 2 bans pure-white fills; see header
function singleColour(inner, hex) {
  const flat = inner
    .replace(/<linearGradient\b[\s\S]*?<\/linearGradient>/g, "")
    .replace(/<radialGradient\b[\s\S]*?<\/radialGradient>/g, "");
  return recolor(flat, () => hex);
}
function greyscale(inner, primary) {
  // iOS tinted appearance: luminance only, on a dark ground. Luminance
  // is remapped into a visible band (a deep primary would vanish on
  // dark) and capped below pure white (gate 2).
  const grey = (hex) => {
    const n = (i) => parseInt(hex.slice(i, i + 2), 16);
    const lum = 0.299 * n(1) + 0.587 * n(3) + 0.114 * n(5);
    const v = Math.max(0, Math.min(242, Math.round(96 + lum * 0.58)));
    const h = v.toString(16).padStart(2, "0").toUpperCase();
    return `#${h}${h}${h}`;
  };
  return recolor(inner, (v) => {
    if (v.startsWith("#")) return grey(v.length === 4
      ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v);
    if (v === "currentColor" || v.startsWith("url(")) return grey(primary);
    return null;
  });
}
// --- measurement: ink bbox, arc radii, stroke census, min feature ---
// Arcs/curves are sampled (endpoints alone misstate a crescent).
function sampleArc(x1, y1, rx, ry, phiDeg, largeArc, sweep, x2, y2, pts) {
  const phi = (phiDeg * Math.PI) / 180, cosP = Math.cos(phi), sinP = Math.sin(phi);
  const dx2 = (x1 - x2) / 2, dy2 = (y1 - y2) / 2;
  const x1p = cosP * dx2 + sinP * dy2, y1p = -sinP * dx2 + cosP * dy2;
  let lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) { const s = Math.sqrt(lam); rx *= s; ry *= s; }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let co = Math.sqrt(Math.max(0, num / den));
  if (largeArc === sweep) co = -co;
  const cxp = (co * rx * y1p) / ry, cyp = (-co * ry * x1p) / rx;
  const cx = cosP * cxp - sinP * cyp + (x1 + x2) / 2;
  const cy = sinP * cxp + cosP * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => {
    let a = Math.acos(Math.max(-1, Math.min(1,
      (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy)))));
    if (ux * vy - uy * vx < 0) a = -a;
    return a;
  };
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  for (let s = 0; s <= 24; s++) {
    const th = t1 + (dt * s) / 24;
    const ex = rx * Math.cos(th), ey = ry * Math.sin(th);
    pts.push([cx + cosP * ex - sinP * ey, cy + sinP * ex + cosP * ey]);
  }
}
function measureMark(svg, S) {
  const k = 100 / S; // report everything in 100-grid units
  const clean = svg.replace(/<mask\b[\s\S]*?<\/mask>/g, "").replace(/<defs\b[\s\S]*?<\/defs>/g, "");
  const shapes = []; // point lists, one per closed shape/subpath
  const radii = [], strokes = [];
  for (const m of clean.matchAll(/stroke-width\s*=\s*"([^"]*)"/gi)) {
    const w = Number(m[1]); if (w > 0) strokes.push(w * k);
  }
  for (const m of clean.matchAll(/<(?:polygon|polyline)\b[^>]*points="([^"]*)"/g)) {
    const nums = m[1].trim().split(/[\s,]+/).map(Number), pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
    if (pts.length) shapes.push(pts);
  }
  for (const m of clean.matchAll(/<rect\b[^>]*>/g)) {
    const at = (a) => Number((m[0].match(new RegExp(`${a}="([^"]*)"`)) || [])[1] || 0);
    const [x, y, w, h] = [at("x"), at("y"), at("width"), at("height")];
    if (w > 0 && h > 0) shapes.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  }
  for (const m of clean.matchAll(/<(circle|ellipse)\b[^>]*>/g)) {
    const at = (a) => Number((m[0].match(new RegExp(`${a}="([^"]*)"`)) || [])[1] || 0);
    const rx = m[1] === "circle" ? at("r") : at("rx"), ry = m[1] === "circle" ? at("r") : at("ry");
    if (rx > 0) {
      radii.push(rx * k); if (ry !== rx) radii.push(ry * k);
      shapes.push([[at("cx") - rx, at("cy") - ry], [at("cx") + rx, at("cy") + ry]]);
    }
  }
  for (const m of clean.matchAll(/<path\b[^>]*\bd="([^"]*)"/g)) {
    const tokens = m[1].match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    let cmd = null, cx = 0, cy = 0, i = 0, pts = [];
    const flush = () => { if (pts.length) shapes.push(pts); pts = []; };
    while (i < tokens.length) {
      const t = tokens[i];
      if (/[A-Za-z]/.test(t)) { cmd = t; i++; if (cmd === "M" || cmd === "m") flush(); continue; }
      const up = cmd ? cmd.toUpperCase() : "L";
      const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase(), nums = [];
      for (let j = 0; j < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); j++) nums.push(Number(tokens[i++]));
      if (nums.length < a) break;
      const abs = (j) => (j % 2 === 0 ? (rel ? cx + nums[j] : nums[j]) : (rel ? cy + nums[j] : nums[j]));
      if (up === "H") { cx = rel ? cx + nums[0] : nums[0]; pts.push([cx, cy]); }
      else if (up === "V") { cy = rel ? cy + nums[0] : nums[0]; pts.push([cx, cy]); }
      else if (up === "A") {
        radii.push(nums[0] * k); if (nums[1] !== nums[0]) radii.push(nums[1] * k);
        sampleArc(cx, cy, nums[0], nums[1], nums[2], nums[3], nums[4], abs(5), abs(6), pts);
        cx = abs(5); cy = abs(6);
      } else if (up === "Q") {
        const [x1, y1, x, y] = [abs(0), abs(1), abs(2), abs(3)];
        for (let s = 1; s <= 8; s++) { const t2 = s / 8, mt = 1 - t2;
          pts.push([mt * mt * cx + 2 * mt * t2 * x1 + t2 * t2 * x, mt * mt * cy + 2 * mt * t2 * y1 + t2 * t2 * y]); }
        cx = x; cy = y;
      } else if (up === "C") {
        const [x1, y1, x2, y2, x, y] = [abs(0), abs(1), abs(2), abs(3), abs(4), abs(5)];
        for (let s = 1; s <= 8; s++) { const t2 = s / 8, mt = 1 - t2;
          pts.push([mt ** 3 * cx + 3 * mt * mt * t2 * x1 + 3 * mt * t2 * t2 * x2 + t2 ** 3 * x,
                    mt ** 3 * cy + 3 * mt * mt * t2 * y1 + 3 * mt * t2 * t2 * y2 + t2 ** 3 * y]); }
        cx = x; cy = y;
      } else if (up !== "Z") { cx = abs(nums.length - 2); cy = abs(nums.length - 1); pts.push([cx, cy]); }
      if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
    }
    flush();
  }
  const all = shapes.flat();
  if (!all.length) return null;
  const xs = all.map((p) => p[0] * k), ys = all.map((p) => p[1] * k);
  const bbox = { minX: r2(Math.min(...xs)), minY: r2(Math.min(...ys)),
    maxX: r2(Math.max(...xs)), maxY: r2(Math.max(...ys)) };
  // Minimum feature width: the thinnest explicit stroke, else the
  // thinnest facet estimated as 2*area/perimeter per closed shape
  // (exact for a long bar, close for L/fold facets).
  let minFeature = strokes.length ? Math.min(...strokes) : null, basis = "thinnest explicit stroke-width";
  if (minFeature == null) {
    basis = "thinnest facet estimated as 2*area/perimeter (filled construction, no stroke-width)";
    for (const pts of shapes) {
      if (pts.length < 3) continue;
      let area = 0, per = 0;
      for (let j = 0; j < pts.length; j++) {
        const [x1, y1] = pts[j], [x2, y2] = pts[(j + 1) % pts.length];
        area += x1 * y2 - x2 * y1; per += Math.hypot(x2 - x1, y2 - y1);
      }
      if (per > 0) { const t = (Math.abs(area) / per) * k; if (minFeature == null || t < minFeature) minFeature = t; }
    }
  }
  if (minFeature == null || !(minFeature > 0)) {
    minFeature = (bbox.maxY - bbox.minY) / 6; basis = "fallback: ink height / 6 (no measurable facet)";
  }
  const dedup = (arr) => [...new Set(arr.map(r2))].sort((a, b) => a - b);
  return { bbox, inkWidth: r2(bbox.maxX - bbox.minX), inkHeight: r2(bbox.maxY - bbox.minY),
    radii: dedup(radii), strokeWidths: dedup(strokes),
    minFeatureU: r2(minFeature), minFeatureBasis: basis };
}

// --- main ---
const bg = toHex(bgRaw);
const markSvg = await readFile(markPath, "utf-8");
const vb = viewBoxOf(markSvg);
if (!vb || vb.length !== 4 || (vb[2] !== 512 && vb[2] !== 100)) {
  console.error("export-icon-bundle: mark viewBox must be 0 0 512 512 or 0 0 100 100, got: " + (vb || "none"));
  process.exit(1);
}
const S = vb[2]; // canvas size (512 or 100)
const SAFE = S * 0.625, OFF = S * 0.1875; // safe zone size + offset
const primary = mostFrequentFill(markSvg);
const primaryHex = primary ? (primary.startsWith("#") ? primary.toUpperCase() : toHex(primary)) : bg;
const primaryDark = primaryDarkRaw ? toHex(primaryDarkRaw) : lighten(primaryHex, 0.55);
const inner = innerContent(markSvg);
const monoSvg = monoPath ? await readFile(monoPath, "utf-8") : monoVersion(markSvg);
const monoInner = innerContent(monoSvg);

await mkdir(outDir, { recursive: true });
const resvgBin = await findResvg();
if (!resvgBin) console.log("export-icon-bundle: resvg not found — SVGs will be written, PNGs skipped (install with bash scripts/install-resvg.sh)");

// 1. mark + mono (+ dark when supplied — gate 6 checks the dark
// variant's primary on the dark surface, so a proper bundle carries it)
await writeFile(join(outDir, "mark.svg"), markSvg);
await writeFile(join(outDir, "mark-mono.svg"), monoSvg);
if (markDarkPath) await writeFile(join(outDir, "mark-dark.svg"), await readFile(markDarkPath, "utf-8"));

// 2. lockups via scripts/outline-text.mjs — real font outlines, never
// hand-drawn stick paths. Dark lockups use the dark mark when supplied.
const darkMarkPath = markDarkPath || markPath;
const monoMarkPath = monoPath || markPath;
// The mono lockup uses the mono mark (currentColor) so it stays a
// single-colour variant. outline-text writes the mono mark to a temp
// file when --mono was not given as a path (monoVersion above).
if (!monoPath) {
  const tmpMono = join(outDir, "mark-mono.svg");
  await writeFile(tmpMono, monoSvg);
}
for (const [v, mPath, hName, sName] of [
  ["light", markPath, "lockup-horizontal.svg", "lockup-stacked.svg"],
  ["dark", darkMarkPath, "lockup-horizontal-dark.svg", "lockup-stacked-dark.svg"],
  ["mono", monoPath || join(outDir, "mark-mono.svg"), "lockup-horizontal-mono.svg", "lockup-stacked-mono.svg"],
]) {
  await run("node", [join(ROOT, "scripts/outline-text.mjs"), "--lockup", "--mark", mPath, "--name", name, "--variant", v, "--font", fontPath, ...wmArgs, "--out", join(outDir, hName)])
    .catch((e) => { throw new Error("outline-text horizontal lockup failed: " + (e.stderr || e.message)); });
  await run("node", [join(ROOT, "scripts/outline-text.mjs"), "--lockup", "--stacked", "--mark", mPath, "--name", name, "--variant", v, "--font", fontPath, ...wmArgs, "--out", join(outDir, sName)])
    .catch((e) => { throw new Error("outline-text stacked lockup failed: " + (e.stderr || e.message)); });
}
// 3. icon-master — full-bleed 1024x1024 opaque square, rx="0", zero
// <filter>. The mark's safe zone maps onto the 62% optical safe zone
// (634x634 at 195,195); iOS/Android apply their own masks. The mark
// variant is chosen by CONTRAST against the background: whichever
// variant's primary contrasts more with the bg wins. A luminance
// threshold is wrong here — a medium-teal bg (#0D9488, L 0.23)
// is "light" by threshold but identical to the light mark's primary,
// so the light mark vanishes into it and only the accent shows.
function relLum(hex) {
  const n = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(n(1)) + 0.7152 * lin(n(3)) + 0.0722 * lin(n(5));
}
function contrastRatio(a, b) {
  const la = relLum(a), lb = relLum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
const darkSvgText = markDarkPath ? await readFile(markDarkPath, "utf-8") : null;
const darkInner = darkSvgText ? innerContent(darkSvgText) : null;
const darkPrimary = darkSvgText
  ? (mostFrequentFill(darkSvgText) || primaryDark)
  : primaryDark;
const useDarkMark = markDarkPath && contrastRatio(darkPrimary, bg) > contrastRatio(primaryHex, bg);
const iconInner = useDarkMark ? darkInner : inner;
const ICON = 1024, SAFE_PX = 634, SAFE_OFF = (ICON - SAFE_PX) / 2;
const iconMaster = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img" aria-label="${name} app icon master">\n  <title>${name} app icon master</title>\n  <rect x="0" y="0" width="1024" height="1024" fill="${bg}"/>\n  <g transform="translate(${SAFE_OFF} ${SAFE_OFF}) scale(${(SAFE_PX / SAFE).toFixed(4)}) translate(${-OFF} ${-OFF})">${iconInner}</g>\n</svg>\n`;
await writeFile(join(outDir, "icon-master.svg"), iconMaster);

// 5. favicon — square integer viewBox, <style> dark-mode, <= 8 paths
const favInner = inner.replace(/fill\s*=\s*"([^"]*)"/gi, (m, f) => f.trim() === "none" ? m : 'class="f"')
  .replace(/stroke\s*=\s*"([^"]*)"/gi, (m, f) => f.trim() === "none" ? m : 'class="f"');
const favPaths = (favInner.match(/<path\b/g) || []).length + (favInner.match(/<(rect|circle|ellipse|polygon)\b/g) || []).length;
if (favPaths > 8) console.log(`export-icon-bundle: warning: favicon has ${favPaths} shapes (spec max 8 for sub-2KB)`);
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="${name} favicon">\n  <title>${name} favicon</title>\n  <style>:root{--mark:${primaryHex};--mark-dark:${primaryDark}} .f{fill:var(--mark)} @media (prefers-color-scheme: dark){.f{fill:var(--mark-dark)}}</style>\n  <g transform="translate(0 0) scale(${(64 / SAFE).toFixed(4)}) translate(${-OFF} ${-OFF})">${favInner}</g>\n</svg>\n`;
await writeFile(join(outDir, "favicon.svg"), favicon);

// 6. Android adaptive (108x108, safe zone 66x66 at 21,21)
const androidPlace = (content) =>
  svgDoc("0 0 108 108", `${name} android adaptive layer`,
    `<g transform="translate(21 21) scale(${(66 / SAFE).toFixed(4)}) translate(${-OFF} ${-OFF})">${content}</g>`);
await writeFile(join(outDir, "android-foreground.svg"), androidPlace(inner));
await writeFile(join(outDir, "android-background.svg"),
  svgDoc("0 0 108 108", `${name} android adaptive background`, `<rect x="0" y="0" width="108" height="108" fill="${bg}"/>`));
await writeFile(join(outDir, "android-monochrome.svg"), androidPlace(monoInner));

// 7. PNGs via resvg. The iOS master is rendered FROM icon-master.svg
// (full-bleed opaque square), never from the bare mark + a background flag.
let pngs = 0;
if (resvgBin) {
  const lightFav = favicon.replace(/class="f"/g, `fill="${primaryHex}"`).replace(/<style>[\s\S]*?<\/style>\n  /, "");
  await writeFile(join(outDir, ".favicon-light-tmp.svg"), lightFav);
  await resvg(resvgBin, join(outDir, ".favicon-light-tmp.svg"), join(outDir, "favicon-16.png"), ["-w", "16", "-h", "16"]);
  await resvg(resvgBin, join(outDir, ".favicon-light-tmp.svg"), join(outDir, "favicon-32.png"), ["-w", "32", "-h", "32"]);
  await resvg(resvgBin, markPath, join(outDir, "mark-64.png"), ["-w", "64", "-h", "64"]);
  await resvg(resvgBin, markPath, join(outDir, "mark-256.png"), ["-w", "256", "-h", "256"]);
  await resvg(resvgBin, join(outDir, "icon-master.svg"), join(outDir, "ios-appstore-1024.png"), ["-w", "1024", "-h", "1024"]);
  await import("node:fs/promises").then((m) => m.rm(join(outDir, ".favicon-light-tmp.svg"), { force: true }).catch(() => {}));
  pngs = 5;
}

// 8. proof sheet
const img = (src, size, extra = "") => pngs > 0
  ? `<img src="${src}" width="${size}" height="${size}" ${extra} alt="">`
  : `<img src="mark.svg" width="${size}" height="${size}" ${extra} alt="">`;
const sheet = `<!doctype html><html><head><meta charset="utf-8"><title>${name} — proof sheet</title>
<style>body{font-family:system-ui,sans-serif;margin:32px} .row{display:flex;gap:16px;align-items:center;margin:12px 0;flex-wrap:wrap} .light{background:#FAFAFA;padding:12px} .dark{background:#111318;padding:12px} .mono{background:#fff;padding:12px} .flip img{transform:scaleX(-1)} .maskbox{position:relative;width:108px;height:108px} .maskbox img{position:absolute;inset:0} .maskbox .ring{position:absolute;inset:0;border:2px solid #f00;border-radius:50%;pointer-events:none} .maskbox .safe{position:absolute;left:21px;top:21px;width:66px;height:66px;border:1px dashed #f00;pointer-events:none} h2{margin-top:32px}</style></head><body>
<h1>${name} — proof sheet</h1>
${pngs === 0 ? "<p><b>Warning: resvg missing — PNGs not rendered; sizes shown from SVG.</b></p>" : ""}
<h2>Sizes — light</h2><div class="row light">${img("mark-256.png", 256)}${img("mark-64.png", 64)}${img("favicon-32.png", 32)}${img("favicon-16.png", 16)}</div>
<h2>Sizes — dark</h2><div class="row dark">${img("mark-256.png", 256)}${img("mark-64.png", 64)}${img("favicon-32.png", 32)}${img("favicon-16.png", 16)}</div>
<h2>1-bit monochrome (black on white)</h2><div class="row mono"><img src="mark-mono.svg" width="256" alt=""></div>
<h2>Horizontal flip (catches visual tilt)</h2><div class="row light flip">${img("mark-256.png", 256)}</div>
<h2>Android adaptive — 66x66 safe zone in 108</h2><div class="row light"><div class="maskbox"><img src="android-foreground.svg" width="108" height="108" alt=""><div class="ring"></div><div class="safe"></div></div><img src="android-background.svg" width="108" height="108" alt=""><img src="android-monochrome.svg" width="108" height="108" alt=""></div>
<h2>Lockups</h2><div class="row light"><img src="lockup-horizontal.svg" height="64" alt=""><img src="lockup-stacked.svg" height="116" alt=""></div>
<h2>iOS App Store master (1024, full-bleed opaque)</h2><div class="row light"><img src="ios-appstore-1024.png" width="256" height="256" alt=""><img src="icon-master.svg" width="256" height="256" alt=""></div>
</body></html>
`;
await writeFile(join(outDir, "proof-sheet.html"), sheet);

// 9. Responsive system (additive): wordmark-only, reversed, dark /
// tinted / mono app icons, favicon-simplified, brand-spec,
// construction diagram, presentation, rationale copies.
const DARK_BG = "#111318";
const place1024 = (content, bgHex, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img" aria-label="${label}">\n  <title>${label}</title>\n  <rect x="0" y="0" width="1024" height="1024" rx="0" fill="${bgHex}"/>\n  <g transform="translate(${SAFE_OFF} ${SAFE_OFF}) scale(${(SAFE_PX / SAFE).toFixed(4)}) translate(${-OFF} ${-OFF})">${content}</g>\n</svg>\n`;

// 9a. wordmark-only via outline-text --text (real font outlines).
// --text emits a baseline-relative viewBox with fractional minY;
// integerise it (gate 1 requires explicit integer viewBoxes).
for (const [file, fill] of [["wordmark-only.svg", "#0F172A"],
  ["wordmark-only-dark.svg", ON_DARK_WHITE], ["wordmark-only-mono.svg", "currentColor"]]) {
  const dest = join(outDir, file);
  await run("node", [join(ROOT, "scripts/outline-text.mjs"), "--text", name,
    "--cap", "29.67", "--fill", fill, "--font", fontPath, ...wmArgs, "--out", dest])
    .catch((e) => { throw new Error("outline-text --text failed: " + (e.stderr || e.message)); });
  let wm = await readFile(dest, "utf-8");
  const wvb = viewBoxOf(wm);
  if (wvb) {
    const x0 = Math.floor(wvb[0]), y0 = Math.floor(wvb[1]);
    const w = Math.ceil(wvb[0] + wvb[2]) - x0, h = Math.ceil(wvb[1] + wvb[3]) - y0;
    wm = wm.replace(/viewBox="[^"]*"/, `viewBox="${x0} ${y0} ${w} ${h}"`);
    await writeFile(dest, wm);
  }
}

// 9b. mark-reversed — light-on-dark. The dark variant's own fills win
// when supplied; otherwise the mono geometry in on-dark white.
const reversedInner = darkInner || singleColour(monoInner, ON_DARK_WHITE);
await writeFile(join(outDir, "mark-reversed.svg"),
  svgDoc(`0 0 ${S} ${S}`, `${name} mark, reversed`, reversedInner));

// 9c. App-icon appearances: dark, iOS tinted (greyscale on dark),
// Android themed/monochrome (light mark on black). All full-bleed
// 1024, rx=0, zero <filter>, same safe-zone placement as icon-master.
await writeFile(join(outDir, "icon-dark.svg"),
  place1024(reversedInner, DARK_BG, `${name} app icon, dark`));
await writeFile(join(outDir, "icon-tinted.svg"),
  place1024(greyscale(inner, primaryHex), DARK_BG, `${name} app icon, tinted`));
await writeFile(join(outDir, "icon-mono.svg"),
  place1024(singleColour(monoInner, ON_DARK_WHITE), "#000000", `${name} app icon, monochrome`));

// 9d. favicon-simplified — the small-size variant is DESIGNED, not
// scaled: thicker strokes, fewer details (Stage 4 owes it). Without
// --favicon-mark we ship the mono geometry as an explicit fallback
// and say so in bundle.json + brand-spec.json + the console.
let faviconSimplified;
if (faviconMarkPath) {
  const favMarkSvg = await readFile(faviconMarkPath, "utf-8").catch(() => {
    throw new Error(`export-icon-bundle: --favicon-mark not readable: ${faviconMarkPath}`);
  });
  const fvb = viewBoxOf(favMarkSvg);
  const FS = fvb && fvb[2] > 0 ? fvb[2] : 100;
  const fInner = recolor(innerContent(favMarkSvg),
    (v) => (v === "currentColor" ? primaryHex : null));
  await writeFile(join(outDir, "favicon-simplified.svg"),
    svgDoc("0 0 64 64", `${name} favicon, simplified`,
      `<g transform="translate(0 0) scale(${(64 / (FS * 0.625)).toFixed(4)}) translate(${-(FS * 0.1875)} ${-(FS * 0.1875)})">${fInner}</g>`));
  faviconSimplified = "provided";
} else {
  const fInner = monoInner.replace(/fill\s*=\s*"([^"]*)"/gi, (m, f) => f.trim() === "none" ? m : 'class="f"')
    .replace(/stroke\s*=\s*"([^"]*)"/gi, (m, f) => f.trim() === "none" ? m : 'class="f"');
  await writeFile(join(outDir, "favicon-simplified.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="${name} favicon, simplified (fallback)">\n  <title>${name} favicon, simplified (fallback)</title>\n  <style>:root{--mark:${primaryHex};--mark-dark:${primaryDark}} .f{fill:var(--mark)} @media (prefers-color-scheme: dark){.f{fill:var(--mark-dark)}}</style>\n  <g transform="translate(0 0) scale(${(64 / SAFE).toFixed(4)}) translate(${-OFF} ${-OFF})">${fInner}</g>\n</svg>\n`);
  faviconSimplified = "fallback-copy";
  console.log("export-icon-bundle: warning: no --favicon-mark given — favicon-simplified.svg is a fallback copy of the mono geometry; a hand-simplified small-size variant (thicker strokes, fewer details) is still owed");
}

// 9e. Rationale copies (brief/concepts/scores/trail) — the bundle
// carries its own why, so Stage 6/7 can check feeling, not geometry.
const rationale = {};
const copied = [];
for (const [src, dest, key] of [[briefPath, "brand-brief.json", "brief"],
  [conceptsPath, "concepts.json", "concepts"], [scoresPath, "scores.json", "scores"],
  [trailPath, "authorship-trail.json", "trail"],
  [distinctivenessPath, "distinctiveness.json", "distinctiveness"],
  [nameAnalysisPath, "name-analysis.json", "nameAnalysis"]]) {
  if (!src) continue;
  const raw = await readFile(src, "utf-8").catch(() => {
    throw new Error(`export-icon-bundle: --${key} not readable: ${src}`);
  });
  if (resolve(src) !== resolve(join(outDir, dest))) await copyFile(src, join(outDir, dest));
  copied.push(dest);
  try { rationale[key] = JSON.parse(raw); }
  catch { console.log(`export-icon-bundle: warning: ${src} is not valid JSON — copied as-is, rationale fields skipped`); }
}

// 9e2. Compact symbol derived from the wordmark letter + future
// state (wordmark-system.md §5/§10): square symbol shares DNA with
// the wordmark; symbol-only is a labelled future state until
// recognition is measured >=80%.
for (const [file, fill] of [["compact-symbol.svg", primaryHex],
  ["compact-symbol-dark.svg", primaryDark], ["compact-symbol-mono.svg", "currentColor"]]) {
  await run("node", [join(ROOT, "scripts/outline-text.mjs"), "--compact", compactLetter,
    "--fill", fill, "--font", fontPath, "--out", join(outDir, file)])
    .catch((e) => { throw new Error("outline-text --compact failed: " + (e.stderr || e.message)); });
}
await writeFile(join(outDir, "future-state.svg"),
  svgDoc(`0 0 ${S} ${S}`, `${name} future state — symbol alone after measured recognition`, inner));
const evolution = briefEarly?.evolution && briefEarly.evolution.equityCue
  ? briefEarly.evolution
  : { equityCue: "the mark's one distinctive cue (record in brief.evolution)",
      simplificationPath: ["remove container/detail, keep symbol + wordmark lockup",
        "drop wordmark in select contexts only after measured spontaneous recognition >=80% (Mastercard two-step)"] };
await writeFile(join(outDir, "evolution.json"), JSON.stringify({
  ...evolution, futureState: "future-state.svg",
  symbolAloneRule: "symbol-alone only where context supplies the name, or after >=80% measured recognition",
}, null, 2) + "\n");

// 9f. brand-spec.json — clear space and minimum sizes DERIVED from the
// measured mark, construction ratios reported as measured (no
// golden-ratio theatre: the grid is fitted after the drawing).
const measured = measureMark(markSvg, S) || {
  bbox: { minX: 19, minY: 19, maxX: 81, maxY: 81 }, inkWidth: 62, inkHeight: 62,
  radii: [], strokeWidths: [], minFeatureU: 10, minFeatureBasis: "fallback: safe-zone span (mark not measurable)",
};
const clearUnit = r2(0.25 * measured.inkHeight);
// Minimum icon size: the smallest render at which the thinnest feature
// still survives. iconPx = clamp(ceil(16 * 3.5 / minStrokeU), 16, 64)
// — a 3.5u feature is the floor for 16px; thinner features force a
// larger minimum. mm at CSS 96dpi. Lockup floor 70px (Spotify-class
// delivery rule), else 3x the icon minimum.
const minStrokeU = measured.minFeatureU;
const iconPx = Math.max(16, Math.min(64, Math.ceil((16 * 3.5) / minStrokeU)));
const lockupPx = Math.max(70, iconPx * 3);
const mm = (px) => r2((px * 25.4) / 96);
const conceptList = Array.isArray(rationale.concepts) ? rationale.concepts
  : (rationale.concepts?.concepts || []);
const selectedConcept = conceptList.find((c) => c?.selected) || conceptList[0];
const conceptSentence = rationale.scores?.appropriateness?.conceptSentence
  || rationale.scores?.conceptSentence || selectedConcept?.conceptSentence || null;
const feelingProfileTarget = rationale.brief?.feelingProfileTarget
  || rationale.scores?.feelingProfileTarget || null;
const responsiveVariants = ["lockup-horizontal.svg", "lockup-horizontal-dark.svg",
  "lockup-horizontal-mono.svg", "lockup-stacked.svg", "wordmark-only.svg",
  "wordmark-only-dark.svg", "wordmark-only-mono.svg", "mark.svg",
  ...(markDarkPath ? ["mark-dark.svg"] : []), "mark-mono.svg", "mark-reversed.svg",
  "favicon.svg", "favicon-simplified.svg", "compact-symbol.svg",
  "compact-symbol-dark.svg", "compact-symbol-mono.svg", "future-state.svg",
  "icon-master.svg", "icon-dark.svg",
  "icon-tinted.svg", "icon-mono.svg", "android-foreground.svg",
  "android-background.svg", "android-monochrome.svg"];
const brandSpec = {
  name,
  clearSpace: {
    unit: clearUnit,
    basis: `0.25 x mark ink height (${measured.inkHeight}u on the 100-grid) = ${clearUnit}u; keep at least this much empty space on all sides of the mark/lockup`,
  },
  minSizes: {
    iconPx, iconMm: mm(iconPx), lockupPx, lockupMm: mm(lockupPx),
    formula: `iconPx = clamp(ceil(16 * 3.5 / minStrokeU), 16, 64) with minStrokeU=${minStrokeU}u (${measured.minFeatureBasis}); iconMm = iconPx * 25.4/96; lockupPx = max(70, iconPx * 3); lockupMm likewise`,
    minStrokeU,
  },
  measuredRatios: {
    markSpan: measured.inkWidth,
    radii: measured.radii,
    strokeWidths: measured.strokeWidths,
    inkWidth: measured.inkWidth,
    inkHeight: measured.inkHeight,
    inkBbox: measured.bbox,
    grid: "100-grid units; marks span 19..81 by construction, values above are measured from mark.svg",
  },
  responsive: { faviconSimplified, variants: responsiveVariants },
  wordmarkSystem: {
    generationPath: briefEarly?.generationPath || "wordmark-first",
    customisations: customisations ? customisations.split(",") : [],
    controls: briefEarly?.wordmarkControls || null,
    colourRole: briefEarly?.colourRole || "symbol-colour-neutral-wordmark",
    lockupDivision: "symbol = feeling/colour/action; wordmark = identification; colour in one place or unified",
    compactLetter, compactSymbol: "compact-symbol.svg",
    symbolAloneRule: "only where context supplies the name, or after >=80% measured recognition",
  },
  evolution,
  ...(feelingProfileTarget ? { feelingProfileTarget } : {}),
  ...(conceptSentence ? { conceptSentence } : {}),
};
await writeFile(join(outDir, "brand-spec.json"), JSON.stringify(brandSpec, null, 2) + "\n");

// 9g. construction-diagram.svg — mark centred on the 100-grid with
// 19..81 span guides, shared axes, clear-space box, and circles at
// the measured radii. Generated from measurement; hex paints; no
// text (title element only).
{
  const gridLines = [];
  for (let g = 10; g < 100; g += 10) {
    gridLines.push(`<line x1="${g}" y1="0" x2="${g}" y2="100" stroke="#E5E7EB" stroke-width="0.25"/>`);
    gridLines.push(`<line x1="0" y1="${g}" x2="100" y2="${g}" stroke="#E5E7EB" stroke-width="0.25"/>`);
  }
  const b = measured.bbox;
  const circles = (measured.radii.length ? measured.radii : [31])
    .map((rad) => `<circle cx="50" cy="50" r="${rad}" fill="none" stroke="#2563EB" stroke-width="0.4" stroke-dasharray="2 1.5"/>`)
    .join("\n  ");
  const markOnGrid = S === 100 ? inner
    : `<g transform="scale(${(100 / S).toFixed(4)})">${inner}</g>`;
  const diagram = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${name} construction diagram">\n  <title>${name} construction diagram — 100-grid, 19..81 span guides, shared axes, measured radii, clear-space box</title>\n  <rect x="0" y="0" width="100" height="100" fill="#FAFAFA"/>\n  ${gridLines.join("\n  ")}\n  <rect x="${r2(b.minX - clearUnit)}" y="${r2(b.minY - clearUnit)}" width="${r2(measured.inkWidth + 2 * clearUnit)}" height="${r2(measured.inkHeight + 2 * clearUnit)}" fill="none" stroke="#059669" stroke-width="0.4" stroke-dasharray="3 2"/>\n  <rect x="19" y="19" width="62" height="62" fill="none" stroke="#DC2626" stroke-width="0.4" stroke-dasharray="3 2"/>\n  <line x1="50" y1="0" x2="50" y2="100" stroke="#DC2626" stroke-width="0.3"/>\n  <line x1="0" y1="50" x2="100" y2="50" stroke="#DC2626" stroke-width="0.3"/>\n  ${circles}\n  ${markOnGrid}\n</svg>\n`;
  await writeFile(join(outDir, "construction-diagram.svg"), diagram);
}

// 9h. presentation.html — Stage 7 rationale page, same logic as the
// standalone present-brand CLI (problem -> criteria -> idea -> mark
// -> system -> contexts), generated after spec + rationale copies so
// it can show the feeling profile and concept sentence.
await writeFile(join(outDir, "presentation.html"),
  await buildPresentation(outDir, { name }));

const files = ["mark.svg", "mark-mono.svg", ...(markDarkPath ? ["mark-dark.svg"] : []), "lockup-horizontal.svg", "lockup-horizontal-dark.svg", "lockup-horizontal-mono.svg", "lockup-stacked.svg", "lockup-stacked-dark.svg", "lockup-stacked-mono.svg", "favicon.svg", "favicon-16.png", "favicon-32.png", "android-foreground.svg", "android-background.svg", "android-monochrome.svg", "icon-master.svg", "ios-appstore-1024.png", "mark-64.png", "mark-256.png", "proof-sheet.html",
  "wordmark-only.svg", "wordmark-only-dark.svg", "wordmark-only-mono.svg",
  "mark-reversed.svg", "icon-dark.svg", "icon-tinted.svg", "icon-mono.svg",
  "favicon-simplified.svg", "compact-symbol.svg", "compact-symbol-dark.svg",
  "compact-symbol-mono.svg", "future-state.svg", "evolution.json",
  "brand-spec.json", "construction-diagram.svg",
  "presentation.html", ...copied];
await writeFile(join(outDir, "bundle.json"), JSON.stringify({
  name, bg, primary: primaryHex, primaryDark, resvg: !!resvgBin, files,
  faviconSimplified,
  brandSpec: "brand-spec.json",
  constructionDiagram: "construction-diagram.svg",
  presentation: "presentation.html",
  responsive: responsiveVariants,
  clearSpaceUnit: clearUnit,
  minSizes: { iconPx, iconMm: mm(iconPx), lockupPx, lockupMm: mm(lockupPx) },
  inputs: { brief: !!briefPath, concepts: !!conceptsPath, scores: !!scoresPath,
    trail: !!trailPath, faviconMark: !!faviconMarkPath,
    distinctiveness: !!distinctivenessPath, nameAnalysis: !!nameAnalysisPath,
    customisations: customisations || null, compactLetter },
}, null, 2) + "\n");
console.log(`export-icon-bundle: ${name} -> ${outDir} (${files.length} files, ${pngs} PNGs via ${resvgBin || "no rasteriser"})`);
console.log(`  lockups: real font outlines (Plus Jakarta Sans SemiBold), horizontal cap 29.67 = 1.618:1, stacked cap 24 = 2.0:1; icon-master full-bleed 1024, no rx, no filter`);
console.log(`  responsive: wordmark-only x3, mark-reversed, icon-dark/tinted/mono, favicon-simplified (${faviconSimplified}), brand-spec (clear-space ${clearUnit}u, min icon ${iconPx}px/${mm(iconPx)}mm, min lockup ${lockupPx}px/${mm(lockupPx)}mm), construction diagram, presentation.html${copied.length ? `, rationale copies: ${copied.join(", ")}` : ""}`);
