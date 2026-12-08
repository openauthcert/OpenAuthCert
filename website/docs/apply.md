---
title: Apply for certification
description: How to apply for an OpenAuthCert badge — criteria, evidence, review, signing, and how to keep your certification current.
---

# Apply for an OpenAuthCert badge

Certification is free. The whole process happens in the open, through the public
repository, so other vendors and deployers can learn from every review.

## Choose your application route

Search the [registry](/registry) and the [vendor directory](https://github.com/openauthcert/openauthcert/blob/main/registry/vendor-registry/vendors.json) before choosing an ID.

| Scenario | Add vendor entry in the same PR? | `submission` | Domain challenge? |
|---|---|---|---|
| New vendor applying directly | Yes | `vendor` | Yes |
| Existing vendor applying directly | No | `vendor` | Yes |
| Community applying for a new vendor | Yes | `community` | No |
| Community applying for an existing vendor | No | `community` | No |

Vendor registration identifies the organization; domain verification establishes that the GitHub applicant represents it. Neither proves that a product offers free authentication. All four routes require the same evidence review and the Initiative's signature.

For a new vendor, choose a unique, stable lowercase ID, preferably a recognizable organization slug. Vendor and application IDs must match `^[a-z0-9][a-z0-9._-]*$`. Reuse the existing vendor ID for every product and version; do not create a second entry or change existing entries. Release identifiers match `^[A-Za-z0-9][A-Za-z0-9._-]*$`.

## 1. Confirm you meet the criteria

Pick the [badge type](https://docs.openauthcert.org/docs/spec#badge-types) you are claiming and make sure the feature is
available **in your product's free tier** — not trialware, not seat-limited to
uselessness, not behind an "enterprise" paywall.

Then check the [certification boundary](https://docs.openauthcert.org/docs/spec#certification-boundary):
the capability must be provided by **the product distribution itself** —
implemented natively, or as a first-party module bundled with the standard
free distribution (needing admin activation is fine). A capability that only
exists after separately installing an extension (even your own official one),
a community plugin, an external authentication gateway, or a paid module is
**not certifiable** for the product. Also make sure your product implements
the **role** the badge type names — OIDC RP for `free-oidc-support`, the
provider role for `free-sso-idp`, SAML SP for `free-saml-support`, directory
binding for `free-ldap-support`.

## 2. Prepare the badge JSON

Fork the repository on GitHub, create a branch, and add one file per
product/version at the canonical path (one application PR may add **several**
badge files — e.g. several products from the same vendor; they are reviewed
together and one certification PR signs them all):

```
registry/badge-registry/<vendor>/<application>/<version>.json
```

Include the required fields from the [specification](https://docs.openauthcert.org/docs/spec#fields) with
`status: "pending"` and an **empty** `digital_signature` (`""`) — applications are
unsigned by design; only the Initiative signs. List in `badge_types` **only the
capabilities you actually offer for free** (one or several): the badge, the registry
entry and the status image all name exactly what was certified, nothing more.

A complete pending application looks like this — copy and adapt it. Do **not**
include `issued_at` or `expires_at`: the Initiative stamps both at signing.

```json
{
  "spec_version": "2",
  "vendor": "your-vendor-id",
  "application": "your-application-id",
  "version": "1.0.0",
  "badge_types": [
    "free-oidc-support",
    "free-saml-support"
  ],
  "status": "pending",
  "submission": "vendor",
  "implementations": {
    "free-oidc-support": { "model": "native" },
    "free-saml-support": { "model": "native" }
  },
  "evidence_urls": [
    "https://example.com/docs/sso",
    "https://example.com/pricing"
  ],
  "checks": {
    "oidc_discovery": "https://id.example.com/.well-known/openid-configuration",
    "saml_metadata": "https://id.example.com/saml/metadata",
    "docs": "https://example.com/docs/sso"
  },
  "digital_signature": ""
}
```

(`checks` is optional — see below for when to declare it.)

`implementations` is the [certification boundary](https://docs.openauthcert.org/docs/spec#certification-boundary)
made explicit: for **each** foundational claim, declare how your product
provides it — `"native"` (implemented in the product) or `"bundled"`
(first-party module shipped inside the standard free distribution; add
`"activation_required": true` when an admin has to switch it on). The
composite `multi-idp-ready` claim gets **no** entry — it follows from two or
more distinct eligible claims. There is deliberately no value for separately
installed extensions, plugins, gateways or paid modules: if that is how the
capability arrives, it is outside the boundary and cannot be applied for.
Signing is refused mechanically when any foundational claim lacks its
`implementations` entry.

If your vendor is new to the registry, add its entry to
`registry/vendor-registry/vendors.json` in the same PR:

```json
{
  "id": "your-vendor-id",
  "name": "Your Vendor Name",
  "website": "https://example.com"
}
```

`contact` is optional and, if given, must be a published business address the
vendor wants public — never a personal one. Never set `example: true`; that
flag marks the registry's fictional documentation entry.

### Community application example

For a hypothetical on-premises product, add `registry/badge-registry/example-vendor/example-product/1.0.0.json`:

```json
{
  "spec_version": "2",
  "vendor": "example-vendor",
  "application": "example-product",
  "version": "1.0.0",
  "badge_types": ["free-ldap-support", "free-oidc-support"],
  "status": "pending",
  "submission": "community",
  "implementations": {
    "free-ldap-support": { "model": "bundled", "activation_required": true },
    "free-oidc-support": { "model": "native" }
  },
  "evidence_urls": [
    "https://example.com/docs/authentication",
    "https://example.com/pricing"
  ],
  "digital_signature": ""
}
```

These URLs and IDs are illustrative; replace them with actual public evidence and identifiers. If the vendor is new, append its ID, name and HTTPS website to the existing vendors array in the same PR. If it already exists, leave the directory unchanged. For a direct vendor application, use the same structure with `"submission": "vendor"` and publish the domain challenge described below. An absent `submission` field defaults to `vendor`, so declare it explicitly.

The PR may add new badge files and, when needed, append matching new vendor entries to `registry/vendor-registry/vendors.json`. Do not modify or remove existing badge files or vendor entries, or include unrelated files.

Two different kinds of supporting material — don't mix them up:

- `evidence_urls` — public docs, release notes or walkthroughs proving the claim.
  **This is what reviewers weigh during the human review**: strong public evidence is
  the main factor in approval.
- `checks` — live, stable endpoints (OIDC discovery URL, SAML metadata URL, docs
  page) that the [nightly probe](https://docs.openauthcert.org/docs/governance#staying-certified) re-tests **after**
  certification, forever. These URLs must stay valid for the life of the badge —
  moving them reads as a failure. For cloud/SaaS products with SSO-IdP or SAML
  claims, reviewers will normally expect `checks`; those claims, with matching
  checks, are displayed as *probe · nightly*; claims without, as *review-verified*.
  OIDC (RP) claims are always review-verified by policy — a discovery document is
  the IdP's artifact, not your product's — though an optional `docs` check monitors
  your public documentation. LDAP claims are likewise always review-verified — no
  network probe can prove a directory bind is free — so an on-prem-only LDAP
  product with no public endpoints simply omits `checks` and is reviewed by a human
  at issuance and renewal.

## 3. Add supporting evidence

Link public evidence in `evidence_urls`. **This field is required in practice:
signing is mechanically refused when it is missing or empty.** Static artifacts
(PDFs, captures) can additionally be attached to the application PR for
reviewers.

## 4. Open a pull request

Open the PR from your fork. By opening an application PR you agree that everything
in it becomes part of the public registry, published under CC BY 4.0
([terms](/terms)). CI (`validate-badges`) immediately checks the schema and
the registry path. **A red check means the PR cannot merge** — the errors are listed
in the CI log; push fixes to your branch and it re-runs. One red check is
different: **`registry-gate` stays red on every application PR, by design** — it
exists so that unsigned badges can never merge directly, and it turns green only
on the certification PR the Initiative's signing run opens. It is not yours to
fix, and asking for a direct merge won't help. Nothing is closed
automatically while your application is pending; maintainers close applications
only after an extended period of inactivity.

CI also runs the **domain challenge** (`verify-vendor`): the vendor you apply
for must vouch for *your GitHub account* on its own domain. Make sure your
vendor has an entry (with its `https://` website) in
`registry/vendor-registry/vendors.json` — add it in the same PR if it's new —
and serve this plain-text file on that domain:

```
# https://<your-domain>/.well-known/openauthcert-challenge.txt
vendor=<your-vendor-id>
github=<your-github-username>
```

The file must answer at exactly that URL with HTTP 200 — **redirects are
refused** (an apex domain that redirects to `www.` fails; serve the file on the
very host named in your `vendors.json` `website`). **Keep the file in place
until your badge is signed**: the signing run re-checks it, and the PR's own
green check is only advisory. For a vendor already in the directory, the
website recorded on `main` is authoritative — an application PR cannot
re-point it.

A red `verify-vendor` check tells reviewers the applicant has not proven they
represent the vendor; approval won't happen without it (or a documented
maintainer override for genuine edge cases).

**Not from the vendor? Apply anyway — as a community submission.** Anyone may
submit an application for software they merely use: set
`"submission": "community"` in the badge JSON. No domain challenge runs — you
are not claiming to speak for the vendor — and the registry permanently labels
the entry **community-submitted**, so nobody can mistake it for a
vendor-confirmed one. The review itself is identical: public evidence, the
same [criteria](https://docs.openauthcert.org/docs/review-criteria), the same signature. If your vendor's
only web presence is a GitHub repository: the challenge file works on any
static site, GitHub Pages included (serve
`/.well-known/openauthcert-challenge.txt` from the Pages root) — but if you
control no domain at all, the community path is exactly for you.

Your **GitHub account is the contact channel** for everything that follows — review
questions, renewal, compliance issues. The Initiative never asks for or stores an
email address, so nothing private ends up in the public registry.

## 5. Review

Maintainers verify the evidence and discuss **in the PR's comment thread** — that's
the "discussion": public questions and answers right on your pull request. Update the
badge JSON based on findings.
Stuck at any point? Open a
[help issue](https://github.com/openauthcert/openauthcert/issues/new?template=application-help.yml).

**If the application is denied**, the PR is closed with the reasoning written in
the thread, and the decision is recorded in the public
[review ledger](https://docs.openauthcert.org/docs/governance#the-review-ledger) (action `denied`). Nothing
lands in the registry. You may re-apply at any time with new evidence, and a
decision you believe is wrong can be [disputed](https://docs.openauthcert.org/docs/governance#disputes-and-appeals).

## 6. Certification (signing)

On approval, a maintainer triggers the `sign-badge` workflow with just your PR
number; the workflow captures and pins the exact commit under review and signs
only that (pushing after capture is refused, so a push after approval means a
fresh review). GitHub Actions — using the Initiative's key, which never leaves the
repository's secret store and is released only behind one more human approval — flips the badge to
`certified`, stamps `issued_at` and `expires_at` (+12 months), signs it, and
opens an auto-merging certification PR. Once that PR merges, your application PR
is closed automatically. The site redeploys; your badge appears in the
[registry](/registry) within minutes.

## What happens after you submit

- **Within minutes** — CI reports. `validate-badges` (schema + registry path)
  must be green, and `verify-vendor` too for vendor submissions; push fixes
  until they are. You will also see a `ci / build-test` check — that one tests
  the project's own code, runs on every PR, and is not about your application. `registry-gate` stays **red for the whole life of your
  application** — that is normal, and not yours to fix.
- **Days** — a maintainer reviews your evidence against the published
  [criteria](https://docs.openauthcert.org/docs/review-criteria) and asks questions publicly in the PR thread.
- **On approval** — the maintainer dispatches the signing run pinned to the
  exact commit they reviewed; a second human approval releases the signing key,
  and a certification PR opens carrying your signed badge.
- **Automatically** — the certification PR merges once its checks pass, your
  application PR is closed, and your badge goes live.

The maintainer side of this pipeline is documented step by step in
[maintainer operations](https://docs.openauthcert.org/docs/operations).

## Keeping your certification

- **Automatic renewal (fully probe-covered badges)** — renewal is automatic only
  when **every** certified claim is probe-covered: `free-sso-idp` (via your own OIDC
  discovery document) and `free-saml-support` (via your own SP metadata) — and the
  badge already carries its claim-level
  [`implementations`](https://docs.openauthcert.org/docs/spec#certification-boundary) metadata (a badge issued
  before that field existed goes through one review renewal first). If the
  nightly probe record is clean, renewal needs **no action from anyone**: in the
  weeks before expiry the `renew-badges` workflow re-signs the badge for another
  12 months, extending from the old expiry date. The probe re-verifies that the
  declared public endpoints are still present and answering; free-ness was
  established by human review at issuance.
- **Review renewal (badges with any review-verified claim)** — a badge carrying
  `free-oidc-support`, `free-ldap-support` (always) or `multi-idp-ready` renews
  through a review PR (same process as applying) before expiry: those claims are
  review-verified by policy, at issuance and at renewal. The renewal review
  re-checks the [certification boundary](https://docs.openauthcert.org/docs/spec#certification-boundary),
  and a badge issued before the boundary metadata existed picks up its
  `implementations` entries at this point — grandfathering ends at the
  badge's next review.
- **If it expires anyway** — the badge displays as **expired** everywhere (registry,
  embedded SVG, `/verify`) until renewed; nothing is deleted, and renewal is the same
  process at any later date.
- **New release of a certified product?** That is a fresh application adding a
  new `<version>.json` next to the old one — the existing badge stays valid for
  its own version until it expires. Certify the releases deployers actually
  pin, not every patch.
- **Continuous compliance** — the nightly probe re-tests your `checks` endpoints. If
  your declared endpoints fail for **seven consecutive probe
  runs**, the badge is re-signed as **revoked** (after a human approval of the signing
  run) via a public PR that a maintainer merges.

## Show your badge

Every registry entry has an **Embed this badge** panel with copy-paste snippets. All
variants render the live status image — it flips to *expired* or *revoked* on its
own, so the status on your site always tracks the registry (load the image from
`openauthcert.org`; don't copy it — see the [badge usage policy](https://docs.openauthcert.org/docs/badge-usage)):

- **Markdown / HTML image**, linking to your registry entry:

  ```html
  <a href="https://openauthcert.org/registry?vendor=VENDOR&app=APPLICATION"><img
    src="https://openauthcert.org/badges/VENDOR/APPLICATION/VERSION.svg"
    alt="OpenAuthCert status"></a>
  ```

- **Clickable JS widget** — a placeholder plus one script tag; clicking the badge opens
  your entry in the registry:

  ```html
  <div data-openauthcert
       data-vendor="VENDOR"
       data-application="APPLICATION"
       data-version="VERSION"></div>
  <script src="https://openauthcert.org/embed.js" async></script>
  ```

The widget sets no cookies, does no tracking, and makes no network calls beyond
loading the badge image.

**Dark page?** Every badge is also served as a white-background variant with a
hairline border: append `-white` to the image filename
(`…/VERSION-white.svg`), or set `data-variant="white"` on the widget `div`.
