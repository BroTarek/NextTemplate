/**
 * "Download my data": right of access + data portability
 * (GDPR Art. 15 & 20; Egypt PDPL Law 151/2020 data-subject rights).
 *
 * Streams a machine-readable JSON export assembled by .NET (profile, roles,
 * preferences, consent history, audit entries about the user…). .NET logs
 * every export in the audit trail. For very large accounts, .NET should
 * build the archive in a background job and email a time-limited link instead.
 */
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth/session";
import { ACCESS_COOKIE } from "@/lib/auth/config";
import { limits, rateLimit } from "@/lib/security/rate-limit";
import { CORRELATION_HEADER, newCorrelationId } from "@/lib/observability/correlation";

export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ message: "Unauthorized" }, { status: 401 });

  const rl = await rateLimit(`export:${session.user.id}`, limits.dataExport);
  if (!rl.success) {
    return Response.json(
      { message: "Export already requested recently" },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } },
    );
  }

  const upstream = await fetch(`${process.env.API_URL}/me/export`, {
    headers: {
      authorization: `Bearer ${(await cookies()).get(ACCESS_COOKIE)?.value ?? ""}`,
      accept: "application/json",
      "api-version": process.env.API_VERSION ?? "1.0",
      [CORRELATION_HEADER]: newCorrelationId(),
    },
    cache: "no-store",
  });
  if (!upstream.ok || !upstream.body) {
    return Response.json({ message: "Export failed" }, { status: upstream.status || 502 });
  }

  const date = new Date().toISOString().slice(0, 10);
  return new Response(upstream.body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="my-data-${date}.json"`,
      // Personal data: never stored by browsers, proxies or CDNs.
      "cache-control": "no-store, private",
    },
  });
}
