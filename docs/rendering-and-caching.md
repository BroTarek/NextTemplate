# Routing, rendering and caching (Next 16 App Router)

| Pattern | Example in this repo |
|---|---|
| Route groups (no URL segment) | `app/[locale]/(auth)`, `app/[locale]/(dashboard)` |
| Locale segment | `app/[locale]/layout.tsx` + `i18n/` |
| Special files | `loading.tsx`, `error.tsx` (root + dashboard segment), `not-found.tsx`, `forbidden.tsx`, `global-error.tsx` |
| Suspense streaming, one boundary per widget | `app/[locale]/(dashboard)/dashboard/page.tsx` |
| Error boundary per section | `components/errors/SectionErrorBoundary.tsx` |
| Parallel route slot | `app/[locale]/(dashboard)/@modal` + `default.tsx` |
| Intercepting route (modal with its own URL) | `@modal/(.)users/[id]/page.tsx` vs `users/[id]/page.tsx` |
| `use cache` + `cacheLife` + `cacheTag` | `lib/data/fields.ts` |
| `updateTag` after a mutation (read-your-writes) | `app/[locale]/(dashboard)/fields/actions.ts` |
| Partial Prerendering | `cacheComponents: true` in `next.config.ts` |
| Per-request de-duplication | `cache()` in `lib/auth/session.ts`, `features/users/server.ts` |
| Defence-in-depth auth in pages | `requireRole()` in `app/[locale]/(dashboard)/admin/page.tsx` |

## Which cache?

| Layer | Scope | Lifetime | Use for |
|---|---|---|---|
| `cache()` (React) | one request | the request | calling the same loader from layout, page and metadata |
| `"use cache"` | all users (per arguments) | `cacheLife` profile | reference data identical for everyone |
| TanStack Query | one browser tab | `staleTime`/`gcTime` | client-side lists, mutations, optimistic UI |
| HTTP / CDN | everyone | `Cache-Control` | static assets, public pages |

Never put per-user data in `"use cache"` unless the user ID is an argument (and then think twice).

## Static vs dynamic

With `cacheComponents`, everything outside `<Suspense>` must be static, or the
build fails with "Uncached data was accessed outside of `<Suspense>`". Reading
`cookies()`, `headers()`, `searchParams` or uncached `fetch` makes a component
dynamic: wrap it in `<Suspense>` with a skeleton that matches its final size.
