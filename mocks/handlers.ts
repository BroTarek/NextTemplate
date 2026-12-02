/**
 * MSW request handlers: a fake .NET API
 * =====================================
 *
 * Shared by:
 *  - the BROWSER (mocks/browser.ts) when NEXT_PUBLIC_API_MOCKING=enabled:
 *    build UI before the backend exists, demo offline, reproduce edge cases;
 *  - NODE tests (mocks/node.ts, Vitest) and server-side code in dev.
 *
 * `*` + path matches both the BFF (/api/bff/users) and direct server calls
 * (https://api.test.local/api/users). Responses follow the real contract:
 * ApiResponse<T> envelope, ValidationProblemDetails for 422.
 *
 * Magic inputs to trigger edge cases from the UI:
 *   login with   admin@… / manager@… / editor@… → that role (anything else: viewer)
 *   login with   mfa@example.com           → MFA step (code 123456 works)
 *   login with   locked@example.com        → 401
 *   create field "Engineering"             → 422 duplicate name
 *   search users "slow"                    → 3 s latency (test skeletons)
 *   search users "boom"                    → 500 (test error boundaries)
 */
import { delay, http, HttpResponse } from "msw";
import { SignJWT } from "jose";
import { audit, fields, kpis, recentActivity, revenue, signupsByRole, users } from "./data";

const ok = <T,>(data: T, meta?: object, status = 200) =>
  HttpResponse.json({ success: true, data, message: "OK", ...(meta ? { meta } : {}) }, { status });

const validation = (errors: Record<string, string[]>) =>
  HttpResponse.json(
    { type: "https://tools.ietf.org/html/rfc9110#section-15.5.21", title: "One or more validation errors occurred.", status: 422, errors, traceId: "00-mock" },
    { status: 422, headers: { "content-type": "application/problem+json" } },
  );

/**
 * Real HS256 JWTs signed with the development JWT_SECRET, so proxy.ts and
 * getSession() verify them exactly like production tokens.
 */
async function mockTokens(email = "viewer@example.com") {
  const role = (["admin", "manager", "editor"] as const).find((r) => email.startsWith(r)) ?? "viewer";
  const accessToken = await new SignJWT({ email, name: email.split("@")[0], role, department: "it", clearance: 3, amr: ["pwd", "mfa"] })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(users.find((u) => u.role === role)?.id ?? "1"))
    .setIssuer(process.env.JWT_ISSUER ?? "https://localhost:5000")
    .setAudience(process.env.JWT_AUDIENCE ?? "next-template")
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(new TextEncoder().encode(process.env.JWT_SECRET ?? "development-only-secret-at-least-32-chars"));
  return { accessToken, refreshToken: `mock-refresh-${email}-${Date.now()}`, expiresIn: 900 };
}

export const handlers = [
  // ── Auth ────────────────────────────────────────────────────────────────
  http.post("*/auth/login", async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    await delay(300);
    if (!email || !password) return validation({ Email: ["Email is required"] });
    if (email === "locked@example.com") return HttpResponse.json({ success: false, data: null, message: "Invalid credentials" }, { status: 401 });
    if (email.startsWith("mfa")) return ok({ mfaRequired: true, mfaTicket: "mock-ticket" });
    return ok(await mockTokens(email));
  }),
  http.post("*/auth/mfa/verify", async ({ request }) => {
    const { code } = (await request.json()) as { code: string };
    return code === "123456" ? ok(await mockTokens("manager@example.com")) : HttpResponse.json({ success: false, data: null }, { status: 401 });
  }),
  http.post("*/auth/refresh", async ({ request }) => {
    const { refreshToken } = (await request.json()) as { refreshToken: string };
    const email = refreshToken.match(/^mock-refresh-(.+)-\d+$/)?.[1];
    return email ? ok(await mockTokens(email)) : HttpResponse.json({ success: false, data: null }, { status: 401 });
  }),
  http.post("*/auth/logout", () => new HttpResponse(null, { status: 204 })),
  http.post("*/auth/register", async ({ request }) => {
    const { email } = (await request.json()) as { email: string };
    if (users.some((u) => u.email === email) || email === "taken@example.com") {
      return validation({ Email: ["An account with this email already exists."] });
    }
    return ok(await mockTokens(email), undefined, 201);
  }),
  // Always 204, whether or not the email exists (no account enumeration).
  http.post("*/auth/forgot-password", async () => (await delay(400), new HttpResponse(null, { status: 204 }))),
  http.post("*/auth/reset-password", async ({ request }) => {
    const { token } = (await request.json()) as { token: string };
    return token === "expired-token-123"
      ? HttpResponse.json({ success: false, data: null, message: "Token expired" }, { status: 410 })
      : new HttpResponse(null, { status: 204 });
  }),

  // ── Cloudflare Turnstile siteverify (token "fail" simulates a bot) ──────
  http.post("https://challenges.cloudflare.com/turnstile/v0/siteverify", async ({ request }) => {
    const form = new URLSearchParams(await request.text());
    const passed = form.get("response") !== "fail";
    return HttpResponse.json({ success: passed, "error-codes": passed ? [] : ["invalid-input-response"] });
  }),

  // ── Users (server-side filter/sort/paginate, like the real API) ─────────
  http.get("*/users", async ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    if (q === "boom") return HttpResponse.json({ success: false, data: null, message: "Boom" }, { status: 500 });
    await delay(q === "slow" ? 3000 : 150);

    const role = url.searchParams.get("role");
    const sort = url.searchParams.get("sort") ?? "name";
    const page = Number(url.searchParams.get("page") ?? 1);
    const pageSize = Number(url.searchParams.get("pageSize") ?? 25);

    const key = sort.replace(/^-/, "") as keyof (typeof users)[number];
    const dir = sort.startsWith("-") ? -1 : 1;
    const filtered = users
      .filter((u) => (!q || u.name.toLowerCase().includes(q) || u.email.includes(q)) && (!role || u.role === role))
      .sort((a, b) => String(a[key]).localeCompare(String(b[key])) * dir);

    const items = filtered.slice((page - 1) * pageSize, page * pageSize);
    return ok(items, { page, pageSize, totalCount: filtered.length, totalPages: Math.ceil(filtered.length / pageSize) });
  }),
  http.get("*/users/:id", ({ params }) => {
    const user = users.find((u) => u.id === params.id);
    return user ? ok(user) : HttpResponse.json({ success: false, data: null, message: "Not found" }, { status: 404 });
  }),
  http.patch("*/users/:id", async ({ params, request }) => {
    const patch = (await request.json()) as Partial<(typeof users)[number]>;
    const user = users.find((u) => u.id === params.id);
    if (!user) return HttpResponse.json({ success: false, data: null }, { status: 404 });
    Object.assign(user, patch);
    return ok(user);
  }),
  http.delete("*/users/:id", () => new HttpResponse(null, { status: 204 })),
  http.all("*/users/:id/favorite", () => new HttpResponse(null, { status: 204 })),

  // ── Fields ──────────────────────────────────────────────────────────────
  http.get("*/fields", () => ok(fields)),
  http.post("*/fields", async ({ request }) => {
    const { name } = (await request.json()) as { name: string };
    if (fields.some((f) => f.name.toLowerCase() === name.trim().toLowerCase())) {
      return validation({ Name: ["A field with this name already exists."] });
    }
    const field = { id: fields.length + 1, name: name.trim(), company: [] };
    fields.push(field);
    return ok(field, undefined, 201);
  }),

  // ── Dashboard & audit ───────────────────────────────────────────────────
  http.get("*/dashboard/kpis", async () => (await delay(120), ok(kpis))),
  http.get("*/dashboard/revenue", async () => (await delay(300), ok(revenue))),
  http.get("*/dashboard/signups-by-role", async () => (await delay(250), ok(signupsByRole))),
  http.get("*/audit", async ({ request }) => {
    const url = new URL(request.url);
    const pageSize = Number(url.searchParams.get("pageSize") ?? 20);
    const actor = url.searchParams.get("actorId");
    await delay(pageSize <= 8 ? 900 : 200); // the dashboard widget is intentionally slow
    if (pageSize <= 8) return ok(recentActivity);
    const items = audit.filter((a) => !actor || a.actor.id === actor);
    return ok(items.slice(0, pageSize), { page: 1, pageSize, totalCount: items.length, totalPages: Math.ceil(items.length / pageSize) });
  }),

  // ── Data subject rights ─────────────────────────────────────────────────
  http.get("*/me/export", () =>
    HttpResponse.json({
      exportedAt: new Date().toISOString(),
      profile: users[0],
      consentHistory: [{ analytics: true, replays: false, decidedAt: "2026-11-01T10:00:00Z" }],
      auditEntriesAboutYou: audit.slice(0, 3),
    }),
  ),
  http.delete("*/me", async ({ request }) => {
    const { password } = (await request.json()) as { password: string };
    return password === "wrong"
      ? HttpResponse.json({ success: false, data: null, message: "Invalid password" }, { status: 401 })
      : new HttpResponse(null, { status: 202 });
  }),

  // ── Uploads ─────────────────────────────────────────────────────────────
  http.post("*/files/presign", () =>
    ok({ fileId: crypto.randomUUID(), uploadUrl: "https://storage.mock/upload", headers: {}, expiresAt: new Date(Date.now() + 300_000).toISOString() }),
  ),
  http.put("https://storage.mock/upload", async () => (await delay(800), new HttpResponse(null, { status: 200 }))),
  http.post("*/files/:id/complete", () => new HttpResponse(null, { status: 204 })),
];
