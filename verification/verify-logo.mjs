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
//   9. Reproduction (research §4/§7.11): blur/squint IoU at 64px,
//      stroke width expressed at 16px, counter width at 16px,
//      one-colour mono, reversed contrast, busy-background contrast,
//      mirror IoU (informational).
//  10. Timelessness (§7.15): no multi-stop or mixed gradients, no
//      filters/drop shadows in mark files, no ultra-thin strokes,
//      no lone swoosh path.
//  11. Construction (§7.7): few repeated radii / stroke widths, actual
//      measured ratios reported; unmeasured ratio claims in bundle
//      docs fail unless brand-spec.json carries measuredRatios.
//  12. Brief & feeling (§7.1/§7.5): brand-brief.json feeling words,
//      archetype, anti-traits + scores.json feelingMatch and
//      appropriate/distinctive/simple. Skipped on pre-upgrade bundles
//      (no brand-brief.json/scores.json) unless --strict.
//  13. Responsive system (§7.12): wordmark-only, favicon-simplified,
//      reversed and dark/tinted/mono icon variants + clear-space and
//      minimum sizes in brand-spec.json. Skipped when brand-spec.json
//      is absent (pre-upgrade bundle) unless --strict.
//  14. Wordmark distinctiveness (wordmark-system.md §2/§7):
//      distinctiveness.json composite >= 55/100, font-typing distance
//      > 0 (typed-font output fails), 1-2 letter customisations
//      recorded. Skipped when distinctiveness.json absent unless
//      --strict.
//  15. Unintended readings + evolution (wordmark-system.md §9/§10):
//      evolution.json equity cue + >=2 simplification steps,
//      future-state.svg + compact-symbol.svg present, colour-blind
//      contrast from distinctiveness.json. Skipped on pre-upgrade
//      bundles unless --strict.
//
// Usage: node verification/verify-logo.mjs --target <bundle-dir> [--strict]
//   writes verify-logo-report.json into the target dir.
//   --strict: skipped gates (12-15 on pre-upgrade bundles) count as
//   failures instead of being skipped.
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
  console.error("usage: node verification/verify-logo.mjs --target <bundle-dir> [--strict]");
  process.exit(2);
}
const TARGET = resolve(args[targetIdx + 1]);
const STRICT = args.includes("--strict");
const LIGHT = "#FAFAFA", DARK = "#111318";
const results = [];
// gate(id, ok, detail): ok true/false as before. ok === null records a
// skipped gate ({pass: null, skipped: true}); skipped gates do not fail
// the run unless --strict, which counts them as failures.
function gate(id, ok, detail) {
  if (ok === null) {
    results.push({ gate: id, pass: STRICT ? false : null, skipped: true, detail });
    console.log(`  [${STRICT ? "FAIL" : "SKIP"}] ${id}: ${detail}${STRICT ? " (--strict: skipped gate counted as failure)" : ""}`);
    return;
  }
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

// --- reproduction / construction helpers (gates 9-11) ---
function alphaGrid(img) {
  const a = new Float64Array(img.width * img.height);
  for (let i = 0; i < a.length; i++) a[i] = img.px[i * 4 + 3] / 255;
  return { w: img.width, h: img.height, a };
}
function maskOf(grid, thresh = 0.5) {
  const m = new Uint8Array(grid.w * grid.h);
  for (let i = 0; i < m.length; i++) m[i] = grid.a[i] > thresh ? 1 : 0;
  return m;
}
function iou(a, b) {
  let inter = 0, union = 0;
  for (let i = 0; i < a.length; i++) { if (a[i] && b[i]) inter++; if (a[i] || b[i]) union++; }
  return union ? inter / union : 0;
}
// Squint test: box-blur the alpha mask (radius 2 at 64px), threshold at
// 50%, IoU against the original mask. One clear silhouette survives.
function blurIou(grid, radius = 2) {
  const { w, h, a } = grid;
  const blurred = new Uint8Array(w * h);
  const win = (2 * radius + 1) ** 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < w && yy >= 0 && yy < h) s += a[yy * w + xx];
    }
    blurred[y * w + x] = s / win >= 0.5 ? 1 : 0;
  }
  return iou(maskOf(grid), blurred);
}
function mirrorIou(grid) {
  const m = maskOf(grid), flipped = new Uint8Array(m.length);
  for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) flipped[y * grid.w + (grid.w - 1 - x)] = m[y * grid.w + x];
  return iou(m, flipped);
}
function median(nums) {
  if (!nums.length) return null;
  const s = [...nums].sort((x, y) => x - y);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}
// Stroke-width estimate: alpha-weighted ink runs along every row and
// column (a run's summed alpha is its effective width in px, so
// antialiasing counts fractionally). Runs longer than 15u traverse a
// solid mass, not a stroke, and are excluded; the median of the rest
// is the typical stroke. Measured on the 64px render and expressed on
// the 100-grid / at 16px, because at 16px binary runs quantise a 4u
// ring and an 8u bracket to the same 1px and cannot tell them apart.
// Calibration (2026-12-12): reference marks 7.4-11.7u (1.18-1.88px at
// 16px), simframe 7.8u (1.25px); threshold 0.9px at 16px = 5.625u.
function strokeRunsU(grid) {
  const uPerPx = 100 / grid.w;
  const runs = [];
  const scan = (get, n, lines) => {
    for (let l = 0; l < lines; l++) {
      let s = 0, inRun = false;
      for (let i = 0; i < n; i++) {
        const v = get(l, i);
        if (v > 0.02) { s += v; inRun = true; }
        else if (inRun) { runs.push(s * uPerPx); s = 0; inRun = false; }
      }
      if (inRun) runs.push(s * uPerPx);
    }
  };
  scan((y, x) => grid.a[y * grid.w + x], grid.w, grid.h);
  scan((x, y) => grid.a[y * grid.w + x], grid.h, grid.w);
  const strokeLike = runs.filter((r) => r <= 15);
  return { medianU: median(strokeLike.length ? strokeLike : runs), runs: runs.length, strokeRuns: strokeLike.length };
}
// Enclosed background regions (counters) in a mask: flood-fill the
// background from the border; what is left unfilled is enclosed.
// Width of a counter = the smaller side of its bbox, in px.
function counterWidths(grid) {
  const { w, h } = grid;
  const m = maskOf(grid);
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
  for (let y = 0; y < h; y++) { stack.push(y * w, y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % w, y = (i / w) | 0;
    if (seen[i] || m[i]) continue;
    seen[i] = 1;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - w);
    if (y < h - 1) stack.push(i + w);
  }
  const widths = [];
  const counted = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (m[i] || seen[i] || counted[i]) continue;
    let minX = w, minY = h, maxX = -1, maxY = -1;
    const st = [i];
    while (st.length) {
      const j = st.pop(), x = j % w, y = (j / w) | 0;
      if (counted[j] || m[j] || seen[j]) continue;
      counted[j] = 1;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      if (x > 0) st.push(j - 1);
      if (x < w - 1) st.push(j + 1);
      if (y > 0) st.push(j - w);
      if (y < h - 1) st.push(j + w);
    }
    widths.push(Math.min(maxX - minX + 1, maxY - minY + 1));
  }
  return widths;
}
function strokeWidthsOf(svg) {
  const vals = [];
  for (const m of svg.matchAll(/stroke-width\s*=\s*"([0-9.]+)"/g)) vals.push(Number(m[1]));
  for (const m of svg.matchAll(/stroke-width\s*:\s*([0-9.]+)/g)) vals.push(Number(m[1]));
  return vals;
}
// Distinct arc radii (rx and ry) across all A/a commands, rounded to
// the nearest 0.5u so 28 and 28.04 count as one repeated radius.
function arcRadii(svg) {
  const radii = new Set();
  for (const m of svg.matchAll(/<path\b[^>]*\bd="([^"]*)"/g)) {
    const tokens = m[1].match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    let cmd = null, i = 0;
    const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    while (i < tokens.length) {
      const t = tokens[i];
      if (/[A-Za-z]/.test(t)) { cmd = t; i++; continue; }
      const up = cmd ? cmd.toUpperCase() : "L";
      const a = arity[up] || 2, nums = [];
      for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
      if (up === "A" && nums.length === 7) {
        radii.add(Math.round(nums[0] * 2) / 2);
        radii.add(Math.round(nums[1] * 2) / 2);
      }
      if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = cmd === "m" ? "l" : "L";
    }
  }
  return [...radii].sort((x, y) => x - y);
}
// Control-point bboxes per drawn element (paths, polygons, circles,
// ellipses, rects, lines). Arc bulges are not sampled, so a pure-arc
// element's bbox is a lower bound — good enough for the swoosh proxy.
function elementBboxes(svg) {
  const clean = stripDefs(stripMasks(svg));
  const out = [];
  const attr = (el, name, def = 0) => {
    const m = el.match(new RegExp(`${name}="([^"]*)"`));
    return m ? Number(m[1]) : def;
  };
  for (const m of clean.matchAll(/<path\b[^>]*\bd="([^"]*)"/g)) {
    const pts = pathPoints(m[1]);
    if (pts.length) out.push({ kind: "path", d: m[1], ...bboxOfPoints(pts) });
  }
  for (const m of clean.matchAll(/<(polygon|polyline)\b[^>]*points="([^"]*)"/g)) {
    const nums = m[2].trim().split(/[\s,]+/).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
    if (pts.length) out.push({ kind: m[1], ...bboxOfPoints(pts) });
  }
  for (const m of clean.matchAll(/<circle\b[^>]*>/g)) {
    const cx = attr(m[0], "cx"), cy = attr(m[0], "cy"), r = attr(m[0], "r");
    out.push({ kind: "circle", minX: cx - r, minY: cy - r, maxX: cx + r, maxY: cy + r });
  }
  for (const m of clean.matchAll(/<ellipse\b[^>]*>/g)) {
    const cx = attr(m[0], "cx"), cy = attr(m[0], "cy"), rx = attr(m[0], "rx"), ry = attr(m[0], "ry");
    out.push({ kind: "ellipse", minX: cx - rx, minY: cy - ry, maxX: cx + rx, maxY: cy + ry });
  }
  for (const m of clean.matchAll(/<rect\b[^>]*>/g)) {
    const x = attr(m[0], "x"), y = attr(m[0], "y"), w = attr(m[0], "width"), h = attr(m[0], "height");
    out.push({ kind: "rect", minX: x, minY: y, maxX: x + w, maxY: y + h });
  }
  for (const m of clean.matchAll(/<line\b[^>]*>/g)) {
    out.push({ kind: "line", minX: Math.min(attr(m[0], "x1"), attr(m[0], "x2")), minY: Math.min(attr(m[0], "y1"), attr(m[0], "y2")), maxX: Math.max(attr(m[0], "x1"), attr(m[0], "x2")), maxY: Math.max(attr(m[0], "y1"), attr(m[0], "y2")) });
  }
  return out;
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

// Gate 9 — reproduction: blur/squint, stroke & counter width at 16px,
// one-colour, reversed, busy background, mirror balance (info only).
// Calibration 2026-12-12 on the 4 reference bundles + brands/simframe:
// blur IoU 0.89-0.97, stroke 7.4-11.7u, busy best-variant 1.98-3.84.
let reproSpanU = null; // measured mark span, reused by gate 11
{
  const monoSvg = await read("mark-mono.svg");
  if (!monoSvg) { gate("9-reproduction", false, "mark-mono.svg missing"); }
  else {
    const problems = [], notes = [];
    const img64 = await render(resvgBin, join(TARGET, "mark-mono.svg"), 64);
    const img16 = await render(resvgBin, join(TARGET, "mark-mono.svg"), 16);
    const g64 = alphaGrid(img64), g16 = alphaGrid(img16);
    const bb64 = inkBbox(img64);
    if (bb64) reproSpanU = { w: (bb64.w * 100) / 64, h: (bb64.h * 100) / 64 };
    // (a) blur/squint
    const bIou = blurIou(g64, 2);
    notes.push(`blur IoU ${bIou.toFixed(2)} (need >= 0.55)`);
    if (bIou < 0.55) problems.push(`blur/squint IoU ${bIou.toFixed(2)} < 0.55 — silhouette does not survive squinting`);
    // (b) stroke width, median alpha-weighted run (see strokeRunsU)
    const stroke = strokeRunsU(g64);
    const strokePx16 = stroke.medianU === null ? null : stroke.medianU / 6.25; // 100u -> 16px
    notes.push(`stroke median ${stroke.medianU === null ? "n/a" : stroke.medianU.toFixed(1) + "u"} = ${strokePx16 === null ? "n/a" : strokePx16.toFixed(2) + "px"} at 16px (need >= 0.90px; ${stroke.strokeRuns}/${stroke.runs} stroke-like runs)`);
    if (strokePx16 === null || strokePx16 < 0.9) problems.push(`stroke median ${strokePx16 === null ? "unmeasurable" : strokePx16.toFixed(2) + "px at 16px"} < 0.90px — strokes vanish at favicon size`);
    // (c) counter width at 16px
    const counters = counterWidths(g16);
    if (counters.length === 0) notes.push("counters at 16px: none enclosed (pass)");
    else {
      const minCounter = Math.min(...counters);
      notes.push(`counters at 16px: ${counters.length} enclosed, smallest width ${minCounter}px (need >= 1px)`);
      if (minCounter < 1) problems.push(`smallest counter width ${minCounter}px < 1px at 16px`);
    }
    // (d) one-colour: mark-mono.svg paints with currentColor only
    const paintTokens = [];
    for (const m of monoSvg.matchAll(/(?:fill|stroke)\s*=\s*"([^"]*)"/g)) paintTokens.push(m[1].trim());
    for (const m of monoSvg.matchAll(/(?:fill|stroke)\s*:\s*([^;"]+)/g)) paintTokens.push(m[1].trim());
    for (const m of monoSvg.matchAll(/stop-color\s*=\s*"([^"]*)"/g)) paintTokens.push(m[1].trim());
    const badPaint = paintTokens.filter((t) => t !== "currentColor" && t !== "none");
    if (badPaint.length || !paintTokens.includes("currentColor")) problems.push(`mark-mono.svg is not currentColor-only (paint: ${[...new Set(paintTokens)].join(", ") || "none"})`);
    else notes.push("mono currentColor-only");
    // (e) reversed + (f) busy background. Mid-grey is neither a light
    // nor a dark surface: on a busy background you deploy whichever
    // shipped variant reads, so (f) passes if the light primary OR
    // the dark primary clears 1.8:1 on #808080. The mono variant is
    // excluded — black-on-grey would trivialise the test. (SimFrame's
    // light primary #0D9488 is 1.05:1 on mid-grey; its dark primary
    // #2DD4BF is 2.12:1 — the mark survives, the light variant does
    // not belong on grey.)
    const primary = mostFrequentFill(mark);
    const hex = primary ? toHex(primary) : null;
    const darkSvg = await read("mark-dark.svg");
    const primaryDark = darkSvg ? mostFrequentFill(darkSvg) : null;
    const hexDark = primaryDark ? toHex(primaryDark) : null;
    if (!darkSvg) notes.push("reversed: no mark-dark.svg (sub-check skipped)");
    else if (!hexDark) problems.push(`reversed: mark-dark.svg primary "${primaryDark}" not a convertible colour`);
    else {
      const cd = contrast(hexDark, DARK);
      notes.push(`reversed ${primaryDark} ${cd.toFixed(2)}:1 on ${DARK} (need >= 3)`);
      if (cd < 3) problems.push(`reversed contrast ${cd.toFixed(2)}:1 < 3:1 on ${DARK}`);
    }
    const busyLight = hex ? contrast(hex, "#808080") : null;
    const busyDark = hexDark ? contrast(hexDark, "#808080") : null;
    const busyBest = Math.max(busyLight ?? 0, busyDark ?? 0);
    // Saturated mid-tone primaries (e.g. #2563EB at 1.31:1) cannot
    // clear 1.8:1 on mid-grey in either variant; professional practice
    // deploys the mono/reversed variant on busy backgrounds. So (f)
    // hard-fails only when the colour variants miss AND the system
    // ships no escape variant (mono + reversed/dark). The numbers are
    // always printed — a weak colour variant stays visible.
    const reversedSvg = await read("mark-reversed.svg");
    const hasEscapeVariant = Boolean(monoSvg && (reversedSvg || darkSvg));
    notes.push(`busy #808080: light primary ${busyLight === null ? "n/a" : busyLight.toFixed(2) + ":1"}${darkSvg ? `, dark primary ${busyDark === null ? "n/a" : busyDark.toFixed(2) + ":1"}` : ""}, best ${busyBest.toFixed(2)}:1 (need >= 1.8 or mono+reversed escape variant${hasEscapeVariant ? " — present" : " — MISSING"})`);
    if (busyBest < 1.8 && !hasEscapeVariant) problems.push(`busy-background contrast best variant ${busyBest.toFixed(2)}:1 < 1.8:1 on #808080 and no mono+reversed escape variant shipped`);
    // (g) mirror balance — informational; asymmetric marks are fine.
    notes.push(`mirror IoU ${mirrorIou(g64).toFixed(2)} (informational)`);
    gate("9-reproduction", problems.length === 0, (problems.length ? problems.join("; ") + " | " : "") + notes.join("; "));
  }
}

// Gate 10 — timelessness: trend markers that date a mark.
{
  const problems = [], notes = [];
  const linear = (mark.match(/<linearGradient\b/g) || []).length;
  const radial = (mark.match(/<radialGradient\b/g) || []).length;
  let maxStops = 0;
  for (const m of mark.matchAll(/<(?:linear|radial)Gradient\b[\s\S]*?<\/(?:linear|radial)Gradient>/g)) {
    maxStops = Math.max(maxStops, (m[0].match(/<stop\b/g) || []).length);
  }
  notes.push(`gradients in mark.svg: ${linear} linear, ${radial} radial, max ${maxStops} stops`);
  if (maxStops > 2) problems.push(`gradient with ${maxStops} stops (> 2) in mark.svg — multi-stop gradients date fast`);
  if (linear > 0 && radial > 0) problems.push("both linear and radial gradients in mark.svg");
  const markFiles = files.filter((f) => /^mark(-mono|-dark|-reversed)?\.svg$/.test(f));
  for (const f of markFiles) {
    const t = await read(f);
    if (/<filter\b/i.test(t) || /<feDropShadow/i.test(t)) problems.push(`${f}: contains <filter>/<feDropShadow> (drop shadows are a trend marker)`);
  }
  notes.push(`filters checked in ${markFiles.join(", ") || "no mark files"}`);
  const thin = [];
  for (const f of ["mark.svg", "mark-mono.svg"]) {
    const t = f === "mark.svg" ? mark : await read(f);
    if (!t) continue;
    for (const w of strokeWidthsOf(t)) if (w < 2.2) thin.push(`${f} stroke-width ${w}`);
  }
  notes.push(thin.length ? `ultra-thin strokes: ${thin.join(", ")}` : "no stroke-width < 2.2u in mark.svg/mark-mono.svg");
  if (thin.length) problems.push(`ultra-thin stroke(s) ${thin.join(", ")} (< 2.2u on the 100-grid)`);
  // Swoosh heuristic: one path dominates the ink (bbox-area proxy),
  // is far wider than tall (or vice versa), and has no straight
  // segments — a lone sweeping curve with nothing else to say.
  const boxes = elementBboxes(mark);
  const areas = boxes.map((b) => Math.max(0, b.maxX - b.minX) * Math.max(0, b.maxY - b.minY));
  const totalArea = areas.reduce((s, a) => s + a, 0);
  let swoosh = null;
  boxes.forEach((b, i) => {
    if (b.kind !== "path" || totalArea <= 0) return;
    const w = b.maxX - b.minX, h = b.maxY - b.minY;
    const aspect = Math.max(w, h) / Math.max(1e-9, Math.min(w, h));
    const share = areas[i] / totalArea;
    const hasStraight = /[LHV]/i.test(b.d.replace(/^[Mm][^A-Za-z]*/, ""));
    if (share > 0.6 && aspect > 3.2 && !hasStraight) swoosh = { share, aspect };
  });
  notes.push(swoosh ? `swoosh heuristic HIT: single curve path ${(swoosh.share * 100).toFixed(0)}% of ink bbox area, aspect ${swoosh.aspect.toFixed(1)}, no straight segments` : "swoosh heuristic: no lone dominant curve path");
  if (swoosh) problems.push("swoosh: a single all-curve path covers >60% of the mark with aspect > 3.2 — the canonical dated trend mark");
  // Evolution-unsafe cores (wordmark-system.md §8): bevels/filters/
  // gradients in lockups, thin-stripe identity, swoosh-wrap proxy.
  for (const f of files.filter((x) => x.startsWith("lockup-") || x.startsWith("wordmark-"))) {
    const t = await read(f);
    if (/<filter\b|feGaussianBlur|feDropShadow|bevel/i.test(t)) problems.push(`${f}: filter/bevel/shadow in lockup — evolution-unsafe rendering`);
    if (/<(?:linear|radial)Gradient\b/.test(t)) problems.push(`${f}: gradient in wordmark/lockup — gradient-as-identity dates fast`);
  }
  for (const f of ["mark.svg", ...files.filter((x) => x.startsWith("lockup-"))]) {
    const t = f === "mark.svg" ? mark : await read(f);
    if (!t) continue;
    const thinStripes = [...t.matchAll(/<rect\b[^>]*>/g)]
      .filter((m) => { const h = Number((m[0].match(/height="([^"]*)"/) || [])[1] || 99); const w = Number((m[0].match(/width="([^"]*)"/) || [])[1] || 0); return h < 2.2 && w > h * 4; }).length;
    if (thinStripes >= 6) problems.push(`${f}: ${thinStripes} thin stripes (<2.2u) — thin-stripe identity fails reproduction (IBM bars must be coarse)`);
  }
  notes.push("lockup gradient/filter/bevel + thin-stripe checks run");
  gate("10-timelessness", problems.length === 0, (problems.length ? problems.join("; ") + " | " : "") + "checked: " + notes.join("; "));
}

// Gate 11 — construction discipline: few repeated radii/stroke widths,
// actual measured ratios reported, no unmeasured ratio claims.
{
  const problems = [];
  const radii = arcRadii(mark);
  if (radii.length > 4) problems.push(`${radii.length} distinct arc radii (${radii.join(", ")}) > 4 — construction uses too many unrelated curves`);
  const widths = [...new Set(strokeWidthsOf(mark).map((w) => Math.round(w * 2) / 2))].sort((a, b) => a - b);
  if (widths.length > 3) problems.push(`${widths.length} distinct stroke widths (${widths.join(", ")}) > 3`);
  const radiiRatios = radii.length > 1 ? radii.map((r) => (r / radii[0]).toFixed(2)).join(" : ") : "n/a";
  const spanNote = reproSpanU
    ? `mark span ${reproSpanU.w.toFixed(1)}x${reproSpanU.h.toFixed(1)}u (w/h ${(reproSpanU.w / reproSpanU.h).toFixed(2)})`
    : "mark span unmeasured (no mark-mono.svg)";
  // Ratio claims in bundle docs must be backed by measuredRatios in
  // brand-spec.json. This report file itself is excluded from the
  // scan so a previous run cannot trigger the next one.
  let spec = null;
  try { spec = JSON.parse(await readFile(join(TARGET, "brand-spec.json"), "utf-8")); } catch { /* absent or invalid; gate 13 reports invalid */ }
  const claimFiles = [];
  for (const f of await readdir(TARGET)) {
    if (!/\.(md|json|html)$/i.test(f) || f === "verify-logo-report.json") continue;
    const t = await read(f);
    if (t && /golden ratio|1\.618/i.test(t)) claimFiles.push(f);
  }
  if (claimFiles.length && !(spec && spec.measuredRatios)) {
    problems.push(`unmeasured ratio claim ("golden ratio"/"1.618") in ${claimFiles.join(", ")} with no measuredRatios in brand-spec.json — report actual measured ratios instead`);
  }
  gate("11-construction", problems.length === 0,
    (problems.length ? problems.join("; ") + " | " : "") +
    `distinct radii ${radii.length} [${radii.join(", ") || "none"}] (ratios to smallest ${radiiRatios}), distinct stroke widths ${widths.length} [${widths.join(", ") || "none"}], ${spanNote}, ratio-claim files: ${claimFiles.join(", ") || "none"}`);
}

// Gate 12 — brief & feeling: the mark must convey the intended feeling
// (appropriate / distinctive / simple, one idea, concept sentence).
{
  const briefText = await read("brand-brief.json");
  const scoresText = await read("scores.json");
  if (!briefText || !scoresText) {
    const missing = [!briefText && "brand-brief.json", !scoresText && "scores.json"].filter(Boolean).join(" and ");
    gate("12-brief-feeling", null, !briefText && !scoresText
      ? "no brand-brief.json/scores.json in bundle (pre-upgrade bundle; --strict to enforce)"
      : `missing ${missing} in bundle (pre-upgrade bundle; --strict to enforce)`);
  } else {
    const problems = [];
    let brief = null, scores = null;
    try { brief = JSON.parse(briefText); } catch (e) { problems.push(`brand-brief.json is not valid JSON (${e.message})`); }
    try { scores = JSON.parse(scoresText); } catch (e) { problems.push(`scores.json is not valid JSON (${e.message})`); }
    if (brief && scores) {
      const feelingWords = Array.isArray(brief.feelingWords) ? brief.feelingWords.filter((w) => typeof w === "string" && w.trim()) : [];
      if (feelingWords.length !== 3) problems.push(`feelingWords must be exactly 3 feeling words, got ${Array.isArray(brief.feelingWords) ? brief.feelingWords.length : "none"}`);
      const archetypePrimary = typeof brief.archetype === "string" ? brief.archetype : brief.archetype?.primary;
      if (!archetypePrimary || !String(archetypePrimary).trim()) problems.push("archetype.primary missing in brand-brief.json");
      const antiTraits = Array.isArray(brief.antiTraits) ? brief.antiTraits.filter((w) => typeof w === "string" && w.trim()) : [];
      if (antiTraits.length < 2) problems.push(`antiTraits must list >= 2 anti-traits, got ${antiTraits.length}`);
      if (typeof scores.feelingMatch !== "number" || scores.feelingMatch < 60) problems.push(`feelingMatch ${scores.feelingMatch ?? "missing"} < 60 — the mark does not read as the intended feeling`);
      const appr = scores.appropriateness || {};
      for (const k of ["appropriate", "distinctive", "simple"]) {
        if (typeof appr[k] !== "number" || appr[k] < 6) problems.push(`appropriateness.${k} ${appr[k] ?? "missing"} < 6/10`);
      }
      const oneIdea = appr.oneIdea ?? scores.oneIdea;
      if (oneIdea !== true) problems.push("oneIdea is not true — one mark, one idea");
      const conceptSentence = appr.conceptSentence ?? scores.conceptSentence;
      if (!conceptSentence || !String(conceptSentence).trim()) problems.push("conceptSentence missing — no concept sentence, no candidate");
      if (!problems.length) {
        gate("12-brief-feeling", true, `feeling words [${feelingWords.join(", ")}], archetype ${archetypePrimary}, anti-traits ${antiTraits.length}, feelingMatch ${scores.feelingMatch} >= 60, appropriate/distinctive/simple ${appr.appropriate}/${appr.distinctive}/${appr.simple} >= 6, one idea: "${String(conceptSentence).trim()}"`);
      } else gate("12-brief-feeling", false, problems.join("; "));
    } else gate("12-brief-feeling", false, problems.join("; "));
  }
}

// Gate 13 — responsive system: the full variant family + spec numbers.
{
  const specText = await read("brand-spec.json");
  if (!specText) {
    gate("13-responsive-system", null, "no brand-spec.json in bundle (pre-upgrade bundle; --strict to enforce)");
  } else {
    const problems = [];
    let spec = null;
    try { spec = JSON.parse(specText); } catch (e) { problems.push(`brand-spec.json is not valid JSON (${e.message})`); }
    const required = ["wordmark-only.svg", "favicon-simplified.svg", "mark-reversed.svg", "icon-dark.svg", "icon-tinted.svg", "icon-mono.svg"];
    const present = new Set(await readdir(TARGET));
    const missingFiles = required.filter((f) => !present.has(f));
    if (missingFiles.length) problems.push(`missing responsive variants: ${missingFiles.join(", ")}`);
    if (spec) {
      const unit = typeof spec.clearSpace === "number" ? spec.clearSpace : spec.clearSpace?.unit;
      if (!(typeof unit === "number" && unit > 0)) problems.push(`brand-spec.json clearSpace.unit must be > 0, got ${unit ?? "missing"}`);
      if (!(typeof spec.minSizes?.iconPx === "number" && spec.minSizes.iconPx > 0)) problems.push(`brand-spec.json minSizes.iconPx missing/invalid (${spec.minSizes?.iconPx ?? "missing"})`);
      if (!(typeof spec.minSizes?.lockupPx === "number" && spec.minSizes.lockupPx > 0)) problems.push(`brand-spec.json minSizes.lockupPx missing/invalid (${spec.minSizes?.lockupPx ?? "missing"})`);
      if (!problems.length) gate("13-responsive-system", true, `responsive variants present (${required.join(", ")}), clearSpace.unit ${unit}, minSizes icon ${spec.minSizes.iconPx}px / lockup ${spec.minSizes.lockupPx}px`);
      else gate("13-responsive-system", false, problems.join("; "));
    } else gate("13-responsive-system", false, problems.join("; "));
  }
}

// Gate 14 — wordmark distinctiveness composite + font-typing distance.
{
  const distText = await read("distinctiveness.json");
  if (!distText) {
    gate("14-wordmark-distinctiveness", null,
      "no distinctiveness.json in bundle (pre-upgrade bundle; --strict to enforce — run scripts/score-distinctiveness.mjs)");
  } else {
    const problems = [];
    let dist = null;
    try { dist = JSON.parse(distText); } catch (e) { problems.push(`distinctiveness.json invalid JSON (${e.message})`); }
    if (dist) {
      if (typeof dist.total !== "number" || dist.total < 55) problems.push(`distinctiveness total ${dist.total ?? "missing"}/100 < 55`);
      const fd = dist.fontTyping?.distance;
      if (typeof fd !== "number" || fd < 0.005) problems.push(`font-typing distance ${fd ?? "missing"} — just typed in the base font, reject`);
      if (fd > 0.18) problems.push(`font-typing distance ${fd} > 0.18 — global distortion, not 1-2 letter deviation`);
      for (const k of ["fontTypingDistance", "silhouetteUniqueness", "memoryDrawSimplicity", "legibility", "categoryContrast", "systemFlexibility"]) {
        if (typeof dist.components?.[k] !== "number") problems.push(`components.${k} missing`);
      }
      let spec = null;
      try { spec = JSON.parse(await readFile(join(TARGET, "brand-spec.json"), "utf-8")); } catch { /* gate 13 reports */ }
      const cust = spec?.wordmarkSystem?.customisations;
      if (spec && (!Array.isArray(cust) || cust.length < 1 || cust.length > 2)) {
        problems.push(`brand-spec wordmarkSystem.customisations must list 1-2 letter customisations, got ${Array.isArray(cust) ? cust.length : "none"}`);
      }
      if (!problems.length) gate("14-wordmark-distinctiveness", true,
        `composite ${dist.total}/100 >= 55, font-typing distance ${fd} (IoU ${dist.fontTyping.iou}), components ${Object.entries(dist.components).map(([k, v]) => `${k}=${v}`).join(" ")}`);
      else gate("14-wordmark-distinctiveness", false, problems.join("; "));
    } else gate("14-wordmark-distinctiveness", false, problems.join("; "));
  }
}

// Gate 15 — unintended readings + 10-year evolution path.
{
  const evoText = await read("evolution.json");
  const present = new Set(await readdir(TARGET));
  if (!evoText && !present.has("future-state.svg")) {
    gate("15-unintended-evolution", null,
      "no evolution.json/future-state.svg in bundle (pre-upgrade bundle; --strict to enforce)");
  } else {
    const problems = [];
    let evo = null;
    try { evo = evoText ? JSON.parse(evoText) : null; } catch (e) { problems.push(`evolution.json invalid JSON (${e.message})`); }
    if (!evo?.equityCue || !String(evo.equityCue).trim()) problems.push("evolution.equityCue missing — name the one cue that survives simplification");
    if (!Array.isArray(evo?.simplificationPath) || evo.simplificationPath.length < 2) problems.push("evolution.simplificationPath needs >= 2 steps (container removal, wordmark-drop future state)");
    for (const f of ["future-state.svg", "compact-symbol.svg"]) {
      if (!present.has(f)) problems.push(`${f} missing`);
    }
    let dist = null;
    try { dist = JSON.parse(await readFile(join(TARGET, "distinctiveness.json"), "utf-8")); } catch { /* gate 14 reports */ }
    const cb = dist?.unintended?.colourBlind;
    if (cb) {
      const worst = Math.min(...Object.values(cb).map((v) => v.contrastOnLight ?? 0));
      if (worst < 2.5) problems.push(`colour-blind contrast worst ${worst}:1 < 2.5:1 on light`);
    }
    if (!problems.length) gate("15-unintended-evolution", true,
      `equity cue "${evo.equityCue}", ${evo.simplificationPath.length} simplification steps, future-state + compact symbol present${cb ? `, colour-blind contrast >= ${Math.min(...Object.values(cb).map((v) => v.contrastOnLight))}:1` : ""}, flip/rotate/crop in distinctiveness.json`);
    else gate("15-unintended-evolution", false, problems.join("; "));
  }
}

const failed = results.filter((r) => r.pass === false);
const skipped = results.filter((r) => r.skipped);
const passed = results.filter((r) => r.pass === true).length;
// Y counts the gates that ran; under --strict skipped gates ran as
// failures, so they count too.
const counted = results.length - (STRICT ? 0 : skipped.length);
await writeFile(join(TARGET, "verify-logo-report.json"), JSON.stringify({ target: TARGET, pass: failed.length === 0, strict: STRICT, skipped: skipped.length, results }, null, 2) + "\n");
console.log(`verify-logo: ${passed}/${counted} gates pass` + (skipped.length ? `, ${skipped.length} skipped` : "") + (failed.length ? ` — FAILED: ${failed.map((f) => f.gate).join(", ")}` : " — ALL PASS"));
process.exit(failed.length ? 1 : 0);
