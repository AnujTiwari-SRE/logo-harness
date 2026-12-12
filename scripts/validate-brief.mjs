#!/usr/bin/env node
// validate-brief.mjs — Stage 1 gate: brand-brief.json must pass before
// any drawing. Hand-rolled checks mirroring
// references/brand-brief.schema.json (no ajv dependency), plus
// vague-brief rejection: empty words fail as bare feeling words or
// undefined values. See references/feeling-meaning-identity.md.
//
// Usage: node scripts/validate-brief.mjs <brand-brief.json>
// Exit: 0 pass, 1 validation fail, 2 usage / unreadable / invalid JSON.
import { readFile } from "node:fs/promises";

const ARCHETYPES = ["Everyman", "Lover", "Jester", "Innocent", "Explorer",
  "Sage", "Hero", "Outlaw", "Magician", "Caregiver", "Creator", "Ruler"];
const SPECTRA = ["classicContemporary", "playfulSerious", "boldSubtle",
  "technicalHuman", "premiumAccessible", "calmDynamic"];
const FEELING_AXES = ["warmCold", "friendlySerious", "boldSubtle",
  "calmDynamic", "stablePlayful", "premiumAccessible"];
// Empty words: they describe every company, therefore none. Allowed
// only inside a real behavioural definition, never standing alone.
const EMPTY_WORDS = ["modern", "cool", "clean", "professional",
  "quality", "trust", "innovative", "sleek", "minimal"];

const file = process.argv[2];
if (!file || process.argv.length > 3) {
  console.error("usage: node scripts/validate-brief.mjs <brand-brief.json>");
  process.exit(2);
}
let brief;
try {
  brief = JSON.parse(await readFile(file, "utf8"));
} catch (e) {
  console.error(`validate-brief: cannot read/parse ${file}: ${e.message}`);
  process.exit(2);
}
if (!brief || typeof brief !== "object" || Array.isArray(brief)) {
  console.error("validate-brief: brief must be a JSON object");
  process.exit(2);
}

const results = [];
function check(id, ok, detail) {
  results.push(ok);
  console.log(`  [${ok ? "PASS" : "FAIL"}] ${id}: ${detail}`);
}
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const isScale = (v) => typeof v === "number" && Number.isFinite(v) && v >= -3 && v <= 3;
const words = (s) => String(s).toLowerCase().replace(/[^a-z\s-]/g, " ").split(/[\s-]+/).filter(Boolean);
const emptyWordIn = (s) => words(s).find((w) => EMPTY_WORDS.includes(w));
// A definition counts only if it says something concrete: >= 4 words
// and not itself just empty words.
const isRealDefinition = (s) => {
  if (!isStr(s)) return false;
  const w = words(s);
  return w.length >= 4 && w.some((x) => !EMPTY_WORDS.includes(x));
};
const sentences = (s) => String(s).trim().split(/[.!?]+/).map((x) => x.trim()).filter(Boolean).length;

// --- identity ---
check("name", isStr(brief.name), isStr(brief.name) ? `"${brief.name}"` : "missing or empty");
check("story", isStr(brief.story),
  isStr(brief.story) ? `${words(brief.story).length} words` : "missing or empty");
check("positioning-one-sentence",
  isStr(brief.positioning) && sentences(brief.positioning) === 1,
  isStr(brief.positioning)
    ? `${sentences(brief.positioning)} sentence(s); must be exactly 1 (for whom, category, difference)`
    : "missing or empty");

// --- audience ---
const aud = brief.audience;
check("audience", !!aud && typeof aud === "object" && isStr(aud.who)
  && Array.isArray(aud.anxieties) && aud.anxieties.length >= 1
  && aud.anxieties.every(isStr),
  aud && isStr(aud.who)
    ? `who set, ${Array.isArray(aud.anxieties) ? aud.anxieties.length : 0} anxiet${Array.isArray(aud.anxieties) && aud.anxieties.length === 1 ? "y" : "ies"} (need >= 1)`
    : "audience.who missing or anxieties empty");

// --- competitors ---
const comps = Array.isArray(brief.competitors) ? brief.competitors : [];
const compName = (c) => (isStr(c) ? c : c && isStr(c.name) ? c.name : null);
check("competitors", comps.length >= 2 && comps.every((c) => compName(c)),
  `${comps.length} competitor(s)${comps.length ? `: ${comps.map(compName).filter(Boolean).join(", ")}` : ""} (need >= 2 named)`);

// --- values: 3-5, each defined, no bare empty words ---
const vals = Array.isArray(brief.values) ? brief.values : [];
check("values-count", vals.length >= 3 && vals.length <= 5,
  `${vals.length} value(s) (need 3-5)`);
const badValues = vals.filter((v) => !v || !isStr(v.value) || !isRealDefinition(v.definedAs));
check("values-defined", vals.length > 0 && badValues.length === 0,
  badValues.length === 0
    ? "every value has a behavioural definedAs"
    : `undefined value(s): ${badValues.map((v) => (v && v.value) || "?").join(", ")} — definedAs must be >= 4 concrete words`);
const vagueValues = vals.filter((v) => v && isStr(v.value) && emptyWordIn(v.value)
  && !isRealDefinition(v.definedAs));
check("values-not-vague", vagueValues.length === 0,
  vagueValues.length === 0
    ? "no value rests on an empty word without a definition"
    : `empty-word value(s) without definition: ${vagueValues.map((v) => v.value).join(", ")}`);

// --- personality spectra: 4-6 known keys, -3..+3 ---
const spectra = brief.personalitySpectra && typeof brief.personalitySpectra === "object"
  && !Array.isArray(brief.personalitySpectra) ? brief.personalitySpectra : {};
const spectraKeys = Object.keys(spectra);
check("personality-spectra",
  spectraKeys.length >= 4 && spectraKeys.length <= 6
  && spectraKeys.every((k) => SPECTRA.includes(k) && isScale(spectra[k])),
  `${spectraKeys.length} spectra (${spectraKeys.join(", ") || "none"}); need 4-6 of ${SPECTRA.join("/")} each -3..+3`);

// --- anti-traits: 2-3 ---
const anti = Array.isArray(brief.antiTraits) ? brief.antiTraits : [];
check("anti-traits", anti.length >= 2 && anti.length <= 3 && anti.every(isStr),
  `${anti.length} anti-trait(s)${anti.length ? `: ${anti.join(", ")}` : ""} (need 2-3)`);

// --- archetype ---
const arch = brief.archetype && typeof brief.archetype === "object" ? brief.archetype : {};
check("archetype", ARCHETYPES.includes(arch.primary)
  && (arch.secondary === undefined
    || (ARCHETYPES.includes(arch.secondary) && arch.secondary !== arch.primary)),
  `primary=${arch.primary ?? "missing"}${arch.secondary ? `, secondary=${arch.secondary}` : ""}; must be in: ${ARCHETYPES.join(", ")}`);

// --- feeling words: exactly 3, distinct, none empty ---
const fw = Array.isArray(brief.feelingWords) ? brief.feelingWords : [];
check("feeling-words-count", fw.length === 3 && fw.every(isStr)
  && new Set(fw.map((w) => String(w).toLowerCase().trim())).size === fw.length,
  `${fw.length} feeling word(s)${fw.length ? `: ${fw.join(", ")}` : ""} (need exactly 3 distinct adjectives)`);
const vagueFw = fw.filter((w) => isStr(w) && emptyWordIn(w));
check("feeling-words-not-vague", vagueFw.length === 0,
  vagueFw.length === 0
    ? "no empty words among feeling words"
    : `empty feeling word(s): ${vagueFw.join(", ")} — say what the viewer should actually feel`);

// --- feeling profile: all 6 axes, -3..+3 ---
const fp = brief.feelingProfile && typeof brief.feelingProfile === "object"
  && !Array.isArray(brief.feelingProfile) ? brief.feelingProfile : {};
const fpBad = FEELING_AXES.filter((a) => !isScale(fp[a]));
const fpExtra = Object.keys(fp).filter((k) => !FEELING_AXES.includes(k));
check("feeling-profile", fpBad.length === 0 && fpExtra.length === 0,
  fpBad.length === 0 && fpExtra.length === 0
    ? FEELING_AXES.map((a) => `${a}=${fp[a]}`).join(", ")
    : `axes missing/out of -3..+3: ${fpBad.join(", ") || "none"}${fpExtra.length ? `; unknown axes: ${fpExtra.join(", ")}` : ""}`);

// --- metaphors, contexts, exclusions ---
const meta = Array.isArray(brief.metaphorCandidates) ? brief.metaphorCandidates : [];
const metaOk = (m) => isStr(m) || (m && isStr(m.metaphor));
check("metaphor-candidates", meta.length >= 3 && meta.every(metaOk),
  `${meta.length} metaphor candidate(s) (need >= 3 single-metaphor directions)`);
const ctx = Array.isArray(brief.contexts) ? brief.contexts : [];
check("contexts", ctx.length >= 1 && ctx.every((c) => isStr(c) || (c && isStr(c.surface))),
  `${ctx.length} context(s) (need >= 1 size/surface the mark must survive)`);
const excl = Array.isArray(brief.exclusions) ? brief.exclusions : [];
check("exclusions", excl.length >= 1 && excl.every(isStr),
  `${excl.length} exclusion(s) (need >= 1 banned cliché/colour/construction)`);

// --- wordmark system (references/wordmark-system.md) ---
const PATHS = ["wordmark-first", "combination", "lettermark", "emblem", "symbol-only-earned"];
const letters = String(brief.name || "").replace(/[^A-Za-z]/g, "").length;
const recog = brief.recognitionEvidence?.percent;
check("generation-path", PATHS.includes(brief.generationPath)
  && (brief.generationPath !== "symbol-only-earned" || (typeof recog === "number" && recog >= 80))
  && (brief.generationPath !== "lettermark" || letters > 12 || brief.initialsSpoken === true)
  && (brief.generationPath !== "emblem" || brief.badgeContexts === true),
  `path=${brief.generationPath ?? "missing"} letters=${letters} recognition=${recog ?? "none"} (wordmark-first default; symbol-only needs >=80% measured recognition; lettermark >12 letters or initials spoken; emblem badge contexts)`);
const wc = brief.wordmarkControls || {};
check("wordmark-controls",
  ["lower", "title", "upper"].includes(wc.case)
  && typeof wc.trackingEm === "number" && wc.trackingEm >= -0.05 && wc.trackingEm <= 0.15
  && ["light", "regular", "semibold", "bold"].includes(wc.weight)
  && ["geometric", "humanist", "grotesque", "serif", "slab", "script"].includes(wc.construction),
  `case=${wc.case ?? "missing"} trackingEm=${wc.trackingEm ?? "missing"} weight=${wc.weight ?? "missing"} construction=${wc.construction ?? "missing"} (feeling controls: lowercase=friendlier, caps=authority, wide=premium/calm, tight=urgent)`);
const cust = Array.isArray(brief.customisations) ? brief.customisations : [];
check("letter-customisations", cust.length >= 1 && cust.length <= 2 && cust.every(isStr),
  `${cust.length} customisation(s)${cust.length ? `: ${cust.join(", ")}` : ""} (need 1-2; typed-font output fails font-typing distance)`);
check("colour-role", ["symbol-colour-neutral-wordmark", "unified", "wordmark-colour-sequence"].includes(brief.colourRole),
  `colourRole=${brief.colourRole ?? "missing"} (colour in one place or unified, never competing)`);
const evo = brief.evolution || {};
check("evolution-path", isStr(evo.equityCue) && Array.isArray(evo.simplificationPath)
  && evo.simplificationPath.length >= 2 && evo.simplificationPath.every(isStr),
  `equityCue=${isStr(evo.equityCue) ? `"${evo.equityCue}"` : "missing"}, ${Array.isArray(evo.simplificationPath) ? evo.simplificationPath.length : 0} simplification step(s) (10-year path: container removal, wordmark-drop future state)`);

const failed = results.filter((ok) => !ok).length;
console.log(failed === 0
  ? `validate-brief: PASS (${results.length}/${results.length} checks) — brief locked, drawing may start`
  : `validate-brief: FAIL (${results.length - failed}/${results.length} checks passed) — no drawing until the brief passes`);
process.exit(failed === 0 ? 0 : 1);
