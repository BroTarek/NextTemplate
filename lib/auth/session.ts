/**
 * Reading the session
 * ===================
 *
 * SERVER (components, actions, route handlers):
 *   const session = await getSession();        // Session | null
 *   const session = await requireSession();    // redirects to /login if missing
 *   const session = await requireRole("admin"); // 403 page if role too low
 *   await requirePermission("users:delete");
 *
 * CLIENT: the root layout passes the session from getSession() into
 * <SessionProvider>; client components call useSession(). The client never
 * sees the token itself, only the decoded user.
 *
 * getSession() is wrapped in React cache(): ten server components calling it
 * during one request verify the JWT only once.
 */
import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { hasPermission, hasRole } from "@/lib/authz/rbac";
import type { Permission, Role } from "@/lib/authz/types";
import { ACCESS_COOKIE, LOGIN_PATH } from "./config";
import { verifyAccessToken } from "./jwt";
import type { Session } from "./types";

export const getSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const verified = await verifyAccessToken(token);
  return verified ? { user: verified.user, expiresAt: verified.expiresAt } : null;
});

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) {
    // proxy.ts copies the requested path into x-pathname so we can come back.
    const from = (await headers()).get("x-pathname") ?? "/";
    redirect(`${LOGIN_PATH}?callbackUrl=${encodeURIComponent(from)}`);
  }
  return session;
}

/**
 * `forbidden()` renders app/forbidden.tsx with HTTP 403.
 * Requires `experimental.authInterrupts: true` in next.config.ts.
 */
export async function requireRole(minimum: Role): Promise<Session> {
  const session = await requireSession();
  if (!hasRole(session.user.role, minimum)) forbidden();
  return session;
}

export async function requirePermission(permission: Permission): Promise<Session> {
  const session = await requireSession();
  if (!hasPermission(session.user.role, permission)) forbidden();
  return session;
}
