#!/usr/bin/env node
// verify-logo.mjs — deterministic Render-and-Verify gate for the 2026
// icon bundle (see references/vector-geometry-and-optical-rules.md and
// references/grid-and-typography-rules.md).
// No Playwright needed: SVG is parsed directly and raster checks run
// through resvg + a dependency-free PNG reader (node:zlib).
// Fails loudly (exit 1) if ANY gate fails; exit 2 on usage/tooling error.
//
// Gates:
//   1. Valid SVG & clean topology: integer viewBox, zero <image>, zero
//      un-outlined <text> in production exports, < 40 path nodes on
//      the mark (mark.svg / mark-mono.svg). Anti-clip-art: no mark
//      made of >= 3 identical repeated shapes, and no blank single-ring
//      "O" (1 outer rounded-rect minus 1 inner rounded-rect, no facets).
//   2. No fake white cutouts: no fill #fff/#ffffff/white/rgb(255,255,255)
//      outside a <mask> or a declared background layer.
//   3. 16px micro-legibility & ink density: mark-mono.svg rasterised at
//      32x32 and 16x16; non-transparent coverage inside the active bbox
//      must be 18%-68%.
//   4. Adaptive safe zone: android-foreground.svg ink bbox fits strictly
//      inside the central 66/108 (61.1%) box — 21px inset per edge at 108.
//   5. iOS opaque master: ios-appstore-1024.png exactly 1024x1024 with
//      zero transparent pixels (alpha 255 everywhere), including the
//      four corner pixels (0,0), (1023,0), (0,1023), (1023,1023).
//   6. WCAG contrast >= 3:1 per variant: the light mark's primary on
//      #FAFAFA and the dark mark's primary (mark-dark.svg when present)
//      on #111318. A deep primary (L 0.22-0.38) cannot reach 3:1 on a
//      dark surface, so the dark variant must carry its own luminous
//      primary — one colour cannot serve both surfaces.
//   7. Full-bleed app icon & filter ban: icon-master.svg exists, has no
//      <filter>/<feDropShadow>/<feGaussianBlur>, and carries a background
//      <rect> covering 100% of the 1024x1024 viewBox with rx="0"/unset.
//   8. Real font outlines in lockups: lockup wordmark paths are filled
//      outlines (never stroked stick letters), and closed-counter
//      letters (a e o p d b g R A P B D O Q) carry real inner counter
//      holes — the count must meet the brand name's expected count.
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
function stripDefs(text) { return text.replace(/<defs\b[\s\S]*?<\/defs>/g, ""); }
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

// --- path geometry helpers (anti-clip-art) ---
// Tokenise path data and return the list of (x, y) points a subpath
// touches (endpoints + control points, absolute). Used for bbox and
// for the normalised-shape signature.
function pathPoints(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  const pts = [];
  let cmd = null, cx = 0, cy = 0, i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if (/[A-Za-z]/.test(t)) { cmd = t; i++; continue; }
    const up = cmd ? cmd.toUpperCase() : "L";
    const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase();
    const nums = [];
    for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
    if (nums.length < a) break;
    if (up === "H") { cx = rel ? cx + nums[0] : nums[0]; }
    else if (up === "V") { cy = rel ? cy + nums[0] : nums[0]; }
    else if (up === "A") { cx = rel ? cx + nums[5] : nums[5]; cy = rel ? cy + nums[6] : nums[6]; }
    else {
      for (let j = 0; j + 1 < nums.length; j += 2) {
        const px = rel ? cx + nums[j] : nums[j], py = rel ? cy + nums[j + 1] : nums[j + 1];
        pts.push([px, py]);
      }
      cx = rel ? cx + nums[nums.length - 2] : nums[nums.length - 2];
      cy = rel ? cy + nums[nums.length - 1] : nums[nums.length - 1];
    }
    pts.push([cx, cy]);
    if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
  }
  return pts;
}
function bboxOfPoints(pts) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) { if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y; }
  return { minX, minY, maxX, maxY };
}
// Split a path `d` into subpaths (one per M/m command).
function splitSubpaths(d) {
  const parts = d.split(/(?=[Mm])/).map((s) => s.trim()).filter(Boolean);
  return parts;
}
// Normalised signature: the subpath's points scaled to a unit bbox,
// rounded to 2 decimals, joined. Two shapes that are the same geometry
// at a different scale/position (and the same orientation) share one
// signature; a rotated copy does not (its point order differs).
function normalisedSignature(pts) {
  if (pts.length === 0) return "";
  const bb = bboxOfPoints(pts);
  const w = bb.maxX - bb.minX || 1, h = bb.maxY - bb.minY || 1;
  return pts.map(([x, y]) => `${((x - bb.minX) / w).toFixed(2)},${((y - bb.minY) / h).toFixed(2)}`).join(" ");
}
// Motif keys for the repetition check. Shapes sharing a key are the
// same motif: rects share a width, circles share a radius, paths and
// polygons share a normalised signature.
function motifKeys(svg) {
  const clean = stripDefs(stripMasks(svg));
  const keys = [];
  for (const m of clean.matchAll(/<rect\b[^>]*>/g)) {
    const w = Number((m[0].match(/width="([^"]*)"/) || [])[1] || 0);
    if (w > 0) keys.push(`rect:w=${w.toFixed(1)}`);
  }
  for (const m of clean.matchAll(/<circle\b[^>]*>/g)) {
    const r = Number((m[0].match(/r="([^"]*)"/) || [])[1] || 0);
    if (r > 0) keys.push(`circle:r=${r.toFixed(1)}`);
  }
  for (const m of clean.matchAll(/<(polygon|polyline)\b[^>]*points="([^"]*)"/g)) {
    const nums = m[2].trim().split(/[\s,]+/).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
    keys.push(`poly:${normalisedSignature(pts)}`);
  }
  for (const m of clean.matchAll(/<path\b[^>]*\bd="([^"]*)"/g)) {
    for (const sub of splitSubpaths(m[1])) {
      const pts = pathPoints(sub);
      if (pts.length >= 2) keys.push(`path:${normalisedSignature(pts)}`);
    }
  }
  return keys;
}
function repetitionViolation(svg) {
  const counts = {};
  for (const k of motifKeys(svg)) counts[k] = (counts[k] || 0) + 1;
  for (const [k, n] of Object.entries(counts)) if (n >= 3) return `${n}x ${k.slice(0, 60)}`;
  return null;
}
// Blank single-ring "O": exactly one <path> whose subpaths are exactly
// two rounded rectangles (4 arcs + 4 straights each) and nothing else.
function isRoundedRectSubpath(d) {
  const arcs = (d.match(/A/gi) || []).length;
  const straights = (d.match(/[HVL]/g) || []).length + (d.match(/(?<![A-Za-z])L(?![A-Za-z])/g) || []).length;
  return arcs === 4 && straights >= 2;
}
function isSingleRingO(svg) {
  const clean = stripDefs(stripMasks(svg));
  const paths = [...clean.matchAll(/<path\b[^>]*\bd="([^"]*)"/g)].map((m) => m[1]);
  const others = (clean.match(/<(rect|circle|ellipse|polygon|polyline|line)\b/g) || []).length;
  if (paths.length !== 1 || others > 0) return false;
  const subs = splitSubpaths(paths[0]);
  if (subs.length !== 2) return false;
  return subs.every(isRoundedRectSubpath);
}

// --- counter-hole helpers (real font outlines) ---
// One entry per counter letter: a glyph either encloses a counter or
// it does not (a 'B' has two counters but counts as one glyph here).
const COUNTERS = { a: 1, e: 1, o: 1, p: 1, d: 1, b: 1, g: 1, q: 1, R: 1, A: 1, P: 1, B: 1, D: 1, O: 1, Q: 1 };
function expectedCounters(name) {
  let n = 0;
  for (const ch of name || "") n += COUNTERS[ch] || 0;
  return n;
}
// Flatten a path `d` into line segments (curves sampled at 8 steps).
function flattenPath(d, steps = 8) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  const segs = [];
  let cmd = null, cx = 0, cy = 0, sx = 0, sy = 0, i = 0;
  const line = (x1, y1, x2, y2) => { segs.push([x1, y1, x2, y2]); };
  while (i < tokens.length) {
    const t = tokens[i];
    if (/[A-Za-z]/.test(t)) { cmd = t; i++; continue; }
    const up = cmd ? cmd.toUpperCase() : "L";
    const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase();
    const nums = [];
    for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
    if (nums.length < a) break;
    const abs = (j) => (j % 2 === 0 ? (rel ? cx + nums[j] : nums[j]) : (rel ? cy + nums[j] : nums[j]));
    if (up === "H") { const nx = rel ? cx + nums[0] : nums[0]; line(cx, cy, nx, cy); cx = nx; }
    else if (up === "V") { const ny = rel ? cy + nums[0] : nums[0]; line(cx, cy, cx, ny); cy = ny; }
    else if (up === "M") { cx = abs(0); cy = abs(1); sx = cx; sy = cy; }
    else if (up === "Z") { line(cx, cy, sx, sy); cx = sx; cy = sy; }
    else if (up === "L" || up === "T") { const nx = abs(0), ny = abs(1); line(cx, cy, nx, ny); cx = nx; cy = ny; }
    else if (up === "Q") {
      const x1 = abs(0), y1 = abs(1), x = abs(2), y = abs(3);
      let px = cx, py = cy;
      for (let s = 1; s <= steps; s++) {
        const t2 = s / steps, mt = 1 - t2;
        const qx = mt * mt * cx + 2 * mt * t2 * x1 + t2 * t2 * x;
        const qy = mt * mt * cy + 2 * mt * t2 * y1 + t2 * t2 * y;
        line(px, py, qx, qy); px = qx; py = qy;
      }
      cx = x; cy = y;
    }
    else if (up === "C") {
      const x1 = abs(0), y1 = abs(1), x2 = abs(2), y2 = abs(3), x = abs(4), y = abs(5);
      let px = cx, py = cy;
      for (let s = 1; s <= steps; s++) {
        const t2 = s / steps, mt = 1 - t2;
        const qx = mt * mt * mt * cx + 3 * mt * mt * t2 * x1 + 3 * mt * t2 * t2 * x2 + t2 * t2 * t2 * x;
        const qy = mt * mt * mt * cy + 3 * mt * mt * t2 * y1 + 3 * mt * t2 * t2 * y2 + t2 * t2 * t2 * y;
        line(px, py, qx, qy); px = qx; py = qy;
      }
      cx = x; cy = y;
    }
    else if (up === "A") { const x = abs(5), y = abs(6); line(cx, cy, x, y); cx = x; cy = y; }
    if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
  }
  return segs;
}
function pointInside(segs, x, y) {
  let crossings = 0;
  for (const [x1, y1, x2, y2] of segs) {
    if ((y1 > y) !== (y2 > y)) {
      const xi = x1 + ((y - y1) * (x2 - x1)) / (y2 - y1);
      if (xi > x) crossings++;
    }
  }
  return crossings % 2 === 1;
}
// Does one glyph path enclose a counter hole? Sample a grid over the
// glyph's bbox; a hole is an unfilled region not connected to the bbox
// edge (flood fill from the boundary). This catches both fonts that
// draw a counter as a separate subpath and fonts that draw it as one
// contour with a bridge (Plus Jakarta Sans 'a'/'e' are single
// contours — a subpath count finds zero holes in them).
function hasCounterHole(d) {
  const segs = flattenPath(d);
  if (segs.length < 4) return false;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x1, y1, x2, y2] of segs) {
    minX = Math.min(minX, x1, x2); minY = Math.min(minY, y1, y2);
    maxX = Math.max(maxX, x1, x2); maxY = Math.max(maxY, y1, y2);
  }
  const w = maxX - minX, h = maxY - minY;
  if (w <= 0 || h <= 0) return false;
  const N = 24;
  const grid = [];
  for (let j = 0; j < N; j++) {
    grid.push([]);
    for (let i = 0; i < N; i++) {
      const x = minX + ((i + 0.5) / N) * w;
      const y = minY + ((j + 0.5) / N) * h;
      grid[j].push(pointInside(segs, x, y) ? 1 : 0);
    }
  }
  const seen = Array.from({ length: N }, () => Array(N).fill(false));
  const stack = [];
  for (let i = 0; i < N; i++) { if (!grid[0][i]) stack.push([0, i]); if (!grid[N - 1][i]) stack.push([N - 1, i]); }
  for (let j = 0; j < N; j++) { if (!grid[j][0]) stack.push([j, 0]); if (!grid[j][N - 1]) stack.push([j, N - 1]); }
  while (stack.length) {
    const [j, i] = stack.pop();
    if (j < 0 || j >= N || i < 0 || i >= N || seen[j][i] || grid[j][i]) continue;
    seen[j][i] = true;
    stack.push([j - 1, i], [j + 1, i], [j, i - 1], [j, i + 1]);
  }
  let holeCells = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!grid[j][i] && !seen[j][i]) holeCells++;
  return holeCells >= 2; // >= 2 cells guards against single-pixel noise
}

// --- main ---
console.log(`verify-logo: target ${TARGET}`);
const resvgBin = await findResvg();
if (!resvgBin) { console.error("verify-logo: resvg not found (install with bash scripts/install-resvg.sh)"); process.exit(2); }
const files = (await readdir(TARGET)).filter((f) => f.endsWith(".svg"));
const read = async (f) => readFile(join(TARGET, f), "utf-8").catch(() => null);
const mark = await read("mark.svg");
if (!mark) { console.error("verify-logo: mark.svg missing in target"); process.exit(2); }
let brandName = "";
try {
  const bj = JSON.parse(await readFile(join(TARGET, "bundle.json"), "utf-8"));
  brandName = bj.name || "";
} catch { /* no bundle.json; fall back to lockup titles below */ }

// Gate 1 — valid SVG & clean topology (+ anti-clip-art)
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
  if (nodes >= 40) problems.push(`mark.svg: ${nodes} path nodes (>= 40, lean geometric marks stay under 40)`);
  if (mono && monoNodes >= 40) problems.push(`mark-mono.svg: ${monoNodes} path nodes (>= 40)`);
  const rep = repetitionViolation(mark) || (mono && repetitionViolation(mono));
  if (rep) problems.push(`clip-art repetition: ${rep} (never repeat >= 3 identical shapes)`);
  if (isSingleRingO(mark) || (mono && isSingleRingO(mono))) problems.push(`blank single-ring "O": 1 outer rounded-rect minus 1 inner rounded-rect, no facets or cuts`);
  gate("1-topology", problems.length === 0, problems.length ? problems.join("; ") : `integer viewBoxes, no <image>/<text>, mark nodes=${nodes}, mono nodes=${monoNodes}, no clip-art repetition, no single-ring O`);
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

// Gate 3 — 16px micro-legibility & ink density (18%-68%)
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
      if (d < 0.18 || d > 0.68) ok = false;
    }
    gate("3-ink-density", ok, densities.join("; ") + " (must be 18%-68%)");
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

// Gate 5 — iOS opaque master (incl. the four corner pixels)
{
  const pngPath = join(TARGET, "ios-appstore-1024.png");
  let png = null;
  try { png = readPng(await readFile(pngPath)); } catch (e) { /* missing/unreadable */ }
  if (!png) { gate("5-ios-opaque", false, "ios-appstore-1024.png missing or unreadable"); }
  else if (png.width !== 1024 || png.height !== 1024) { gate("5-ios-opaque", false, `size ${png.width}x${png.height}, must be 1024x1024`); }
  else {
    let transparent = 0;
    for (let i = 3; i < png.px.length; i += 4) if (png.px[i] !== 255) transparent++;
    const corners = [[0, 0], [1023, 0], [0, 1023], [1023, 1023]].map(([x, y]) => png.px[(y * 1024 + x) * 4 + 3]);
    const cornersOk = corners.every((a) => a === 255);
    gate("5-ios-opaque", transparent === 0 && cornersOk, transparent === 0 ? `1024x1024, 0 transparent pixels, corners alpha ${corners.join("/")}` : `${transparent} transparent pixels`);
  }
}

// Gate 6 — WCAG contrast >= 3:1 per variant
{
  const primary = mostFrequentFill(mark);
  const hex = primary ? toHex(primary) : null;
  const darkSvg = await read("mark-dark.svg");
  const primaryDark = darkSvg ? mostFrequentFill(darkSvg) : primary;
  const hexDark = primaryDark ? toHex(primaryDark) : null;
  if (!hex || !hexDark) { gate("6-contrast", false, `primary fill "${primary}" / dark "${primaryDark}" not convertible colours`); }
  else {
    const cl = contrast(hex, LIGHT), cd = contrast(hexDark, DARK);
    gate("6-contrast", cl >= 3 && cd >= 3, `light primary ${primary} (${hex}): ${cl.toFixed(2)}:1 on ${LIGHT}; dark primary ${primaryDark} (${hexDark}): ${cd.toFixed(2)}:1 on ${DARK} (need >= 3:1 each)`);
  }
}

// Gate 7 — full-bleed app icon & filter ban
{
  const icon = await read("icon-master.svg");
  if (!icon) { gate("7-full-bleed-icon", false, "icon-master.svg missing from the bundle"); }
  else {
    const problems = [];
    if (/<filter\b/i.test(icon) || /<feDropShadow/i.test(icon) || /<feGaussianBlur/i.test(icon)) problems.push("contains <filter>/<feDropShadow>/<feGaussianBlur>");
    const vb = viewBoxOf(icon);
    if (!vb || vb[0] !== 0 || vb[1] !== 0 || vb[2] !== 1024 || vb[3] !== 1024) problems.push(`viewBox must be 0 0 1024 1024, got ${vb ? vb.join(" ") : "none"}`);
    const bgRect = icon.match(/<rect\b[^>]*>/g) || [];
    const full = bgRect.some((r) => {
      const x = Number((r.match(/x="([^"]*)"/) || [])[1] ?? 0);
      const y = Number((r.match(/y="([^"]*)"/) || [])[1] ?? 0);
      const w = Number((r.match(/width="([^"]*)"/) || [])[1] || 0);
      const h = Number((r.match(/height="([^"]*)"/) || [])[1] || 0);
      const rx = (r.match(/rx="([^"]*)"/) || [])[1];
      return x === 0 && y === 0 && w === 1024 && h === 1024 && (rx === undefined || Number(rx) === 0);
    });
    if (!full) problems.push("no background <rect> covering 100% of the 1024x1024 viewBox with rx=0/unset");
    gate("7-full-bleed-icon", problems.length === 0, problems.length ? problems.join("; ") : "icon-master.svg is a full-bleed 1024x1024 opaque square, rx=0, zero <filter>");
  }
}

// Gate 8 — real font outlines in lockups (filled glyphs + counter holes)
{
  const lockups = files.filter((f) => f.startsWith("lockup-"));
  if (lockups.length === 0) { gate("8-font-outlines", false, "no lockup-*.svg files in the bundle"); }
  else {
    const problems = [];
    let holesFound = 0;
    for (const f of lockups) {
      const t = await read(f);
      if (!brandName) {
        const m = t.match(/aria-label="([^"]*?) (?:horizontal|stacked) lockup/);
        if (m) brandName = m[1];
      }
      // Wordmark glyphs are the filled paths in the wordmark colours
      // (#0F172A light, #F8FAFC dark) or currentColor (mono lockup).
      // Stick letters are stroked (fill="none" + stroke); real font
      // outlines are filled with fill-rule="evenodd". (A mono mark
      // path with evenodd, e.g. the monolith, can add one spurious
      // hole — it cannot mask a stick-letter wordmark, whose
      // glyphs contribute zero.)
      const wmPaths = [...t.matchAll(/<path\b[^>]*>/g)].map((m) => m[0])
        .filter((el) => /fill="#0F172A"|fill="#F8FAFC"|fill="currentColor"/.test(el) && /fill-rule="evenodd"/.test(el));
      for (const el of wmPaths) {
        if (/fill="none"/.test(el) || /stroke="(?!none)[^"]+"/.test(el)) problems.push(`${f}: wordmark path is stroked, not a filled font outline`);
        const d = (el.match(/d="([^"]*)"/) || [])[1] || "";
        if (hasCounterHole(d)) holesFound++;
      }
    }
    const expected = expectedCounters(brandName);
    // Each lockup file carries the full wordmark, so holes are counted
    // per file; require the average per file to meet the expectation.
    const perFile = lockups.length ? holesFound / lockups.length : 0;
    if (expected > 0 && perFile < expected) problems.push(`counter holes ${perFile.toFixed(1)}/lockup, expected >= ${expected} for "${brandName}" (a e o p d b g R A P B D O Q need real counters)`);
    gate("8-font-outlines", problems.length === 0, problems.length ? problems.join("; ") : `lockup wordmarks are filled font outlines, ${perFile.toFixed(1)} counter holes/lockup (expected >= ${expected} for "${brandName}")`);
  }
}

const failed = results.filter((r) => !r.pass);
await writeFile(join(TARGET, "verify-logo-report.json"), JSON.stringify({ target: TARGET, pass: failed.length === 0, results }, null, 2) + "\n");
console.log(`verify-logo: ${results.length - failed.length}/${results.length} gates pass` + (failed.length ? ` — FAILED: ${failed.map((f) => f.gate).join(", ")}` : " — ALL PASS"));
process.exit(failed.length ? 1 : 0);
