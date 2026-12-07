---
title: Review criteria
description: What a maintainer actually checks before signing a certification — the free-tier boundary, the evidence bar, and where judgment is involved.
---

> **Documentation has moved.** [Open this page on the official documentation portal](https://docs.openauthcert.org/docs/review-criteria).


# Review criteria

What gets checked before any application is signed. The point of writing it
down: where the criteria require judgment, you should be able to disagree
with the call while verifying exactly what it was.

## The free-tier boundary

A claimed capability counts as **free** when all of these hold:

- It works in a tier that costs nothing — not a time-limited trial, not a
  "contact us" tier.
- It is not gated behind a paid add-on, plugin or license key.
- Any seat, user or connection cap in the free tier still leaves the feature
  genuinely usable. As a working rule, a cap below **5 seats/users** is
  treated as a demo, not a free tier, unless the review notes justify
  otherwise in writing.
- "Free for now" counts — certification is a point-in-time attestation, the
  badge expires in 12 months, and the probe + revocation process exists
  precisely for tiers that later regress.

## The certification boundary

The capability must belong to **the evaluated product distribution itself** —
see the normative [eligibility table](/docs/spec#certification-boundary).
In review terms:

- **Native or bundled: eligible.** Implemented in the product, or shipped as a
  first-party module inside the standard free distribution. Needing an admin to
  *activate or configure* a bundled module changes nothing — activation is not
  installation.
- **Anything installed separately: not eligible.** First-party extension from a
  marketplace, third-party or community plugin, external authentication
  gateway, paid module, subscription entitlement, or trial — none of these can
  be certified as the product's capability. An independently distributed
  extension never inherits its host product's certification identity.
- **A required counterpart is not an implementation.** A product acting as
  OIDC RP against some external IdP, or binding to an external LDAP directory,
  is exercising its own implementation — eligible. An external component
  *supplying* the implementation the product lacks is not.
- **The protocol role must match the claim** — OIDC Provider vs Relying Party,
  SAML IdP vs SP, LDAP binding vs being an LDAP server. Evidence for the wrong
  role supports nothing.

The applicant declares the model per claim in the badge's
[`implementations`](/docs/spec#fields) field; the reviewer verifies the
declaration against the evidence. Schema and the signing-time eligibility gate
refuse anything outside the boundary mechanically, but the judgment of
*whether "bundled" is actually true for this edition and version* is the
reviewer's.

## Evidence, claim by claim

For **each** requested claim, the review establishes all six, against the
declared edition and exact version:

1. The capability exists in the evaluated product version.
2. It is available without commercial entitlement.
3. It belongs to the evaluated product distribution (not a separate download).
4. No separately installed extension supplies the claimed functionality.
5. The product implements the correct protocol role for the badge type.
6. The evidence actually covers the declared edition and version.

Public endpoint availability, a green CI run and generic protocol
documentation are each **insufficient on their own** — none of them answers
points 2–4.

## Eligibility verdicts

A claim's eligibility decision takes exactly two values: **eligible** or
**not eligible**. An assessment that is still incomplete stays in review — it
is *not* a third verdict. Words like "candidate", "potentially eligible" or
"pending verification" describe work in progress and never authorize
issuance: nothing is signed until every claim in the application is
explicitly eligible. Eligibility is also not lifecycle status: `pending`,
`certified`, `revoked` describe where a badge is in its life, not whether a
claim met the boundary.

## The evidence bar

- **Public, stable URLs** stating the capability and the tier it ships in —
  vendor docs or pricing pages, not marketing claims. These go into
  `evidence_urls` and must stay valid.
- Where documentation is ambiguous, reviewers ask for something
  reproducible: a demo tenant, a setup guide that can be followed, or a
  configuration walkthrough.
- **Review-verified claims get more scrutiny, not less.** OIDC (RP role),
  LDAP and multi-IdP claims are never machine-vouched ([why](/docs/spec#badge-types)),
  so for these the review notes must say what was actually looked at.
- Declared `checks` endpoints must belong to the product being certified —
  a discovery document or metadata URL that merely points at someone else's
  infrastructure is not evidence.

## Who is applying

- **Vendor-submitted** applications (the default) must pass the
  [domain challenge](/apply#_4-open-a-pull-request): the GitHub
  account applying is vouched for by the vendor's own domain.
- **Community-submitted** applications (`"submission": "community"` in the
  badge) need no domain challenge — the applicant claims nothing on the
  vendor's behalf. The registry labels these entries *community-submitted*,
  and the review leans entirely on public evidence.

## Where judgment is involved

Seat-cap edge cases, "is this tier really free", and evidence quality are
judgment calls. The rule that keeps them honest: **the reasoning is written
in the application PR and in the badge's `notes`**, the decision lands in the
[review ledger](/docs/governance#the-review-ledger) under the account that
made it, and a wrong call can be [disputed](/docs/governance#disputes-and-appeals)
in public, against that written reasoning.

## Worked reference assessments

Three real products, assessed **on documentation alone**, to calibrate the
boundary. These are reference cases for reviewers — *not* authorizations to
certify: an actual application still pins an exact version, verifies the
distribution contents and licensing, and goes through the full review. (All
three have since gone through exactly that: real community applications were
reviewed and certified on 2026-12-07, with claims matching these assessments —
see their entries in the [registry](/registry).)

**authentik (open source)** — an identity provider whose free distribution
natively implements the IdP role plus LDAP, OIDC and SAML:
`free-sso-idp`, `free-ldap-support`, `free-oidc-support`, `free-saml-support`
all documentary-eligible as `native`; `multi-idp-ready` follows from any two.
(Pricing: goauthentik.io/pricing; sources and providers docs: docs.goauthentik.io.)

**Nextcloud (community edition)** — the bundled first-party `user_ldap` app
ships inside the standard distribution and only needs admin activation:
`free-ldap-support` is documentary-eligible as `bundled` +
`activation_required`. Its OIDC and SAML support, by contrast, lives in
separately installed apps from the app store (`oidc`, `user_oidc`,
`user_saml`) — **outside the boundary**, however official they are. No
`free-sso-idp`, no `free-oidc-support`, no `free-saml-support`, and with one
eligible foundational claim, no `multi-idp-ready`.

**Gitea (open source)** — native LDAP authentication, a native OAuth2/OIDC
provider, and native OIDC client support: `free-sso-idp`,
`free-ldap-support`, `free-oidc-support` documentary-eligible as `native`,
hence `multi-idp-ready`. SAML is documented as an enterprise feature —
commercial entitlement, **not eligible** as `free-saml-support`.

See also: [apply](/apply) · [governance](/docs/governance) ·
[badge specification](/docs/spec)
