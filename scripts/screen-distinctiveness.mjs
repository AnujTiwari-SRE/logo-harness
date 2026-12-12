#!/usr/bin/env node
// screen-distinctiveness.mjs — local silhouette-similarity screening
// (research §5/§7.6: distinctiveness is checked, not hoped for).
//
// Computes a 16x16 silhouette hash of a mark (rendered at 64px via
// resvg, alpha mask downsampled to 16x16 occupancy bits), plus ink
// density and aspect, and compares Hamming distance against the local
// corpus (references/logo-corpus/corpus.json) and any competitor SVGs
// in a directory. Distance <= 40/256 bits: "too close — knockout
// risk". <= 70: "review". Exit 1 if any too-close hit, else 0.
//
// This is LOCAL similarity only. It is not a trademark search and
// never claims trademark clearance: the live knockout search (WIPO
// Global Brand Database / USPTO Trademark Search / EUIPO eSearch
// plus / Logobook) is EXTERNAL and must be done by a human before
// finalising. The checklist printed at the end says so, every run.
//
// Usage:
//   node scripts/screen-distinctiveness.mjs --mark <mark.svg>
//     [--competitors <dir>] [--category <name>]
//     [--corpus references/logo-corpus/corpus.json]
//     [--concept "<concept sentence>"]
//   node scripts/screen-distinctiveness.mjs --mark <mark.svg> --emit-json
//     prints {hash, inkDensity, aspect} for adding the mark to the corpus.
import { readFile, readdir, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join, resolve, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { inflateSync } from "node:zlib";

const run = promisify(execFile);
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const markPath = opt("--mark");
if (!markPath) {
  console.error("usage: node scripts/screen-distinctiveness.mjs --mark <mark.svg> [--competitors <dir>] [--category <name>] [--corpus <corpus.json>] [--concept \"<concept sentence>\"] [--emit-json]");
  process.exit(2);
}
const competitorsDir = opt("--competitors");
const category = (opt("--category") || "").trim().toLowerCase();
const concept = opt("--concept");
const corpusPath = resolve(opt("--corpus", join(ROOT, "references/logo-corpus/corpus.json")));
const emitJson = args.includes("--emit-json");

// Category clichés: the stock shapes a category reaches for first.
// A bare cliché is not ownable; it needs an ownable combination
// (two nouns / one metaphor, negative space, custom letterform).
const CLICHES = ["leaf", "swoosh", "mountain", "coffee-cup", "house-roof", "gear", "chat-bubble", "pin", "checkmark", "hexagon", "aperture", "rocket", "handshake", "globe", "lightning"];
const CATEGORY_CLICHES = {
  coffee: ["coffee-cup", "leaf"],
  cafe: ["coffee-cup", "leaf"],
  eco: ["leaf", "globe", "mountain"],
  green: ["leaf", "globe"],
  sustainability: ["leaf", "globe", "mountain"],
  fitness: ["lightning", "swoosh", "mountain"],
  gym: ["lightning", "swoosh"],
  sport: ["swoosh", "lightning"],
  tech: ["hexagon", "aperture", "gear", "lightning", "rocket"],
  software: ["hexagon", "gear", "aperture", "checkmark"],
  devtool: ["gear", "hexagon", "aperture"],
  ai: ["hexagon", "aperture", "rocket", "gear"],
  "real-estate": ["house-roof", "pin"],
  realestate: ["house-roof", "pin"],
  housing: ["house-roof", "pin"],
  chat: ["chat-bubble"],
  messaging: ["chat-bubble"],
  social: ["chat-bubble", "handshake"],
  delivery: ["pin", "rocket", "swoosh"],
  logistics: ["pin", "globe", "swoosh", "gear"],
  travel: ["pin", "globe", "mountain"],
  finance: ["checkmark", "hexagon", "globe"],
  fintech: ["checkmark", "hexagon", "lightning"],
  security: ["checkmark", "hexagon", "gear"],
  health: ["leaf", "checkmark", "handshake"],
  food: ["coffee-cup", "leaf"],
  energy: ["lightning", "leaf", "globe"],
  education: ["rocket", "checkmark", "globe"],
  community: ["handshake", "chat-bubble", "globe"],
  photography: ["aperture", "mountain"],
  camera: ["aperture"],
  outdoor: ["mountain", "leaf", "pin"],
  construction: ["house-roof", "gear", "hexagon"],
};

// --- PNG reader (8-bit, colour types 2 RGB / 6 RGBA, non-interlaced) ---
// Same dependency-free reader as verification/verify-logo.mjs.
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
async function findResvg() {
  for (const c of ["resvg", join(process.env.HOME || "~", ".local/bin/resvg")]) {
    try { await run(process.platform === "win32" ? "where" : "which", [c]); return c; } catch { /* next */ }
  }
  return null;
}
const resvgBin = await findResvg();
if (!resvgBin) { console.error("screen-distinctiveness: resvg not found (install with bash scripts/install-resvg.sh)"); process.exit(2); }

// Silhouette hash: render at 64x64, take the alpha mask, crop to the
// ink bbox, then downsample the crop to 16x16 occupancy bits (a cell
// is 1 when its area-weighted alpha coverage is at least half). The
// crop normalises padding/scale so the same shape in a differently
// padded file hashes the same; aspect is reported separately because
// the square crop stretches it away. Without the crop, marks spanning
// 19..81 waste the border cells and distinct reference marks land
// 28-60 bits apart — inside the too-close band. With it they land
// 72-174 bits apart (calibrated 2026-12-12 on the gold-standard
// marks), so <= 40 means genuinely near-identical. 256 bits, stored
// as 64 hex chars, row-major, MSB first within each nibble.
async function silhouette(svgPath) {
  const out = join(tmpdir(), `screen-distinctiveness-${basename(svgPath, ".svg")}-${process.pid}-${Math.random().toString(36).slice(2, 8)}.png`);
  await run(resvgBin, ["-w", "64", "-h", "64", svgPath, out]);
  const img = readPng(await readFile(out));
  await rm(out, { force: true }).catch(() => {});
  const alpha = new Float64Array(64 * 64);
  let ink = 0, minX = 64, minY = 64, maxX = -1, maxY = -1;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const a = img.px[(y * 64 + x) * 4 + 3] / 255;
    alpha[y * 64 + x] = a;
    ink += a;
    if (a > 0.5) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  }
  const bboxW = maxX >= 0 ? maxX - minX + 1 : 0;
  const bboxH = maxY >= 0 ? maxY - minY + 1 : 0;
  let hash = "";
  for (let cy = 0; cy < 16; cy++) for (let cx = 0; cx < 16; cx += 4) {
    let nibble = 0;
    for (let k = 0; k < 4; k++) {
      // Area-weighted alpha coverage of this cell over the ink crop.
      const x0 = minX + ((cx + k) * bboxW) / 16, x1 = minX + ((cx + k + 1) * bboxW) / 16;
      const y0 = minY + (cy * bboxH) / 16, y1 = minY + ((cy + 1) * bboxH) / 16;
      let s = 0, tot = 0;
      for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
        const wy = Math.min(y1, y + 1) - Math.max(y0, y);
        for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
          const wx = Math.min(x1, x + 1) - Math.max(x0, x);
          s += alpha[y * 64 + x] * wx * wy;
          tot += wx * wy;
        }
      }
      if (tot > 0 && s / tot >= 0.5) nibble |= 1 << (3 - k);
    }
    hash += nibble.toString(16);
  }
  return {
    hash,
    inkDensity: Number((ink / (64 * 64)).toFixed(4)),
    aspect: bboxH ? Number((bboxW / bboxH).toFixed(3)) : null,
    coverage: ink / (64 * 64),
  };
}
function hamming(hashA, hashB) {
  if (!/^[0-9a-f]{64}$/i.test(hashA || "") || !/^[0-9a-f]{64}$/i.test(hashB || "")) return null;
  let d = 0;
  for (let i = 0; i < 64; i++) {
    let x = parseInt(hashA[i], 16) ^ parseInt(hashB[i], 16);
    while (x) { d += x & 1; x >>= 1; }
  }
  return d;
}

let mark;
try {
  mark = await silhouette(resolve(markPath));
} catch (e) {
  console.error(`screen-distinctiveness: cannot render ${markPath} (${e.message})`);
  process.exit(2);
}
if (emitJson) {
  console.log(JSON.stringify({ hash: mark.hash, inkDensity: mark.inkDensity, aspect: mark.aspect }, null, 2));
  process.exit(0);
}

console.log(`screen-distinctiveness: ${markPath}`);
console.log(`  silhouette hash (16x16): ${mark.hash}`);
console.log(`  ink density ${mark.inkDensity}, aspect ${mark.aspect}`);
if (mark.coverage > 0.95) console.log("  WARNING: mark covers >95% of the canvas — this looks like a background/icon-master file, not a bare mark; hash the mono mark instead.");

const comparisons = [];
// Corpus
let corpus = null;
try {
  const parsed = JSON.parse(await readFile(corpusPath, "utf-8"));
  corpus = Array.isArray(parsed) ? parsed : parsed.entries;
} catch { /* reported below */ }
if (!Array.isArray(corpus)) {
  console.log(`  corpus: none loaded from ${corpusPath} (missing or invalid — local screening is corpus-blind until it exists)`);
} else {
  for (const entry of corpus) {
    const d = hamming(mark.hash, entry.hash);
    if (d === null) { console.log(`  corpus entry "${entry.name || "?"}": invalid hash, skipped`); continue; }
    comparisons.push({ source: "corpus", name: entry.name || "(unnamed)", category: entry.category || "", tags: entry.tags || [], distance: d });
  }
}
// Competitors
if (competitorsDir) {
  let files = [];
  try { files = (await readdir(resolve(competitorsDir))).filter((f) => f.endsWith(".svg")).sort(); }
  catch (e) { console.error(`screen-distinctiveness: cannot read competitors dir ${competitorsDir} (${e.message})`); process.exit(2); }
  for (const f of files) {
    const p = join(resolve(competitorsDir), f);
    if (p === resolve(markPath)) { console.log(`  competitors: skipping ${f} (it is the mark itself)`); continue; }
    try {
      const s = await silhouette(p);
      comparisons.push({ source: "competitor", name: f, category: "", tags: [], distance: hamming(mark.hash, s.hash) });
    } catch (e) {
      console.log(`  competitor ${f}: cannot render (${e.message}), skipped`);
    }
  }
}

comparisons.sort((a, b) => a.distance - b.distance);
let tooClose = 0, review = 0;
if (!comparisons.length) console.log("  no comparisons (empty corpus, no competitors) — nothing screened against.");
for (const c of comparisons) {
  const verdict = c.distance <= 40 ? "TOO CLOSE — knockout risk" : c.distance <= 70 ? "review" : "clear (locally)";
  if (c.distance <= 40) tooClose++;
  else if (c.distance <= 70) review++;
  const meta = [c.category, c.tags.length ? `tags: ${c.tags.join(", ")}` : ""].filter(Boolean).join("; ");
  console.log(`  [${c.source}] ${c.name}: Hamming ${c.distance}/256 — ${verdict}${meta ? ` (${meta})` : ""}`);
}

// Category cliché check (warn only — this script cannot see semantics)
console.log("");
if (category) {
  const known = CATEGORY_CLICHES[category];
  if (known) {
    console.log(`category "${category}" clichés to avoid as a bare mark: ${known.join(", ")}`);
    console.log("  A cliché is only usable inside an ownable combination (two nouns / one metaphor, negative-space second reading, custom letterform).");
  } else {
    console.log(`category "${category}": no built-in cliché list for it. Generic clichés to avoid as a bare mark: ${CLICHES.join(", ")}`);
  }
} else {
  console.log(`no --category given. Generic clichés to avoid as a bare mark: ${CLICHES.join(", ")}`);
}
if (concept) {
  const words = concept.toLowerCase().replace(/[^a-z\s-]/g, " ").split(/[\s-]+/).filter(Boolean);
  const clicheWords = new Set(CLICHES.flatMap((c) => c.split("-")));
  const filler = new Set(["a", "an", "the", "of", "in", "on", "is", "mark", "logo", "icon", "symbol", "simple", "modern"]);
  const content = words.filter((w) => !filler.has(w));
  if (content.length && content.every((w) => clicheWords.has(w))) {
    console.log(`  WARNING: concept sentence "${concept}" is a bare cliché — it names a stock shape, not an idea. Rewrite it as one metaphor tied to this brand.`);
  } else {
    console.log(`  concept sentence "${concept}": not a bare cliché by keyword check (a human still has to judge whether the idea is ownable).`);
  }
} else {
  console.log("  Check the concept sentence by hand: it must not be a bare cliché (\"a leaf\", \"a swoosh\") — pass --concept \"<sentence>\" for the keyword check.");
}

console.log(`
knockout-search checklist — EXTERNAL, human, before finalising:
  [ ] WIPO Global Brand Database (name + image search): https://branddb.wipo.int
  [ ] USPTO Trademark Search (formerly TESS; US federal register): https://www.uspto.gov/trademarks/search
  [ ] EUIPO eSearch plus (EU trade marks): https://euipo.europa.eu/eSearch/
  [ ] Logobook (shape/category archive): https://logobook.com/
  [ ] Identity Designed (identity case studies): https://identitydesigned.com/
  Search the name, sound-alikes, and the figurative shape in the
  relevant Nice classes and territories. This script does local
  silhouette similarity only — it is NOT a trademark search and
  does NOT establish trademark clearance.`);

console.log(`screen-distinctiveness: ${tooClose} too close (<=40/256), ${review} to review (<=70/256), ${comparisons.length} compared`);
process.exit(tooClose ? 1 : 0);
