/**
 * Certification-boundary eligibility rules. Pure — safe in the browser.
 *
 * The JSON Schema already makes ineligible implementation models unrepresentable
 * (the `model` enum has no value for separately installed extensions, community
 * plugins, external gateways, paid modules or trials). This module adds the
 * semantic rules a schema cannot express:
 *
 *  - `multi-idp-ready` is composite: it requires at least two DISTINCT
 *    foundational capabilities in the same badge, and never has its own
 *    implementations entry.
 *  - `implementations` keys must correspond to claimed badge_types.
 *  - Badges issued on/after the enforcement date must declare an
 *    implementations entry for every foundational claim (older signed badges
 *    are grandfathered; their review predates the structured metadata).
 */
import type { Badge, FoundationalBadgeType } from "./types.js";
import { FOUNDATIONAL_BADGE_TYPES } from "./types.js";

/**
 * Badges issued at/after this instant must carry claim-level
 * `implementations` metadata. Badges issued before it are grandfathered —
 * their eligibility was reviewed under the same boundary, pre-dating the
 * structured field.
 */
export const BOUNDARY_METADATA_REQUIRED_FROM = "2026-12-07T00:00:00Z";

const FOUNDATIONAL = new Set<string>(FOUNDATIONAL_BADGE_TYPES);

/**
 * True when this badge, as stored in the registry, must carry an
 * `implementations` entry for every foundational claim: everything the
 * Initiative has signed (certified or revoked) since the enforcement date.
 */
export function requiresImplementations(badge: Badge): boolean {
  if (badge.status !== "certified" && badge.status !== "revoked") return false;
  if (!badge.issued_at) return false;
  const issued = Date.parse(badge.issued_at);
  // Fail CLOSED: a review date that doesn't parse (e.g. an RFC 3339 leap
  // second Ajv accepts but Date.parse refuses) never grandfathers a badge.
  if (Number.isNaN(issued)) return true;
  return issued >= Date.parse(BOUNDARY_METADATA_REQUIRED_FROM);
}

/**
 * Certification-boundary errors for one badge. Schema validation runs
 * separately and first; this checks only the cross-field rules.
 *
 * `requireImplementations` — when true (at issuance, and for registry badges
 * where {@link requiresImplementations} says so), every foundational claim in
 * `badge_types` must have an `implementations` entry.
 */
export function eligibilityErrors(
  badge: Badge,
  opts: { requireImplementations: boolean },
): string[] {
  // Schema validation normally runs first, but this module is also exported
  // to the browser (no Ajv there) — so never assume shape: fail closed.
  const shape = badge as unknown;
  if (shape === null || typeof shape !== "object" || Array.isArray(shape)) {
    return ["badge must be a JSON object"];
  }
  const errors: string[] = [];
  const types = Array.isArray(badge.badge_types) ? badge.badge_types : [];
  // DISTINCT foundational claims (schema uniqueItems also forbids duplicates,
  // but this function must not weaken without it).
  const foundationalClaims = [...new Set(types)].filter((t) =>
    FOUNDATIONAL.has(t),
  );

  if (types.includes("multi-idp-ready") && foundationalClaims.length < 2) {
    errors.push(
      `multi-idp-ready requires at least two independently eligible foundational capabilities (${FOUNDATIONAL_BADGE_TYPES.join(
        ", ",
      )}) in badge_types — found ${foundationalClaims.length}. Multiple configurations of the same protocol do not satisfy the composite claim.`,
    );
  }

  const impl = badge.implementations ?? {};
  for (const key of Object.keys(impl)) {
    // Only foundational capabilities carry an implementation model (the
    // composite multi-idp-ready never does — schema enforces this too).
    if (!FOUNDATIONAL.has(key)) {
      errors.push(
        `implementations declares "${key}", which is not a foundational capability — only ${FOUNDATIONAL_BADGE_TYPES.join(", ")} carry an implementation model`,
      );
    } else if (!types.includes(key as FoundationalBadgeType)) {
      errors.push(
        `implementations declares "${key}" which is not in badge_types — every implementation entry must correspond to a claimed capability`,
      );
    }
  }

  if (opts.requireImplementations) {
    for (const claim of foundationalClaims) {
      if (!(claim as FoundationalBadgeType in impl) || !impl[claim as FoundationalBadgeType]) {
        errors.push(
          `claim "${claim}" has no implementations entry — issuance requires the implementation model (native or bundled) to be declared and reviewed for every foundational claim`,
        );
      }
    }
  }

  return errors;
}
