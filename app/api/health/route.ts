/**
 * Liveness/readiness probe for Docker HEALTHCHECK, Kubernetes and load balancers.
 * ?deep=1 also checks the .NET API (use for readiness, not liveness, so a backend
 * outage does not make the orchestrator restart healthy frontend containers).
 */
export async function GET(request: Request) {
  const deep = new URL(request.url).searchParams.get("deep") === "1";
  const checks: Record<string, "ok" | "fail"> = { app: "ok" };

  if (deep) {
    try {
      const res = await fetch(`${process.env.API_URL}/health`, { signal: AbortSignal.timeout(2000), cache: "no-store" });
      checks.api = res.ok ? "ok" : "fail";
    } catch {
      checks.api = "fail";
    }
  }

  const healthy = Object.values(checks).every((c) => c === "ok");
  return Response.json(
    { status: healthy ? "ok" : "degraded", checks, release: process.env.NEXT_PUBLIC_RELEASE ?? "dev" },
    { status: healthy ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
