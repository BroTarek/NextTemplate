/**
 * Rate limiting for server actions and route handlers.
 *
 * Server actions are public POST endpoints: anyone can call them with curl,
 * so login, register, password reset and form submissions must be throttled.
 *
 * Algorithm: sliding-window log. Each key keeps the timestamps of its recent
 * requests; a request is allowed when fewer than `limit` fall inside `windowMs`.
 *
 * Store: in-memory Map for local development and single-instance deployments.
 * With several instances (serverless, Kubernetes) memory is not shared, so use
 * the Redis store below (Upstash REST works from edge and serverless).
 */
import "server-only";
import { headers } from "next/headers";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  /** Epoch ms when the oldest request leaves the window */
  resetAt: number;
}

export interface RateLimitStore {
  hit(key: string, windowMs: number, now: number): Promise<number[]>;
}

/** In-memory store. Exported for unit tests. */
export class MemoryStore implements RateLimitStore {
  private hits = new Map<string, number[]>();

  async hit(key: string, windowMs: number, now: number): Promise<number[]> {
    const recent = (this.hits.get(key) ?? []).filter((t) => t > now - windowMs);
    recent.push(now);
    this.hits.set(key, recent);
    // Opportunistic cleanup so the map cannot grow forever.
    if (this.hits.size > 10_000) {
      for (const [k, v] of this.hits) if (v.every((t) => t <= now - windowMs)) this.hits.delete(k);
    }
    return recent;
  }
}

/** Redis store using a sorted set per key (ZADD + ZREMRANGEBYSCORE + ZRANGE). */
export class UpstashStore implements RateLimitStore {
  constructor(private url: string, private token: string) {}

  async hit(key: string, windowMs: number, now: number): Promise<number[]> {
    const redisKey = `ratelimit:${key}`;
    const res = await fetch(`${this.url}/multi-exec`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.token}` },
      body: JSON.stringify([
        ["ZREMRANGEBYSCORE", redisKey, 0, now - windowMs],
        ["ZADD", redisKey, now, `${now}-${Math.random()}`],
        ["ZRANGE", redisKey, 0, -1, "WITHSCORES"],
        ["PEXPIRE", redisKey, windowMs],
      ]),
      cache: "no-store",
    });
    const [, , range] = (await res.json()) as [unknown, unknown, { result: string[] }];
    return range.result.filter((_, i) => i % 2 === 1).map(Number);
  }
}

const defaultStore: RateLimitStore =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new UpstashStore(process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN)
    : new MemoryStore();

export async function rateLimit(
  key: string,
  { limit, windowMs, store = defaultStore, now = Date.now() }:
  { limit: number; windowMs: number; store?: RateLimitStore; now?: number },
): Promise<RateLimitResult> {
  const hits = await store.hit(key, windowMs, now);
  const oldest = Math.min(...hits);
  return {
    success: hits.length <= limit,
    limit,
    remaining: Math.max(0, limit - hits.length),
    resetAt: oldest + windowMs,
  };
}

/** Best-effort client IP behind a proxy/CDN (first hop of X-Forwarded-For). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** Presets used across the app. Keys combine the action name and the IP (or user id). */
export const limits = {
  login: { limit: 5, windowMs: 15 * 60_000 },     // 5 attempts / 15 min per IP
  register: { limit: 3, windowMs: 60 * 60_000 },   // 3 sign-ups / hour per IP
  forgotPassword: { limit: 3, windowMs: 60 * 60_000 }, // per IP AND per target email
  dataExport: { limit: 1, windowMs: 10 * 60_000 },     // one export per 10 min per user
  mfa: { limit: 5, windowMs: 5 * 60_000 },
  formSubmit: { limit: 10, windowMs: 60_000 },
  upload: { limit: 20, windowMs: 60_000 },
} as const;

/**
 * Usage inside a server action:
 *
 *   const rl = await rateLimit(`login:${await clientIp()}`, limits.login);
 *   if (!rl.success) return { error: "Too many attempts. Try again later." };
 *
 * Usage inside a route handler (also send the standard headers):
 *
 *   if (!rl.success) return Response.json({ message: "Too many requests" }, {
 *     status: 429,
 *     headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) },
 *   });
 */
