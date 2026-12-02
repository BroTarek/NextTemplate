import { requireRole } from "@/lib/auth/session";

/**
 * Defence in depth: proxy.ts already rewrites non-admins to /forbidden, but
 * the page checks again on the server, because a proxy bypass (misconfigured
 * matcher, CVE-2025-29927-style header tricks) must not expose admin data.
 */
export default async function AdminPage() {
  const session = await requireRole("admin");
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold">Admin</h1>
      <p className="text-muted-foreground">Signed in as {session.user.email} ({session.user.role}).</p>
    </section>
  );
}
