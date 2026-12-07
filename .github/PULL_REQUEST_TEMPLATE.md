<!-- Keep the section that applies, delete the other. -->

## Code change

- What does this change, and why?
- Tests run locally: `pnpm -r build && pnpm -r test` →

## Certification application

See the full guide: https://openauthcert.org/apply

- [ ] This PR only adds new badge files and, if needed, appends new vendor entries to `registry/vendor-registry/vendors.json`; existing records remain unchanged.
- [ ] The badge JSON has `"spec_version": "2"`, `"status": "pending"`, an
      empty `"digital_signature"`, and **no** `issued_at`/`expires_at`
      (the Initiative stamps dates at signing).
- [ ] Every foundational claim in `badge_types` has its entry in
      `implementations` (`"native"` or `"bundled"`), and the capability is
      provided by the product's standard free distribution itself — **not** by
      a separately installed extension, community plugin, external
      authentication gateway, paid module or trial
      (see the [certification boundary](https://docs.openauthcert.org/docs/spec#certification-boundary)).
- [ ] `evidence_urls` lists public `https://` evidence for every claim —
      signing is mechanically refused when it is missing or empty.
- [ ] Each claim matches the protocol role its badge type certifies
      (OIDC RP for `free-oidc-support`, provider role for `free-sso-idp`,
      SAML SP for `free-saml-support`, directory binding for
      `free-ldap-support`).
- [ ] My vendor has an entry in `registry/vendor-registry/vendors.json`
      (added in this PR if new).
- [ ] Vendor-submitted: the challenge file is live at
      `https://<your-domain>/.well-known/openauthcert-challenge.txt`
      (`vendor=` and `github=` lines) — **or** this is a community
      submission (`"submission": "community"`, no challenge needed).
- [ ] I understand the `registry-gate` check stays red on application PRs —
      maintainers sign after review, and the certification PR is what merges;
      do not ask for a direct merge.
- [ ] I understand everything in this PR becomes part of the public
      registry, published under CC BY 4.0.
