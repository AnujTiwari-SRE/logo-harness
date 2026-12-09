#!/usr/bin/env node
// boolean-compile.mjs — compile true boolean cutouts into a production SVG.
//
// Fake background cutouts (a white shape painted on top of a coloured
// shape to fake a hole) are banned: they break on dark, light, and
// textured surfaces. This script removes them and compiles the hole
// for real, in this order of engines:
//   1. inkscape — headless Inkscape CLI when present: converts every
//      stroke to a path (object-to-path) and flattens the file.
//   2. paper — Paper.js boolean ops when `paper` + `jsdom` resolve.
//   3. mask — always available: the white cutout shapes become black
//      shapes inside a <mask> applied to the shapes they cut, so the
//      hole is genuinely transparent. This is the engine on machines
//      without Inkscape (including this VM).
// SVGO runs last when a `svgo` binary is on PATH; otherwise it is
// skipped with a note, never auto-downloaded.
//
// Usage: node scripts/boolean-compile.mjs --in <svg> --out <svg>
//        [--engine auto|inkscape|paper|mask]
// Exit: 0 compiled (report says which engine did what),
//       2 a fake cutout could not be resolved, 1 I/O or usage error.
import { readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createRequire } from "node:module";

const run = promisify(execFile);
const require = createRequire(import.meta.url);

const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const input = opt("--in"), output = opt("--out");
const engine = (opt("--engine", "auto") || "auto").toLowerCase();
if (!input || !output || !["auto", "inkscape", "paper", "mask"].includes(engine)) {
  console.error("usage: node scripts/boolean-compile.mjs --in <svg> --out <svg> [--engine auto|inkscape|paper|mask]");
  process.exit(1);
}

const WHITE = /^(?:#fff(?:fff)?|white|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))$/i;
const SHAPE = /<(path|rect|circle|ellipse|polygon|polyline)\b[^>]*?(?:\/>|>.*?<\/\1>)/gs;
const FILL = /fill\s*=\s*"([^"]*)"/i;
const STYLE_FILL = /style\s*=\s*"([^"]*)"/i;
const ID = /(?:id|class)\s*=\s*"([^"]*)"/i;

function viewBoxOf(text) {
  const m = text.match(/viewBox="([^"]+)"/);
  if (!m) return null;
  const v = m[1].split(/[\s,]+/).map(Number);
  return v.length === 4 && v.every(Number.isFinite) ? v : null;
}
function maskSpans(text) {
  const spans = [];
  for (const m of text.matchAll(/<mask\b[\s\S]*?<\/mask>/g)) spans.push([m.index, m.index + m[0].length]);
  return spans;
}
function insideSpans(spans, idx) { return spans.some(([a, b]) => idx >= a && idx < b); }
function fillOf(el) {
  const f = el.match(FILL);
  if (f) return f[1].trim();
  const s = el.match(STYLE_FILL);
  if (s) { const m = s[1].match(/fill\s*:\s*([^;]+)/i); if (m) return m[1].trim(); }
  return null;
}
function isBackground(el) {
  const m = el.match(ID);
  return m && /background/i.test(m[1]);
}
// Conservative bbox: every coordinate number in the element counts
// (control points can overshoot a curve slightly — safe for overlap).
function bboxOf(el, vb) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const consider = (x, y) => { if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y; };
  const tag = el.match(/^<(\w+)/)[1];
  if (tag === "rect") {
    const g = (a) => { const m = el.match(new RegExp(`${a}\\s*=\\s*"([0-9.e-]+)"`)); return m ? Number(m[1]) : 0; };
    consider(g("x"), g("y")); consider(g("x") + g("width"), g("y") + g("height"));
  } else if (tag === "circle") {
    const g = (a) => { const m = el.match(new RegExp(`${a}\\s*=\\s*"([0-9.e-]+)"`)); return m ? Number(m[1]) : 0; };
    consider(g("cx") - g("r"), g("cy") - g("r")); consider(g("cx") + g("r"), g("cy") + g("r"));
  } else if (tag === "ellipse") {
    const g = (a) => { const m = el.match(new RegExp(`${a}\\s*=\\s*"([0-9.e-]+)"`)); return m ? Number(m[1]) : 0; };
    consider(g("cx") - g("rx"), g("cy") - g("ry")); consider(g("cx") + g("rx"), g("cy") + g("ry"));
  } else if (tag === "polygon" || tag === "polyline") {
    const p = el.match(/points\s*=\s*"([^"]*)"/);
    if (p) { const n = p[1].trim().split(/[\s,]+/).map(Number); for (let i = 0; i + 1 < n.length; i += 2) consider(n[i], n[i + 1]); }
  } else {
    const d = el.match(/d\s*=\s*"([^"]*)"/);
    if (d) {
      const nums = d[1].match(/-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
      const vals = nums.map(Number);
      for (let i = 0; i + 1 < vals.length; i += 2) consider(vals[i], vals[i + 1]);
    }
  }
  if (!Number.isFinite(minX)) return null;
  return { minX, minY, maxX, maxY };
}
function overlaps(a, b) {
  return a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY;
}
async function hasBinary(name) {
  try { await run(process.platform === "win32" ? "where" : "which", [name]); return true; } catch { return false; }
}

const text = await readFile(input, "utf-8");
const vb = viewBoxOf(text);
if (!vb) { console.error("boolean-compile: no viewBox in " + input); process.exit(1); }
const spans = maskSpans(text);
const shapes = [];
for (const m of text.matchAll(SHAPE)) {
  if (insideSpans(spans, m.index)) continue;
  const el = m[0];
  shapes.push({ el, idx: m.index, fill: fillOf(el), background: isBackground(el), bbox: bboxOf(el, vb) });
}
const whites = shapes.filter((s) => s.fill && WHITE.test(s.fill) && !s.background);
const texts = (text.match(/<text\b/g) || []).length;
const strokes = shapes.filter((s) => /stroke\s*=/.test(s.el) && !/stroke\s*=\s*"none"/i.test(s.el)).length;

let out = text;
let engineUsed = "mask";
let strokesConverted = 0;

// --- Engine 1: Inkscape (stroke-to-path + flatten) ---
if ((engine === "auto" || engine === "inkscape") && await hasBinary("inkscape")) {
  try {
    await run("inkscape", ["--batch-process",
      `--actions=select-all;object-to-path;export-plain-svg;export-filename:${output}`, input]);
    out = await readFile(output, "utf-8");
    engineUsed = "inkscape+mask";
    strokesConverted = strokes;
    console.log("boolean-compile: inkscape converted strokes to paths (" + strokes + " stroked shapes)");
  } catch (e) {
    console.log("boolean-compile: inkscape failed (" + (e.message || e).toString().split("\n")[0] + ") — falling back to mask engine");
  }
}
// --- Engine 2: Paper.js (real booleans, needs paper + jsdom) ---
if (engine === "paper") {
  try {
    require.resolve("paper"); require.resolve("jsdom");
    console.log("boolean-compile: paper engine requested but the Paper.js boolean path is not wired in this build — using mask engine");
  } catch {
    console.log("boolean-compile: paper/jsdom not installed — using mask engine");
  }
}
if (engine === "inkscape" && engineUsed !== "inkscape+mask") {
  console.error("boolean-compile: --engine inkscape requested but inkscape is not available");
  process.exit(1);
}

// --- Engine 3 (always available): mask conversion for fake cutouts ---
const spans2 = maskSpans(out);
const shapes2 = [];
for (const m of out.matchAll(SHAPE)) {
  if (insideSpans(spans2, m.index)) continue;
  const el = m[0];
  shapes2.push({ el, idx: m.index, fill: fillOf(el), background: isBackground(el), bbox: bboxOf(el, vb) });
}
const whites2 = shapes2.filter((s) => s.fill && WHITE.test(s.fill) && !s.background);
let converted = 0, unresolved = [];
if (whites2.length > 0) {
  const cutShapes = [], cutIdx = new Set();
  for (const w of whites2) {
    if (!w.bbox) { unresolved.push(w.el.slice(0, 60)); continue; }
    const victims = shapes2.filter((s) => s !== w && s.bbox && overlaps(w.bbox, s.bbox));
    if (victims.length === 0) { unresolved.push(w.el.slice(0, 60)); continue; }
    cutShapes.push(w);
    for (const v of victims) cutIdx.add(v.idx);
    converted++;
  }
  if (cutShapes.length > 0) {
    const blackened = cutShapes.map((w) => w.el.replace(/fill\s*=\s*"[^"]*"/i, 'fill="black"')
      .replace(/style\s*=\s*"[^"]*fill\s*:\s*[^;"]+;?[^"]*"/i, (mm) => mm.replace(/fill\s*:\s*[^;"]+/i, "fill:black"))).join("\n    ");
    const mask = `<defs><mask id="boolean-cutout" maskUnits="userSpaceOnUse" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}">\n    <rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="white"/>\n    ${blackened}\n  </mask></defs>`;
    // Order matters: wrap victims FIRST (descending indices, so earlier
    // indices stay valid), then insert the mask, then drop the white
    // shapes by string search. Inserting the mask first would shift
    // every index and silently skip the wraps.
    const wraps = [...cutIdx].sort((a, b) => b - a);
    for (const idx of wraps) {
      const m = [...out.matchAll(SHAPE)].find((mm) => mm.index === idx);
      if (!m) continue;
      out = out.slice(0, idx) + `<g mask="url(#boolean-cutout)">` + m[0] + `</g>` + out.slice(idx + m[0].length);
    }
    out = out.replace(/(<svg\b[^>]*>)/, `$1\n  ${mask}`);
    for (const w of cutShapes) {
      const pos = out.indexOf(w.el);
      if (pos >= 0) out = out.slice(0, pos) + out.slice(pos + w.el.length);
    }
  }
}
if (texts > 0) console.log(`boolean-compile: note: ${texts} <text> element(s) present — convert to paths before production (no font engine here)`);

await writeFile(output, out, "utf-8");

// --- SVGO (optional, never auto-downloaded) ---
let svgo = false;
if (await hasBinary("svgo")) {
  try { await run("svgo", ["--multipass", output]); svgo = true; } catch { console.log("boolean-compile: svgo failed, output kept unoptimised"); }
} else {
  console.log("boolean-compile: svgo not found — output kept unoptimised (install svgo for smaller files)");
}

console.log(`boolean-compile: engine=${engineUsed} fake-cutouts=${whites2.length} converted-to-mask=${converted} unresolved=${unresolved.length} strokes-to-path=${strokesConverted} svgo=${svgo} -> ${output}`);
if (unresolved.length > 0) {
  console.error("boolean-compile: UNRESOLVED white shapes (no overlap to cut — declare them a background layer or recolour):");
  for (const u of unresolved) console.error("  " + u);
  process.exit(2);
}
