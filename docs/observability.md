# Observability

Three questions, three tools:

| Question | Signal | Tool | Where |
|---|---|---|---|
| "What broke, for whom, in which release?" | errors + replays + traces | **Sentry** (v10) | `instrumentation-client.ts`, `instrumentation.ts`, `sentry.*.config.ts` |
| "What happened on the server for this request?" | structured JSON logs | stdout → Loki / Datadog / CloudWatch | `lib/observability/logger.ts` |
| "Is it fast for real users?" | Web Vitals (RUM) | `/api/vitals` logs + analytics | `components/perf/WebVitals.tsx` |
| "Are people using the feature?" | product events | PostHog (consent-gated) | `lib/analytics/`, `components/analytics/AnalyticsProvider.tsx` |

## One ID across every layer

```
browser (axios/openapi-fetch) ── X-Correlation-Id: 7f3c… ──▶ proxy.ts ──▶ BFF / server action
                                                                         ──▶ .NET (Serilog CorrelationId)
Sentry event tag correlation_id=7f3c…      logger: {"correlationId":"7f3c…"}
```

Give support the ID shown in error UIs; search it in Sentry, Loki and the .NET logs.

## Error capture coverage

| Where the error happens | Captured by |
|---|---|
| Server components, route handlers, server actions, proxy | `onRequestError` in `instrumentation.ts` |
| Client render errors (whole page) | `app/error.tsx`, `app/global-error.tsx` |
| Client render errors (one section) | `components/errors/SectionErrorBoundary.tsx` |
| Failed queries/mutations (5xx, network, schema mismatch) | `external_api/queryClient.ts` → `reportToSentry` |
| Expected errors (401, 4xx validation) | **not** reported (noise); shown in the UI |

## Sentry setup notes

- v10 is required for Next 16 + Turbopack (v8 did not load in the browser).
- Source maps are uploaded in CI (`SENTRY_AUTH_TOKEN`) and deleted from the build output.
- `release` = git SHA, so every error links to the commit that shipped it.
- `tunnelRoute: "/monitoring"` sends events through our domain (ad-blockers).
- Replays mask all text and media by default (privacy); tokens/cookies are stripped in `beforeSend`.

## Logging rules

- Event names, not sentences: `login.failed`, `auth.refresh_failed`, `web_vital`.
- Secrets are redacted by key name (`password`, `token`, `cookie`…).
- `info` and above in production; `LOG_LEVEL=debug` to dig deeper.

## Analytics rules

- Nothing is sent before consent; Do-Not-Track is respected.
- Identify by internal user ID only; never email/name.
- Every event is declared in `AnalyticsEvents` (typed catalogue).
- PostHog traffic should be reverse-proxied at `/ingest` (a `rewrites()` entry or the CDN)
  so ad-blockers don't skew numbers.
