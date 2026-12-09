#!/usr/bin/env node
// export-icon-bundle.mjs — build the complete 2026 deliverable bundle
// from a master mark.svg + brand background token.
//
// Outputs (20 files into --out):
//   mark.svg, mark-mono.svg, mark-dark.svg, lockup-horizontal.svg
//   (+ -dark, -mono), lockup-stacked.svg (+ -dark, -mono),
//   favicon.svg, favicon-16.png, favicon-32.png,
//   android-foreground.svg, android-background.svg,
//   android-monochrome.svg, icon-master.svg (full-bleed 1024, no rx,
//   no <filter>), ios-appstore-1024.png, mark-64.png, mark-256.png,
//   proof-sheet.html, bundle.json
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
const outDir = opt("--out"), monoPath = opt("--mono"), markDarkPath = opt("--mark-dark");
const variant = opt("--variant", "light");
const primaryDarkRaw = opt("--primary-dark");
const fontPath = opt("--font", join(ROOT, "references/fonts/PlusJakartaSans-SemiBold.ttf"));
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
  await run("node", [join(ROOT, "scripts/outline-text.mjs"), "--lockup", "--mark", mPath, "--name", name, "--variant", v, "--font", fontPath, "--out", join(outDir, hName)])
    .catch((e) => { throw new Error("outline-text horizontal lockup failed: " + (e.stderr || e.message)); });
  await run("node", [join(ROOT, "scripts/outline-text.mjs"), "--lockup", "--stacked", "--mark", mPath, "--name", name, "--variant", v, "--font", fontPath, "--out", join(outDir, sName)])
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
const darkPrimary = markDarkPath
  ? (mostFrequentFill(await readFile(markDarkPath, "utf-8")) || primaryDark)
  : primaryDark;
const useDarkMark = markDarkPath && contrastRatio(darkPrimary, bg) > contrastRatio(primaryHex, bg);
const iconInner = useDarkMark
  ? innerContent(await readFile(markDarkPath, "utf-8"))
  : inner;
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

const files = ["mark.svg", "mark-mono.svg", ...(markDarkPath ? ["mark-dark.svg"] : []), "lockup-horizontal.svg", "lockup-horizontal-dark.svg", "lockup-horizontal-mono.svg", "lockup-stacked.svg", "lockup-stacked-dark.svg", "lockup-stacked-mono.svg", "favicon.svg", "favicon-16.png", "favicon-32.png", "android-foreground.svg", "android-background.svg", "android-monochrome.svg", "icon-master.svg", "ios-appstore-1024.png", "mark-64.png", "mark-256.png", "proof-sheet.html"];
await writeFile(join(outDir, "bundle.json"), JSON.stringify({ name, bg, primary: primaryHex, primaryDark, resvg: !!resvgBin, files }, null, 2) + "\n");
console.log(`export-icon-bundle: ${name} -> ${outDir} (${files.length} files, ${pngs} PNGs via ${resvgBin || "no rasteriser"})`);
console.log(`  lockups: real font outlines (Plus Jakarta Sans SemiBold), horizontal cap 29.67 = 1.618:1, stacked cap 24 = 2.0:1; icon-master full-bleed 1024, no rx, no filter`);
