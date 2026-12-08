# Certification-boundary impact report — December 2026

Audit of every certification in the registry against the certification
boundary introduced in spec v2 (`implementations` field, eligibility rules):
capabilities must be provided by the evaluated product's standard free
distribution itself — natively or as a bundled first-party module — never by a
separately installed extension, community plugin, external authentication
gateway, or commercial entitlement.

**Scope and method.** All 6 registry entries as of 2026-12-06, assessed
against their recorded `evidence_urls` and `notes`. This report **changes
nothing**: no badge is modified, invalidated, revoked or re-signed. Every
remediation below is a recommendation that requires an explicit maintainer
decision. All existing badges pre-date the enforcement date (2026-12-07), so
none is required to carry `implementations` until its next signing event;
all of them hold review-verified claims, so all renew through a fresh review
within 12 months — that review is where each entry picks up its structured
implementation metadata.

---

## 1. acme-cloud / cloud-sso / 1.0.0

- **Claims:** `free-oidc-support`, `free-saml-support`
- **Existing evidence:** a self-referential spec link; the vendor itself is
  fictional (`.test` website per RFC 6761) — the entry is the documented
  format example (`example: true` vendor), not a real certification.
- **Boundary discrepancy:** none — the entry certifies nothing real.
- **Remediation:** when the example is next re-signed for documentation
  purposes, include `implementations` so the example demonstrates the full
  current format.
- **Maintainer decision required:** none (housekeeping only).

## 2. keycloak / keycloak / 26.8.2

- **Claims:** `free-sso-idp`, `free-ldap-support`, `free-oidc-support`,
  `free-saml-support`, `multi-idp-ready`
- **Existing evidence:** upstream download page, release notes, server admin
  documentation, version-pinned features document and license, OIDC layers doc.
- **Boundary assessment:** all five claims rest on functionality in the
  upstream open-source distribution itself: OIDC OP + SAML IdP (→
  `free-sso-idp`, native), LDAP/AD user federation (native), identity
  brokering as OIDC RP (native) and as SAML SP (native). `multi-idp-ready`
  rests on four distinct foundational claims — well above the two required. No
  claim relies on a separate extension, marketplace plugin, gateway or paid
  entitlement. The notes already scope the entry away from commercial
  Red Hat distributions. **Conformant with the boundary.**
- **Identified discrepancy (process, not boundary):** the badge is
  `certified` while its own notes record "Functional verification and
  version-pinned license review pending". Under the eligibility-verdict rule
  now in [review criteria](https://docs.openauthcert.org/docs/review-criteria), an
  incomplete assessment is not a positive verdict and would not reach
  issuance today.
- **Recommended remediation:** complete the functional verification and the
  version-pinned license review at (or before) the renewal review; add
  `implementations` entries (`native` for all four foundational claims) at
  that signing.
- **Maintainer decision required:** accept the badge as-is until renewal
  (documentary evidence was the recorded review basis), or schedule an early
  re-review. Revocation is not indicated: no evidence contradicts any claim.

## 3. proxmox / proxmox-ve / 9.3

- **Claims:** `free-ldap-support`, `free-oidc-support`
- **Existing evidence:** vendor user-management documentation (LDAP and
  OpenID Connect realms), features page, pricing page, get-started page.
- **Boundary assessment:** LDAP realms and the OIDC relying-party realm are
  implemented in the product itself and present in the free installation;
  subscriptions provide support and the enterprise package repository, not
  authentication features. The declared OIDC role is RP — correct for
  `free-oidc-support`. Requiring an external IdP/directory to exercise these
  is the normal counterpart case, not an external implementation.
  **Conformant with the boundary.**
- **Identified discrepancy (process):** same as Keycloak — notes record
  "Functional verification on an unsubscribed 9.3 installation remains
  pending" on a certified badge.
- **Recommended remediation:** perform the unsubscribed-install verification
  at renewal; add `implementations` (`native` × 2) at that signing.
- **Maintainer decision required:** accept until renewal or schedule early
  re-review. No revocation indicated.

## 4. proxmox / proxmox-backup-server / 4.2

- **Claims / evidence / assessment:** as for Proxmox VE — LDAP and OIDC-RP
  realms in the product, free distribution, subscriptions are support-only.
  **Conformant with the boundary**; same pending-verification process
  discrepancy.
- **Remediation / decision:** as for Proxmox VE.

## 5. proxmox / proxmox-mail-gateway / 9.1

- **Claims:** `free-ldap-support`, `free-oidc-support`
- **Existing evidence:** vendor documentation; notes record the scoping:
  "LDAP claim limited to end-user spam quarantine authentication; OIDC for
  management access. Review scope before signing."
- **Boundary assessment:** both capabilities are in the product's free
  distribution — no extension, gateway or paid module involved.
  **Conformant with the boundary.** The LDAP *role* is directory binding
  (end-user quarantine login), which is the role `free-ldap-support`
  certifies; the narrow surface (quarantine, not management) is a scope
  question, not a boundary violation.
- **Identified discrepancy (scope + process):** the notes instructed "Review
  scope before signing" and no review outcome is recorded; the
  pending-verification wording is also present. A deployer reading the badge
  could reasonably expect LDAP login for administration, which the evidence
  does not establish.
- **Recommended remediation:** at renewal, either (a) record explicitly that
  quarantine-only LDAP binding satisfies `free-ldap-support` and say so in
  `notes`, or (b) drop the LDAP claim for this product. Add
  `implementations` at that signing.
- **Maintainer decision (2026-12-07):** option **(a)** — keep both claims.
  The product provides OIDC (RP) for management login and LDAP binding for
  end-user quarantine login; at renewal the badge `notes` must state the
  LDAP scope explicitly (quarantine login only, not management access).

## 6. proxmox / proxmox-datacenter-manager / 1.2

- **Claims / evidence / assessment:** as for Proxmox VE — LDAP and OIDC-RP
  realms, free distribution. **Conformant with the boundary**; same
  pending-verification process discrepancy.
- **Remediation / decision:** as for Proxmox VE.

---

## Summary

| Certification | Boundary verdict | Discrepancy | Action needed |
|---|---|---|---|
| acme-cloud/cloud-sso 1.0.0 | n/a (fictional example) | — | housekeeping at next example re-sign |
| keycloak/keycloak 26.8.2 | conformant | verification recorded as pending on a certified badge | complete at renewal; add `implementations` |
| proxmox/proxmox-ve 9.3 | conformant | verification pending | complete at renewal; add `implementations` |
| proxmox/proxmox-backup-server 4.2 | conformant | verification pending | complete at renewal; add `implementations` |
| proxmox/proxmox-mail-gateway 9.1 | conformant | LDAP scope (decided 2026-12-07: keep, note quarantine-only) + verification pending | at renewal: scope note in `notes` + `implementations` |
| proxmox/proxmox-datacenter-manager 1.2 | conformant | verification pending | complete at renewal; add `implementations` |

**No existing claim was found to rely on a separately installed extension, an
external authentication implementation, or a commercial entitlement.** The
discrepancies found are process-level (certification issued while the notes
still describe verification as pending — community submissions reviewed on
documentary evidence) plus one open scope question (PMG LDAP). The boundary
rules shipped with this report make the *metadata omission* unrepeatable:
issuance now mechanically requires declared claim-level implementation
metadata and evidence. Whether the recorded verification is actually complete
remains a human judgment — the binary eligibility-verdict rule in the review
criteria is what closes that part of the gap.

---

## Addendum — maintainer decisions recorded (2026-12-08)

1. **Process discrepancy ("verification pending" notes on certified badges;
   findings 2–6 above):** the maintainer accepts the five community
   submissions on their recorded documentary-evidence basis **until each
   badge's renewal review**, where functional verification and
   version-pinned license review must be completed before re-signing. No
   revocation is indicated; no signed record is modified.
2. **PMG LDAP scope:** decided 2026-12-07, option (a) — recorded in §5 above
   and implemented in the badge's notes by the metadata backfill
   (ledger action `amended`, 2026-12-07).
3. **Metadata backfill:** completed 2026-12-07 for all six pre-boundary
   badges (see the `amended` ledger entry); the remediation recommended in
   this report's summary table is therefore done, except the
   renewal-time verification items above.
