// Certification-boundary eligibility gate, run by the signing workflow on the
// application's badge files BEFORE anything is signed.
//
// What it enforces at issuance (on top of schema validation, which already
// makes ineligible implementation models unrepresentable — the `model` enum
// has no value for separately installed extensions, community plugins,
// external gateways, paid modules or trials):
//
//   1. Every application file parses, has no duplicate JSON keys, and passes
//      the v2 schema as a pending application.
//   2. Every foundational claim declares its implementations entry
//      (model: native | bundled) — an application that never completed the
//      eligibility assessment cannot reach signing, however green its CI is.
//   3. multi-idp-ready is backed by at least two distinct foundational claims.
//   4. evidence_urls is present and non-empty — incomplete evidence blocks
//      issuance.
//
// The workflow always runs the copy of this script from the BASE branch; the
// application contributes data only. Exit 0 = every file eligible for the
// human signing decision; exit 1 = issuance blocked, reasons on stderr.
//
// Env: APPLICATION_FILES (newline-separated badge paths, resolved against the
//      working tree or BADGE_ROOT when set).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  findDuplicateJsonKey,
  schemaErrors,
  eligibilityErrors,
} from "../packages/core/dist/index.js";

const files = (process.env.APPLICATION_FILES ?? "")
  .split("\n")
  .map((f) => f.trim())
  .filter(Boolean);
const root = process.env.BADGE_ROOT || ".";

if (files.length === 0) {
  console.error("eligibility gate: APPLICATION_FILES is empty — nothing to assess");
  process.exit(1);
}

const problems = [];
for (const rel of files) {
  const raw = readFileSync(join(root, rel), "utf8");
  const dup = findDuplicateJsonKey(raw);
  if (dup !== null) {
    problems.push(`${rel}: duplicate JSON key ${JSON.stringify(dup)}`);
    continue;
  }
  let badge;
  try {
    badge = JSON.parse(raw);
  } catch (err) {
    problems.push(`${rel}: not valid JSON: ${String(err)}`);
    continue;
  }
  for (const e of schemaErrors(badge)) problems.push(`${rel}: schema ${e}`);
  for (const e of eligibilityErrors(badge, { requireImplementations: true })) {
    problems.push(`${rel}: ${e}`);
  }
  if (!Array.isArray(badge.evidence_urls) || badge.evidence_urls.length === 0) {
    problems.push(
      `${rel}: evidence_urls is missing or empty — issuance requires public evidence for every claim (capability exists in the evaluated version, is free of commercial entitlement, belongs to the evaluated distribution, needs no separate extension, and matches the claimed protocol role)`,
    );
  }
}

if (problems.length > 0) {
  console.error(`eligibility gate: ISSUANCE BLOCKED — ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(
  `eligibility gate: ${files.length} application file(s) carry complete claim-level implementation metadata and evidence — ready for the human signing decision`,
);
