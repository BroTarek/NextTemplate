import { z } from "zod";
import { logger } from "@/lib/observability/logger";

const metricSchema = z.object({
  name: z.enum(["LCP", "INP", "CLS", "FCP", "TTFB", "FID"]),
  value: z.number(),
  rating: z.enum(["good", "needs-improvement", "poor"]),
  id: z.string(),
  navigationType: z.string().optional(),
  route: z.string().max(200),
});

/**
 * Collects Web Vitals beacons. Logged as structured events so Loki/Grafana
 * (or Datadog) can chart p75 per route and alert when "poor" spikes.
 * No CSRF check: it only accepts metrics, changes no state, and is validated.
 */
export async function POST(request: Request) {
  const parsed = metricSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  logger.info("web_vital", parsed.data);
  return new Response(null, { status: 204 });
}
