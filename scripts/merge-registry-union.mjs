// Conflict resolver for the two registry files every certification touches:
//   - registry/review-ledger.jsonl  -> line union, order preserved (append-only)
//   - registry/vendor-registry/vendors.json -> entry union by id
// Called during an automated merge of main into an open certify/* branch.
//
// Env: OURS_<N>/THEIRS_<N> pairs are not used — instead the caller passes
//   LEDGER_OURS / LEDGER_THEIRS and/or VENDORS_OURS / VENDORS_THEIRS as file
//   paths; whichever pair is present gets resolved, written to the in-repo
//   path, and reported.
import { readFileSync, writeFileSync } from "node:fs";

function unionLedger(ours, theirs) {
  const seen = [];
  for (const file of [ours, theirs]) {
    for (const raw of readFileSync(file, "utf8").split("\n")) {
      const line = raw.trimEnd();
      if (line && !seen.includes(line)) seen.push(line);
    }
  }
  // Chronological order: ledger lines carry ISO timestamps first.
  seen.sort((a, b) => {
    const ta = JSON.parse(a).ts ?? "";
    const tb = JSON.parse(b).ts ?? "";
    return ta < tb ? -1 : ta > tb ? 1 : 0;
  });
  writeFileSync("registry/review-ledger.jsonl", seen.join("\n") + "\n");
  console.log(`ledger union: ${seen.length} entries`);
}

function unionVendors(ours, theirs) {
  const a = JSON.parse(readFileSync(ours, "utf8"));
  const b = JSON.parse(readFileSync(theirs, "utf8"));
  const ids = new Set(a.vendors.map((v) => v.id));
  for (const v of b.vendors) {
    if (!ids.has(v.id)) {
      a.vendors.push(v);
      ids.add(v.id);
    }
  }
  a.version = [a.version ?? "", b.version ?? ""].sort().at(-1);
  writeFileSync(
    "registry/vendor-registry/vendors.json",
    JSON.stringify(a, null, 2) + "\n",
  );
  console.log(`vendors union: ${[...ids].join(", ")}`);
}

if (process.env.LEDGER_OURS && process.env.LEDGER_THEIRS) {
  unionLedger(process.env.LEDGER_OURS, process.env.LEDGER_THEIRS);
}
if (process.env.VENDORS_OURS && process.env.VENDORS_THEIRS) {
  unionVendors(process.env.VENDORS_OURS, process.env.VENDORS_THEIRS);
}
