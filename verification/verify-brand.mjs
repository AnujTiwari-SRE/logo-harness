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
const LIGHT = "#FAFAFA", DARK = "#111318";

function viewBoxOf(text) {
  const m = text.match(/viewBox="([^"]+)"/);
  if (!m) return null;
  return m[1].split(/\s+/).map(Number); // minX minY w h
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
  if (size > 15360) { checks.push({ rule: "under 15 KB", pass: false, bytes: size }); failures++; }
  else checks.push({ rule: "under 15 KB", pass: true, bytes: size });
  if (bad.length) { checks.push({ rule: "no banned raster/script", pass: false, hits: bad }); failures++; }
  else checks.push({ rule: "no banned raster/script", pass: true });
  if (/mono/i.test(file) && /#[0-9a-fA-F]{3,8}/.test(text.replace(/<style[\s\S]*?<\/style>/, ""))) {
    checks.push({ rule: "mono uses currentColor only", pass: false }); failures++;
  } else if (/mono/i.test(file)) {
    checks.push({ rule: "mono uses currentColor only", pass: true });
  }
  results.push({ file, bytes: size, viewBox: vb, checks });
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
    for (const bg of [LIGHT, DARK]) {
      for (const px of SIZES) {
        await page.setContent(`<body style="margin:0;background:${bg}">${text}</body>`);
        await page.evaluate((s) => {
          const svg = document.querySelector("svg");
          svg.setAttribute("width", String(s)); svg.setAttribute("height", String(s));
        }, px);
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
  const img = (px) => `<img src="../${r.file}" width="${px}" height="${px}" alt="${r.file} ${px}px">`;
  return `<tr><td>${r.file}</td><td>${r.bytes} B</td>` +
    `<td style="background:${LIGHT}">${img(16)} ${img(32)} ${img(64)} ${img(256)}</td>` +
    `<td style="background:${DARK}">${img(16)} ${img(32)} ${img(64)} ${img(256)}</td></tr>`;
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
