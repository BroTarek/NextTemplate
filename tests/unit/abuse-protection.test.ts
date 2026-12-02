// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { pseudonymizeEmail, truncateIp } from "@/lib/privacy/pii";
import { trustedTypesCspDirectives } from "@/lib/security/trusted-types";

describe("verifyTurnstile (siteverify mocked by MSW)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("accepts a valid token", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    expect(await verifyTurnstile("valid-token", { action: "login" })).toEqual({ success: true });
  });

  it("rejects a token Cloudflare rejects", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    const result = await verifyTurnstile("fail", { action: "login" });
    expect(result).toMatchObject({ success: false, reason: "invalid-input-response" });
  });

  it("rejects a missing token without calling Cloudflare", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    expect(await verifyTurnstile(null, { action: "register" })).toMatchObject({ success: false, reason: "missing-token" });
  });

  it("fails CLOSED in production when the secret is missing", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("APP_ENV", "production");
    expect((await verifyTurnstile("x", { action: "login" })).success).toBe(false);
  });

  it("is skipped in development when not configured", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("APP_ENV", "development");
    expect((await verifyTurnstile(null, { action: "login" })).success).toBe(true);
  });
});

describe("PII in logs", () => {
  it("pseudonymises emails deterministically, case-insensitively, keeping the domain", () => {
    const a = pseudonymizeEmail("Sara@Example.com");
    expect(a).toBe(pseudonymizeEmail(" sara@example.com "));
    expect(a).toMatch(/^u_[0-9a-f]{16}@example\.com$/);
    expect(a).not.toContain("sara");
  });

  it("truncates IP addresses", () => {
    expect(truncateIp("197.45.12.201")).toBe("197.45.12.0");
    expect(truncateIp("2001:db8:85a3:8d3:1319:8a2e:370:7348")).toBe("2001:db8:85a3::");
  });
});

describe("Trusted Types header", () => {
  it("requires trusted types for scripts and allow-lists the policies", () => {
    const header = trustedTypesCspDirectives("https://sentry.example/report");
    expect(header).toContain("require-trusted-types-for 'script'");
    expect(header).toContain("trusted-types default dompurify");
    expect(header).toContain("report-uri https://sentry.example/report");
  });
});
