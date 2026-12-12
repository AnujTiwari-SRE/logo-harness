#!/usr/bin/env node
// present-brand.mjs — Stage 7 presentation: a self-contained HTML page
// that presents the finished identity the way professionals present it
// (Rand: conviction + rationale, not a grid of options; Haviv:
// appropriate / distinctive / simple, feeling first). Order:
//   1 Problem   2 Criteria   3 Idea   4 Mark   5 System   6 Contexts
//   7 Distinctiveness & future state (wordmark-system.md §7/§10)
// The central requirement it serves: "The logo should convey the
// feeling, the meaning and the brand identity" — so the feeling words,
// the intended feeling profile vs the measured one, and the one
// concept sentence are shown BEFORE the mark, and the mark is then
// shown in its responsive system and in real contexts.
//
// All bundle SVGs are inlined (XML prologs stripped); there are no
// external resources and no <img> pointing at files, so the single
// HTML file can be sent anywhere. Missing inputs degrade to explicit
// placeholders that name what is owed — never invented rationale.
//
// Usage: node scripts/present-brand.mjs --bundle <dir>
//        [--out <presentation.html>]   (default: <bundle>/presentation.html)
// Also importable: buildPresentation(bundleDir, { name }) -> html string
// (scripts/export-icon-bundle.mjs calls it during Stage 5 export).
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const esc = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);

async function readJson(dir, file) {
  try { return JSON.parse(await readFile(join(dir, file), "utf-8")); }
  catch { return null; }
}
async function readSvg(dir, file) {
  try { return await readFile(join(dir, file), "utf-8"); }
  catch { return null; }
}
// Inline an SVG: strip XML prolog/doctype, force a display size via
// style (width in px, or a CSS length like "100%"), keep viewBox.
function inlineSvg(svg, widthCss, extraStyle = "") {
  if (!svg) return `<div class="missing">missing asset</div>`;
  let s = svg.replace(/<\?xml[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[\s\S]*?>/gi, "").trim();
  const style = `width:${widthCss};height:auto;display:block;${extraStyle}`;
  s = s.replace(/<svg\b([^>]*)>/i, (m, attrs) => {
    const clean = attrs.replace(/\s(?:width|height|style)="[^"]*"/gi, "");
    return `<svg${clean} style="${style}" aria-hidden="true">`;
  });
  return s;
}
// Render a value that may be a string, number, boolean, list, or a
// flat object (feeling profiles are {axis: value} maps).
function valueHtml(v) {
  if (v == null || v === "") return `<span class="muted">not recorded</span>`;
  if (Array.isArray(v)) return esc(v.join(", "));
  if (isObj(v)) {
    const rows = Object.entries(v)
      .map(([k, val]) => `<tr><th>${esc(k)}</th><td>${esc(isObj(val) || Array.isArray(val) ? JSON.stringify(val) : val)}</td></tr>`)
      .join("");
    return `<table class="kv">${rows}</table>`;
  }
  return esc(v);
}
// Side-by-side target vs measured feeling profile. Either side may be
// a flat {axis: value} object; axes are the union of both key sets.
function profileTable(target, measured) {
  if (!isObj(target) && !isObj(measured)) {
    return `<p class="muted">No feeling profile recorded yet — the brief should carry a
      <code>feelingProfileTarget</code> and scores.json the measured profile, so
      appropriateness of feeling is checked, not asserted.</p>`;
  }
  const axes = [...new Set([...Object.keys(target || {}), ...Object.keys(measured || {})])];
  const rows = axes.map((a) =>
    `<tr><th>${esc(a)}</th><td>${esc(target?.[a] ?? "—")}</td><td>${esc(measured?.[a] ?? "—")}</td></tr>`).join("");
  return `<table class="kv"><tr><th>axis</th><th>target (brief)</th><th>measured (scores)</th></tr>${rows}</table>`;
}

export async function buildPresentation(bundleDir, opts = {}) {
  const dir = resolve(bundleDir);
  const [bundle, brief, concepts, scores, spec, distinctiveness, evolution] = await Promise.all([
    readJson(dir, "bundle.json"), readJson(dir, "brand-brief.json"),
    readJson(dir, "concepts.json"), readJson(dir, "scores.json"),
    readJson(dir, "brand-spec.json"), readJson(dir, "distinctiveness.json"),
    readJson(dir, "evolution.json"),
  ]);
  const name = opts.name || bundle?.name || brief?.name || spec?.name || "Brand";
  const svg = {};
  for (const f of ["mark.svg", "mark-dark.svg", "mark-mono.svg", "mark-reversed.svg",
    "lockup-horizontal.svg", "lockup-horizontal-dark.svg", "lockup-horizontal-mono.svg",
    "lockup-stacked.svg", "wordmark-only.svg", "wordmark-only-dark.svg",
    "icon-master.svg", "icon-dark.svg", "icon-tinted.svg", "icon-mono.svg",
    "favicon.svg", "favicon-simplified.svg", "construction-diagram.svg",
    "compact-symbol.svg", "future-state.svg"]) {
    svg[f] = await readSvg(dir, f);
  }

  // --- extract rationale (flexible about exact schema, explicit when absent)
  const positioning = brief?.positioning || brief?.positioningSentence || brief?.problem || null;
  const audience = brief?.audience || null;
  const feelingWords = list(brief?.feelingWords || brief?.feeling || scores?.feelingWords);
  const archetype = brief?.archetype
    ? (isObj(brief.archetype)
      ? [brief.archetype.primary, brief.archetype.secondary].filter(Boolean).join(" + ")
      : brief.archetype)
    : null;
  const antiTraits = list(brief?.antiTraits || brief?.anti_traits);
  const traits = list(brief?.traits || brief?.personalityTraits || brief?.personality);
  const profileTarget = brief?.feelingProfileTarget || scores?.feelingProfileTarget
    || spec?.feelingProfileTarget || null;
  const profileMeasured = scores?.feelingProfileMeasured || scores?.feelingProfile
    || (isObj(scores?.feelingMatch) ? scores.feelingMatch : null);
  const feelingMatch = typeof scores?.feelingMatch === "number" ? scores.feelingMatch : null;
  const conceptList = Array.isArray(concepts) ? concepts : list(concepts?.concepts);
  const selected = conceptList.find((c) => c?.selected) || conceptList[0] || null;
  const conceptSentence = scores?.appropriateness?.conceptSentence
    || scores?.conceptSentence || selected?.conceptSentence
    || spec?.conceptSentence || null;
  const appr = scores?.appropriateness || null;
  const faviconOwed = spec?.responsive?.faviconSimplified === "fallback-copy"
    || bundle?.faviconSimplified === "fallback-copy";

  const tile = (label, inner, cls = "") =>
    `<figure class="tile ${cls}">${inner}<figcaption>${esc(label)}</figcaption></figure>`;
  const darkTile = (label, inner) => tile(label, inner, "dark");
  const neighbour = (label, bg, glyph) =>
    `<figure class="tile app"><div class="appicon" style="background:${bg}"><span>${esc(glyph)}</span></div><figcaption>${esc(label)}</figcaption></figure>`;

  const sections = `
<section><h2>1 · Problem</h2>
${brief ? `
  <p class="lede">${esc(positioning || "Positioning not recorded in brand-brief.json.")}</p>
  ${audience ? `<p><strong>Audience:</strong> ${valueHtml(audience)}</p>` : ""}
  ${brief.story ? `<p><strong>Story:</strong> ${esc(brief.story)}</p>` : ""}
  ${list(brief.values).length ? `<p><strong>Values:</strong> ${valueHtml(brief.values)}</p>` : ""}
  ${list(brief.competitors).length ? `<p><strong>Competitors:</strong> ${valueHtml(brief.competitors)}</p>` : ""}
` : `<p class="owed">No brand-brief.json in this bundle — the problem statement is still owed.
  A mark presented without its brief is decoration, not identity. Run Stage 1 (brief)
  and re-export with <code>--brief</code>.</p>`}
</section>

<section><h2>2 · Criteria</h2>
<p>The mark is judged first on <strong>appropriateness of feeling</strong> (Haviv), then
distinctiveness, then simplicity — not on how literally it pictures the product.</p>
<div class="grid2">
  <div><h3>Feeling words</h3><p class="lede">${feelingWords.length ? esc(feelingWords.join(" · ")) : `<span class="muted">not recorded</span>`}</p>
  <h3>Archetype</h3><p>${archetype ? esc(archetype) : `<span class="muted">not recorded</span>`}</p>
  ${traits.length ? `<h3>Personality traits</h3><p>${valueHtml(traits)}</p>` : ""}
  <h3>Anti-traits (must never feel)</h3><p>${antiTraits.length ? valueHtml(antiTraits) : `<span class="muted">not recorded</span>`}</p></div>
  <div><h3>Feeling profile — target vs measured</h3>
  ${profileTable(profileTarget, profileMeasured)}
  ${feelingMatch != null ? `<p><strong>Feeling match:</strong> ${esc(feelingMatch)}</p>` : ""}
  </div>
</div>
</section>

<section><h2>3 · Idea</h2>
${conceptSentence
    ? `<p class="idea">“${esc(conceptSentence)}”</p>
       <p class="muted">One idea, one sentence. If the concept needs a paragraph, the mark is carrying too much.</p>`
    : `<p class="owed">No concept sentence recorded in scores.json / concepts.json — still owed.
       No concept sentence, no candidate.</p>`}
${selected?.name ? `<p><strong>Selected concept:</strong> ${esc(selected.name)}${selected.rationale ? ` — ${esc(selected.rationale)}` : ""}</p>` : ""}
</section>

<section><h2>4 · Mark</h2>
<div class="row">
  ${tile("light", inlineSvg(svg["mark.svg"], "160px"))}
  ${darkTile("dark", inlineSvg(svg["mark-dark.svg"] || svg["mark-reversed.svg"], "160px"))}
  ${tile("mono (currentColor)", `<span style="color:#111318">${inlineSvg(svg["mark-mono.svg"], "160px")}</span>`)}
  ${darkTile("reversed", inlineSvg(svg["mark-reversed.svg"], "160px"))}
</div>
${appr ? `<h3>Appropriateness scores</h3><table class="kv">
  <tr><th>appropriate (feeling)</th><td>${esc(appr.appropriate ?? "—")}</td></tr>
  <tr><th>distinctive</th><td>${esc(appr.distinctive ?? "—")}</td></tr>
  <tr><th>simple</th><td>${esc(appr.simple ?? "—")}</td></tr>
  <tr><th>one idea</th><td>${esc(appr.oneIdea ?? "—")}</td></tr></table>`
    : `<p class="owed">No appropriateness scores in scores.json — Stage 3/4 scoring is still owed.</p>`}
</section>

<section><h2>5 · System</h2>
<p>One mark, a responsive family: detail, colour and the wordmark are removed as size
shrinks — never just scaled down and hoped for.</p>
<div class="row">
  ${tile("primary lockup", inlineSvg(svg["lockup-horizontal.svg"], "320px"))}
  ${darkTile("lockup on dark", inlineSvg(svg["lockup-horizontal-dark.svg"], "320px"))}
</div>
<div class="row">
  ${tile("stacked", inlineSvg(svg["lockup-stacked.svg"], "180px"))}
  ${tile("wordmark only", inlineSvg(svg["wordmark-only.svg"], "260px"))}
  ${tile("icon only", inlineSvg(svg["mark.svg"], "96px"))}
</div>
<h3>Favicon at actual size</h3>
<div class="row">
  ${tile("favicon-simplified 32px", inlineSvg(svg["favicon-simplified.svg"] || svg["favicon.svg"], "32px"))}
  ${tile("favicon-simplified 16px", inlineSvg(svg["favicon-simplified.svg"] || svg["favicon.svg"], "16px"))}
  ${tile("favicon 32px", inlineSvg(svg["favicon.svg"], "32px"))}
  ${tile("favicon 16px", inlineSvg(svg["favicon.svg"], "16px"))}
</div>
${faviconOwed ? `<p class="owed">favicon-simplified.svg is currently a fallback copy of the mono geometry —
  a hand-simplified small-size variant (thicker strokes, fewer details) is still owed.</p>` : ""}
<h3>App-icon appearances</h3>
<div class="row">
  ${tile("icon-master", inlineSvg(svg["icon-master.svg"], "128px"))}
  ${tile("icon-dark", inlineSvg(svg["icon-dark.svg"], "128px"))}
  ${tile("icon-tinted (iOS)", inlineSvg(svg["icon-tinted.svg"], "128px"))}
  ${tile("icon-mono (Android themed)", inlineSvg(svg["icon-mono.svg"], "128px"))}
</div>
<div class="grid2">
  <div><h3>Construction &amp; clear space</h3>${inlineSvg(svg["construction-diagram.svg"], "320px")}
  ${spec?.clearSpace ? `<p><strong>Clear space:</strong> ${esc(spec.clearSpace.unit)} units on the 100-grid,
    on all sides. ${esc(spec.clearSpace.basis || "")}</p>` : `<p class="muted">brand-spec.json missing — clear-space rule not recorded.</p>`}</div>
  <div><h3>Minimum sizes</h3>
  ${spec?.minSizes ? `<table class="kv">
    <tr><th>icon</th><td>${esc(spec.minSizes.iconPx)}px / ${esc(spec.minSizes.iconMm)}mm</td></tr>
    <tr><th>lockup</th><td>${esc(spec.minSizes.lockupPx)}px / ${esc(spec.minSizes.lockupMm)}mm</td></tr></table>
    ${spec.minSizes.formula ? `<p class="muted">${esc(spec.minSizes.formula)}</p>` : ""}`
    : `<p class="muted">brand-spec.json missing — minimum sizes not recorded.</p>`}
  ${spec?.measuredRatios ? `<h3>Measured construction</h3><table class="kv">
    <tr><th>mark span (100-grid)</th><td>${esc(spec.measuredRatios.markSpan)}</td></tr>
    <tr><th>radii</th><td>${esc(list(spec.measuredRatios.radii).join(", ") || "none (straight-edge construction)")}</td></tr>
    <tr><th>stroke widths</th><td>${esc(list(spec.measuredRatios.strokeWidths).join(", ") || "none (filled construction)")}</td></tr></table>` : ""}
  </div>
</div>
</section>

<section><h2>6 · Contexts</h2>
<h3>App-icon grid (among generic neighbours)</h3>
<div class="row apps">
  ${neighbour("Neighbour", "#3B82F6", "N")}
  ${tile(name, `<div class="appicon clip">${inlineSvg(svg["icon-master.svg"], "96px")}</div>`, "app")}
  ${neighbour("Neighbour", "#10B981", "M")}
  ${neighbour("Neighbour", "#F59E0B", "K")}
  ${neighbour("Neighbour", "#8B5CF6", "R")}
  ${neighbour("Neighbour", "#EC4899", "S")}
</div>
<h3>Avatar circle crop</h3>
<div class="row">
  <div class="avatar">${inlineSvg(svg["icon-master.svg"], "128px")}</div>
  <div class="avatar small">${inlineSvg(svg["icon-master.svg"], "64px")}</div>
  <div class="avatar tiny">${inlineSvg(svg["icon-master.svg"], "32px")}</div>
</div>
<h3>Signage bar</h3>
<div class="signage">${inlineSvg(svg["lockup-horizontal-dark.svg"], "360px")}</div>
<h3>Busy background</h3>
<div class="busy"><span style="color:#F8FAFC">${inlineSvg(svg["mark-mono.svg"], "128px")}</span></div>
<h3>Competitor line-up</h3>
<div class="row lineup">
  ${tile("competitor (placeholder)", `<div class="placeholder"></div>`)}
  ${tile(name, inlineSvg(svg["mark.svg"], "96px"))}
  ${tile("competitor (placeholder)", `<div class="placeholder"></div>`)}
  ${tile("competitor (placeholder)", `<div class="placeholder"></div>`)}
</div>
<p class="muted">Placeholder tiles stand in for the real competitor set from the brief —
swap in actual competitor marks at equal height before judging distinctiveness.
Meaning accrues through consistent use; this page is the rationale that keeps that use consistent.</p>
</section>

<section><h2>7 · Distinctiveness &amp; future state</h2>
${distinctiveness ? `<p class="lede">Distinctiveness composite ${esc(distinctiveness.total)}/100
(font-typing distance ${esc(distinctiveness.components?.fontTypingDistance)}/30,
silhouette ${esc(distinctiveness.components?.silhouetteUniqueness)}/20,
memory-draw ${esc(distinctiveness.components?.memoryDrawSimplicity)}/15,
legibility ${esc(distinctiveness.components?.legibility)}/15,
category contrast ${esc(distinctiveness.components?.categoryContrast)}/10,
system ${esc(distinctiveness.components?.systemFlexibility)}/10).
Font-typing: ${esc(distinctiveness.fontTyping?.verdict || "")}.</p>`
  : `<p class="owed">No distinctiveness.json in bundle — run
  <code>scripts/score-distinctiveness.mjs</code>; a typed-font wordmark is not ownable.</p>`}
<h3>Compact symbol (derived from the wordmark letter) &amp; future state</h3>
<div class="row">
  ${tile("compact symbol", inlineSvg(svg["compact-symbol.svg"], "96px"))}
  ${tile("future state: symbol alone", inlineSvg(svg["future-state.svg"], "96px"))}
</div>
<p>${evolution ? `Equity cue: <strong>${esc(evolution.equityCue)}</strong>.
Simplification path: ${esc(list(evolution.simplificationPath).join(" → "))}.`
  : "No evolution.json recorded — design the 10-year simplification path at generation."}
Symbol-alone only where context supplies the name, or after measured
spontaneous recognition &ge;80% (Mastercard two-step). Unintended-reading
checks (flip/rotate/crop, colour-blind contrast) are in distinctiveness.json;
anatomical/profanity resemblance remains a human review step.</p>
</section>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)} — brand presentation</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;margin:0;background:#FAFAFA;color:#111318;line-height:1.55}
  main{max-width:960px;margin:0 auto;padding:40px 24px 80px}
  header{border-bottom:3px solid #111318;padding-bottom:16px;margin-bottom:8px}
  h1{font-size:40px;margin:0} h2{font-size:26px;margin:48px 0 12px} h3{font-size:16px;margin:24px 0 8px}
  .lede{font-size:20px} .idea{font-size:28px;line-height:1.35;font-weight:600}
  .muted{color:#5B6472} .owed{background:#FEF3C7;border:1px solid #F59E0B;padding:12px 16px;border-radius:8px}
  .row{display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap;margin:12px 0}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:32px}
  @media (max-width:720px){.grid2{grid-template-columns:1fr}}
  figure.tile{margin:0;background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:16px}
  figure.tile.dark{background:#111318;color:#F8FAFC}
  figcaption{font-size:12px;color:#5B6472;margin-top:10px;text-align:center}
  figure.tile.dark figcaption{color:#9AA3B2}
  table.kv{border-collapse:collapse} table.kv th,table.kv td{border:1px solid #E5E7EB;padding:6px 12px;text-align:left;font-size:14px;background:#fff}
  .appicon{width:96px;height:96px;border-radius:22px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:40px;font-weight:700}
  .appicon.clip{overflow:hidden;padding:0} .appicon.clip svg{border-radius:22px}
  .avatar{width:128px;height:128px;border-radius:50%;overflow:hidden}
  .avatar.small{width:64px;height:64px}.avatar.tiny{width:32px;height:32px}
  .signage{background:#111318;padding:28px 36px;border-radius:8px}
  .busy{padding:32px;border-radius:8px;display:flex;justify-content:center;
    background:repeating-linear-gradient(45deg,#334155 0 24px,#7C3AED 24px 48px,#0EA5E9 48px 72px,#F59E0B 72px 96px)}
  .placeholder{width:96px;height:96px;border-radius:12px;background:#E5E7EB}
  .missing{width:96px;height:96px;display:flex;align-items:center;justify-content:center;background:#FEE2E2;color:#991B1B;font-size:12px;border-radius:8px}
  code{background:#EEF2F7;padding:1px 5px;border-radius:4px}
</style></head><body><main>
<header><h1>${esc(name)}</h1>
<p class="muted">Brand presentation — problem, criteria, idea, mark, system, contexts.
The logo should convey the feeling, the meaning and the brand identity.</p></header>
${sections}
</main></body></html>
`;
}

// --- CLI ---
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const opt = (n, d = null) => {
    const i = args.indexOf(n);
    return i >= 0 && i + 1 < args.length ? args[i + 1] : d;
  };
  const bundleDir = opt("--bundle");
  if (!bundleDir) {
    console.error("usage: node scripts/present-brand.mjs --bundle <dir> [--out <presentation.html>]");
    process.exit(1);
  }
  const out = opt("--out", join(resolve(bundleDir), "presentation.html"));
  const html = await buildPresentation(bundleDir);
  await writeFile(out, html);
  console.log(`present-brand: ${resolve(bundleDir)} -> ${out} (${html.length} bytes, self-contained, no external resources)`);
}
