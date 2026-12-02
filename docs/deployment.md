# Delivery: environments, Docker, feature flags

## Environments

| | development | staging | production |
|---|---|---|---|
| Purpose | your machine | QA, demos, UAT with real-like data | customers |
| `APP_ENV` | `development` | `staging` | `production` |
| API | MSW mocks or local .NET | staging .NET | production .NET |
| `NEXT_PUBLIC_API_MOCKING` | `enabled` | `disabled` | `disabled` |
| Sentry environment | development | staging | production |
| Flags | everything for testing | release flags on for QA | gradual rollouts |
| Data | fake (mocks/data.ts) | anonymised copy | real |

### Where configuration comes from

| File | Committed? | Contains |
|---|---|---|
| `.env.example` | ✅ | every variable, documented, no values that matter |
| `.env.development` / `.env.production` / `.env.test` | ✅ | non-secret defaults per `NODE_ENV` |
| `.env.local`, `.env.*.local` | ❌ never | your secrets for local runs |
| Deployment platform (Vercel env, Kubernetes Secret, Azure Key Vault) | ❌ | staging/production secrets |

Next.js only distinguishes `NODE_ENV` (development/production/test). **Staging is a
production build with `APP_ENV=staging`**, so code checks `APP_ENV`, not `NODE_ENV`, for
environment-specific behaviour.

`env.ts` validates everything at build and startup; a missing variable fails fast with a
readable message instead of an `undefined` deep inside a request.

### Build once, deploy many?

`NEXT_PUBLIC_*` values are **inlined into the JavaScript at build time**. Two options:

1. **One image per environment** (simplest): build with that environment's `NEXT_PUBLIC_*`
   build args. Used by the `Dockerfile`.
2. **One image for all**: keep `NEXT_PUBLIC_*` identical everywhere (relative URLs like
   `/api/bff`, which this template already uses) and read the rest at runtime on the server.

## Docker

```bash
docker build --build-arg NEXT_PUBLIC_APP_URL=https://app.example.com \
             --secret id=sentry_token,env=SENTRY_AUTH_TOKEN -t web:$(git rev-parse --short HEAD) .
docker run -p 3000:3000 --env-file .env.production.local web:<sha>
```

- `output: "standalone"` → minimal server, ~150 MB image, non-root user.
- `HEALTHCHECK` hits `/api/health` (liveness); `/api/health?deep=1` also checks .NET (readiness).
- The WebSocket chat (`pages/api/socket.ts`) needs this long-running server; it cannot run on
  serverless platforms.
- Sentry source-map upload uses a BuildKit secret, never stored in an image layer.

## Feature flags

| File | Role |
|---|---|
| `lib/flags/definitions.ts` | every flag: kind, owner, expiry, default, targeting |
| `lib/flags/evaluate.ts` | rules: tenant override → environment → tenant → role → % rollout → default |
| `lib/flags/server.ts` | per-request evaluation on the server, remote kill switches, fail-safe |
| `lib/flags/FlagsProvider.tsx` | `useFlag()`, `<Feature>`, exposure tracking |

Rollouts are sticky per user (hash of flag + user id). To release: 5% → watch Sentry/Web
Vitals → 25% → 50% → 100% → delete the flag and the old code path.
