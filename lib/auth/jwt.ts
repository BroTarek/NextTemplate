/**
 * JWT verification with `jose` (works in the edge and node runtimes, so the
 * same code runs in proxy.ts, route handlers and server components).
 *
 * Production: .NET signs tokens with RS256 and publishes its public keys at
 * JWT_JWKS_URL; we fetch and cache them (jose handles key rotation).
 * Local dev: HS256 with a shared JWT_SECRET.
 */
import { createRemoteJWKSet, decodeJwt, jwtVerify, type JWTPayload } from "jose";
import { isRole } from "@/lib/authz/rbac";
import type { SessionUser } from "./types";

/** .NET writes roles under this long claim name unless configured otherwise. */
const DOTNET_ROLE_CLAIM = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

let remoteJwks: ReturnType<typeof createRemoteJWKSet> | undefined;

function verificationKey() {
  if (process.env.JWT_JWKS_URL) {
    remoteJwks ??= createRemoteJWKSet(new URL(process.env.JWT_JWKS_URL), { cooldownDuration: 30_000 });
    return remoteJwks;
  }
  if (process.env.JWT_SECRET) return new TextEncoder().encode(process.env.JWT_SECRET);
  throw new Error("Configure JWT_JWKS_URL (RS256) or JWT_SECRET (HS256)");
}

export interface VerifiedToken {
  user: SessionUser;
  expiresAt: number;
}

/** Returns null for any invalid, expired or wrongly-issued token (never throws). */
export async function verifyAccessToken(token: string | undefined): Promise<VerifiedToken | null> {
  if (!token) return null;
  try {
    const key = verificationKey();
    const { payload } = await jwtVerify(token, key as Parameters<typeof jwtVerify>[1], {
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
      clockTolerance: 30, // seconds of allowed clock skew between servers
    });
    const user = claimsToUser(payload);
    return user ? { user, expiresAt: payload.exp ?? 0 } : null;
  } catch {
    return null;
  }
}

/** Map .NET claims to our SessionUser. Unknown roles are rejected, not defaulted. */
export function claimsToUser(payload: JWTPayload): SessionUser | null {
  const rawRole = payload.role ?? payload[DOTNET_ROLE_CLAIM];
  const role = Array.isArray(rawRole) ? rawRole[0] : rawRole;
  if (!payload.sub || !isRole(role)) return null;

  const amr = (payload.amr as string[] | undefined) ?? [];
  return {
    id: payload.sub,
    email: String(payload.email ?? ""),
    name: String(payload.name ?? payload.email ?? ""),
    role,
    department: String(payload.department ?? ""),
    clearanceLevel: Number(payload.clearance ?? 0),
    isMfaEnabled: amr.includes("mfa") || payload.mfa === true,
    tenantId: payload.tid ? String(payload.tid) : undefined,
  };
}

/** Read `exp` WITHOUT verifying (only for scheduling; never for trust decisions). */
export function unsafeExpiry(token: string): number | undefined {
  try {
    return decodeJwt(token).exp;
  } catch {
    return undefined;
  }
}
