#!/usr/bin/env node
// optimize-svg.mjs — zero-dependency Node SVG cleaner.
// Strips <metadata>, comments, and empty <g> groups, and rounds
// path/attribute decimals to 2 places. Preserves <title>, <style>,
// viewBox, and var(--*) tokens. Usage:
//   node scripts/optimize-svg.mjs <dir-or-file> [<dir-or-file>...]
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { join, extname } from "node:path";

function roundDecimals(text) {
  // Round any number with 3+ decimal places to 2 places.
  return text.replace(/-?\d+\.\d{3,}/g, (m) => {
    const n = Number(m);
    return String(Math.round(n * 100) / 100);
  });
}
function clean(text) {
  let out = text;
  out = out.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
  out = out.replace(/<!--[\s\S]*?-->/g, "");
  // Empty <g> groups (no content, or only whitespace).
  let prev = "";
  while (prev !== out) { prev = out; out = out.replace(/<g[^>]*>\s*<\/g>/gi, ""); }
  out = roundDecimals(out);
  // Collapse 3+ blank lines.
  out = out.replace(/\n{3,}/g, "\n\n");
  return out;
}
async function collect(targets) {
  const files = [];
  for (const t of targets) {
    const s = await stat(t);
    if (s.isDirectory()) {
      const entries = await readdir(t, { withFileTypes: true });
      for (const e of entries) {
        if (e.isDirectory()) files.push(...await collect([join(t, e.name)]));
        else if (extname(e.name) === ".svg") files.push(join(t, e.name));
      }
    } else if (extname(t) === ".svg") files.push(t);
  }
  return files;
}
const targets = process.argv.slice(2);
if (targets.length === 0) { console.error("usage: node scripts/optimize-svg.mjs <dir-or-file> [...]"); process.exit(2); }
const files = await collect(targets);
let changed = 0;
for (const f of files) {
  const before = await readFile(f, "utf8");
  const after = clean(before);
  if (after !== before) { await writeFile(f, after); changed++; }
}
console.log(`optimize-svg: ${files.length} SVGs scanned, ${changed} changed`);
