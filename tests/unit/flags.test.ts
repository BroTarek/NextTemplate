// @vitest-environment node
import { describe, expect, it } from "vitest";
import { bucket, evaluateFlag } from "@/lib/flags/evaluate";

describe("feature flags", () => {
  it("buckets are stable per user and independent per flag", () => {
    expect(bucket("newDashboardCharts", "user-42")).toBe(bucket("newDashboardCharts", "user-42"));
    const differs = Array.from({ length: 50 }, (_, i) => bucket("a", `u${i}`) !== bucket("b", `u${i}`));
    expect(differs.some(Boolean)).toBe(true);
  });

  it("a 25% rollout reaches roughly 25% of users", () => {
    const on = Array.from({ length: 10_000 }, (_, i) =>
      evaluateFlag("newDashboardCharts", { userId: `u${i}`, environment: "production" }),
    ).filter(Boolean).length;
    expect(on / 10_000).toBeGreaterThan(0.22);
    expect(on / 10_000).toBeLessThan(0.28);
  });

  it("environment restrictions win over defaults", () => {
    expect(evaluateFlag("pwaOffline", { environment: "production" })).toBe(false);
  });

  it("role targeting", () => {
    expect(evaluateFlag("auditLog", { environment: "production", role: "viewer" })).toBe(false);
    expect(evaluateFlag("auditLog", { environment: "production", role: "manager" })).toBe(true);
  });

  it("tenant overrides win over everything", () => {
    expect(evaluateFlag("auditLog", { environment: "production", role: "admin", tenantOverrides: { auditLog: false } })).toBe(false);
  });

  it("remote kill switch turns a flag off without a deploy", () => {
    expect(evaluateFlag("exports", { environment: "production", remote: { exports: { defaultValue: false } } })).toBe(false);
  });
});
