#!/usr/bin/env node
// authorship-trail.mjs — the human-authorship trail for a brand mark.
//
// Why this exists: unmodified AI/template output may be non-exclusive
// and hard to copyright/trademark. Protection needs documented human
// creative choices — the brief decisions, the concepts considered, the
// shortlist, the selection rationale, letterform modifications, and
// screening. This file is that record: append-only, timestamped, with
// the actor (human vs agent) named honestly for every entry. Never
// backfill a human choice that did not happen; an honest trail with
// agent entries is worth more than a fabricated one.
//
// Usage:
//   node scripts/authorship-trail.mjs init --brand <Name> --out <authorship-trail.json>
//   node scripts/authorship-trail.mjs add --file <trail> --event <type>
//        --detail <text> [--actor human|agent]     (default actor: agent)
//   node scripts/authorship-trail.mjs show --file <trail>
//
// Event types: brief-locked, concepts-generated, shortlist, selection,
// letterform-modification, screening, export, presentation.
import { readFile, writeFile } from "node:fs/promises";

const NOTICE = "unmodified AI/template output may be non-exclusive and hard to copyright/trademark; protection needs documented human creative choices; generic/shared elements are hard to register; run external knockout search (WIPO/USPTO) before finalising.";
const EVENTS = ["brief-locked", "concepts-generated", "shortlist", "selection",
  "letterform-modification", "screening", "export", "presentation"];

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const usage = () => {
  console.error("usage:\n" +
    "  node scripts/authorship-trail.mjs init --brand <Name> --out <authorship-trail.json>\n" +
    "  node scripts/authorship-trail.mjs add --file <trail> --event <type> --detail <text> [--actor human|agent]\n" +
    "  node scripts/authorship-trail.mjs show --file <trail>\n" +
    `  event types: ${EVENTS.join(", ")}`);
  process.exit(1);
};

async function loadTrail(file) {
  let raw;
  try { raw = await readFile(file, "utf-8"); }
  catch { console.error(`authorship-trail: cannot read ${file} (run init first)`); process.exit(1); }
  try {
    const t = JSON.parse(raw);
    if (!Array.isArray(t.events)) throw new Error("events is not an array");
    return t;
  } catch (e) {
    console.error(`authorship-trail: ${file} is not a valid trail (${e.message})`);
    process.exit(1);
  }
}

if (cmd === "init") {
  const brand = opt("--brand"), out = opt("--out");
  if (!brand || !out) usage();
  const trail = {
    brand,
    createdAt: new Date().toISOString(),
    notice: NOTICE,
    events: [],
  };
  await writeFile(out, JSON.stringify(trail, null, 2) + "\n");
  console.log(`authorship-trail: initialised for "${brand}" -> ${out}`);
  console.log(`  notice: ${NOTICE}`);
} else if (cmd === "add") {
  const file = opt("--file"), event = opt("--event"), detail = opt("--detail");
  const actor = opt("--actor", "agent");
  if (!file || !event || !detail) usage();
  if (!EVENTS.includes(event)) {
    console.error(`authorship-trail: unknown event "${event}" (expected one of: ${EVENTS.join(", ")})`);
    process.exit(1);
  }
  if (!["human", "agent"].includes(actor)) {
    console.error(`authorship-trail: --actor must be human or agent, got "${actor}"`);
    process.exit(1);
  }
  const trail = await loadTrail(file);
  const entry = { ts: new Date().toISOString(), event, actor, detail };
  trail.events.push(entry);
  await writeFile(file, JSON.stringify(trail, null, 2) + "\n");
  console.log(`authorship-trail: ${entry.ts} [${actor}] ${event} — ${detail} (${trail.events.length} entries in ${file})`);
} else if (cmd === "show") {
  const file = opt("--file");
  if (!file) usage();
  const trail = await loadTrail(file);
  console.log(`Authorship trail — ${trail.brand || "(unnamed brand)"} (created ${trail.createdAt || "unknown"})`);
  console.log(`Notice: ${trail.notice || NOTICE}`);
  if (!trail.events.length) console.log("  (no events recorded yet)");
  for (const e of trail.events) {
    console.log(`  ${e.ts} [${e.actor}] ${e.event} — ${e.detail}`);
  }
  console.log(`${trail.events.length} entr${trail.events.length === 1 ? "y" : "ies"}.`);
} else {
  usage();
}
