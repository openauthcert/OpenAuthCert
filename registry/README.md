# The OpenAuthCert registry

This tree is the registry itself — every file here is public, reviewable
data.

## Layout

- `badge-registry/<vendor>/<application>/<version>.json` — one signed badge
  per certified release. The signed payload is the whole document minus
  `digital_signature`, canonicalized per the
  [badge specification](https://docs.openauthcert.org/docs/spec).
- `vendor-registry/vendors.json` — the vendor directory: a top-level
  `version` date (maintained by tooling — applicants leave it unchanged)
  and the `vendors` array. Entry fields: `id` (matches the registry path
  segment), `name`, `website` (`https://` — required for the domain challenge),
  optional `contact` (a published business address only, never personal),
  and `example: true` only for documentation examples (never set it
  yourself).
- `review-ledger.jsonl` — one JSON line per certification decision, human
  and automated. Fields: `ts`, `action` (`certified` · `renewed` ·
  `revoked` · `denied` · `amended` — a signed badge re-signed with
  maintainer-authorized metadata, dates untouched), `slugs`, `reviewed_by` (the GitHub account that
  dispatched the signing run, or the automation id with its run URL in
  `note`), `pr`, `head_sha`, optional `note`.
- `audits/` — point-in-time audit reports over the registry (e.g. the
  certification-boundary impact report); documentation, not signed data.
- `evidence/` — empty on `main`; the nightly probe's dated evidence lives on
  the append-only `evidence-data` branch. Evidence lives ONLY there: a PR
  from the `evidence-data` branch must never be merged into `main` (the
  `registry-gate` check flags registry changes that did not come through the
  signing workflows).

## License

Registry data is licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — credit
"OpenAuthCert — openauthcert.org" — to the extent the Initiative holds
rights in it (probe evidence may quote vendors' own material; rights in that
material remain with its owners). The code elsewhere in this repository is
Apache-2.0. Details: [terms](https://openauthcert.org/terms).
