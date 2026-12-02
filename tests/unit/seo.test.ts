// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { alternatesFor } from "@/lib/seo/metadata";

describe("SEO", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("hreflang: every language version plus x-default", () => {
    const alt = alternatesFor("/privacy", "ar");
    expect(alt?.canonical).toBe("/ar/privacy");
    expect(alt?.languages).toMatchObject({ en: "/privacy", ar: "/ar/privacy", fr: "/fr/privacy", es: "/es/privacy", "x-default": "/privacy" });
  });

  it("sitemap lists public pages in every locale with their alternates, and nothing private", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(3 * 4);
    expect(entries.every((e) => Object.keys(e.alternates?.languages ?? {}).length === 4)).toBe(true);
    expect(entries.some((e) => /dashboard|users|admin|audit/.test(e.url))).toBe(false);
  });

  it("non-production environments are never indexed", () => {
    vi.stubEnv("APP_ENV", "staging");
    expect(robots().rules).toEqual([{ userAgent: "*", disallow: "/" }]);
  });

  it("production allows public pages and blocks private areas", () => {
    vi.stubEnv("APP_ENV", "production");
    const rules = robots().rules as { disallow: string[] }[];
    expect(rules[0]?.disallow).toEqual(expect.arrayContaining(["/api/", "/dashboard", "/*/dashboard"]));
  });
});
