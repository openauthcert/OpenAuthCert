/** Badge types and enums. Pure — safe to import in the browser. */

export const BADGE_TYPES = [
  "free-sso-idp",
  "free-ldap-support",
  "free-oidc-support",
  "free-saml-support",
  "multi-idp-ready",
] as const;

export type BadgeType = (typeof BADGE_TYPES)[number];

/**
 * The foundational protocol capabilities — everything except the composite
 * `multi-idp-ready`, which is derived from at least two of these.
 */
export const FOUNDATIONAL_BADGE_TYPES = [
  "free-sso-idp",
  "free-ldap-support",
  "free-oidc-support",
  "free-saml-support",
] as const;

export type FoundationalBadgeType = (typeof FOUNDATIONAL_BADGE_TYPES)[number];

/**
 * Boundary-eligible implementation models. There is deliberately no value for
 * separately installed extensions, community plugins, external gateways, paid
 * modules or trials: those are outside the certification boundary, so a badge
 * carrying one can never validate.
 */
export const IMPLEMENTATION_MODELS = ["native", "bundled"] as const;

export type ImplementationModel = (typeof IMPLEMENTATION_MODELS)[number];

/** How the evaluated product provides one claimed capability. */
export interface ClaimImplementation {
  model: ImplementationModel;
  /** Administrative activation needed (never counts as installation). */
  activation_required?: boolean;
}

export const BADGE_STATUSES = [
  "certified",
  "pending",
  "revoked",
  "denied",
] as const;

export type BadgeStatus = (typeof BADGE_STATUSES)[number];

/** Live endpoints the compliance probe re-tests. All optional. */
export interface BadgeChecks {
  oidc_discovery?: string;
  saml_metadata?: string;
  ldap?: string;
  docs?: string;
}

export interface Badge {
  /**
   * Pinned signing-contract version ("2"), REQUIRED and signed — the domain
   * separator that stops a document shaped for another spec version from
   * ever verifying as a v2 badge.
   */
  spec_version?: string;
  /** Optional stable external reference (UUID v4, lowercase). Signed. */
  id?: string;
  vendor: string;
  application: string;
  version: string;
  /** The capabilities this badge certifies — one or several, never implied. */
  badge_types: BadgeType[];
  status: BadgeStatus;
  /**
   * Who submitted the application: the vendor (domain-verified) or a
   * community member (no domain challenge; the registry labels these
   * community-submitted). Absent = vendor.
   */
  submission?: "vendor" | "community";
  /** Set by the Initiative at signing; absent while an application is pending. */
  issued_at?: string;
  /** Certification lapses after this instant (RFC 3339 date-time). */
  expires_at?: string;
  revoked_at?: string;
  evidence_urls?: string[];
  checks?: BadgeChecks;
  /**
   * Per-claim implementation model (certification boundary). Required on
   * badges issued on/after 2026-12-07; see eligibility.ts.
   */
  implementations?: Partial<Record<FoundationalBadgeType, ClaimImplementation>>;
  notes?: string;
  digital_signature: string;
}

/**
 * The lifecycle state actually shown to consumers. Unlike the stored `status`,
 * "expired" is computed from `expires_at` (no re-signing needed), mirroring how
 * a TLS certificate expires intrinsically.
 */
export type EffectiveStatus =
  | "certified"
  | "expired"
  | "revoked"
  | "pending"
  | "denied";
