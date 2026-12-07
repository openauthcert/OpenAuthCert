// Applies registry/audits/2026-12-implementations-backfill.json to the badge
// files in the worktree: sets the claim-level `implementations` metadata (and
// appends the odd scope note) on badges signed before the certification
// boundary's enforcement date. It only MUTATES the JSON — signing happens
// afterwards, in the workflow, with the gated key; a badge this script
// touched but the key did not re-sign fails `validate` and can never merge.
//
// Hard refusals, so the backfill cannot drift into a general edit tool:
//   - target badge must exist, be "certified", and carry a signature;
//   - target badge must NOT already have implementations (run-once semantics);
//   - the metadata's keys must be a subset of the badge's own badge_types
//     (checked again by `validate`'s eligibility rules afterwards);
//   - issued_at / expires_at are never touched.
//
// Env: BACKFILL_FILE (default registry/audits/2026-12-implementations-backfill.json).
// Prints one "amended <slug>" line per badge for the ledger step.
import { readFileSync, writeFileSync } from "node:fs";

const planPath =
  process.env.BACKFILL_FILE ?? "registry/audits/2026-12-implementations-backfill.json";
const plan = JSON.parse(readFileSync(planPath, "utf8"));

if (!Array.isArray(plan.badges) || plan.badges.length === 0) {
  console.error(`backfill: ${planPath} lists no badges`);
  process.exit(1);
}

for (const entry of plan.badges) {
  const { file, implementations, append_note } = entry;
  let badge;
  try {
    badge = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    console.error(`backfill: cannot read ${file}: ${String(err)}`);
    process.exit(1);
  }
  if (badge.status !== "certified" || !badge.digital_signature) {
    console.error(`backfill: ${file} is not a signed certified badge — refused`);
    process.exit(1);
  }
  if (badge.implementations) {
    console.error(`backfill: ${file} already carries implementations — refused (run-once)`);
    process.exit(1);
  }
  if (!implementations || typeof implementations !== "object") {
    console.error(`backfill: ${file} has no implementations in the plan — refused`);
    process.exit(1);
  }
  const types = new Set(badge.badge_types ?? []);
  for (const key of Object.keys(implementations)) {
    if (!types.has(key)) {
      console.error(`backfill: ${file}: plan declares "${key}" which is not in badge_types — refused`);
      process.exit(1);
    }
  }
  badge.implementations = implementations;
  if (typeof append_note === "string" && append_note.length > 0) {
    // APPEND — never overwrite the recorded review note.
    badge.notes = badge.notes ? `${badge.notes} ${append_note}` : append_note;
  }
  // The signature is now stale ON PURPOSE: the workflow re-signs right after,
  // preserving issued_at/expires_at (sign only fills absent dates).
  writeFileSync(file, JSON.stringify(badge, null, 2) + "\n");
  console.log(
    `amended ${file.replace(/^registry\/badge-registry\//, "").replace(/\.json$/, "")}`,
  );
}
