#!/usr/bin/env node
// score-distinctiveness.mjs — composite distinctiveness 0-100
// (references/wordmark-system.md §7/§9): font-typing distance 30,
// silhouette uniqueness 20, memory-draw simplicity 15, legibility 15,
// category contrast 10, system flexibility 10. Also unintended-reading
// checks: flip/rotate/crop, letter-confusion proxy (OCR only if a
// local tesseract exists — reported, never faked), colour-blind
// contrast simulation, 5-second-draw complexity.
//
// Usage: node scripts/score-distinctiveness.mjs --name <Brand>
//   --wordmark <wordmark-only.svg> --mark <mark.svg>
//   [--font <ttf>] [--brief brand-brief.json] [--bundle <dir>]
//   [--competitors <dir>] [--category tech] [--min 55] [--out distinctiveness.json]
// Exit: 0 total >= --min, 1 below, 2 usage/tooling.
import { readFile, writeFile, readdir, rm, mkdtemp } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join, resolve, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { inflateSync } from "node:zlib";

const run = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const args = process.argv.slice(2);
const opt = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
const name = opt("--name"), wordmarkPath = opt("--wordmark"), markPath = opt("--mark");
if (!name || !wordmarkPath || !markPath) {
  console.error("usage: node scripts/score-distinctiveness.mjs --name <Brand> --wordmark <svg> --mark <svg> [--brief f] [--bundle dir] [--competitors dir] [--category c] [--min 55] [--out f]");
  process.exit(2);
}
const minTotal = Number(opt("--min", "55"));
let brief = null;
if (opt("--brief")) { try { brief = JSON.parse(await readFile(opt("--brief"), "utf8")); } catch (e) { console.error(`score-distinctiveness: brief: ${e.message}`); process.exit(2); } }
const category = (opt("--category") || brief?.category || "").toLowerCase();

function readPng(buf) {
  if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error("not a PNG");
  let pos = 8, width = 0, height = 0, bitDepth = 0, colorType = 0; const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString("ascii", pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { width = data.readUInt32BE(0); height = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; if (data[12] !== 0) throw new Error("interlaced unsupported"); }
    else if (type === "IDAT") idat.push(data); else if (type === "IEND") break;
    pos += 12 + len;
  }
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  if (bitDepth !== 8 || !ch) throw new Error(`unsupported PNG ${bitDepth}/${colorType}`);
  const raw = inflateSync(Buffer.concat(idat)), stride = width * ch, px = Buffer.alloc(width * height * 4);
  let p = 0, prev = null;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++]; const row = Buffer.from(raw.subarray(p, p + stride)); p += stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? row[x - ch] : 0, b = prev ? prev[x] : 0, c = prev && x >= ch ? prev[x - ch] : 0;
      let v = row[x];
      if (filter === 1) v = (v + a) & 255; else if (filter === 2) v = (v + b) & 255;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filter === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255; }
      row[x] = v;
    }
    prev = row;
    for (let x = 0; x < width; x++) {
      const s = x * ch, d = (y * width + x) * 4;
      if (ch === 1) { px[d] = px[d + 1] = px[d + 2] = row[s]; px[d + 3] = 255; }
      else if (ch === 2) { px[d] = px[d + 1] = px[d + 2] = row[s]; px[d + 3] = row[s + 1]; }
      else { px[d] = row[s]; px[d + 1] = row[s + 1]; px[d + 2] = row[s + 2]; px[d + 3] = ch === 4 ? row[s + 3] : 255; }
    }
  }
  return { width, height, px };
}
async function findResvg() {
  for (const c of ["resvg", join(process.env.HOME || "~", ".local/bin/resvg")]) {
    try { await run(process.platform === "win32" ? "where" : "which", [c]); return c; } catch { /* next */ }
  } return null;
}
const resvgBin = await findResvg();
if (!resvgBin) { console.error("score-distinctiveness: resvg not found"); process.exit(2); }
const tmp = await mkdtemp(join(tmpdir(), "score-distinct-"));
async function render(src, w, h = w) {
  const out = join(tmp, `${basename(src, ".svg")}-${w}x${h}-${Math.random().toString(36).slice(2, 7)}.png`);
  await run(resvgBin, ["-w", String(w), "-h", String(h), src, out]);
  return readPng(await readFile(out));
}
function alpha(img) { const a = new Float64Array(img.width * img.height); for (let i = 0; i < a.length; i++) a[i] = img.px[i * 4 + 3] / 255; return a; }
function bbox(a, w, h) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 0.05) {
    minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
  }
  return maxX < 0 ? null : { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
// Normalise ink bbox into a fixed grid (area-weighted), for IoU/hash.
function grid(img, gw, gh) {
  const a = alpha(img), bb = bbox(a, img.width, img.height), out = new Float64Array(gw * gh);
  if (!bb) return out;
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const x0 = bb.minX + (gx * bb.w) / gw, x1 = bb.minX + ((gx + 1) * bb.w) / gw;
    const y0 = bb.minY + (gy * bb.h) / gh, y1 = bb.minY + ((gy + 1) * bb.h) / gh;
    let s = 0, n = 0;
    for (let y = Math.floor(y0); y < Math.ceil(y1); y++) for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
      if (x >= 0 && x < img.width && y >= 0 && y < img.height) { s += a[y * img.width + x]; n++; }
    }
    out[gy * gw + gx] = n ? s / n : 0;
  }
  return out;
}
const mask = (g) => Uint8Array.from(g, (v) => v > 0.35 ? 1 : 0);
function iou(a, b) { let i = 0, u = 0; for (let k = 0; k < a.length; k++) { if (a[k] && b[k]) i++; if (a[k] || b[k]) u++; } return u ? i / u : 0; }
const hamming = (a, b) => { let d = 0; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) d++; return d; };
const r1 = (v) => Math.round(v * 10) / 10;

// 1. Font-typing distance: candidate vs name typed in base font.
const typedSvg = join(tmp, "typed.svg");
const wmText = await readFile(wordmarkPath, "utf8");
const caseMode = name === name.toLowerCase() ? "lower" : name === name.toUpperCase() ? "upper" : null;
const briefCase = brief?.wordmarkControls?.case;
await run("node", [join(ROOT, "scripts/outline-text.mjs"), "--text", name, "--cap", "29.67",
  ...(briefCase ? ["--case", briefCase] : caseMode ? ["--case", caseMode] : []),
  ...(brief?.wordmarkControls?.trackingEm != null ? ["--tracking", String(brief.wordmarkControls.trackingEm)] : []),
  ...(opt("--font") ? ["--font", opt("--font")] : []), "--out", typedSvg]);
// Align by ink left edge + baseline (bbox bottom) at a fixed scale:
// a tilted letter grows the bbox, and bbox-normalising would
// misalign every other letter and fake a huge distance.
async function renderWidth(src, w) {
  const out = join(tmp, `${basename(src, ".svg")}-w${w}-${Math.random().toString(36).slice(2, 7)}.png`);
  await run(resvgBin, ["-w", String(w), src, out]);
  return readPng(await readFile(out));
}
function alignedGrid(img) {
  const a = alpha(img), bb = bbox(a, img.width, img.height), out = new Float64Array(512 * 64);
  if (!bb) return out;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 512; x++) {
    const sx = bb.minX + x * 2, sy = bb.maxY - (63 - y) * 2;
    if (sx >= 0 && sx < img.width && sy >= 0 && sy < img.height) out[y * 512 + x] = a[sy * img.width + sx];
  }
  return out;
}
const candGrid = mask(alignedGrid(await renderWidth(wordmarkPath, 1024)));
const typedGrid = mask(alignedGrid(await renderWidth(typedSvg, 1024)));
const fontIou = iou(candGrid, typedGrid);
const fontDistance = 1 - fontIou;
// Reward 1-2 letter deviation (~0.02-0.10), penalise global distortion.
const fontScore = fontDistance < 0.005 ? 0
  : fontDistance <= 0.12 ? 30 * Math.min(1, fontDistance / 0.035)
  : Math.max(8, 30 - (fontDistance - 0.12) * 120);

// 2. Silhouette uniqueness vs corpus + competitors + generic shapes.
const markImg = await render(markPath, 64);
const markHash = mask(grid(markImg, 16, 16));
let minDist = 256, nearest = "none";
try {
  const corpus = JSON.parse(await readFile(join(ROOT, "references/logo-corpus/corpus.json"), "utf8"));
  for (const e of corpus.entries || corpus.marks || []) {
    if (!e.hash) continue;
    const bits = [...e.hash].flatMap((c) => { const n = parseInt(c, 16); return [8, 4, 2, 1].map((b) => n & b ? 1 : 0); });
    if (bits.length === 256) { const d = hamming(markHash, bits); if (d < minDist) { minDist = d; nearest = e.name || e.id || "corpus"; } }
  }
} catch { /* corpus optional */ }
const generic = {
  circle: `<circle cx="50" cy="50" r="31" fill="#000"/>`,
  hexagon: `<polygon points="50,19 77,35 77,65 50,81 23,65 23,35" fill="#000"/>`,
  infinity: `<circle cx="35" cy="50" r="16" fill="none" stroke="#000" stroke-width="8"/><circle cx="65" cy="50" r="16" fill="none" stroke="#000" stroke-width="8"/>`,
  x: `<path d="M25 25 L75 75 M75 25 L25 75" stroke="#000" stroke-width="12"/>`,
  swoosh: `<path d="M15 65 Q50 85 88 25 Q55 70 20 72 Z" fill="#000"/>`,
};
for (const [gname, inner] of Object.entries(generic)) {
  const f = join(tmp, `generic-${gname}.svg`);
  await writeFile(f, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`);
  const d = hamming(markHash, mask(grid(await render(f, 64), 16, 16)));
  if (d < minDist) { minDist = d; nearest = `generic:${gname}`; }
}
if (opt("--competitors")) {
  for (const f of (await readdir(opt("--competitors"))).filter((x) => x.endsWith(".svg"))) {
    const d = hamming(markHash, mask(grid(await render(join(opt("--competitors"), f), 64), 16, 16)));
    if (d < minDist) { minDist = d; nearest = `competitor:${f}`; }
  }
}
const silhouetteScore = 20 * Math.min(1, Math.max(0, (minDist - 20) / 90));

// 3. Memory-draw simplicity.
const markText = await readFile(markPath, "utf8");
const nodes = [...markText.matchAll(/\bd="([^"]*)"/g)].reduce((s, m) => s + (m[1].match(/[MLHVCSQTAZ]/gi) || []).length, 0)
  + [...markText.matchAll(/points="([^"]*)"/g)].reduce((s, m) => s + m[1].trim().split(/[\s,]+/).length / 2, 0);
const strokes = (markText.match(/stroke-width/g) || []).length;
const g64 = mask(grid(markImg, 64, 64));
const flipped = new Uint8Array(64 * 64);
for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) flipped[y * 64 + (63 - x)] = g64[y * 64 + x];
const symmetry = iou(g64, flipped);
const memoryScore = Math.max(0, 15 - Math.max(0, nodes - 14) * 0.35 - strokes * 0.8 - (symmetry < 0.35 ? 2 : 0));

// 4. Legibility: small-size ink survival + letter-confusion proxy.
const wmSmall = await render(wordmarkPath, 160, 40);
const aSmall = alpha(wmSmall), bbSmall = bbox(aSmall, 160, 40);
const inkDensity = bbSmall ? [...aSmall].reduce((s, v) => s + v, 0) / (bbSmall.w * bbSmall.h) : 0;
const confusion = [];
if (/rn/i.test(name)) confusion.push("rn reads as m");
if ((/I/.test(name) && /l/.test(name)) || /1/.test(name)) confusion.push("I/l/1 confusion");
if (/O/.test(name) && /0/.test(name)) confusion.push("O/0 confusion");
if (/cl/i.test(name)) confusion.push("cl reads as d");
let ocr = "not available locally (no tesseract) — letter-confusion proxy used, OCR not faked";
try { await run("which", ["tesseract"]); ocr = "tesseract present — run OCR legibility as a human-checked step"; } catch { /* absent */ }
const legibilityScore = Math.max(0, 15 * Math.min(1, inkDensity / 0.32) - confusion.length * 2.5);

// 5. Category contrast.
const wc = brief?.wordmarkControls || {};
let categoryScore = 5; const categoryNotes = [];
const bluePrimary = /fill="#(2563EB|1D4ED8|0EA5E9|0284C7|3B82F6)"/i.test(markText + wmText);
if (["tech", "software", "fintech", "ai", "saas"].includes(category)) {
  if (wc.construction && wc.construction !== "geometric") { categoryScore += 2; categoryNotes.push("non-geometric construction vs tech default"); }
  if (wc.case === "upper" || wc.case === "title") { categoryScore += 1.5; categoryNotes.push("case contrasts lowercase-geometric default"); }
  if (!bluePrimary) { categoryScore += 1.5; categoryNotes.push("non-blue primary vs category blue"); }
  else categoryNotes.push("blue primary matches category default");
} else { categoryScore += 2; categoryNotes.push("no saturated category default recorded"); }
categoryScore = Math.min(10, categoryScore);

// 6. System flexibility.
let systemScore = 4; const systemNotes = ["lockup+wordmark assumed"];
if (opt("--bundle")) {
  const present = new Set(await readdir(opt("--bundle")).catch(() => []));
  const want = ["lockup-horizontal.svg", "lockup-stacked.svg", "wordmark-only.svg", "wordmark-only-mono.svg", "compact-symbol.svg", "mark-mono.svg", "mark-reversed.svg", "favicon-simplified.svg", "brand-spec.json", "future-state.svg"];
  const have = want.filter((f) => present.has(f));
  systemScore = 10 * have.length / want.length;
  systemNotes.length = 0; systemNotes.push(`${have.length}/${want.length} system files present`);
}

// Unintended readings: flip/rotate/crop + colour-blind contrast.
const rot = new Uint8Array(64 * 64);
for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) rot[x * 64 + (63 - y)] = g64[y * 64 + x];
const crop = g64.filter((_, i) => (i % 64) >= 8 && (i % 64) < 56 && Math.floor(i / 64) >= 8 && Math.floor(i / 64) < 56);
const cropInk = crop.reduce((s, v) => s + v, 0) / Math.max(1, g64.reduce((s, v) => s + v, 0));
const fills = [...(markText + wmText).matchAll(/fill="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1].toUpperCase());
const primary = fills.sort((a, b) => fills.filter((x) => x === b).length - fills.filter((x) => x === a).length)[0] || "#0F172A";
const lum = (hex) => { const n = (i) => parseInt(hex.slice(i, i + 2), 16) / 255; const f = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; return 0.2126 * f(n(1)) + 0.7152 * f(n(3)) + 0.0722 * f(n(5)); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// Machado-style simulation matrices (severity 1.0), applied in sRGB.
const CB = { protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758], deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7], tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525] };
const simulate = (hex, m) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const out = [0, 1, 2].map((row) => Math.round(Math.min(255, Math.max(0, m[row * 3] * r + m[row * 3 + 1] * g + m[row * 3 + 2] * b))));
  return "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
};
const colourBlind = Object.fromEntries(Object.entries(CB).map(([k, m]) => [k, {
  simulatedPrimary: simulate(primary, m),
  contrastOnLight: Math.round(contrast(simulate(primary, m), "#FAFAFA") * 100) / 100,
}]));

const components = {
  fontTypingDistance: r1(fontScore), silhouetteUniqueness: r1(silhouetteScore),
  memoryDrawSimplicity: r1(memoryScore), legibility: r1(legibilityScore),
  categoryContrast: r1(categoryScore), systemFlexibility: r1(systemScore),
};
const total = r1(Object.values(components).reduce((s, v) => s + v, 0));
const result = {
  name, total, min: minTotal, pass: total >= minTotal, components,
  fontTyping: { iou: Math.round(fontIou * 1000) / 1000, distance: Math.round(fontDistance * 1000) / 1000,
    verdict: fontDistance < 0.005 ? "JUST TYPED — reject" : fontDistance > 0.12 ? "global distortion — penalised" : "1-2 letter deviation rewarded" },
  silhouette: { nearest, hamming16: minDist },
  memoryDraw: { nodes: Math.round(nodes), strokes, symmetry: Math.round(symmetry * 100) / 100 },
  legibility: { inkDensitySmall: Math.round(inkDensity * 1000) / 1000, confusion, ocr },
  category: { category: category || "unspecified", notes: categoryNotes },
  system: { notes: systemNotes },
  unintended: {
    flipIou: Math.round(symmetry * 100) / 100,
    rotate90Iou: Math.round(iou(g64, rot) * 100) / 100,
    cropInkRetained: Math.round(cropInk * 100) / 100,
    colourBlind,
    humanReview: "anatomical/profanity resemblance is a human checklist step — not judged by this script",
  },
};
console.log(`score-distinctiveness: "${name}" total ${total}/100 (min ${minTotal}) — ${result.pass ? "PASS" : "FAIL"}`);
console.log(`  components: ${Object.entries(components).map(([k, v]) => `${k}=${v}`).join(" ")}`);
console.log(`  font-typing IoU ${result.fontTyping.iou} distance ${result.fontTyping.distance} — ${result.fontTyping.verdict}`);
console.log(`  silhouette nearest ${nearest} hamming ${minDist}/256; memory nodes=${result.memoryDraw.nodes} symmetry=${result.memoryDraw.symmetry}`);
console.log(`  legibility inkDensity=${result.legibility.inkDensitySmall} confusion=[${confusion.join(", ") || "none"}]; ${ocr}`);
console.log(`  unintended flipIoU=${result.unintended.flipIou} rotate90IoU=${result.unintended.rotate90Iou} cropInk=${result.unintended.cropInkRetained} colourBlind=${Object.entries(colourBlind).map(([k, v]) => `${k}:${v.contrastOnLight}:1`).join(" ")}`);
if (opt("--out")) { await writeFile(opt("--out"), JSON.stringify(result, null, 2) + "\n"); console.log(`  wrote ${opt("--out")}`); }
await rm(tmp, { recursive: true, force: true }).catch(() => {});
process.exit(result.pass ? 0 : 1);
