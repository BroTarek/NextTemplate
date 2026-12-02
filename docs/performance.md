# Performance

## What is configured

| Technique | Where |
|---|---|
| React Compiler (auto-memoisation) | `next.config.ts` → `reactCompiler: true` |
| Partial Prerendering + streaming | `cacheComponents: true`; Suspense per widget (`dashboard/page.tsx`) |
| Lazy loading heavy components | `components/lazy/index.tsx`, `features/dashboard/charts/lazy.tsx` (`next/dynamic`) |
| Virtualized lists/tables | `components/tanstack-table/virtualized-table.tsx` (TanStack Virtual) |
| Infinite scrolling | `features/users/useInfiniteUsers.ts` + `UserDirectory.tsx` |
| Server prefetch → no client waterfall | `users/page.tsx` (`prefetchQuery` + `HydrationBoundary`) |
| Barrel-import tree-shaking | `experimental.optimizePackageImports` |
| Images (AVIF/WebP, sizes, priority) | `next.config.ts` `images`, `app/[locale]/(demos)/images` |
| Fonts self-hosted, no layout shift | `next/font` in `app/layout.tsx` |
| Real-user Web Vitals | `components/perf/WebVitals.tsx` → `/api/vitals` |
| Bundle analysis | `npm run analyze` |

## Keep client JavaScript small

1. **Server components by default.** Add `"use client"` only to the smallest leaf that needs
   state, effects or browser APIs. A `"use client"` at the top of a page makes everything it
   imports client code.
2. **Pass server data down as props** instead of fetching it again on the client.
3. **Never import server-only or heavy libraries into client components** (`server-only`
   package enforces the first).
4. **Lazy-load below-the-fold or on-interaction UI** (editors, charts, modals' content).
5. **Check before adding a dependency:** bundlephobia.com, and prefer `Intl` over
   moment/date-fns locales, native `<dialog>` over modal libraries.

## Bundle analysis workflow

```bash
npm run analyze   # builds with webpack + @next/bundle-analyzer, opens client/server treemaps
```

Look for: duplicate packages (two versions of the same lib), whole-library imports
(`import _ from "lodash"` instead of `lodash/debounce`), large JSON/locale files, and
server-only code in client chunks.

## Budgets (fail the PR when exceeded, see CI)

| Metric | Budget |
|---|---|
| First-load JS per route | ≤ 170 KB gzip |
| LCP (p75, field) | ≤ 2.5 s |
| INP (p75, field) | ≤ 200 ms |
| CLS (p75, field) | ≤ 0.1 |

## Rendering 10,000 rows

| Rows | Approach |
|---|---|
| < 200 | plain table, client-side sort/filter |
| 200 – 10,000, user scans | virtualization (+ infinite loading) |
| any size, user searches/jumps | server-side pagination + URL state (users table) |
