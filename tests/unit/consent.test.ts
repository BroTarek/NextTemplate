import { afterEach, describe, expect, it } from "vitest";
import { CONSENT_VERSION, getConsent, parseConsent, saveConsent, serializeConsent } from "@/lib/privacy/consent";

describe("consent", () => {
  afterEach(() => {
    document.cookie = "consent=; path=/; max-age=0";
  });

  it("no choice yet → null (nothing optional may run)", () => {
    expect(getConsent()).toBeNull();
  });

  it("round-trips through the cookie", () => {
    saveConsent({ analytics: true, replays: false });
    expect(getConsent()).toMatchObject({ version: CONSENT_VERSION, analytics: true, replays: false });
  });

  it("asks again when the consent version changes (new purpose or processor)", () => {
    const old = serializeConsent({ version: CONSENT_VERSION - 1, analytics: true, replays: true, decidedAt: "2026-01-01" });
    expect(parseConsent(old)).toBeNull();
  });

  it("treats anything but literal true as not consented", () => {
    const tampered = encodeURIComponent(JSON.stringify({ version: CONSENT_VERSION, analytics: "yes", replays: 1 }));
    expect(parseConsent(tampered)).toMatchObject({ analytics: false, replays: false });
  });

  it("ignores garbage", () => {
    expect(parseConsent("%%%not-json")).toBeNull();
  });
});
