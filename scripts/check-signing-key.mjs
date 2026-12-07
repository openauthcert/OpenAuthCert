// Pre-sign trust-root check, run by every signing workflow right after the
// seed is materialized: derive the public key from the OAC_PRIVATE_KEY_B64
// seed and compare it (canonical SPKI DER, never PEM text) against the
// committed trust root. A mismatched secret — stale after a rotation, or
// mangled when pasted — stops the run HERE with an unambiguous error instead
// of signing badges that the in-run `validate` then rejects as
// "signature invalid".
//
// Env: SEED_FILE (file holding the secret: raw seed / PKCS#8 DER base64 /
//      PEM, as privateKeyFromB64 accepts), PUB_FILE (the committed public
//      key PEM; default specs/badge-spec/public.pem).
// Exit 0 = match; exit 1 = mismatch or unreadable input. Never prints any
// key material.
import { readFileSync } from "node:fs";
import {
  privateKeyFromB64,
  publicPemMatchesPrivate,
} from "../packages/core/dist/index.js";

const seedFile = process.env.SEED_FILE;
const pubFile = process.env.PUB_FILE || "specs/badge-spec/public.pem";
if (!seedFile) {
  console.error("check-signing-key: SEED_FILE is not set");
  process.exit(1);
}

let priv;
try {
  priv = privateKeyFromB64(readFileSync(seedFile, "utf8"));
} catch (err) {
  console.error(`check-signing-key: the signing secret is not a usable key: ${String(err)}`);
  process.exit(1);
}

const pem = readFileSync(pubFile, "utf8");
if (!publicPemMatchesPrivate(pem, priv)) {
  console.error(
    `::error::signing key does not match the committed public key (${pubFile}). ` +
      "The OAC_PRIVATE_KEY_B64 secret belongs to a different keypair — stale after a rotation, " +
      "or mangled when it was saved. Fix the environment secret (or finish the rotation) and re-run; " +
      "nothing was signed.",
  );
  process.exit(1);
}
console.log(`signing key matches the committed public key (${pubFile})`);
