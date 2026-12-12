#!/usr/bin/env node
// outline-text.mjs — REAL font-to-path wordmark outlining for logo-harness.
//
// NEVER hand-write SVG <path> coordinates for a multi-letter brand name.
// Wordmarks are rendered from a real geometric font (Plus Jakarta Sans
// SemiBold 600 by default, Space Grotesk Bold 700 as the alternate —
// bundled OFL fonts in references/fonts/) and converted to crisp cubic
// Bezier glyph outlines with true counters, kerning, and overshoot.
// Final lockups need zero installed fonts and zero <text>.
//
// Engines: opentype.js (primary, bundled in scripts/node_modules).
// Inkscape CLI (--engine inkscape) is accepted as an alternate and fails
// loudly when Inkscape is absent. There is NO fallback to hand-drawn
// stick paths: if no font outliner is available, this exits 2.
//
// Modes:
//   --text "Brand" --font <ttf> --cap <px> [--tracking <-0.025em>]
//        --out <wordmark.svg>
//       Emits an SVG with one filled <path> per glyph (fill-rule
//       evenodd, so counters like a/e/o are real holes), baseline at
//       y=0, cap-top at y=-cap. Coordinates are explicit, 2 decimals.
//   --in <lockup-with-text.svg> --font <ttf> --out <svg>
//       Replaces every <text> element with outlined <path> elements
//       at the text's x/y/font-size. Fails loudly if a <text> cannot
//       be outlined.
//   --customise "tilt:<idx|char>:<deg>,shift:<idx>:<dy>,join:<idx>:<px>,arch:<px>,square-dot,colour-split:<hex>"
//       1-2 letter customisations on real outlines (wordmark-system.md
//       §2): tilt 5-12deg, baseline shift, join/overlap, arched
//       baseline, square i/j dot, two-colour split. --case
//       lower|title|upper applies the brief's case feeling control.
//   --compact <char> --fill <hex|currentColor> --out <svg>
//       Derive the square compact symbol from a wordmark letter
//       (Google G / Adobe A): glyph scaled into 19..81 on the 100
//       grid with optical weight increase (same-fill stroke).
//   --lockup --mark <mark.svg> --name <Brand> --variant light|dark|mono
//        --font <ttf> [--stacked] --out <lockup.svg>
//       Assembles a full lockup: the mark scaled into the 48x48 emblem
//       box at (16,8), plus the outlined wordmark. Horizontal: mark
//       height : cap-height = 1.618:1 (cap 29.67), gap = 0.35 x mark
//       height (16.8), wordmark starts x=80.8. Stacked: cap 24 (2.0:1),
//       gap 12, wordmark centred. All coordinates explicit (no
//       transforms) so verify-brand.mjs bbox checks read true values.
//       viewBox width is computed from the wordmark's maxX + 16.
//
// Usage examples:
//   node scripts/outline-text.mjs --text SimFrame --cap 29.67 --out /tmp/wm.svg
//   node scripts/outline-text.mjs --lockup --mark mark-light.svg --name SimFrame --variant light --out lockup-horizontal-light.svg
import { readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const DEFAULT_FONT = join(ROOT, "references/fonts/PlusJakartaSans-SemiBold.ttf");
const ALT_FONT = join(ROOT, "references/fonts/SpaceGrotesk-Bold.ttf");

const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const has = (name) => args.includes(name);
const fontPath = resolve(opt("--font", DEFAULT_FONT));
const engine = opt("--engine", "opentype");
const outPath = opt("--out");
if (!outPath) { console.error("outline-text: --out <svg> is required"); process.exit(2); }

// --- opentype.js (primary engine) ---
let opentype = null;
async function loadOpentype() {
  if (opentype) return opentype;
  try {
    opentype = (await import("opentype.js")).default;
    return opentype;
  } catch (e) {
    console.error("outline-text: opentype.js not available (run: cd scripts && npm install). No fallback to hand-drawn paths.");
    process.exit(2);
  }
}
async function loadFont(path) {
  const ot = await loadOpentype();
  let buf;
  try { buf = await readFile(path); }
  catch { console.error(`outline-text: font not found: ${path}`); process.exit(2); }
  try { return ot.parse(buf); }
  catch (e) { console.error(`outline-text: cannot parse font ${path}: ${e.message}`); process.exit(2); }
}

// --- path helpers (explicit coordinates, 2 decimals) ---
const r2 = (n) => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? 0 : v;
};
function commandsToD(commands) {
  const parts = [];
  for (const c of commands) {
    if (c.type === "M" || c.type === "L") parts.push(`${c.type}${r2(c.x)} ${r2(c.y)}`);
    else if (c.type === "C") parts.push(`C${r2(c.x1)} ${r2(c.y1)} ${r2(c.x2)} ${r2(c.y2)} ${r2(c.x)} ${r2(c.y)}`);
    else if (c.type === "Q") parts.push(`Q${r2(c.x1)} ${r2(c.y1)} ${r2(c.x)} ${r2(c.y)}`);
    else if (c.type === "Z") parts.push("Z");
  }
  return parts.join(" ");
}
// --- letter customisations (wordmark-system.md §2) ---
function parseCustomise(spec, text) {
  const out = { tilt: new Map(), shift: new Map(), join: new Map(), arch: 0, squareDot: false, colourSplit: null };
  if (!spec) return out;
  const idxOf = (tok) => /^\d+$/.test(tok) ? Number(tok) : text.indexOf(tok);
  for (const part of spec.split(",").map((x) => x.trim()).filter(Boolean)) {
    const [kind, a, b] = part.split(":");
    if (kind === "tilt") {
      const deg = Number(b);
      if (!(Math.abs(deg) >= 5 && Math.abs(deg) <= 12)) { console.error(`outline-text: tilt must be 5-12 degrees, got ${part}`); process.exit(2); }
      out.tilt.set(idxOf(a), deg);
    } else if (kind === "shift") out.shift.set(idxOf(a), Number(b));
    else if (kind === "join") out.join.set(idxOf(a), Number(b));
    else if (kind === "arch") out.arch = Number(a);
    else if (kind === "square-dot") out.squareDot = true;
    else if (kind === "colour-split") out.colourSplit = a;
    else { console.error(`outline-text: unknown customisation "${part}" (tilt|shift|join|arch|square-dot|colour-split)`); process.exit(2); }
  }
  const touched = new Set([...out.tilt.keys(), ...out.shift.keys(), ...out.join.keys()]);
  if (touched.size > 2 && !out.arch) console.error("outline-text: warning: >2 letters customised — one deviation, ruthlessly repeated (wordmark-system.md §2)");
  return out;
}
function applyCase(text, mode) {
  if (!text || !mode) return text;
  if (mode === "lower") return text.toLowerCase();
  if (mode === "upper") return text.toUpperCase();
  // title: capitalise first letter, preserve internal caps (LocalCraft).
  if (mode === "title") return text.charAt(0).toUpperCase() + text.slice(1);
  return text;
}
function transformCommands(commands, fn) {
  return commands.map((c) => {
    const n = { ...c };
    if (c.type === "M" || c.type === "L") { const [x, y] = fn(c.x, c.y); n.x = x; n.y = y; }
    else if (c.type === "C") { [n.x1, n.y1] = fn(c.x1, c.y1); [n.x2, n.y2] = fn(c.x2, c.y2); [n.x, n.y] = fn(c.x, c.y); }
    else if (c.type === "Q") { [n.x1, n.y1] = fn(c.x1, c.y1); [n.x, n.y] = fn(c.x, c.y); }
    return n;
  });
}
function squareDotCommands(commands, capPx) {
  // Split into subpaths; replace a small top subpath (i/j dot) with a square.
  const subs = []; let cur = [];
  for (const c of commands) { if (c.type === "M" && cur.length) { subs.push(cur); cur = []; } cur.push(c); }
  if (cur.length) subs.push(cur);
  return subs.flatMap((sub) => {
    const pts = sub.flatMap((c) => c.x !== undefined ? [[c.x, c.y]] : []);
    if (!pts.length) return sub;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const top = Math.min(...ys);
    if (w < capPx * 0.35 && h < capPx * 0.35 && top < -capPx * 0.55) {
      const x0 = Math.min(...xs), y0 = Math.min(...ys), s = Math.max(w, h);
      return [{type:"M",x:x0,y:y0},{type:"L",x:x0+s,y:y0},{type:"L",x:x0+s,y:y0+s},{type:"L",x:x0,y:y0+s},{type:"Z"}];
    }
    return sub;
  });
}
// Lay out glyphs with kerning + tracking; returns [{d, x0, x1}] per glyph.
function layoutWordmark(font, text, fontSize, trackingEm, custom = null, capPx = 29.67) {
  const scale = fontSize / font.unitsPerEm;
  const tracking = trackingEm * fontSize;
  const glyphs = font.stringToGlyphs(text);
  const out = [];
  let x = 0;
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    let commands = g.getPath(x, 0, fontSize, { kerning: false }).commands;
    if (custom) {
      if (custom.squareDot && /[ij]/.test(text[i])) commands = squareDotCommands(commands, capPx);
      const dy = (custom.shift.get(i) || 0)
        + (custom.arch && glyphs.length > 1 ? -custom.arch * Math.sin(Math.PI * i / (glyphs.length - 1)) : 0);
      const deg = custom.tilt.get(i) || 0;
      if (dy || deg) {
        const cxg = x + (g.advanceWidth * scale) / 2, cyg = -capPx / 2;
        const rad = (deg * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
        commands = transformCommands(commands, (px, py) => [
          cxg + (px - cxg) * cos - (py - cyg) * sin,
          cyg + (px - cxg) * sin + (py - cyg) * cos + dy,
        ]);
      }
    }
    const fillOverride = custom?.colourSplit && i >= Math.ceil(glyphs.length / 2) ? custom.colourSplit : null;
    out.push({ d: commandsToD(commands), x0: x, x1: x + g.advanceWidth * scale, fillOverride });
    let adv = g.advanceWidth * scale + tracking - (custom?.join.get(i) || 0);
    if (i + 1 < glyphs.length) adv += font.getKerningValue(g, glyphs[i + 1]) * scale;
    x += adv;
  }
  // The last glyph's tracking does not count toward the advance.
  const width = out.length ? out[out.length - 1].x1 : 0;
  return { glyphs: out, width };
}
function wordmarkPaths(font, text, capPx, trackingEm = -0.025, custom = null) {
  const fontSize = (capPx * font.unitsPerEm) / font.tables.os2.sCapHeight;
  return { ...layoutWordmark(font, text, fontSize, trackingEm, custom, capPx), fontSize };
}

// Translate every coordinate pair in a path `d` by (dx, dy).
// Handles M/L/C/S/Q/T/A/H/V, absolute and relative. Arcs keep flags.
function translatePath(d, dx, dy) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  const res = [];
  let cmd = null, i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if (/[A-Za-z]/.test(t)) { cmd = t; res.push(t); i++; continue; }
    const up = cmd ? cmd.toUpperCase() : "L";
    const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase();
    const nums = [];
    for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
    if (nums.length < a) break;
    const moved = nums.map((v, j) => {
      if (rel) return v; // relative offsets do not move with the origin
      if (up === "A") return j === 5 ? r2(v + dx) : j === 6 ? r2(v + dy) : v;
      if (up === "H") return r2(v + dx);
      if (up === "V") return r2(v + dy);
      return j % 2 === 0 ? r2(v + dx) : r2(v + dy);
    });
    res.push(...moved);
    if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
  }
  return res.join(" ");
}

// --- SVG bbox helpers (for scaling a mark into the emblem box) ---
function viewBoxOf(svg) {
  const m = svg.match(/viewBox="([^"]+)"/);
  if (!m) return null;
  return m[1].split(/[\s,]+/).map(Number);
}
function svgBBox(text) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const consider = (x, y) => { if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y; };
  for (const m of text.matchAll(/points="([^"]+)"/g)) {
    const nums = m[1].trim().split(/[\s,]+/).map(Number);
    for (let i = 0; i + 1 < nums.length; i += 2) consider(nums[i], nums[i + 1]);
  }
  for (const m of text.matchAll(/<circle\b[^>]*>/g)) {
    const cx = Number((m[0].match(/cx="([^"]*)"/) || [])[1] || 0);
    const cy = Number((m[0].match(/cy="([^"]*)"/) || [])[1] || 0);
    const r = Number((m[0].match(/r="([^"]*)"/) || [])[1] || 0);
    consider(cx - r, cy - r); consider(cx + r, cy + r);
  }
  for (const m of text.matchAll(/<rect\b[^>]*>/g)) {
    const x = Number((m[0].match(/x="([^"]*)"/) || [])[1] || 0);
    const y = Number((m[0].match(/y="([^"]*)"/) || [])[1] || 0);
    const w = Number((m[0].match(/width="([^"]*)"/) || [])[1] || 0);
    const h = Number((m[0].match(/height="([^"]*)"/) || [])[1] || 0);
    consider(x, y); consider(x + w, y + h);
  }
  for (const m of text.matchAll(/<ellipse\b[^>]*>/g)) {
    const cx = Number((m[0].match(/cx="([^"]*)"/) || [])[1] || 0);
    const cy = Number((m[0].match(/cy="([^"]*)"/) || [])[1] || 0);
    const rx = Number((m[0].match(/rx="([^"]*)"/) || [])[1] || 0);
    const ry = Number((m[0].match(/ry="([^"]*)"/) || [])[1] || 0);
    consider(cx - rx, cy - ry); consider(cx + rx, cy + ry);
  }
  for (const m of text.matchAll(/d="([^"]*)"/g)) {
    const tokens = m[1].match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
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
      else { cx = rel ? cx + nums[nums.length - 2] : nums[nums.length - 2]; cy = rel ? cy + nums[nums.length - 1] : nums[nums.length - 1]; }
      consider(cx, cy);
      if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
    }
  }
  if (!isFinite(minX)) return null;
  return { minX, minY, maxX, maxY };
}
// True ink bbox of an SVG fragment: arcs and Bezier curves are sampled
// (an arc's extent is not its endpoints; a cubic's control points
// overstate it). Used to set the lockup canvas width from the
// wordmark's ink right edge, so the right margin matches the left.
function sampleArcPts(x1, y1, rx, ry, phiDeg, largeArc, sweep, x2, y2, out) {
  const phi = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
  const dx2 = (x1 - x2) / 2, dy2 = (y1 - y2) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2, y1p = -sinPhi * dx2 + cosPhi * dy2;
  let lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) { const s = Math.sqrt(lam); rx *= s; ry *= s; }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let co = Math.sqrt(Math.max(0, num / den));
  if (largeArc === sweep) co = -co;
  const cxp = (co * rx * y1p) / ry, cyp = (-co * ry * x1p) / rx;
  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => {
    const dot = ux * vx + uy * vy, len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    let a = Math.acos(Math.max(-1, Math.min(1, dot / len)));
    if (ux * vy - uy * vx < 0) a = -a;
    return a;
  };
  const theta1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dTheta = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dTheta > 0) dTheta -= 2 * Math.PI;
  if (sweep && dTheta < 0) dTheta += 2 * Math.PI;
  for (let s = 0; s <= 24; s++) {
    const th = theta1 + (dTheta * s) / 24;
    const ex = rx * Math.cos(th), ey = ry * Math.sin(th);
    out.push(cx + cosPhi * ex - sinPhi * ey, cy + sinPhi * ex + cosPhi * ey);
  }
}
function inkBBox(fragment) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const consider = (x, y) => { if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y; };
  for (const m of fragment.matchAll(/points="([^"]+)"/g)) {
    const nums = m[1].trim().split(/[\s,]+/).map(Number);
    for (let i = 0; i + 1 < nums.length; i += 2) consider(nums[i], nums[i + 1]);
  }
  for (const m of fragment.matchAll(/<circle\b[^>]*>/g)) {
    const cx = Number((m[0].match(/cx="([^"]*)"/) || [])[1] || 0);
    const cy = Number((m[0].match(/cy="([^"]*)"/) || [])[1] || 0);
    const r = Number((m[0].match(/r="([^"]*)"/) || [])[1] || 0);
    consider(cx - r, cy - r); consider(cx + r, cy + r);
  }
  for (const m of fragment.matchAll(/<rect\b[^>]*>/g)) {
    const x = Number((m[0].match(/x="([^"]*)"/) || [])[1] || 0);
    const y = Number((m[0].match(/y="([^"]*)"/) || [])[1] || 0);
    const w = Number((m[0].match(/width="([^"]*)"/) || [])[1] || 0);
    const h = Number((m[0].match(/height="([^"]*)"/) || [])[1] || 0);
    consider(x, y); consider(x + w, y + h);
  }
  for (const m of fragment.matchAll(/d="([^"]*)"/g)) {
    const tokens = m[1].match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    let cmd = null, cx = 0, cy = 0, i = 0;
    while (i < tokens.length) {
      const t = tokens[i];
      if (/[A-Za-z]/.test(t)) { cmd = t; i++; continue; }
      const up = cmd ? cmd.toUpperCase() : "L";
      const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase();
      const nums = [];
      for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
      if (nums.length < a) break;
      const abs = (j) => (j % 2 === 0 ? (rel ? cx + nums[j] : nums[j]) : (rel ? cy + nums[j] : nums[j]));
      if (up === "H") { cx = rel ? cx + nums[0] : nums[0]; consider(cx, cy); }
      else if (up === "V") { cy = rel ? cy + nums[0] : nums[0]; consider(cx, cy); }
      else if (up === "M") { cx = abs(0); cy = abs(1); consider(cx, cy); }
      else if (up === "Z") { consider(cx, cy); }
      else if (up === "A") {
        const pts = [];
        sampleArcPts(cx, cy, nums[0], nums[1], nums[2], nums[3], nums[4], abs(5), abs(6), pts);
        for (let j = 0; j < pts.length; j += 2) consider(pts[j], pts[j + 1]);
        cx = abs(5); cy = abs(6);
      }
      else if (up === "Q") {
        const x1 = abs(0), y1 = abs(1), x = abs(2), y = abs(3);
        for (let s = 0; s <= 8; s++) {
          const tt = s / 8, mt = 1 - tt;
          consider(mt * mt * cx + 2 * mt * tt * x1 + tt * tt * x, mt * mt * cy + 2 * mt * tt * y1 + tt * tt * y);
        }
        cx = x; cy = y;
      }
      else if (up === "C") {
        const x1 = abs(0), y1 = abs(1), x2 = abs(2), y2 = abs(3), x = abs(4), y = abs(5);
        for (let s = 0; s <= 8; s++) {
          const tt = s / 8, mt = 1 - tt;
          consider(mt * mt * mt * cx + 3 * mt * mt * tt * x1 + 3 * mt * tt * tt * x2 + tt * tt * tt * x,
            mt * mt * mt * cy + 3 * mt * mt * tt * y1 + 3 * mt * tt * tt * y2 + tt * tt * tt * y);
        }
        cx = x; cy = y;
      }
      else { cx = abs(nums.length - 2); cy = abs(nums.length - 1); consider(cx, cy); }
      if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
    }
  }
  if (!isFinite(minX)) return null;
  return { minX, minY, maxX, maxY };
}
// Scale + translate every coordinate in an SVG fragment explicitly.
function scaleFragment(fragment, sx, sy, tx, ty) {
  const num = (v) => r2(v * sx + tx);
  const numY = (v) => r2(v * sy + ty);
  let out = fragment;
  out = out.replace(/d="([^"]*)"/g, (m, d) => {
    const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    const res = [];
    let cmd = null, i = 0;
    while (i < tokens.length) {
      const t = tokens[i];
      if (/[A-Za-z]/.test(t)) { cmd = t; res.push(t); i++; continue; }
      const up = cmd ? cmd.toUpperCase() : "L";
      const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase();
      const nums = [];
      for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
      if (nums.length < a) break;
      const scaled = nums.map((v, j) => {
        if (up === "A") return j === 0 || j === 1 ? r2(v * sx) : j === 5 ? num(v) : j === 6 ? numY(v) : v;
        if (up === "H") return num(v);
        if (up === "V") return numY(v);
        return j % 2 === 0 ? num(v) : numY(v);
      });
      // Relative commands scale but do not translate.
      if (rel) {
        const relScaled = nums.map((v, j) => {
          if (up === "A") return j === 0 || j === 1 ? r2(v * sx) : j === 5 ? r2(v * sx) : j === 6 ? r2(v * sy) : v;
          if (up === "H") return r2(v * sx);
          if (up === "V") return r2(v * sy);
          return j % 2 === 0 ? r2(v * sx) : r2(v * sy);
        });
        res.push(...relScaled);
      } else res.push(...scaled);
      if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
    }
    return `d="${res.join(" ")}"`;
  });
  out = out.replace(/points="([^"]*)"/g, (m, p) => {
    const nums = p.trim().split(/[\s,]+/).map(Number);
    return `points="${nums.map((v, j) => (j % 2 === 0 ? num(v) : numY(v))).join(" ")}"`;
  });
  const attr = (name, f) => {
    out = out.replace(new RegExp(`${name}="([^"]*)"`, "g"), (m, v) => `${name}="${f(Number(v))}"`);
  };
  attr("cx", num); attr("cy", numY); attr("r", (v) => r2(v * sx));
  attr("x", num); attr("y", numY); attr("width", (v) => r2(v * sx)); attr("height", (v) => r2(v * sy));
  attr("rx", (v) => r2(v * sx)); attr("ry", (v) => r2(v * sy));
  attr("x1", num); attr("y1", numY); attr("x2", num); attr("y2", numY);
  attr("stroke-width", (v) => r2(v * sx));
  return out;
}
function innerContent(svg) {
  const m = svg.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i);
  let inner = m ? m[1].trim() : svg;
  // Strip the source file's <title>/<desc>: the embedding document
  // supplies its own, and a nested second <title> is invalid.
  inner = inner.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "").replace(/<desc\b[^>]*>[\s\S]*?<\/desc>/gi, "").trim();
  return inner;
}
function svgDoc(vb, label, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${label}">\n  <title>${label}</title>\n${inner}\n</svg>\n`;
}
const WM_FILL = { light: "#0F172A", dark: "#F8FAFC", mono: "currentColor" };

// --- mode: --text ---
if (opt("--text")) {
  const text = applyCase(opt("--text"), opt("--case"));
  const cap = Number(opt("--cap", "29.67"));
  const tracking = Number(opt("--tracking", "-0.025"));
  if (engine === "inkscape") {
    console.error("outline-text: --text mode uses the opentype.js engine; use --in with --engine inkscape for SVG conversion.");
    process.exit(2);
  }
  const font = await loadFont(fontPath);
  const custom = parseCustomise(opt("--customise"), text);
  const { glyphs, width } = wordmarkPaths(font, text, cap, tracking, custom);
  const fill = opt("--fill", "#0F172A");
  const paths = glyphs.map((g) => `  <path d="${g.d}" fill="${g.fillOverride || fill}" fill-rule="evenodd"/>`).join("\n");
  // Glyph coordinates are baseline-relative (cap-top is negative y),
  // so the viewBox must start at the ink's top, not at y=0.
  const bb = svgBBox(paths);
  const minY = bb ? bb.minY - 1 : -cap - 1;
  const maxY = bb ? bb.maxY + 1 : 1;
  const w = Math.ceil(width + 1);
  await writeFile(outPath, svgDoc(`0 ${r2(minY)} ${w} ${Math.ceil(maxY - minY)}`, `wordmark ${text}`, paths));
  console.log(`outline-text: "${text}" -> ${outPath} (${glyphs.length} glyphs, width ${width.toFixed(2)}, cap ${cap}, font ${fontPath.split("/").pop()})`);
  process.exit(0);
}

// --- mode: --in (convert <text> in an SVG) ---
if (opt("--in")) {
  const inPath = resolve(opt("--in"));
  let svg = await readFile(inPath, "utf-8");
  const texts = [...svg.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)];
  if (texts.length === 0) { console.error(`outline-text: no <text> elements in ${inPath}`); process.exit(2); }
  if (engine === "inkscape") {
    try { await run("which", ["inkscape"]); } catch { console.error("outline-text: Inkscape CLI not found; install Inkscape or use the opentype.js engine (default)."); process.exit(2); }
    const tmp = outPath + ".inkscape-tmp.svg";
    await writeFile(tmp, svg);
    await run("inkscape", ["--batch-process", `--actions=select-all;object-to-path`, "--export-plain-svg", `--export-filename=${tmp}`, tmp]);
    svg = await readFile(tmp, "utf-8");
    await import("node:fs/promises").then((m) => m.rm(tmp, { force: true }).catch(() => {}));
    if (/<text\b/.test(svg)) { console.error("outline-text: Inkscape left <text> elements behind"); process.exit(2); }
    await writeFile(outPath, svg);
    console.log(`outline-text: ${texts.length} <text> element(s) outlined via Inkscape -> ${outPath}`);
    process.exit(0);
  }
  const font = await loadFont(fontPath);
  for (const m of texts) {
    const attrs = m[1], content = m[2];
    const x = Number((attrs.match(/x="([^"]*)"/) || [])[1] || 0);
    const y = Number((attrs.match(/y="([^"]*)"/) || [])[1] || 0);
    const size = Number((attrs.match(/font-size="([^"]*)"/) || [])[1] || 16);
    const fill = (attrs.match(/fill="([^"]*)"/) || [])[1] || "#0F172A";
    const capPx = (size * font.tables.os2.sCapHeight) / font.unitsPerEm;
    // getPath places the baseline at y; opentype coordinates are already SVG-down.
    const { glyphs } = layoutWordmark(font, content, size, -0.025);
    const paths = glyphs.map((g) => {
      const d = translatePath(g.d, x, y);
      return `  <path d="${d}" fill="${fill}" fill-rule="evenodd"/>`;
    }).join("\n");
    svg = svg.replace(m[0], paths);
  }
  if (/<text\b/.test(svg)) { console.error("outline-text: <text> elements remain after outlining"); process.exit(2); }
  await writeFile(outPath, svg);
  console.log(`outline-text: ${texts.length} <text> element(s) outlined via opentype.js -> ${outPath}`);
  process.exit(0);
}

// --- mode: --lockup ---
if (has("--lockup")) {
  const name = applyCase(opt("--name"), opt("--case")), markFile = opt("--mark"), variant = opt("--variant", "light");
  const stacked = has("--stacked");
  if (!name || !markFile) { console.error("outline-text --lockup needs --name and --mark"); process.exit(2); }
  const font = await loadFont(fontPath);
  const markSvg = await readFile(resolve(markFile), "utf-8");
  const markInner = innerContent(markSvg);
  // Fit the mark by its SAFE ZONE, not its ink bbox. svgBBox only sees
  // path point coordinates, so for arc-defined shapes (the crescent)
  // it returns a degenerate bbox and the mark lands mis-scaled and
  // off-centre. The safe zone is 62.5% of the viewBox, offset 18.75%.
  const vb = viewBoxOf(markSvg);
  if (!vb || vb[0] !== 0 || vb[1] !== 0 || (vb[2] !== 100 && vb[2] !== 512) || vb[2] !== vb[3]) {
    console.error(`outline-text: mark viewBox must be 0 0 100 100 or 0 0 512 512, got: ${vb ? vb.join(" ") : "none"}`);
    process.exit(2);
  }
  const S = vb[2], SAFE = S * 0.625, OFF = S * 0.1875;
  const s = 48 / SAFE;
  // Horizontal: box at (16,8). Stacked: box centred at the top (y=16).
  const placeMark = (boxX, boxY) => scaleFragment(markInner, s, s, boxX - OFF * s, boxY - OFF * s);
  const cap = stacked ? 24 : 48 / 1.618;
  const gap = stacked ? 12 : 0.35 * 48;
  const custom = parseCustomise(opt("--customise"), name);
  const tracking = Number(opt("--tracking", "-0.025"));
  const { glyphs, width } = wordmarkPaths(font, name, cap, tracking, custom);
  const fill = WM_FILL[variant] || WM_FILL.light;
  // Canvas width from INK, not advance: the last glyph's right side
  // bearing is dead space, and the margin-balance gate measures ink.
  // The mark's ink left edge (in lockup coordinates) sets the target
  // right margin, so left and right margins match.
  const wmInk = inkBBox(glyphs.map((g) => `d="${g.d}"`).join(" ")) || { minX: 0, maxX: width };
  const markInk = inkBBox(markInner) || { minX: OFF, maxX: OFF + SAFE };
  const markLeft = 16 + (markInk.minX - OFF) * s; // mark ink left edge (horizontal box at x=16)
  let W, H, wmX0, baselineY, label;
  if (stacked) {
    const inkW = wmInk.maxX - wmInk.minX;
    W = Math.ceil(Math.max(48, inkW) + 32);
    H = 116;
    wmX0 = (W - inkW) / 2 - wmInk.minX; // wordmark ink centred
    baselineY = 100; // 16 pad + 48 mark + 12 gap + 24 cap -> baseline at 100
    label = "stacked";
  } else {
    W = Math.ceil(16 + 48 + gap + wmInk.maxX + markLeft);
    H = 64;
    wmX0 = 16 + 48 + gap; // 80.8
    baselineY = 32 + cap / 2; // cap centred on the mark's centre (32)
    label = "horizontal";
  }
  const wmPaths = glyphs.map((g) => {
    const d = translatePath(g.d, wmX0, baselineY);
    return `  <path d="${d}" fill="${g.fillOverride || fill}" fill-rule="evenodd"/>`;
  }).join("\n");
  const markPlaced = stacked ? placeMark((W - 48) / 2, 16) : placeMark(16, 8);
  const lockup = svgDoc(`0 0 ${W} ${H}`, `${name} ${label} lockup, ${variant} variant`,
    `${markPlaced}\n${wmPaths}`);
  await writeFile(outPath, lockup);
  console.log(`outline-text: ${label} lockup "${name}" (${variant}) -> ${outPath} (viewBox 0 0 ${W} ${H}, cap ${cap.toFixed(2)}, font ${fontPath.split("/").pop()})`);
  process.exit(0);
}

// --- mode: --compact (derive square symbol from a wordmark letter) ---
if (opt("--compact")) {
  const ch = opt("--compact").slice(0, 1);
  const font = await loadFont(fontPath);
  const cap = 62;
  const custom = parseCustomise(opt("--customise"), ch);
  const { glyphs } = wordmarkPaths(font, ch, cap, 0, custom);
  const d0 = glyphs[0].d;
  const bb = inkBBox(`d="${d0}"`);
  if (!bb) { console.error("outline-text: compact glyph has no ink"); process.exit(2); }
  const w = bb.maxX - bb.minX, h = bb.maxY - bb.minY;
  const s = 62 / Math.max(w, h);
  const tx = 50 - ((bb.minX + bb.maxX) / 2) * s, ty = 50 - ((bb.minY + bb.maxY) / 2) * s;
  const placed = scaleFragment(`<path d="${d0}"/>`, s, s, tx, ty);
  const d = (placed.match(/d="([^"]*)"/) || [])[1];
  const fill = opt("--fill", "#0F172A");
  // Optical weight increase for small sizes: same-fill stroke.
  const inner = `  <path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="2.5" stroke-linejoin="round" fill-rule="evenodd"/>`;
  await writeFile(outPath, svgDoc("0 0 100 100", `compact symbol ${ch}`, inner));
  console.log(`outline-text: compact "${ch}" -> ${outPath} (span 19..81, optical weight +2.5u stroke)`);
  process.exit(0);
}

console.error("outline-text: no mode given (use --text, --in, --lockup, or --compact). See the header for usage.");
process.exit(2);
