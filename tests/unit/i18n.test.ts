// @vitest-environment node
import { describe, expect, it } from "vitest";
import { formatCurrency, formatDateOnly, formatList, pluralCategory } from "@/lib/i18n/format";
import { utcToZonedLocal, zonedLocalToUtc } from "@/lib/i18n/timezone";
import en from "@/messages/en.json";
import ar from "@/messages/ar.json";
import fr from "@/messages/fr.json";
import es from "@/messages/es.json";

describe("time zones", () => {
  it("converts a Cairo wall-clock time to UTC (UTC+2 in December)", () => {
    expect(zonedLocalToUtc("2026-12-02T10:30", "Africa/Cairo")).toBe("2026-12-02T08:30:00.000Z");
  });

  it("round-trips UTC → local input value → UTC", () => {
    const utc = "2026-07-15T21:45:00.000Z";
    for (const tz of ["Africa/Cairo", "Asia/Riyadh", "America/New_York", "Asia/Kolkata"]) {
      expect(zonedLocalToUtc(utcToZonedLocal(utc, tz), tz)).toBe(utc);
    }
  });

  it("date-only values never shift a day", () => {
    expect(formatDateOnly("2026-12-02", "en")).toBe("Dec 2, 2026");
  });
});

describe("Intl formatting", () => {
  it("formats EGP with Arabic-Indic digits for Arabic", () => {
    expect(formatCurrency(1234.5, "ar")).toMatch(/[٠-٩]/);
  });

  it("uses the locale's list conjunction", () => {
    expect(formatList(["Ali", "Sara", "Omar"], "en")).toBe("Ali, Sara, and Omar");
  });

  it("knows Arabic has six plural categories", () => {
    expect([0, 1, 2, 3, 11, 100].map((n) => pluralCategory(n, "ar"))).toEqual(["zero", "one", "two", "few", "many", "other"]);
  });
});

describe("message catalogues", () => {
  const keys = (obj: object, prefix = ""): string[] =>
    Object.entries(obj).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

  it.each([["ar", ar], ["fr", fr], ["es", es]])("%s has exactly the same keys as en", (_name, catalogue) => {
    expect(keys(catalogue).sort()).toEqual(keys(en).sort());
  });
});
