#!/usr/bin/env node
// concept-ledger.mjs — Stage 2/3 gate: concepts.json must show real
// divergence and honest elimination (Peters: 50-100 rough -> ~15
// black-and-white -> 3 systems -> 1). Every candidate is two nouns or
// one metaphor with a one-sentence rationale: no concept sentence, no
// candidate. Never present near-identical variants.
// See references/concepts.schema.json and
// references/feeling-meaning-identity.md.
//
// Usage: node scripts/concept-ledger.mjs <concepts.json> [--strict]
// Exit: 0 pass (warnings allowed unless --strict), 1 fail,
//       2 usage / unreadable / invalid JSON.
import { readFile } from "node:fs/promises";

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const positional = args.filter((a) => a !== "--strict");
if (positional.length !== 1 || args.some((a) => a.startsWith("--") && a !== "--strict")) {
  console.error("usage: node scripts/concept-ledger.mjs <concepts.json> [--strict]");
  process.exit(2);
}
let doc;
try {
  doc = JSON.parse(await readFile(positional[0], "utf8"));
} catch (e) {
  console.error(`concept-ledger: cannot read/parse ${positional[0]}: ${e.message}`);
  process.exit(2);
}
if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
  console.error("concept-ledger: concepts file must be a JSON object");
  process.exit(2);
}

let failures = 0, warnings = 0;
function check(id, ok, detail) {
  if (!ok) failures++;
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${id}: ${detail}`);
}
function warn(id, detail) {
  warnings++;
  console.log(`  [WARN] ${id}: ${detail}`);
}
const isStr = (v) => typeof v === "string" && v.trim().length > 0;

// --- noun list + mind-map (Stage 2 raw material) ---
const nouns = Array.isArray(doc.nounList) ? doc.nounList : [];
check("noun-list", nouns.length >= 1 && nouns.every(isStr),
  `${nouns.length} noun(s) (nouns only, every one drawable)`);
const mm = doc.mindMap;
const mmBranches = Array.isArray(mm) ? mm.length
  : mm && typeof mm === "object" ? Object.keys(mm).length : 0;
check("mind-map", mmBranches >= 1, `${mmBranches} mind-map branch(es)`);

// --- candidates ---
const cands = Array.isArray(doc.candidates) ? doc.candidates : [];
const ids = cands.map((c) => c && c.id);
check("candidate-ids", cands.length > 0 && ids.every(isStr)
  && new Set(ids).size === ids.length,
  `${cands.length} candidate(s), ${new Set(ids.filter(isStr)).size} unique id(s)`);

const noSentence = cands.filter((c) => !c || !isStr(c.conceptSentence));
check("concept-sentences", noSentence.length === 0,
  noSentence.length === 0
    ? "every candidate has a concept sentence"
    : `no concept sentence = no candidate: ${noSentence.map((c) => (c && c.id) || "?").join(", ")}`);
const multiSentence = cands.filter((c) => c && isStr(c.conceptSentence)
  && c.conceptSentence.trim().split(/[.!?]+/).map((s) => s.trim()).filter(Boolean).length !== 1);
check("one-sentence-each", multiSentence.length === 0,
  multiSentence.length === 0
    ? "every concept sentence is one sentence (one idea)"
    : `not one sentence: ${multiSentence.map((c) => c.id).join(", ")}`);

const hasIdea = (c) => c && ((Array.isArray(c.nouns) && c.nouns.length === 2
  && c.nouns.every(isStr)) || isStr(c.metaphor));
const noIdea = cands.filter((c) => !hasIdea(c));
check("noun-pair-or-metaphor", noIdea.length === 0,
  noIdea.length === 0
    ? "every candidate fuses two nouns or carries one metaphor"
    : `missing noun pair / metaphor: ${noIdea.map((c) => (c && c.id) || "?").join(", ")}`);

const badLiteral = cands.filter((c) => !c || typeof c.literalness !== "number"
  || c.literalness < 0 || c.literalness > 1);
check("literalness-range", badLiteral.length === 0,
  badLiteral.length === 0
    ? "literalness in 0..1 for every candidate"
    : `literalness missing/out of 0..1: ${badLiteral.map((c) => (c && c.id) || "?").join(", ")}`);

const families = new Map();
for (const c of cands) {
  if (c && isStr(c.metaphorFamily)) families.set(c.metaphorFamily, (families.get(c.metaphorFamily) || 0) + 1);
}
const noFamily = cands.filter((c) => !c || !isStr(c.metaphorFamily));
check("metaphor-families", families.size >= 3 && noFamily.length === 0,
  `${families.size} distinct metaphor famil${families.size === 1 ? "y" : "ies"} (need >= 3)`
  + (families.size ? `: ${[...families].map(([f, n]) => `${f}×${n}`).join(", ")}` : "")
  + (noFamily.length ? `; missing family: ${noFamily.map((c) => (c && c.id) || "?").join(", ")}` : ""));

// --- divergence volume (Peters: 50-100 rough) ---
if (cands.length < 15) {
  check("divergence", false,
    `${cands.length} candidate(s) — fail below 15; diverge 50-100 rough before eliminating`);
} else if (cands.length < 50) {
  if (strict) {
    check("divergence", false,
      `${cands.length} candidate(s) — below the 50-100 target and --strict is on`);
  } else {
    warn("divergence",
      `${cands.length} candidate(s) — below the 50-100 rough target (pass without --strict)`);
    check("divergence", true, `${cands.length} candidate(s), minimum 15 met`);
  }
} else {
  check("divergence", true, `${cands.length} candidate(s) in the 50-100 divergence target${cands.length > 100 ? " (above 100: fine, eliminate hard)" : ""}`);
}

// --- elimination integrity: 15 -> 3 -> 1 ---
const elim = doc.elimination && typeof doc.elimination === "object" ? doc.elimination : {};
const idSet = new Set(ids.filter(isStr));
const shortlist = Array.isArray(elim.shortlist15) ? elim.shortlist15 : null;
const systems = Array.isArray(elim.systems3) ? elim.systems3 : null;
check("shortlist15", !!shortlist && shortlist.length >= 1 && shortlist.length <= 15
  && shortlist.every((id) => idSet.has(id))
  && new Set(shortlist).size === shortlist.length,
  shortlist
    ? `${shortlist.length} shortlisted (<= 15, black-and-white round)${shortlist.some((id) => !idSet.has(id)) ? `; unknown ids: ${shortlist.filter((id) => !idSet.has(id)).join(", ")}` : ""}`
    : "elimination.shortlist15 missing");
check("systems3", !!systems && !!shortlist && systems.length >= 1 && systems.length <= 3
  && systems.every((id) => shortlist.includes(id))
  && new Set(systems).size === systems.length,
  systems
    ? `${systems.length} system(s) (<= 3, subset of shortlist15)${shortlist && systems.some((id) => !shortlist.includes(id)) ? `; not in shortlist: ${systems.filter((id) => !shortlist.includes(id)).join(", ")}` : ""}`
    : "elimination.systems3 missing");
check("final", isStr(elim.final) && !!systems && systems.includes(elim.final),
  `final=${elim.final ?? "missing"} (must be one of systems3)`);
const rounds = Array.isArray(elim.rounds) ? elim.rounds : [];
check("elimination-rounds", rounds.length >= 1 && rounds.every((r) => r
  && isStr(r.stage) && Array.isArray(r.kept) && Array.isArray(r.cut) && isStr(r.reason)),
  `${rounds.length} elimination round(s) logged with kept/cut/reason`);

// --- never present near-identical variants ---
const STOP = new Set(["a", "an", "the", "of", "on", "in", "to", "and", "or",
  "with", "as", "is", "it", "its", "one", "into", "for", "that", "this"]);
const tokens = (s) => new Set(String(s).toLowerCase().replace(/[^a-z\s-]/g, " ")
  .split(/[\s-]+/).filter((w) => w && !STOP.has(w)));
const byId = new Map(cands.filter((c) => c && isStr(c.id)).map((c) => [c.id, c]));
let worst = null;
if (systems) {
  for (let i = 0; i < systems.length; i++) {
    for (let j = i + 1; j < systems.length; j++) {
      const a = byId.get(systems[i]), b = byId.get(systems[j]);
      if (!a || !b || !isStr(a.conceptSentence) || !isStr(b.conceptSentence)) continue;
      const ta = tokens(a.conceptSentence), tb = tokens(b.conceptSentence);
      const inter = [...ta].filter((w) => tb.has(w)).length;
      const union = new Set([...ta, ...tb]).size;
      const overlap = union === 0 ? 1 : inter / union; // Jaccard token overlap
      if (!worst || overlap > worst.overlap) worst = { a: systems[i], b: systems[j], overlap };
    }
  }
}
check("systems-distinct", !worst || worst.overlap <= 0.8,
  worst
    ? `highest concept-sentence token overlap in systems3: ${worst.a} vs ${worst.b} = ${worst.overlap.toFixed(2)} (fail > 0.80 — never present near-identical variants)`
    : "fewer than 2 systems to compare");

// --- wordmark-system paths (references/wordmark-system.md) ---
const PATHS = ["wordmark-first", "combination", "lettermark", "emblem", "symbol-only-earned"];
const withPath = cands.filter((c) => c && PATHS.includes(c.path));
if (withPath.length === 0) warn("generation-paths", "no candidate carries a generation path — wordmark-first is the default; run scripts/name-analysis.mjs and record nameAnalysis");
else {
  const symbolOnly = withPath.filter((c) => c.path === "symbol-only-earned");
  check("generation-paths", symbolOnly.length === 0 || doc.recognitionEvidence?.percent >= 80,
    `${withPath.length}/${cands.length} candidates carry a path (${[...new Set(withPath.map((c) => c.path))].join(", ")}); symbol-only candidates ${symbolOnly.length} require >=80% recognition evidence`);
  const wordmarkish = withPath.filter((c) => ["wordmark-first", "combination"].includes(c.path));
  const noCust = wordmarkish.filter((c) => !Array.isArray(c.customisations) || c.customisations.length < 1 || c.customisations.length > 2);
  check("letter-customisations", noCust.length === 0,
    noCust.length === 0 ? "every wordmark/combination candidate declares 1-2 letter customisations"
      : `wordmark candidates without 1-2 customisations: ${noCust.map((c) => c.id).join(", ")}`);
}
if (!doc.nameAnalysis) warn("name-analysis", "no nameAnalysis recorded — search the name for exploitable pairs before inventing abstract symbols (scripts/name-analysis.mjs)");

console.log(`concept-ledger: ${cands.length} candidates, ${families.size} families, `
  + `shortlist ${shortlist ? shortlist.length : 0}, systems ${systems ? systems.length : 0}, `
  + `final ${elim.final ?? "none"} — ${failures} failure(s), ${warnings} warning(s)${strict ? " (--strict)" : ""}`);
console.log(failures === 0
  ? "concept-ledger: PASS — divergence and elimination are honest"
  : "concept-ledger: FAIL — fix the ledger before architecting the finalist");
process.exit(failures === 0 ? 0 : 1);
