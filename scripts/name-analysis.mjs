#!/usr/bin/env node
// name-analysis.mjs — search the name before inventing a symbol
// (references/wordmark-system.md §1/§3). Deterministic, offline:
// recommends the generation path (wordmark-first default, combination
// second, lettermark/emblem under conditions, symbol-only gated on
// recognition evidence), lists exploitable letter pairs/shapes, and
// proposes contrasting feeling-control options + 1-2 customisations.
//
// Usage: node scripts/name-analysis.mjs --name <Brand>
//          [--brief brand-brief.json] [--initials-spoken]
//          [--badge] [--recognition <0-100>] [--out name-analysis.json]
// Exit: 0 analysed, 2 usage/unreadable.
import { readFile, writeFile } from "node:fs/promises";

const args = process.argv.slice(2);
const opt = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
let brief = null;
if (opt("--brief")) {
  try { brief = JSON.parse(await readFile(opt("--brief"), "utf8")); }
  catch (e) { console.error(`name-analysis: cannot read brief: ${e.message}`); process.exit(2); }
}
const name = opt("--name", brief?.name);
if (!name) { console.error("usage: node scripts/name-analysis.mjs --name <Brand> [--brief brand-brief.json] [--initials-spoken] [--badge] [--recognition <0-100>] [--out file]"); process.exit(2); }
const initialsSpoken = args.includes("--initials-spoken") || brief?.initialsSpoken === true;
const badge = args.includes("--badge") || brief?.badgeContexts === true
  || (Array.isArray(brief?.contexts) && brief.contexts.some((c) => /badge|seal|stamp|label|packaging/i.test(typeof c === "string" ? c : c.surface || "")));
const recognition = Number(opt("--recognition", brief?.recognitionEvidence?.percent ?? NaN));
const letters = name.replace(/[^A-Za-z]/g, "");
const words = name.trim().split(/[\s-]+/).filter(Boolean);
const initials = words.map((w) => w[0]).join("").toUpperCase();

// --- generation path (wordmark-system.md §1) ---
let path, pathReason;
if (Number.isFinite(recognition) && recognition >= 80) {
  path = "symbol-only-earned";
  pathReason = `recognition evidence ${recognition}% >= 80% (Mastercard 2019 gate): symbol may stand alone in select contexts, lockup retained elsewhere`;
} else if (letters.length > 15 || (words.length >= 3 && initialsSpoken)) {
  path = "lettermark";
  pathReason = `${letters.length} letters${initialsSpoken ? ", initials spoken" : ""}: name too long/unwieldy for a wordmark-first mark; interlock/cut initials "${initials}"`;
} else if (badge) {
  path = "emblem";
  pathReason = "badge/seal/stamp contexts dominate and detail will be seen large; enforce minimum letter size";
} else if (letters.length <= 12) {
  path = "wordmark-first";
  pathReason = `${letters.length} letters, short/distinctive enough to teach: wordmark-first, derive compact letter for square contexts`;
} else {
  path = "combination";
  pathReason = `${letters.length} letters: combination mark teaches the symbol while the name identifies; separate later only with recognition evidence`;
}
const symbolOnly = {
  allowedNow: path === "symbol-only-earned",
  futureState: path === "symbol-only-earned" ? null
    : "pair symbol+name in first-impression media until spontaneous recognition is measured >=80%; then drop the wordmark in select contexts only (Mastercard two-step)",
  recognitionPercent: Number.isFinite(recognition) ? recognition : null,
};

// --- exploitable letter pairs / shapes (§3) ---
const opportunities = [];
const lower = name.toLowerCase();
const add = (kind, detail, customisation) => opportunities.push({ kind, detail, customisation });
for (let i = 0; i + 1 < name.length; i++) {
  const pair = name.slice(i, i + 2);
  if (/^[Ee][Xx]$/.test(pair)) add("negative-space-pair", `"${pair}" at ${i}: E arms + x wedge can form an arrow counter (FedEx)`, `join:${i}:tight-kerning`);
  if (/^[Aa][VvWw]$|^[VvWw][Aa]$/.test(pair)) add("kerning-pair", `"${pair}" at ${i}: diagonal pair, optical kerning / join opportunity`, `join:${i}:overlap`);
  if (/^[Ff][Tt]$/.test(pair)) add("ligature-pair", `"${pair}" at ${i}: f-t join (Microsoft nod)`, `join:${i}:ligature`);
  if (pair[0].toLowerCase() === pair[1].toLowerCase() && /[a-z]/i.test(pair[0]))
    add("repeated-letter", `"${pair}" at ${i}: repeated letter, rhythm/overlap device`, `shift:${i + 1}:baseline`);
}
if (/^a/i.test(name) && /z$/i.test(name)) add("span-arrow", "name spans A to Z: smile/arrow under the wordmark (Amazon)", "negative-space:a-z-arrow");
if (/p/i.test(name)) add("descender", "P/p present: descender can taper to a pin/needle (Pinterest)", "terminal-cut:p-descender");
if (/[ij]/.test(lower)) add("dot-letter", "i/j dot is a free customisation site (Intel square dot)", "square-dot");
if (/o/i.test(name)) add("counter", "o/O counter can carry a dot, cut or second reading", "counter-device:o");
if (/[A-Z]/.test(name[0])) add("initial-symbol", `initial "${name[0]}" can be promoted to compact symbol (Adobe A, Google G)`, `compact:${name[0]}`);
if (/[tx]/i.test(name)) add("technical-letter", "T/X can read as diagram/trajectory (Tesla T, SpaceX X) if category fits", "terminal-cut:technical");
if (/[aeiou]{2}/i.test(name)) add("vowel-pair", "adjacent vowels: join/overlap or colour-split site", "join:vowels");
if (!opportunities.length) add("initial-symbol", `no exploitable pair found; derive compact symbol from initial "${name[0]}", do not force negative space`, `compact:${name[0]}`);

// --- feeling-control contrasting options (§4) ---
const feelingControls = [
  { case: "lowercase", trackingEm: -0.025, weight: "bold", construction: "geometric", feels: "friendly, system, play (lowercase=friendlier, Xu et al. 2017)" },
  { case: "upper", trackingEm: 0.08, weight: "bold", construction: "humanist", feels: "authority, premium, calm (caps + wide tracking)" },
  { case: "title", trackingEm: -0.01, weight: "semibold", construction: "humanist", feels: "named-entity professional, service, warmth" },
  { case: "upper", trackingEm: 0.02, weight: "bold", construction: "serif", feels: "heritage, craft, category contrast (Sony logic)" },
];

// --- customisation shortlist: 1 deep or 2 light (§2) ---
const customisationShortlist = opportunities.slice(0, 4).map((o) => o.customisation);
if (!customisationShortlist.some((c) => c.startsWith("tilt")))
  customisationShortlist.push(`tilt:${letters.length - 1}:-8`);

const result = {
  name, letters: letters.length, words: words.length, initials,
  generationPath: path, pathReason, symbolOnly,
  opportunities, feelingControls, customisationShortlist,
  rule: "1-2 letter customisations required; typed-font output fails font-typing distance (score-distinctiveness.mjs)",
};
console.log(`name-analysis: "${name}" -> ${path}`);
console.log(`  ${pathReason}`);
console.log(`  symbol-only allowed now: ${symbolOnly.allowedNow}${symbolOnly.futureState ? ` — future state: ${symbolOnly.futureState}` : ""}`);
for (const o of opportunities) console.log(`  opportunity [${o.kind}] ${o.detail} -> ${o.customisation}`);
console.log(`  feeling controls: ${feelingControls.map((f) => `${f.case}/${f.construction}`).join(" vs ")} (contrasting, not near-identical)`);
console.log(`  customisation shortlist: ${customisationShortlist.join(", ")}`);
if (opt("--out")) { await writeFile(opt("--out"), JSON.stringify(result, null, 2) + "\n"); console.log(`  wrote ${opt("--out")}`); }
