/**
 * End-to-end test of the issuance eligibility gate
 * (scripts/check-application-eligibility.mjs) exactly as the signing workflow
 * runs it: node child process, script from the repo, application data in a
 * temp BADGE_ROOT. Requires `pnpm -r build` (the script imports core's dist).
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const GATE = join(REPO_ROOT, "scripts", "check-application-eligibility.mjs");

interface GateResult {
  code: number;
  stdout: string;
  stderr: string;
}

async function gate(files: string[], root: string): Promise<GateResult> {
  try {
    const { stdout, stderr } = await run(process.execPath, [GATE], {
      cwd: REPO_ROOT,
      env: {
        ...process.env,
        APPLICATION_FILES: files.join("\n"),
        BADGE_ROOT: root,
      },
    });
    return { code: 0, stdout, stderr };
  } catch (err) {
    const e = err as { code?: number; stdout?: string; stderr?: string };
    return { code: e.code ?? 1, stdout: e.stdout ?? "", stderr: e.stderr ?? "" };
  }
}

const REL = "registry/badge-registry/acme-cloud/cloud-sso/2.0.0.json";

function application(overrides: Record<string, unknown>): Record<string, unknown> {
  return {
    spec_version: "2",
    vendor: "acme-cloud",
    application: "cloud-sso",
    version: "2.0.0",
    badge_types: ["free-ldap-support"],
    status: "pending",
    submission: "community",
    evidence_urls: ["https://example.org/docs/ldap"],
    implementations: { "free-ldap-support": { model: "native" } },
    digital_signature: "",
    ...overrides,
  };
}

describe("issuance eligibility gate (signing workflow)", () => {
  let root: string;

  beforeAll(() => {
    expect(
      existsSync(join(REPO_ROOT, "packages", "core", "dist", "index.js")),
      "core dist missing; run pnpm -r build first",
    ).toBe(true);
    root = mkdtempSync(join(tmpdir(), "oac-gate-"));
  });
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  function write(badge: Record<string, unknown>): void {
    const full = join(root, REL);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, JSON.stringify(badge, null, 2) + "\n");
  }

  it("passes a complete eligible application", async () => {
    write(application({}));
    const r = await gate([REL], root);
    expect(r.stderr).toBe("");
    expect(r.code).toBe(0);
    expect(r.stdout).toMatch(/ready for the human signing decision/);
  });

  it("blocks issuance when the eligibility assessment is missing (green CI is not enough)", async () => {
    write(application({ implementations: undefined }));
    const r = await gate([REL], root);
    expect(r.code).toBe(1);
    expect(r.stderr).toMatch(/no implementations entry/);
  });

  it("blocks an ineligible implementation model at the schema", async () => {
    write(
      application({
        implementations: { "free-ldap-support": { model: "external_gateway" } },
      }),
    );
    const r = await gate([REL], root);
    expect(r.code).toBe(1);
    expect(r.stderr).toMatch(/schema/);
  });

  it("blocks multi-idp-ready without two distinct foundational claims", async () => {
    write(
      application({
        badge_types: ["free-ldap-support", "multi-idp-ready"],
      }),
    );
    const r = await gate([REL], root);
    expect(r.code).toBe(1);
    expect(r.stderr).toMatch(/multi-idp-ready requires at least two/);
  });

  it("blocks issuance on missing evidence", async () => {
    write(application({ evidence_urls: [] }));
    const r = await gate([REL], root);
    expect(r.code).toBe(1);
    expect(r.stderr).toMatch(/evidence_urls is missing or empty/);
  });

  it("refuses an empty file list instead of passing vacuously", async () => {
    const r = await gate([], root);
    expect(r.code).toBe(1);
    expect(r.stderr).toMatch(/nothing to assess/);
  });
});
