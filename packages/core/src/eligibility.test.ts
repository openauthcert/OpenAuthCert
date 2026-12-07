/**
 * Certification-boundary regression suite. Each case maps to a scenario from
 * the boundary specification: eligible implementation models are accepted,
 * ineligible ones cannot even be represented (schema), the composite
 * multi-idp-ready claim needs two distinct foundational capabilities, and
 * incomplete assessments block issuance.
 */
import { describe, it, expect } from "vitest";
import { schemaErrors } from "./schema.js";
import {
  eligibilityErrors,
  requiresImplementations,
  BOUNDARY_METADATA_REQUIRED_FROM,
} from "./eligibility.js";
import type { Badge } from "./types.js";

const base: Badge = {
  spec_version: "2",
  vendor: "acme-cloud",
  application: "cloud-sso",
  version: "1.0.0",
  badge_types: ["free-ldap-support"],
  status: "pending",
  evidence_urls: ["https://example.org/docs/ldap"],
  digital_signature: "",
};

const atIssuance = { requireImplementations: true };

describe("certification boundary — eligible implementation models", () => {
  it("accepts native free LDAP authentication", () => {
    const b: Badge = {
      ...base,
      implementations: { "free-ldap-support": { model: "native" } },
    };
    expect(schemaErrors(b)).toEqual([]);
    expect(eligibilityErrors(b, atIssuance)).toEqual([]);
  });

  it("accepts a bundled LDAP module requiring administrative activation", () => {
    const b: Badge = {
      ...base,
      implementations: {
        "free-ldap-support": { model: "bundled", activation_required: true },
      },
    };
    expect(schemaErrors(b)).toEqual([]);
    expect(eligibilityErrors(b, atIssuance)).toEqual([]);
  });

  it("accepts a bundled module that only needs a standard runtime dependency (no field exists to disqualify runtime deps)", () => {
    // A standard runtime/OS dependency is not an extension: the bundled model
    // stays eligible and nothing in the schema marks runtime deps ineligible.
    const b: Badge = {
      ...base,
      implementations: { "free-ldap-support": { model: "bundled" } },
    };
    expect(schemaErrors(b)).toEqual([]);
    expect(eligibilityErrors(b, atIssuance)).toEqual([]);
  });

  it("accepts a product acting as OIDC client (RP) against a normal external IdP", () => {
    // Requiring an external IdP to EXERCISE the protocol is not the same as an
    // external component SUPPLYING the missing implementation: the RP claim is
    // about the product's own code.
    const b: Badge = {
      ...base,
      badge_types: ["free-oidc-support"],
      implementations: { "free-oidc-support": { model: "native" } },
    };
    expect(schemaErrors(b)).toEqual([]);
    expect(eligibilityErrors(b, atIssuance)).toEqual([]);
  });
});

describe("certification boundary — ineligible models are unrepresentable", () => {
  const ineligibleModels = [
    "separate_extension", // separately installed first-party extension
    "third_party_extension", // separately installed third-party extension
    "community_plugin", // independently distributed community plugin
    "external_gateway", // external authentication proxy/gateway
    "commercial", // paid module / subscription
    "trial", // time-limited trial functionality
  ];

  for (const model of ineligibleModels) {
    it(`rejects implementation model "${model}" at the schema`, () => {
      const b = {
        ...base,
        implementations: { "free-ldap-support": { model } },
      };
      expect(schemaErrors(b).join(" ")).toMatch(/implementations|model|enum/);
    });
  }

  it("rejects boolean escape hatches (requires_paid_entitlement etc. are not declarable)", () => {
    const b = {
      ...base,
      implementations: {
        "free-ldap-support": { model: "native", requires_paid_entitlement: false },
      },
    };
    expect(schemaErrors(b).length).toBeGreaterThan(0);
  });

  it("rejects an implementations entry for the composite multi-idp-ready claim", () => {
    const b = {
      ...base,
      badge_types: ["free-ldap-support", "free-oidc-support", "multi-idp-ready"],
      implementations: { "multi-idp-ready": { model: "native" } },
    };
    expect(schemaErrors(b).length).toBeGreaterThan(0);
  });

  it("rejects an implementations entry without a model", () => {
    const b = {
      ...base,
      implementations: { "free-ldap-support": { activation_required: true } },
    };
    expect(schemaErrors(b).join(" ")).toMatch(/model/);
  });
});

describe("multi-idp-ready composite rule", () => {
  it("accepts two eligible foundational claims", () => {
    const b: Badge = {
      ...base,
      badge_types: ["free-ldap-support", "free-oidc-support", "multi-idp-ready"],
      implementations: {
        "free-ldap-support": { model: "native" },
        "free-oidc-support": { model: "native" },
      },
    };
    expect(schemaErrors(b)).toEqual([]);
    expect(eligibilityErrors(b, atIssuance)).toEqual([]);
  });

  it("rejects multi-idp-ready backed by a single foundational claim (multiple LDAP servers are one capability)", () => {
    const b: Badge = {
      ...base,
      badge_types: ["free-ldap-support", "multi-idp-ready"],
      implementations: { "free-ldap-support": { model: "native" } },
    };
    expect(eligibilityErrors(b, atIssuance).join(" ")).toMatch(
      /multi-idp-ready requires at least two/,
    );
  });

  it("rejects multi-idp-ready with no foundational claim at all", () => {
    const b: Badge = { ...base, badge_types: ["multi-idp-ready"] };
    expect(eligibilityErrors(b, atIssuance).join(" ")).toMatch(
      /multi-idp-ready requires at least two/,
    );
  });
});

describe("issuance blocking — incomplete assessments", () => {
  it("blocks issuance when a foundational claim has no implementations entry", () => {
    // Green CI alone never equals a completed eligibility review: without the
    // reviewed implementation metadata the claim cannot reach signing.
    const b: Badge = { ...base };
    expect(eligibilityErrors(b, atIssuance).join(" ")).toMatch(
      /no implementations entry/,
    );
  });

  it("blocks issuance when only one of two claims was assessed", () => {
    const b: Badge = {
      ...base,
      badge_types: ["free-ldap-support", "free-saml-support"],
      implementations: { "free-ldap-support": { model: "native" } },
    };
    const errs = eligibilityErrors(b, atIssuance).join(" ");
    expect(errs).toMatch(/free-saml-support/);
    expect(errs).not.toMatch(/"free-ldap-support" has no implementations/);
  });

  it("rejects implementations entries for capabilities that are not claimed", () => {
    const b: Badge = {
      ...base,
      implementations: {
        "free-ldap-support": { model: "native" },
        "free-saml-support": { model: "native" },
      },
    };
    expect(eligibilityErrors(b, atIssuance).join(" ")).toMatch(
      /not in badge_types/,
    );
  });
});

describe("grandfathering of previously signed badges", () => {
  const signed = (issued_at: string): Badge => ({
    ...base,
    status: "certified",
    issued_at,
    expires_at: "2099-01-01T00:00:00Z",
    digital_signature: "AA==",
  });

  it("does not require implementations on badges issued before the enforcement date", () => {
    const b = signed("2026-12-06T19:15:33Z");
    expect(requiresImplementations(b)).toBe(false);
    expect(
      eligibilityErrors(b, { requireImplementations: requiresImplementations(b) }),
    ).toEqual([]);
  });

  it("requires implementations on badges issued at/after the enforcement date", () => {
    const b = signed(BOUNDARY_METADATA_REQUIRED_FROM);
    expect(requiresImplementations(b)).toBe(true);
    expect(
      eligibilityErrors(b, { requireImplementations: true }).join(" "),
    ).toMatch(/no implementations entry/);
  });

  it("keeps grandfathering across revocation (issued_at is the review date)", () => {
    const b: Badge = {
      ...signed("2026-12-06T19:15:33Z"),
      status: "revoked",
      revoked_at: "2027-01-01T00:00:00Z",
    };
    expect(requiresImplementations(b)).toBe(false);
  });

  it("never requires implementations on pending applications in the registry walk (the signing gate enforces it at issuance)", () => {
    expect(requiresImplementations(base)).toBe(false);
  });

  it("fails CLOSED on an unparseable issued_at (e.g. a leap second Ajv accepts but Date.parse refuses)", () => {
    const b = signed("2027-06-30T23:59:60Z");
    expect(Number.isNaN(Date.parse(b.issued_at!))).toBe(true);
    expect(requiresImplementations(b)).toBe(true);
  });
});

describe("hardening — behavior without a schema validator in front", () => {
  it("returns an error (never throws) on a non-object badge", () => {
    for (const junk of [null, [], "x", 42]) {
      expect(eligibilityErrors(junk as unknown as Badge, atIssuance)).toEqual([
        "badge must be a JSON object",
      ]);
    }
  });

  it("counts DISTINCT foundational claims even with duplicated badge_types (schema uniqueItems absent)", () => {
    const b = {
      ...base,
      badge_types: ["multi-idp-ready", "free-oidc-support", "free-oidc-support"],
    } as unknown as Badge;
    expect(eligibilityErrors(b, { requireImplementations: false }).join(" ")).toMatch(
      /multi-idp-ready requires at least two/,
    );
  });

  it("flags an implementations entry for multi-idp-ready itself, independent of the schema", () => {
    const b = {
      ...base,
      badge_types: ["free-ldap-support", "free-oidc-support", "multi-idp-ready"],
      implementations: {
        "free-ldap-support": { model: "native" },
        "free-oidc-support": { model: "native" },
        "multi-idp-ready": { model: "native" },
      },
    } as unknown as Badge;
    expect(eligibilityErrors(b, atIssuance).join(" ")).toMatch(
      /not a foundational capability/,
    );
  });
});
