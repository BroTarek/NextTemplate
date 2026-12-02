// @vitest-environment node
import { describe, expect, it } from "vitest";
import { safeUrl } from "@/lib/security/sanitize";
import { safeCallbackUrl } from "@/lib/auth/config";
import { CSRF_COOKIE, CSRF_HEADER, CsrfError, assertCsrf } from "@/lib/security/csrf";
import { MemoryStore, rateLimit } from "@/lib/security/rate-limit";
import { buildCsp } from "@/lib/security/csp";

describe("safeUrl (XSS through links)", () => {
  it.each(["javascript:alert(1)", " JavaScript:alert(1)", "vbscript:x", "data:text/html,<script>", "//evil.com"])(
    "blocks %s",
    (url) => expect(safeUrl(url)).toBe("#"),
  );

  it.each(["https://example.com/a?b=1", "mailto:a@b.com", "/users/1", "#section", "?q=1"])("allows %s", (url) => {
    expect(safeUrl(url)).not.toBe("#");
  });

  it("allows base64 images only when asked", () => {
    const img = "data:image/png;base64,iVBORw0KGgo=";
    expect(safeUrl(img)).toBe("#");
    expect(safeUrl(img, { allowDataImages: true })).toBe(img);
  });
});

describe("safeCallbackUrl (open redirect)", () => {
  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "", null, undefined])("rejects %s", (value) => {
    expect(safeCallbackUrl(value)).toBe("/dashboard");
  });
  it("keeps same-site paths with query strings", () => {
    expect(safeCallbackUrl("/users?page=2")).toBe("/users?page=2");
  });
});

describe("assertCsrf", () => {
  const request = (init: { method?: string; origin?: string; cookie?: string; header?: string; site?: string }) =>
    new Request("https://app.example.com/api/bff/users", {
      method: init.method ?? "POST",
      headers: {
        host: "app.example.com",
        ...(init.origin ? { origin: init.origin } : {}),
        ...(init.cookie ? { cookie: `${CSRF_COOKIE}=${init.cookie}` } : {}),
        ...(init.header ? { [CSRF_HEADER]: init.header } : {}),
        ...(init.site ? { "sec-fetch-site": init.site } : {}),
      },
    });

  it("lets safe methods through", () => {
    expect(() => assertCsrf(request({ method: "GET" }))).not.toThrow();
  });

  it("accepts a same-origin request with matching tokens", () => {
    expect(() => assertCsrf(request({ origin: "https://app.example.com", cookie: "abc", header: "abc", site: "same-origin" }))).not.toThrow();
  });

  it("rejects cross-site requests", () => {
    expect(() => assertCsrf(request({ origin: "https://evil.com", cookie: "abc", header: "abc" }))).toThrow(CsrfError);
    expect(() => assertCsrf(request({ cookie: "abc", header: "abc", site: "cross-site" }))).toThrow(CsrfError);
  });

  it("rejects a missing or different header token", () => {
    expect(() => assertCsrf(request({ origin: "https://app.example.com", cookie: "abc" }))).toThrow(CsrfError);
    expect(() => assertCsrf(request({ origin: "https://app.example.com", cookie: "abc", header: "abd" }))).toThrow(CsrfError);
  });
});

describe("rateLimit (sliding window)", () => {
  it("allows `limit` hits per window, then blocks, then recovers", async () => {
    const store = new MemoryStore();
    const opts = { limit: 2, windowMs: 1000, store };
    expect((await rateLimit("k", { ...opts, now: 0 })).success).toBe(true);
    expect((await rateLimit("k", { ...opts, now: 100 })).success).toBe(true);
    const blocked = await rateLimit("k", { ...opts, now: 200 });
    expect(blocked).toMatchObject({ success: false, remaining: 0, resetAt: 1000 });
    expect((await rateLimit("k", { ...opts, now: 1301 })).success).toBe(true);
  });

  it("keys are independent", async () => {
    const store = new MemoryStore();
    await rateLimit("a", { limit: 1, windowMs: 1000, store, now: 0 });
    expect((await rateLimit("b", { limit: 1, windowMs: 1000, store, now: 0 })).success).toBe(true);
  });
});

describe("Content Security Policy", () => {
  it("contains the nonce and no unsafe-eval in production", () => {
    const csp = buildCsp({ nonce: "abc", isDev: false });
    expect(csp).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");
  });
});
