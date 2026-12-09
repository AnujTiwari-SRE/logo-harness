#!/usr/bin/env node
// export-icon-bundle.mjs — build the complete 2026 deliverable bundle
// from a master mark.svg + brand background token.
//
// Outputs (into --out):
//   mark.svg, mark-mono.svg, lockup-horizontal.svg (+ -dark),
//   lockup-stacked.svg (+ -dark), favicon.svg, favicon-16.png,
//   favicon-32.png, android-foreground.svg, android-background.svg,
//   android-monochrome.svg, ios-appstore-1024.png, proof-sheet.html,
//   bundle.json
// Lockup ratios follow references/vector-geometry-and-optical-rules.md:
// horizontal mark : cap-height = 1.618 : 1, stacked = 2.0 : 1.
// Wordmark paths come from scripts/wordmark.py (pure-<path> letterforms).
// PNGs need resvg (PATH or ~/.local/bin/resvg, see scripts/install-resvg.sh);
// without it the SVGs are still written and the proof sheet falls back to
// inline SVG with a warning banner.
//
// Usage: node scripts/export-icon-bundle.mjs --mark <mark.svg>
//        --name <Brand> --bg <hex|oklch(...)> --out <dir>
//        [--mono <mark-mono.svg>] [--variant light|dark|mono]
//        [--primary-dark <hex>]
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");

const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const markPath = opt("--mark"), name = opt("--name"), bgRaw = opt("--bg");
const outDir = opt("--out"), monoPath = opt("--mono");
const variant = opt("--variant", "light");
const primaryDarkRaw = opt("--primary-dark");
if (!markPath || !name || !bgRaw || !outDir) {
  console.error("usage: node scripts/export-icon-bundle.mjs --mark <mark.svg> --name <Brand> --bg <hex|oklch(...)> --out <dir> [--mono <mark-mono.svg>] [--variant light|dark|mono] [--primary-dark <hex>]");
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
  return m ? m[1].trim() : svg;
}
function viewBoxOf(svg) {
  const m = svg.match(/viewBox="([^"]+)"/);
  if (!m) return null;
  return m[1].split(/[\s,]+/).map(Number);
}
// Max endpoint-x over all path data (tokeniser tracks the current point).
function maxPathX(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  const arity = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  let cmd = null, cx = 0, cy = 0, i = 0, best = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if (/[A-Za-z]/.test(t)) { cmd = t; i++; continue; }
    const up = cmd ? cmd.toUpperCase() : "L";
    const a = arity[up] || 2, rel = cmd && cmd === cmd.toLowerCase();
    const nums = [];
    for (let k = 0; k < a && i < tokens.length && !/[A-Za-z]/.test(tokens[i]); k++) nums.push(Number(tokens[i++]));
    if (nums.length < a) break;
    if (up === "H") { cx = rel ? cx + nums[0] : nums[0]; }
    else if (up === "V") { /* x unchanged */ }
    else if (up === "A") { cx = rel ? cx + nums[5] : nums[5]; cy = rel ? cy + nums[6] : nums[6]; }
    else { cx = rel ? cx + nums[nums.length - 2] : nums[nums.length - 2]; cy = rel ? cy + nums[nums.length - 1] : nums[nums.length - 1]; }
    if (cx > best) best = cx;
    if (up === "M" && nums.length >= 2 && i < tokens.length && !/[A-Za-z]/.test(tokens[i])) cmd = rel ? "l" : "L";
  }
  return best;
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

// 1. mark + mono
await writeFile(join(outDir, "mark.svg"), markSvg);
await writeFile(join(outDir, "mark-mono.svg"), monoSvg);

// 2. wordmark paths via scripts/wordmark.py (light variant; dark differs only in stroke colour)
const tmpWm = join(outDir, ".wordmark-tmp.svg");
await run("python3", [join(ROOT, "scripts/wordmark.py"), "--name", name, "--variant", "light", "--out", tmpWm]).catch((e) => { throw new Error("wordmark.py failed: " + e.message); });
const wmSvg = await readFile(tmpWm, "utf-8");
const wmPaths = [...wmSvg.matchAll(/<path\b[^>]*\/>/g)].map((m) => m[0]);
let wmMaxX = 0;
for (const p of wmPaths) { const d = p.match(/d="([^"]*)"/); if (d) wmMaxX = Math.max(wmMaxX, maxPathX(d[1])); }
const WM_STROKE = 3.4, WM_CAP = 26, WM_X0 = 78;
const wmStrokeFor = (v) => (v === "dark" ? "#F8FAFC" : v === "mono" ? "currentColor" : "#0F172A");
const wmPathsFor = (v) => wmPaths.map((p) => p.replace(/stroke="[^"]*"/, `stroke="${wmStrokeFor(v)}"`)).join("\n  ");
await import("node:fs/promises").then((m) => m.rm(tmpWm, { force: true }).catch(() => {}));

// 3. horizontal lockup — mark 48 high, cap = 48/1.618
const H_CAP = 48 / 1.618, H_SCALE = H_CAP / WM_CAP;
const hMaxX = WM_X0 + (wmMaxX - WM_X0) * H_SCALE;
const hW = Math.round(hMaxX + (WM_STROKE * H_SCALE) / 2 + 16);
const markPlace = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${(size / SAFE).toFixed(4)}) translate(${-OFF} ${-OFF})">${inner}</g>`;
for (const v of ["light", "dark"]) {
  const lockup = svgDoc(`0 0 ${hW} 64`, `${name} horizontal lockup, ${v} variant`,
    `${markPlace(16, 8, 48)}\n  <g transform="translate(78 32) scale(${H_SCALE.toFixed(4)}) translate(-78 -32)">\n  ${wmPathsFor(v)}\n  </g>`);
  await writeFile(join(outDir, v === "light" ? "lockup-horizontal.svg" : "lockup-horizontal-dark.svg"), lockup);
}
// 4. stacked lockup — mark 48 high, cap = 48/2.0
const S_CAP = 48 / 2.0, S_SCALE = S_CAP / WM_CAP;
const sWmW = (wmMaxX - WM_X0) * S_SCALE + WM_STROKE * S_SCALE;
const sW = Math.round(Math.max(48, sWmW) + 32);
const sH = 116; // 16 pad + 48 mark + 12 gap + 24 cap + 16 pad
const sX0 = (sW - sWmW) / 2;
for (const v of ["light", "dark"]) {
  const lockup = svgDoc(`0 0 ${sW} ${sH}`, `${name} stacked lockup, ${v} variant`,
    `${markPlace((sW - 48) / 2, 16, 48)}\n  <g transform="translate(${sX0.toFixed(2)} 100) scale(${S_SCALE.toFixed(4)}) translate(-78 -45)">\n  ${wmPathsFor(v)}\n  </g>`);
  await writeFile(join(outDir, v === "light" ? "lockup-stacked.svg" : "lockup-stacked-dark.svg"), lockup);
}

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

// 7. PNGs via resvg
let pngs = 0;
if (resvgBin) {
  const lightFav = favicon.replace(/class="f"/g, `fill="${primaryHex}"`).replace(/<style>[\s\S]*?<\/style>\n  /, "");
  await writeFile(join(outDir, ".favicon-light-tmp.svg"), lightFav);
  await resvg(resvgBin, join(outDir, ".favicon-light-tmp.svg"), join(outDir, "favicon-16.png"), ["-w", "16", "-h", "16"]);
  await resvg(resvgBin, join(outDir, ".favicon-light-tmp.svg"), join(outDir, "favicon-32.png"), ["-w", "32", "-h", "32"]);
  await resvg(resvgBin, markPath, join(outDir, "mark-64.png"), ["-w", "64", "-h", "64"]);
  await resvg(resvgBin, markPath, join(outDir, "mark-256.png"), ["-w", "256", "-h", "256"]);
  await resvg(resvgBin, markPath, join(outDir, "ios-appstore-1024.png"), ["-w", "1024", "-h", "1024", "--background", bg]);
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
<h2>iOS App Store master (1024, opaque)</h2><div class="row light"><img src="ios-appstore-1024.png" width="256" height="256" alt=""></div>
</body></html>
`;
await writeFile(join(outDir, "proof-sheet.html"), sheet);

const files = ["mark.svg", "mark-mono.svg", "lockup-horizontal.svg", "lockup-horizontal-dark.svg", "lockup-stacked.svg", "lockup-stacked-dark.svg", "favicon.svg", "favicon-16.png", "favicon-32.png", "android-foreground.svg", "android-background.svg", "android-monochrome.svg", "ios-appstore-1024.png", "mark-64.png", "mark-256.png", "proof-sheet.html"];
await writeFile(join(outDir, "bundle.json"), JSON.stringify({ name, bg, primary: primaryHex, primaryDark, resvg: !!resvgBin, files }, null, 2) + "\n");
console.log(`export-icon-bundle: ${name} -> ${outDir} (${files.length} files, ${pngs} PNGs via ${resvgBin || "no rasteriser"})`);
console.log(`  horizontal lockup: mark 48 : cap ${H_CAP.toFixed(2)} = 1.618:1, W=${hW}; stacked: mark 48 : cap ${S_CAP} = 2.0:1, ${sW}x${sH}`);
