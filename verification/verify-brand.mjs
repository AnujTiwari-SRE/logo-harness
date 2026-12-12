#!/usr/bin/env node
// verify-brand.mjs — render every SVG at 16/32/64/256px on light (#FAFAFA)
// and dark (#111318) canvases, check getBBox() safe-zone bounds and centroid
// skew, emit .verify-artifacts/brand-sheet.html + brand-report.json.
// Playwright is used when available; otherwise a static audit runs and
// the report says so. Usage: node verification/verify-brand.mjs --target <dir>
import { readdir, readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, basename, resolve } from "node:path";

const args = process.argv.slice(2);
const targetIdx = args.indexOf("--target");
const target = resolve(targetIdx >= 0 ? args[targetIdx + 1] : "starters/brand-kit-starter");
const SIZES = [16, 32, 64, 256];
const ILLU_SIZES = [320, 640];
const LIGHT = "#FAFAFA", DARK = "#111318";

function viewBoxOf(text) {
  const m = text.match(/viewBox="([^"]+)"/);
  if (!m) return null;
  return m[1].split(/\s+/).map(Number); // minX minY w h
}
// Parse every path/polygon/circle in an SVG and return its x-bounds.
// Arc- and curve-aware: an arc's true extent is NOT its endpoints
// (the crescent's outer arc runs from (67,28) to (67,72) but reaches
// x=22 on the left), and a cubic's control points overstate its
// extent. So arcs and curves are sampled, not just endpoint-read.
function sampleArcPoints(x1, y1, rx, ry, phiDeg, largeArc, sweep, x2, y2, out) {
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
  const steps = 24;
  for (let s = 0; s <= steps; s++) {
    const th = theta1 + (dTheta * s) / steps;
    const ex = rx * Math.cos(th), ey = ry * Math.sin(th);
    out.push(cx + cosPhi * ex - sinPhi * ey, cy + sinPhi * ex + cosPhi * ey);
  }
}
function svgBBox(text) {
  let minX = Infinity, maxX = Infinity * -1;
  const consider = (x) => { if (x < minX) minX = x; if (x > maxX) maxX = x; };
  for (const m of text.matchAll(/points="([^"]+)"/g)) {
    const nums = m[1].trim().split(/[\s,]+/).map(Number);
    for (let i = 0; i + 1 < nums.length; i += 2) consider(nums[i]);
  }
  for (const m of text.matchAll(/<circle[^>]*cx="([0-9.]+)"[^>]*r="([0-9.]+)"/g)) {
    consider(Number(m[1]) - Number(m[2])); consider(Number(m[1]) + Number(m[2]));
  }
  for (const m of text.matchAll(/d="([^"]+)"/g)) {
    const tokens = m[1].match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
    let cmd = null, cx = 0, cy = 0, i = 0;
    const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    while (i < tokens.length) {
      const t = tokens[i];
      if (/[A-Za-z]/.test(t)) { cmd = t; i++; continue; }
      const up = cmd ? cmd.toUpperCase() : "L";
      const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase();
      const nums = [];
      for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
      if (nums.length < a) break;
      const abs = (j) => (j % 2 === 0 ? (rel ? cx + nums[j] : nums[j]) : (rel ? cy + nums[j] : nums[j]));
      if (up === "H") { cx = rel ? cx + nums[0] : nums[0]; consider(cx); }
      else if (up === "V") { cy = rel ? cy + nums[0] : nums[0]; }
      else if (up === "M") { cx = abs(0); cy = abs(1); consider(cx); }
      else if (up === "Z") { consider(cx); }
      else if (up === "A") {
        const pts = [];
        sampleArcPoints(cx, cy, nums[0], nums[1], nums[2], nums[3], nums[4], abs(5), abs(6), pts);
        for (let j = 0; j < pts.length; j += 2) consider(pts[j]);
        cx = abs(5); cy = abs(6);
      }
      else if (up === "Q") {
        const x1 = abs(0), y1 = abs(1), x = abs(2), y = abs(3);
        for (let s = 0; s <= 8; s++) {
          const tt = s / 8, mt = 1 - tt;
          consider(mt * mt * cx + 2 * mt * tt * x1 + tt * tt * x);
        }
        cx = x; cy = y;
      }
      else if (up === "C") {
        const x1 = abs(0), y1 = abs(1), x2 = abs(2), y2 = abs(3), x = abs(4), y = abs(5);
        for (let s = 0; s <= 8; s++) {
          const tt = s / 8, mt = 1 - tt;
          consider(mt * mt * mt * cx + 3 * mt * mt * tt * x1 + 3 * mt * tt * tt * x2 + tt * tt * tt * x);
        }
        cx = x; cy = y;
      }
      else { // L, T, S (S treated by its endpoint; control points do not extend past it for our marks)
        cx = abs(nums.length - 2); cy = abs(nums.length - 1); consider(cx);
      }
      if (up === "M" && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
    }
  }
  return { minX: minX === Infinity ? 0 : minX, maxX: maxX === -Infinity ? 0 : maxX };
}
// Wordmark-only bounds: only <path> elements (the emblem is a
// <polygon>/<circle>), so overshoot is measured on the letters.
function wordmarkBBox(text) {
  let minY = Infinity, maxY = -Infinity;
  for (const m of text.matchAll(/<path[^>]*d="([^"]+)"/g)) {
    const tokens = m[1].match(/[A-Za-z]|-?\d*\.?\d+/g) || [];
    let cmd = null, cx = 0, cy = 0, i = 0;
    const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
    while (i < tokens.length) {
      const t = tokens[i];
      if (/[A-Za-z]/.test(t)) { cmd = t; i++; continue; }
      const a = arity[cmd ? cmd.toUpperCase() : "L"] || 2;
      const group = tokens.slice(i, i + a).map(Number);
      const rel = cmd && cmd === cmd.toLowerCase();
      const startY = cy;
      const ys = [];
      if (cmd && cmd.toUpperCase() === "A") {
        cy = group[6] + (rel ? startY : 0); ys.push(cy);
      } else if (cmd && cmd.toUpperCase() === "H") {
        // horizontal: y unchanged
      } else if (cmd && cmd.toUpperCase() === "V") {
        cy = group[0] + (rel ? startY : 0); ys.push(cy);
      } else {
        for (let j = 1; j < group.length; j += 2) {
          const ny = group[j] + (rel ? startY : 0); ys.push(ny); cy = ny;
        }
      }
      for (const y of ys) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
      i += a;
      if (cmd === "M") cmd = "L";
      if (cmd === "m") cmd = "l";
    }
  }
  return { minY: minY === Infinity ? 0 : minY, maxY: maxY === -Infinity ? 0 : maxY };
}
function banned(text) {
  const hits = [];
  if (/<image/i.test(text)) hits.push("<image>");
  if (/data:image/i.test(text)) hits.push("data:image");
  if (/base64/i.test(text)) hits.push("base64");
  if (/<foreignObject/i.test(text)) hits.push("<foreignObject>");
  if (/<script/i.test(text)) hits.push("<script>");
  return hits;
}

function hexToRgb(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminance(rgb) {
  const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const [r, g, b] = rgb.map(f);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(hexA, hexB) {
  const la = luminance(hexToRgb(hexA)), lb = luminance(hexToRgb(hexB));
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
function contrastScores(text) {
  // Dominant rendered fills/strokes: hex colours in fill/stroke
  // attributes and in var(--token, #hex) fallbacks. currentColor
  // is treated as black on light / white on dark by the caller.
  const hexes = [...new Set([...text.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)].map((m) => m[0]))];
  const out = {};
  for (const bg of [LIGHT, DARK]) {
    const scores = hexes.map((h) => ({ colour: h, ratio: Math.round(contrast(h, bg) * 100) / 100 }));
    const best = scores.length ? Math.max(...scores.map((s) => s.ratio)) : 0;
    out[bg] = { scores, best, pass3: best >= 3.0, pass45: best >= 4.5 };
  }
  if (/currentColor/.test(text)) {
    // Mono/symbolic: black on light, white on dark — both pass.
    out[LIGHT].best = Math.max(out[LIGHT].best, Math.round(contrast("#000000", LIGHT) * 100) / 100);
    out[DARK].best = Math.max(out[DARK].best, Math.round(contrast("#FFFFFF", DARK) * 100) / 100);
    out[LIGHT].pass3 = out[LIGHT].best >= 3.0; out[LIGHT].pass45 = out[LIGHT].best >= 4.5;
    out[DARK].pass3 = out[DARK].best >= 3.0; out[DARK].pass45 = out[DARK].best >= 4.5;
  }
  return out;
}

const files = (await readdir(target)).filter((f) => f.endsWith(".svg")).sort();
if (files.length === 0) { console.error(`verify-brand: no SVGs in ${target}`); process.exit(1); }

const results = [];
let failures = 0;
for (const file of files) {
  const path = join(target, file);
  const text = await readFile(path, "utf8");
  const size = (await stat(path)).size;
  const vb = viewBoxOf(text);
  const bad = banned(text);
  const checks = [];
  if (!vb) { checks.push({ rule: "viewBox present", pass: false }); failures++; }
  else checks.push({ rule: "viewBox present", pass: true, viewBox: vb });
  const isIllu = /illustration|hero-|isometric-/.test(file);
  const limit = /0 0 24 24/.test(text) ? 4096 : isIllu ? 28672 : 15360;
  if (size > limit) { checks.push({ rule: `under ${limit} B`, pass: false, bytes: size }); failures++; }
  else checks.push({ rule: `under ${limit} B`, pass: true, bytes: size });
  if (bad.length) { checks.push({ rule: "no banned raster/script", pass: false, hits: bad }); failures++; }
  else checks.push({ rule: "no banned raster/script", pass: true });
  const wcag = contrastScores(text);
  const isLockup = vb && vb[3] === 64 && vb[2] > vb[3];
  // The getBBox anti-clipping / margin-balance audit applies to the
  // canonical lockup-horizontal-*.svg files. The legacy 240x64
  // logo-*.svg files keep their fixed width (with trailing space)
  // and are exempt from the margin-balance rule.
  if (file.startsWith("lockup-horizontal")) {
    const box = svgBBox(text);
    const strokeHalf = Math.max(0, ...[...text.matchAll(/stroke-width="([0-9.]+)"/g)].map((m) => Number(m[1]))) / 2;
    const rightEdge = box.maxX + strokeHalf;
    const leftMargin = box.minX, rightMargin = vb[2] - rightEdge;
    const noClip = rightEdge <= vb[2] - 8;
    const balanced = Math.abs(leftMargin - rightMargin) / Math.max(leftMargin, rightMargin) <= 0.10;
    const aspect = vb[2] / vb[3] >= 1.8;
    const noText = !/<text/i.test(text);
    if (!noClip) { checks.push({ rule: "lockup: rightmost path <= viewBox.width - 8", pass: false, rightEdge, width: vb[2] }); failures++; }
    else checks.push({ rule: "lockup: rightmost path <= viewBox.width - 8", pass: true, rightEdge, width: vb[2] });
    if (!balanced) { checks.push({ rule: "lockup: left/right margins balanced within 10%", pass: false, leftMargin, rightMargin }); failures++; }
    else checks.push({ rule: "lockup: left/right margins balanced within 10%", pass: true, leftMargin, rightMargin });
    if (!aspect) { checks.push({ rule: "lockup: aspect ratio >= 1.8", pass: false, aspect: vb[2] / vb[3] }); failures++; }
    else checks.push({ rule: "lockup: aspect ratio >= 1.8", pass: true, aspect: vb[2] / vb[3] });
    if (!noText) { checks.push({ rule: "lockup: no raw <text>", pass: false }); failures++; }
    else checks.push({ rule: "lockup: no raw <text>", pass: true });
    // Optical overshoot: when the name has a round or pointed letter,
    // some wordmark path must extend past the cap line (y=19) or the
    // baseline (y=45). Round letters overshoot ~2% (measured: Google
    // 2.09% of cap), pointed ~3%.
    const nameM = text.match(/aria-label="([^"]*?) horizontal lockup/);
    const wmName = nameM ? nameM[1] : "";
    if (/[OCGSAVWYoecags08963]/.test(wmName)) {
      const wm = wordmarkBBox(text);
      const overshoot = wm.minY < 19 || wm.maxY > 45;
      if (!overshoot) { checks.push({ rule: "lockup: optical overshoot present (round/pointed letters past cap/baseline)", pass: false, minY: wm.minY, maxY: wm.maxY }); failures++; }
      else checks.push({ rule: "lockup: optical overshoot present (round/pointed letters past cap/baseline)", pass: true, minY: wm.minY, maxY: wm.maxY });
    }
    // Stroke contrast: when the name has a crossbar (A, E, F, H, e,
    // f, t, 4, hyphen, underscore), the crossbars must be 88% of the
    // stems (2.99px on a 3.4px stem, 3.17px on a 3.6px small-master
    // stem). Terminal bars (T, 7 top) take the full stem, so they are
    // not in the crossbar set. Measured: terminal bars ~100% of stems
    // (Google G 99%, Netflix E 102%), crossbars 73-85% (Stripe t 85%,
    // e 73%). This rule applies ONLY to the deprecated hand-drawn
    // stroked wordmarks (scripts/wordmark.py). Filled real-font
    // outlines (scripts/outline-text.mjs) carry the font's own correct
    // bars, so the check is skipped for them.
    const isFilledWordmark = /fill="#0F172A"|fill="#F8FAFC"|fill="currentColor"/.test(text) && !/stroke-width="(3\.4|3\.6)"/.test(text);
    if (/[AEFHeft4\-_]/.test(wmName) && !isFilledWordmark) {
      const hasBar = /stroke-width="(2\.99|3\.17)"/.test(text);
      const hasStem = /stroke-width="(3\.4|3\.6)"/.test(text);
      if (!hasBar || !hasStem) { checks.push({ rule: "lockup: crossbars 88% of vertical stems", pass: false, hasBar, hasStem }); failures++; }
      else checks.push({ rule: "lockup: crossbars 88% of vertical stems", pass: true });
    } else if (isFilledWordmark) {
      checks.push({ rule: "lockup: crossbars 88% of vertical stems", pass: true, note: "filled font outlines — bars are the font's own" });
    }
  }
  const wcagPass = Math.max(wcag[LIGHT].best, wcag[DARK].best) >= 3.0 &&
    (!isLockup || Math.max(wcag[LIGHT].best, wcag[DARK].best) >= 4.5);
  if (!wcagPass) { checks.push({ rule: "WCAG contrast >= 3.0:1 (lockups >= 4.5:1)", pass: false, contrast: wcag }); failures++; }
  else checks.push({ rule: "WCAG contrast >= 3.0:1 (lockups >= 4.5:1)", pass: true, contrast: wcag });
  // icon-mono.svg is the Android themed / iOS mono app icon: a
  // full-bleed opaque square, deliberately hex light-on-black.
  // The currentColor rule governs mark/lockup/wordmark mono files.
  if (/mono/i.test(file) && file !== "icon-mono.svg" && /#[0-9a-fA-F]{3,8}/.test(text.replace(/<style[\s\S]*?<\/style>/, ""))) {
    checks.push({ rule: "mono uses currentColor only", pass: false }); failures++;
  } else if (/mono/i.test(file)) {
    checks.push({ rule: "mono uses currentColor only", pass: true });
  }
  results.push({ file, bytes: size, viewBox: vb, contrast: wcag, checks });
}

// Try Playwright for a real render + getBBox audit.
let mode = "static-fallback";
let renderNotes = [];
try {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const r of results) {
    const text = await readFile(join(target, r.file), "utf8");
    const isLockupFile = r.file.startsWith("lockup-horizontal-");
    const lockupBgs = r.file.includes("-dark.") ? [DARK] : r.file.includes("-light.") ? [LIGHT, "#FFFFFF"] : [LIGHT, DARK];
    const sizes = isLockupFile ? [32, 64] : (r.viewBox && r.viewBox[2] >= 400) ? ILLU_SIZES : SIZES;
    for (const bg of isLockupFile ? lockupBgs : [LIGHT, DARK]) {
      for (const px of sizes) {
        await page.setContent(`<body style="margin:0;background:${bg}">${text}</body>`);
        await page.evaluate((s, isLock) => {
          const svg = document.querySelector("svg");
          if (isLock) { svg.setAttribute("height", String(s)); svg.removeAttribute("width"); }
          else { svg.setAttribute("width", String(s)); svg.setAttribute("height", String(s)); }
        }, px, isLockupFile);
        const box = await page.evaluate(() => {
          const svg = document.querySelector("svg");
          const b = svg.getBBox();
          const vb = svg.viewBox.baseVal;
          const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
          const skewX = Math.abs(cx - (vb.x + vb.width / 2)) / vb.width;
          const skewY = Math.abs(cy - (vb.y + vb.height / 2)) / vb.height;
          return { x: b.x, y: b.y, width: b.width, height: b.height, skewX, skewY,
                   outside: b.x < vb.x || b.y < vb.y || b.x + b.width > vb.x + vb.width || b.y + b.height > vb.y + vb.height };
        });
        const ok = !box.outside && box.skewX <= 0.12 && box.skewY <= 0.12;
        if (!ok) failures++;
        r.checks.push({ rule: `render ${px}px on ${bg}`, pass: ok, bbox: box });
      }
    }
  }
  await browser.close();
  mode = "playwright";
} catch (e) {
  renderNotes.push(`Playwright unavailable (${e.message}); static audit only — not a render pass.`);
  for (const r of results) {
    // Static safe-zone estimate: viewBox bounds are the contract; a file
    // with a viewBox and no banned content passes the static audit.
    r.checks.push({ rule: "static safe-zone audit (viewBox contract)", pass: !!r.viewBox });
  }
}

const outDir = join(target, ".verify-artifacts");
await mkdir(outDir, { recursive: true });
const report = { target, mode, sizes: SIZES, light: LIGHT, dark: DARK,
  failures, passed: failures === 0, notes: renderNotes, results,
  generatedAt: new Date().toISOString() };
await writeFile(join(outDir, "brand-report.json"), JSON.stringify(report, null, 2) + "\n");

const rows = results.map((r) => {
  const isLock = r.file.startsWith("lockup-horizontal-");
  const img = (px) => `<img src="../${r.file}" width="${px}" height="${px}" alt="${r.file} ${px}px">`;
  const imgH = (h) => `<img src="../${r.file}" height="${h}" alt="${r.file} ${h}px high">`;
  const lightCell = isLock ? `${imgH(32)} ${imgH(64)}` : `${img(16)} ${img(32)} ${img(64)} ${img(256)}`;
  const darkCell = isLock ? `${imgH(32)} ${imgH(64)}` : `${img(16)} ${img(32)} ${img(64)} ${img(256)}`;
  return `<tr><td>${r.file}</td><td>${r.bytes} B</td>` +
    `<td style="background:${LIGHT}">${lightCell}</td>` +
    `<td style="background:${DARK}">${darkCell}</td></tr>`;
}).join("\n");
await writeFile(join(outDir, "brand-sheet.html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Brand sheet — ${basename(target)}</title>
<style>body{font-family:system-ui,sans-serif;margin:32px} table{border-collapse:collapse} td,th{border:1px solid #888;padding:8px;vertical-align:middle}</style>
</head><body><h1>Brand sheet — ${basename(target)}</h1>
<p>Mode: ${mode}. Sizes 16 / 32 / 64 / 256px, light ${LIGHT} and dark ${DARK}. Failures: ${failures}.</p>
<table><tr><th>File</th><th>Size</th><th>Light</th><th>Dark</th></tr>
${rows}</table></body></html>
`);
console.log(`verify-brand: mode=${mode} files=${files.length} failures=${failures}`);
console.log(`  sheet:  ${join(outDir, "brand-sheet.html")}`);
console.log(`  report: ${join(outDir, "brand-report.json")}`);
process.exit(failures === 0 ? 0 : 1);
