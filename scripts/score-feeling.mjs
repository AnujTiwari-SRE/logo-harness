#!/usr/bin/env node
// score-feeling.mjs — Stage 6 feeling score: measure a mark's form,
// map form -> feeling, compare against the brief's semantic-
// differential target (Haviv: appropriate in feeling, not literal).
// Evidence + method: references/feeling-meaning-identity.md §5.
// This is a form proxy calibrated to the direction of the shape ->
// feeling evidence (circular = warmth/friendliness, angular =
// competence/premium); it is not a perception measurement. Human/VLM
// semantic-differential ratings remain the real check.
//
// Usage: node scripts/score-feeling.mjs --mark <mark.svg>
//          --brief <brand-brief.json> [--concepts <concepts.json>]
//          [--out <scores.json>]
// Exit: 0 scored, 2 usage / unreadable input / resvg missing.
import { readFile, writeFile, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join, basename } from "node:path";
import { tmpdir } from "node:os";
import { inflateSync } from "node:zlib";

const run = promisify(execFile);
const AXES = ["warmCold", "friendlySerious", "boldSubtle",
  "calmDynamic", "stablePlayful", "premiumAccessible"];

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : null;
};
const markPath = opt("--mark"), briefPath = opt("--brief");
const conceptsPath = opt("--concepts"), outPath = opt("--out");
if (!markPath || !briefPath) {
  console.error("usage: node scripts/score-feeling.mjs --mark <mark.svg> --brief <brand-brief.json> [--concepts <concepts.json>] [--out <scores.json>]");
  process.exit(2);
}
let brief, concepts = null, svgText;
try {
  brief = JSON.parse(await readFile(briefPath, "utf8"));
  svgText = await readFile(markPath, "utf8");
  if (conceptsPath) concepts = JSON.parse(await readFile(conceptsPath, "utf8"));
} catch (e) {
  console.error(`score-feeling: cannot read input: ${e.message}`);
  process.exit(2);
}
const target = brief.feelingProfile || {};
if (!AXES.every((a) => typeof target[a] === "number" && target[a] >= -3 && target[a] <= 3)) {
  console.error("score-feeling: brief.feelingProfile must carry all 6 axes in -3..+3 (run scripts/validate-brief.mjs)");
  process.exit(2);
}

// --- PNG reader (8-bit, colour types 0/2/4/6, non-interlaced) ---
// Same approach as verification/verify-logo.mjs.
function readPng(buf) {
  if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error("not a PNG");
  let pos = 8, width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9];
      if (data[12] !== 0) throw new Error("interlaced PNG unsupported");
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  if (bitDepth !== 8 || !channels) throw new Error(`unsupported PNG: bitDepth ${bitDepth}, colorType ${colorType}`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const px = Buffer.alloc(width * height * 4);
  let p = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++];
    const row = Buffer.from(raw.subarray(p, p + stride)); p += stride;
    // Unfilter in source-channel space against the previous source row.
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? row[x - channels] : 0;
      const b = readPng._prev ? readPng._prev[x] : 0;
      const c = readPng._prev && x >= channels ? readPng._prev[x - channels] : 0;
      let v = row[x];
      if (filter === 1) v = (v + a) & 255;
      else if (filter === 2) v = (v + b) & 255;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      row[x] = v;
    }
    readPng._prev = row;
    for (let x = 0; x < width; x++) {
      const s = x * channels, d = (y * width + x) * 4;
      if (channels === 1) { px[d] = px[d + 1] = px[d + 2] = row[s]; px[d + 3] = 255; }
      else if (channels === 2) { px[d] = px[d + 1] = px[d + 2] = row[s]; px[d + 3] = row[s + 1]; }
      else { px[d] = row[s]; px[d + 1] = row[s + 1]; px[d + 2] = row[s + 2]; px[d + 3] = channels === 4 ? row[s + 3] : 255; }
    }
  }
  readPng._prev = null;
  return { width, height, px };
}

async function findResvg() {
  for (const c of ["resvg", join(process.env.HOME || "~", ".local/bin/resvg")]) {
    try { await run(process.platform === "win32" ? "where" : "which", [c]); return c; }
    catch { /* try next */ }
  }
  return null;
}
const resvgBin = await findResvg();
if (!resvgBin) {
  console.error("score-feeling: resvg not found (install with bash scripts/install-resvg.sh)");
  process.exit(2);
}
// Rasterise the mark as-is at 128px and take the alpha mask: that is
// the mono-equivalent silhouette (colour facets merge, currentColor
// renders as ink). A full-bleed opaque background would flood the
// alpha mask, so fall back to distance-from-corner-colour there.
const tmpPng = join(tmpdir(), `score-feeling-${basename(markPath, ".svg")}-${process.pid}.png`);
let img;
try {
  await run(resvgBin, ["-w", "128", "-h", "128", markPath, tmpPng]);
  img = readPng(await readFile(tmpPng));
} catch (e) {
  console.error(`score-feeling: resvg render failed: ${e.message}`);
  process.exit(2);
} finally {
  await rm(tmpPng, { force: true }).catch(() => {});
}
const W = img.width, H = img.height;
let alphaSum = 0;
for (let i = 3; i < img.px.length; i += 4) alphaSum += img.px[i] / 255;
const mask = new Float64Array(W * H);
if (alphaSum / (W * H) > 0.98) {
  const [cr, cg, cb] = [img.px[0], img.px[1], img.px[2]];
  for (let i = 0; i < W * H; i++) {
    const d = Math.abs(img.px[i * 4] - cr) + Math.abs(img.px[i * 4 + 1] - cg)
      + Math.abs(img.px[i * 4 + 2] - cb);
    mask[i] = Math.min(1, d / 90);
  }
  console.log("  note: opaque full-bleed render — mask taken as distance from corner colour");
} else {
  for (let i = 0; i < W * H; i++) mask[i] = img.px[i * 4 + 3] / 255;
}
const ink = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : mask[y * W + x] > 0.5 ? 1 : 0);
let minX = W, minY = H, maxX = -1, maxY = -1, area = 0, cx = 0, cy = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const m = mask[y * W + x];
  area += m; cx += m * x; cy += m * y;
  if (m > 0.5) {
    if (x < minX) minX = x; if (y < minY) minY = y;
    if (x > maxX) maxX = x; if (y > maxY) maxY = y;
  }
}
if (maxX < 0 || area === 0) {
  console.error("score-feeling: mark rendered empty at 128px");
  process.exit(2);
}
cx /= area; cy /= area;
const bw = maxX - minX + 1, bh = maxY - minY + 1;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const clamp3 = (v) => Math.max(-3, Math.min(3, v));
const round = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;

// --- form parameters (each 0..1) ---
// Perimeter: boundary edges between ink and non-ink (4-neighbourhood).
let perimeter = 0;
for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
  if (!ink(x, y)) continue;
  perimeter += (1 - ink(x - 1, y)) + (1 - ink(x + 1, y))
    + (1 - ink(x, y - 1)) + (1 - ink(x, y + 1));
}
const isoperimetric = perimeter > 0 ? (4 * Math.PI * area) / (perimeter * perimeter) : 0;

// Vector command mix: curve vs straight segments, vertices, facets.
let curveCmds = 0, straightCmds = 0, vertices = 0, nodeCount = 0;
for (const m of svgText.matchAll(/<path\b[^>]*\bd="([^"]*)"/g)) {
  for (const cmd of m[1].matchAll(/([MLHVCSQTAZmlhvcsqtaz])/g)) {
    const c = cmd[1].toUpperCase();
    nodeCount++;
    if ("CSQTA".includes(c)) curveCmds++;
    else if ("LHV".includes(c)) { straightCmds++; vertices++; }
    else if (c === "M") vertices++;
  }
}
for (const m of svgText.matchAll(/<polygon\b[^>]*\bpoints="([^"]*)"/g)) {
  const pts = m[1].trim().split(/[\s,]+/).filter(Boolean).length / 2;
  straightCmds += pts; vertices += pts; nodeCount += pts;
}
const circles = (svgText.match(/<(circle|ellipse)\b/g) || []).length;
const rects = (svgText.match(/<rect\b/g) || []).length;
curveCmds += circles * 4; nodeCount += circles;
straightCmds += rects * 4; vertices += rects * 4; nodeCount += rects;
const facetCount = (svgText.match(/<(path|polygon|circle|ellipse|rect|line)\b/g) || []).length;
const segTotal = curveCmds + straightCmds;
const arcFraction = segTotal > 0 ? curveCmds / segTotal : 0;
const straightFraction = segTotal > 0 ? straightCmds / segTotal : 0;

// curvature: compact round silhouette + arc-drawn edges.
// Isoperimetric quotient: circle 1, square ~0.79, spiky/complex -> 0;
// normalised over the range real marks occupy.
const curvature = clamp01(0.55 * clamp01((isoperimetric - 0.12) / 0.78)
  + 0.45 * arcFraction);
// angularity: straight-drawn edges + corner density.
const angularity = clamp01(0.6 * straightFraction
  + 0.4 * Math.min(1, vertices / 24));
// weight: ink density inside the bounding box.
const weight = clamp01(area / (bw * bh));
// openness: whitespace inside the bbox, boosted by enclosed counters
// (background that cannot reach the bbox border).
const seen = new Uint8Array(W * H);
const stack = [];
for (let x = minX; x <= maxX; x++) { stack.push([x, minY], [x, maxY]); }
for (let y = minY; y <= maxY; y++) { stack.push([minX, y], [maxX, y]); }
while (stack.length) {
  const [x, y] = stack.pop();
  if (x < minX || y < minY || x > maxX || y > maxY || seen[y * W + x] || ink(x, y)) continue;
  seen[y * W + x] = 1;
  stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}
let counter = 0;
for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
  if (!ink(x, y) && !seen[y * W + x]) counter++;
}
const counterRatio = counter / (bw * bh);
const openness = clamp01(0.75 * (1 - weight) + 0.25 * Math.min(1, counterRatio * 3));
// symmetry: IoU of the bbox mask vs its horizontal mirror.
let inter = 0, union = 0;
for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
  const a = ink(x, y), b = ink(minX + maxX - x, y);
  if (a && b) inter++;
  if (a || b) union++;
}
const symmetry = union > 0 ? inter / union : 0;
// dynamism: diagonal boundary energy (Sobel gradient at ~45°) plus
// ink-centroid offset from the bbox centre.
let diagEnergy = 0, gradEnergy = 0;
for (let y = minY + 1; y < maxY; y++) for (let x = minX + 1; x < maxX; x++) {
  const gx = (mask[(y - 1) * W + x + 1] + 2 * mask[y * W + x + 1] + mask[(y + 1) * W + x + 1])
    - (mask[(y - 1) * W + x - 1] + 2 * mask[y * W + x - 1] + mask[(y + 1) * W + x - 1]);
  const gy = (mask[(y + 1) * W + x - 1] + 2 * mask[(y + 1) * W + x] + mask[(y + 1) * W + x + 1])
    - (mask[(y - 1) * W + x - 1] + 2 * mask[(y - 1) * W + x] + mask[(y - 1) * W + x + 1]);
  const mag = Math.hypot(gx, gy);
  if (mag < 0.5) continue;
  gradEnergy += mag;
  const diagness = 1 - Math.abs(Math.abs(gx) - Math.abs(gy)) / (Math.abs(gx) + Math.abs(gy) + 1e-9);
  diagEnergy += mag * diagness;
}
const diagFraction = gradEnergy > 0 ? diagEnergy / gradEnergy : 0;
const centroidOffset = Math.hypot(cx - (minX + maxX) / 2, cy - (minY + maxY) / 2)
  / (0.5 * Math.max(bw, bh));
const dynamism = clamp01(0.65 * clamp01(diagFraction / 0.75)
  + 0.35 * clamp01(centroidOffset * 2.5));

const form = { curvature, angularity, weight, openness, symmetry, dynamism };

// --- form -> feeling axes (-3..+3; sign conventions per brief) ---
// curvature -> warm/friendly; angularity -> serious/competent,
// premium, cold; weight -> bold; openness -> calm, premium;
// symmetry -> stable, serious; dynamism -> dynamic, playful;
// low weight + high openness -> subtle (boldSubtle negative).
// Centres are typical-mark values, not 0.5: real marks cluster at
// curvature 0-0.5 (a full circle reaches ~0.8), so centring there
// keeps angular marks cold/serious without saturating every axis.
const c = curvature - 0.35, a = angularity - 0.5, w = weight - 0.45;
const o = openness - 0.5, s = symmetry - 0.5, d = dynamism - 0.45;
const measured = {
  warmCold: clamp3(3.6 * c - 1.2 * a + 0.6 * o),
  friendlySerious: clamp3(3.4 * c - 1.4 * a + 1.0 * o - 0.6 * s),
  boldSubtle: clamp3(5.0 * w + 1.0 * a - 1.2 * o),
  calmDynamic: clamp3(4.6 * d - 1.2 * s + 0.8 * a),
  stablePlayful: clamp3(3.6 * d - 2.4 * s + 1.6 * c),
  premiumAccessible: clamp3(2.2 * a + 2.0 * o - 1.8 * w - 0.8 * c),
};
// Wordmark feeling controls (wordmark-system.md §4): case/tracking/
// weight/construction are labelled feeling parameters. Blend their
// profile into the measured mark profile at 25% when the brief
// declares them. lowercase=friendlier, caps=authority (Xu et al.
// 2017); wide tracking=premium/calm, tight=urgent/connected;
// geometric=system/play, humanist=service/warmth, serif=heritage.
let wordmarkControlProfile = null;
const wc = brief.wordmarkControls;
if (wc && typeof wc === "object") {
  const cp = { warmCold: 0, friendlySerious: 0, boldSubtle: 0, calmDynamic: 0, stablePlayful: 0, premiumAccessible: 0 };
  if (wc.case === "lower") { cp.friendlySerious += 1.5; cp.warmCold += 0.8; }
  if (wc.case === "upper") { cp.friendlySerious -= 1.5; cp.boldSubtle += 0.8; cp.premiumAccessible += 0.5; }
  if (typeof wc.trackingEm === "number") {
    if (wc.trackingEm >= 0.05) { cp.premiumAccessible += 1.2; cp.calmDynamic -= 0.8; }
    if (wc.trackingEm <= -0.02) { cp.calmDynamic += 0.8; cp.friendlySerious += 0.4; }
  }
  if (wc.weight === "bold") cp.boldSubtle += 1.5;
  if (wc.weight === "light") { cp.boldSubtle -= 1.5; cp.premiumAccessible += 0.6; }
  if (wc.construction === "geometric") { cp.stablePlayful += 0.8; cp.calmDynamic += 0.4; }
  if (wc.construction === "humanist") { cp.warmCold += 1.0; cp.friendlySerious += 0.8; }
  if (wc.construction === "serif" || wc.construction === "slab" || wc.construction === "script") {
    cp.premiumAccessible += 0.8; cp.stablePlayful -= 0.8; cp.warmCold += 0.4;
  }
  wordmarkControlProfile = Object.fromEntries(AXES.map((ax) => [ax, round(clamp3(cp[ax]))]));
  for (const ax of AXES) measured[ax] = clamp3(0.75 * measured[ax] + 0.25 * cp[ax]);
}
const mae = AXES.reduce((sum, ax) => sum + Math.abs(measured[ax] - target[ax]), 0) / AXES.length;
// feelingMatch: 100 at a perfect profile, 0 at mean absolute axis
// error 4 (near-opposite poles on most axes), minus anti-trait
// penalties below. MAE 1 -> 75, MAE 2 -> 50: a mark that feels
// wrong on most axes must not pass a >= 60 gate.
let feelingMatch = 100 - mae * 25;

// --- anti-trait penalties: measured profile at the anti-trait pole ---
// Each rule: [axis, direction, threshold]. Penalty grows with how far
// past the threshold the measured axis sits, capped per trait.
const ANTI_TRAIT_RULES = {
  playful: [["stablePlayful", 1, 1.5], ["calmDynamic", 1, 1.5]],
  childish: [["stablePlayful", 1, 1.5], ["premiumAccessible", -1, 1.0]],
  corporate: [["friendlySerious", -1, 1.5], ["stablePlayful", -1, 1.5], ["warmCold", -1, 1.0]],
  formal: [["friendlySerious", -1, 1.5], ["stablePlayful", -1, 1.0]],
  aggressive: [["boldSubtle", 1, 1.5], ["friendlySerious", -1, 1.5]],
  harsh: [["warmCold", -1, 1.5], ["friendlySerious", -1, 1.0]],
  cheap: [["premiumAccessible", -1, 1.5]],
  cold: [["warmCold", -1, 1.5]],
  distant: [["warmCold", -1, 1.0], ["friendlySerious", -1, 1.0]],
  boring: [["calmDynamic", -1, 1.5], ["stablePlayful", -1, 1.5]],
  static: [["calmDynamic", -1, 1.5]],
  chaotic: [["calmDynamic", 1, 2.0], ["stablePlayful", 1, 2.0]],
  loud: [["boldSubtle", 1, 2.0]],
  timid: [["boldSubtle", -1, 1.5]],
  weak: [["boldSubtle", -1, 1.5]],
  soft: [["boldSubtle", -1, 1.0], ["warmCold", 1, 1.5]],
  luxury: [["premiumAccessible", 1, 1.5]],
  exclusive: [["premiumAccessible", 1, 1.5]],
};
const antiTraitPenalties = [];
const unmappedAntiTraits = [];
for (const trait of Array.isArray(brief.antiTraits) ? brief.antiTraits : []) {
  const rules = ANTI_TRAIT_RULES[String(trait).toLowerCase().trim()];
  if (!rules) { unmappedAntiTraits.push(trait); continue; }
  let worstExcess = 0, worstReason = "";
  for (const [axis, dir, threshold] of rules) {
    const excess = dir * measured[axis] - threshold;
    if (excess > worstExcess) {
      worstExcess = excess;
      worstReason = `${axis}=${round(measured[axis])} sits at the "${trait}" pole (past ${dir > 0 ? "+" : "-"}${threshold})`;
    }
  }
  if (worstExcess > 0) {
    const penalty = round(Math.min(10, worstExcess * 4), 1);
    antiTraitPenalties.push({ trait, penalty, reason: worstReason });
    feelingMatch -= penalty;
  }
}
feelingMatch = Math.max(0, Math.min(100, feelingMatch));

// --- appropriateness (Haviv: appropriate / distinctive / simple) ---
const cands = concepts && Array.isArray(concepts.candidates) ? concepts.candidates : [];
const finalId = concepts && concepts.elimination ? concepts.elimination.final : null;
const finalist = cands.find((cand) => cand && cand.id === finalId) || null;
const literalness = finalist && typeof finalist.literalness === "number"
  ? finalist.literalness : null;
// appropriate: feeling match / 10, adjusted down for literalness
// above 0.7 (identify, don't illustrate).
let appropriate = feelingMatch / 10;
if (literalness !== null && literalness > 0.7) appropriate -= (literalness - 0.7) * 5;
appropriate = Math.max(0, Math.min(10, appropriate));
// simple: node count, ink density extremes, facet count.
let simple = 10
  - Math.min(4, Math.max(0, nodeCount - 12) / 8)
  - Math.min(2, Math.max(0, facetCount - 4) * 0.5)
  - (weight > 0.85 || weight < 0.08 ? 1.5 : weight > 0.75 || weight < 0.14 ? 0.5 : 0);
simple = Math.max(0, Math.min(10, simple));
// distinctive: metaphor-family uniqueness within concepts.json only.
// True distinctiveness / trademark screening is
// scripts/screen-distinctiveness.mjs — this number does not replace it.
let distinctive = 5;
let distinctiveNote = "no concepts file: distinctive left at neutral 5";
if (finalist && cands.length > 0 && finalist.metaphorFamily) {
  const familyShare = cands.filter((cand) => cand.metaphorFamily === finalist.metaphorFamily).length
    / cands.length;
  distinctive = Math.max(0, Math.min(10, 3 + 7 * (1 - familyShare)));
  distinctiveNote = `family "${finalist.metaphorFamily}" is ${round(familyShare * 100, 0)}% of ${cands.length} candidates`;
}
const conceptSentence = finalist && typeof finalist.conceptSentence === "string"
  ? finalist.conceptSentence : "";
const oneIdea = !!finalist && conceptSentence.trim().length > 0
  && conceptSentence.trim().split(/[.!?]+/).map((x) => x.trim()).filter(Boolean).length === 1
  && (typeof finalist.metaphor === "string" && finalist.metaphor.trim()
    ? !/[+&/]/.test(finalist.metaphor)
    : Array.isArray(finalist.nouns) && finalist.nouns.length === 2);

const scores = {
  mark: basename(markPath),
  feelingProfileMeasured: Object.fromEntries(AXES.map((ax) => [ax, round(measured[ax])])),
  feelingProfileTarget: Object.fromEntries(AXES.map((ax) => [ax, target[ax]])),
  feelingMatch: round(feelingMatch, 1),
  antiTraitPenalties,
  ...(wordmarkControlProfile ? { wordmarkControlProfile, wordmarkControls: wc } : {}),
  formParameters: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, round(v, 3)])),
  appropriateness: {
    appropriate: round(appropriate, 1),
    distinctive: round(distinctive, 1),
    simple: round(simple, 1),
    oneIdea,
    conceptSentence,
  },
};

console.log(`score-feeling: ${scores.mark} vs brief "${brief.name ?? briefPath}"`);
console.log(`  form: ${Object.entries(scores.formParameters).map(([k, v]) => `${k}=${v}`).join(" ")}`);
for (const ax of AXES) {
  console.log(`  ${ax.padEnd(18)} target ${String(target[ax]).padStart(5)}  measured ${String(scores.feelingProfileMeasured[ax]).padStart(6)}`);
}
console.log(`  feelingMatch: ${scores.feelingMatch}/100 (mean axis error ${round(mae)})`);
for (const p of antiTraitPenalties) {
  console.log(`  anti-trait penalty: "${p.trait}" -${p.penalty} (${p.reason})`);
}
if (unmappedAntiTraits.length) {
  console.log(`  note: no axis mapping for anti-trait(s): ${unmappedAntiTraits.join(", ")} — judge by eye / semantic-differential ratings`);
}
console.log(`  appropriateness: appropriate=${scores.appropriateness.appropriate}/10`
  + `${literalness !== null ? ` (literalness ${literalness})` : ""}`
  + ` distinctive=${scores.appropriateness.distinctive}/10 (${distinctiveNote};`
  + ` true screening: scripts/screen-distinctiveness.mjs)`
  + ` simple=${scores.appropriateness.simple}/10 (nodes=${nodeCount}, facets=${facetCount})`
  + ` oneIdea=${oneIdea}${conceptSentence ? ` — "${conceptSentence}"` : ""}`);
if (outPath) {
  await writeFile(outPath, JSON.stringify(scores, null, 2) + "\n");
  console.log(`  wrote ${outPath}`);
}
process.exit(0);
