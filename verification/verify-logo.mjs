#!/usr/bin/env node
// verify-logo.mjs — deterministic Render-and-Verify gate for the 2026
// icon bundle (see references/vector-geometry-and-optical-rules.md).
// No Playwright needed: SVG is parsed directly and raster checks run
// through resvg + a dependency-free PNG reader (node:zlib).
// Fails loudly (exit 1) if ANY gate fails; exit 2 on usage/tooling error.
//
// Gates:
//   1. Valid SVG & clean topology: integer viewBox, zero <image>, zero
//      un-outlined <text> in production exports, < 25 path nodes on
//      the mark (mark.svg / mark-mono.svg).
//   2. No fake white cutouts: no fill #fff/#ffffff/white/rgb(255,255,255)
//      outside a <mask> or a declared background layer.
//   3. 16px micro-legibility & ink density: mark-mono.svg rasterised at
//      32x32 and 16x16; non-transparent coverage inside the active bbox
//      must be 16%-72%.
//   4. Adaptive safe zone: android-foreground.svg ink bbox fits strictly
//      inside the central 66/108 (61.1%) box — 21px inset per edge at 108.
//   5. iOS opaque master: ios-appstore-1024.png exactly 1024x1024 with
//      zero transparent pixels (alpha 255 everywhere).
//   6. WCAG contrast >= 3:1 between the mark's primary fill and both
//      #FAFAFA (light) and #111318 (dark).
//
// Usage: node verification/verify-logo.mjs --target <bundle-dir>
//   writes verify-logo-report.json into the target dir.
import { readFile, writeFile, readdir, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join, resolve, basename } from "node:path";
import { tmpdir } from "node:os";
import { inflateSync } from "node:zlib";

const run = promisify(execFile);
const args = process.argv.slice(2);
const targetIdx = args.indexOf("--target");
if (targetIdx < 0 || targetIdx + 1 >= args.length) {
  console.error("usage: node verification/verify-logo.mjs --target <bundle-dir>");
  process.exit(2);
}
const TARGET = resolve(args[targetIdx + 1]);
const LIGHT = "#FAFAFA", DARK = "#111318";
const results = [];
function gate(id, ok, detail) {
  results.push({ gate: id, pass: ok, detail });
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${id}: ${detail}`);
}

// --- PNG reader (8-bit, colour types 2 RGB / 6 RGBA, non-interlaced) ---
function readPng(buf) {
  if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error("not a PNG");
  let pos = 8, width = 0, height = 0, bitDepth = 0, colorType = 0, idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { width = data.readUInt32BE(0); height = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; if (data[12] !== 0) throw new Error("interlaced PNG unsupported"); }
    else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  if (bitDepth !== 8 || ![2, 6].includes(colorType)) throw new Error(`unsupported PNG: bitDepth ${bitDepth}, colorType ${colorType}`);
  const ch = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * ch;
  const px = Buffer.alloc(width * height * 4);
  let p = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++];
    const row = raw.subarray(p, p + stride); p += stride;
    const prev = y > 0 ? px.subarray((y - 1) * width * 4, y * width * 4) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? row[x - ch] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= ch ? prev[x - ch] : 0;
      let v = row[x];
      if (filter === 1) v = (v + a) & 255;
      else if (filter === 2) v = (v + b) & 255;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filter === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255; }
      row[x] = v;
    }
    for (let x = 0; x < width; x++) {
      px[(y * width + x) * 4] = row[x * ch];
      px[(y * width + x) * 4 + 1] = row[x * ch + 1];
      px[(y * width + x) * 4 + 2] = row[x * ch + 2];
      px[(y * width + x) * 4 + 3] = ch === 4 ? row[x * ch + 3] : 255;
    }
  }
  return { width, height, px };
}
function inkBbox(img) {
  let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1, ink = 0;
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
    if (img.px[(y * img.width + x) * 4 + 3] > 0) {
      ink++;
      if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y;
    }
  }
  if (ink === 0) return null;
  return { minX, minY, maxX, maxY, ink, w: maxX - minX + 1, h: maxY - minY + 1 };
}
async function findResvg() {
  for (const c of ["resvg", join(process.env.HOME || "~", ".local/bin/resvg")]) {
    try { await run(process.platform === "win32" ? "where" : "which", [c]); return c; } catch { /* next */ }
  }
  return null;
}
async function render(resvgBin, src, size) {
  // Temp renders go to the OS temp dir, never into the target bundle.
  const out = join(tmpdir(), `verify-logo-${basename(src, ".svg")}-${size}-${process.pid}.png`);
  await run(resvgBin, ["-w", String(size), "-h", String(size), src, out]);
  const png = readPng(await readFile(out));
  await rm(out, { force: true }).catch(() => {});
  return png;
}

// --- SVG helpers ---
function viewBoxOf(text) {
  const m = text.match(/viewBox="([^"]+)"/);
  if (!m) return null;
  return m[1].split(/[\s,]+/).map(Number);
}
function countNodes(text) {
  let n = 0;
  for (const m of text.matchAll(/<path\b[^>]*\bd="([^"]*)"/g)) {
    n += (m[1].match(/[MLHVCSQTAZ]/gi) || []).length;
  }
  for (const m of text.matchAll(/<(polygon|polyline)\b[^>]*points="([^"]*)"/g)) {
    n += m[2].trim().split(/[\s,]+/).filter(Boolean).length / 2;
  }
  n += (text.match(/<(circle|rect|ellipse|line)\b/g) || []).length;
  return n;
}
function stripMasks(text) { return text.replace(/<mask\b[\s\S]*?<\/mask>/g, ""); }
function stripBackgrounds(text) {
  return text.replace(/<(rect|path|circle|ellipse|polygon)\b[^>]*\b(?:id|class)="[^"]*background[^"]*"[^>]*(\/>|>[\s\S]*?<\/\1>)/gi, "");
}
const WHITE_FILL = /fill\s*=\s*"(?:#fff(?:fff)?|white|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))"/i;
const WHITE_STYLE = /style\s*=\s*"[^"]*fill\s*:\s*(?:#fff(?:fff)?|white|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))/i;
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
  const hx = (c) => Math.round(srgb(c) * 255).toString(16).padStart(2, "0");
  return `#${hx(r)}${hx(g)}${hx(bl)}`;
}
function toHex(token) {
  const t = token.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(t)) return t;
  const m = t.match(/oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)/);
  if (m) return oklchToHex(Number(m[1]), Number(m[2]), Number(m[3]));
  return null;
}
function luminance(hex) {
  const n = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(n(1)) + 0.7152 * lin(n(3)) + 0.0722 * lin(n(5));
}
function contrast(a, b) {
  const l1 = luminance(a), l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function mostFrequentFill(text) {
  // Mask logic (white rect / black cutout) is not paint — strip <mask>
  // blocks before counting, or a cutout mark's "white" wins the tie.
  const clean = text.replace(/<mask\b[\s\S]*?<\/mask>/g, "");
  const counts = {};
  for (const m of clean.matchAll(/fill\s*=\s*"([^"]*)"/gi)) {
    const f = m[1].trim();
    if (f && f !== "none" && !f.startsWith("url(") && f !== "currentColor") counts[f] = (counts[f] || 0) + 1;
  }
  let best = null, n = 0;
  for (const [f, c] of Object.entries(counts)) if (c > n) { best = f; n = c; }
  return best;
}

// --- main ---
console.log(`verify-logo: target ${TARGET}`);
const resvgBin = await findResvg();
if (!resvgBin) { console.error("verify-logo: resvg not found (install with bash scripts/install-resvg.sh)"); process.exit(2); }
const files = (await readdir(TARGET)).filter((f) => f.endsWith(".svg"));
const read = async (f) => readFile(join(TARGET, f), "utf-8").catch(() => null);
const mark = await read("mark.svg");
if (!mark) { console.error("verify-logo: mark.svg missing in target"); process.exit(2); }

// Gate 1 — valid SVG & clean topology
{
  const problems = [];
  for (const f of files) {
    const t = await read(f);
    const vb = viewBoxOf(t);
    if (!vb || vb.length !== 4 || !vb.every((v) => Number.isInteger(v))) problems.push(`${f}: viewBox not explicit integers`);
    if (/<image\b/.test(t)) problems.push(`${f}: embedded <image> raster tag`);
    if (/<text\b/.test(t)) problems.push(`${f}: un-outlined <text> in production export`);
  }
  const nodes = countNodes(mark);
  const mono = await read("mark-mono.svg");
  const monoNodes = mono ? countNodes(mono) : 0;
  if (nodes >= 25) problems.push(`mark.svg: ${nodes} path nodes (>= 25, standard geometric marks stay under 25)`);
  if (mono && monoNodes >= 25) problems.push(`mark-mono.svg: ${monoNodes} path nodes (>= 25)`);
  gate("1-topology", problems.length === 0, problems.length ? problems.join("; ") : `integer viewBoxes, no <image>/<text>, mark nodes=${nodes}, mono nodes=${monoNodes}`);
}

// Gate 2 — no fake white cutouts
{
  const bad = [];
  for (const f of files) {
    const t = await read(f);
    const clean = stripBackgrounds(stripMasks(t));
    if (WHITE_FILL.test(clean) || WHITE_STYLE.test(clean)) bad.push(f);
  }
  gate("2-no-fake-white", bad.length === 0, bad.length ? `white fill outside <mask>/background in: ${bad.join(", ")}` : "no white fills outside <mask>/background");
}

// Gate 3 — 16px micro-legibility & ink density
{
  const monoPath = join(TARGET, "mark-mono.svg");
  const monoSvg = await read("mark-mono.svg");
  if (!monoSvg) { gate("3-ink-density", false, "mark-mono.svg missing"); }
  else {
    const densities = [];
    let ok = true;
    for (const size of [32, 16]) {
      const img = await render(resvgBin, monoPath, size);
      const bb = inkBbox(img);
      if (!bb) { densities.push(`${size}px: no ink`); ok = false; continue; }
      const d = bb.ink / (bb.w * bb.h);
      densities.push(`${size}px: ${(d * 100).toFixed(1)}% (bbox ${bb.w}x${bb.h})`);
      if (d < 0.16 || d > 0.72) ok = false;
    }
    gate("3-ink-density", ok, densities.join("; ") + " (must be 16%-72%)");
  }
}

// Gate 4 — adaptive safe zone
{
  const fg = await read("android-foreground.svg");
  if (!fg) { gate("4-adaptive-safe-zone", false, "android-foreground.svg missing"); }
  else {
    const img = await render(resvgBin, join(TARGET, "android-foreground.svg"), 108);
    const bb = inkBbox(img);
    if (!bb) gate("4-adaptive-safe-zone", false, "foreground has no ink");
    else {
      const ok = bb.minX >= 21 && bb.minY >= 21 && bb.maxX <= 86 && bb.maxY <= 86;
      gate("4-adaptive-safe-zone", ok, `ink bbox x ${bb.minX}..${bb.maxX}, y ${bb.minY}..${bb.maxY} (must fit 21..86, the central 66/108 box)`);
    }
  }
}

// Gate 5 — iOS opaque master
{
  const pngPath = join(TARGET, "ios-appstore-1024.png");
  let png = null;
  try { png = readPng(await readFile(pngPath)); } catch (e) { /* missing/unreadable */ }
  if (!png) { gate("5-ios-opaque", false, "ios-appstore-1024.png missing or unreadable"); }
  else if (png.width !== 1024 || png.height !== 1024) { gate("5-ios-opaque", false, `size ${png.width}x${png.height}, must be 1024x1024`); }
  else {
    let transparent = 0;
    for (let i = 3; i < png.px.length; i += 4) if (png.px[i] !== 255) transparent++;
    gate("5-ios-opaque", transparent === 0, transparent === 0 ? "1024x1024, 0 transparent pixels" : `${transparent} transparent pixels`);
  }
}

// Gate 6 — WCAG contrast >= 3:1 on light and dark
{
  const primary = mostFrequentFill(mark);
  const hex = primary ? toHex(primary) : null;
  if (!hex) { gate("6-contrast", false, `primary fill "${primary}" not a convertible colour`); }
  else {
    const cl = contrast(hex, LIGHT), cd = contrast(hex, DARK);
    gate("6-contrast", cl >= 3 && cd >= 3, `primary ${primary} (${hex}): ${cl.toFixed(2)}:1 on ${LIGHT}, ${cd.toFixed(2)}:1 on ${DARK} (need >= 3:1)`);
  }
}

const failed = results.filter((r) => !r.pass);
await writeFile(join(TARGET, "verify-logo-report.json"), JSON.stringify({ target: TARGET, pass: failed.length === 0, results }, null, 2) + "\n");
console.log(`verify-logo: ${results.length - failed.length}/${results.length} gates pass` + (failed.length ? ` — FAILED: ${failed.map((f) => f.gate).join(", ")}` : " — ALL PASS"));
process.exit(failed.length ? 1 : 0);
