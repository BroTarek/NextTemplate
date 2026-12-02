# NextTemplate: enterprise frontend notebook

A Next.js 16 / React 19 / TypeScript notebook of the patterns an enterprise frontend needs,
written against a separate **.NET API**. Each folder is a topic; every file explains *why*
it is written the way it is.

**Start here: [docs/README.md](docs/README.md)**, the topic index (auth, forms, caching, i18n/RTL,
accessibility, testing, observability, security, delivery…).

## Run it (no backend needed)

```bash
npm install
npm run msw:init        # once: generates public/mockServiceWorker.js
npm run dev             # http://localhost:3000, API mocked by MSW (.env.development)
```

Log in with any password:

| Email | Role / behaviour |
|---|---|
| `admin@example.com` | admin (sees everything) |
| `manager@example.com` | manager (users, audit, export) |
| `viewer@example.com` | viewer (read-only) |
| `mfa@example.com` | asks for an MFA code (`123456`) |
| `locked@example.com` | wrong-password error |

Arabic (RTL): open any page under `/ar`, e.g. `/ar/users`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` | TypeScript, ESLint (incl. jsx-a11y and an RTL rule) |
| `npm test` / `test:coverage` | Vitest unit, component and integration tests |
| `npm run test:e2e` / `test:a11y` / `test:visual` | Playwright journeys, axe scans, screenshots |
| `npm run storybook` | component catalogue with a11y checks, RTL and dark toolbars |
| `npm run api:generate` | regenerate `lib/api/schema.d.ts` from the .NET OpenAPI spec |
| `npm run analyze` | bundle treemaps |

## Stack

Next.js 16 (App Router, Cache Components/PPR, proxy.ts) · React 19 + React Compiler ·
TanStack Query/Table/Virtual · react-hook-form + Zod · next-intl · nuqs · Zustand ·
Tailwind CSS 4 · Sentry · PostHog · MSW · Vitest · Playwright · Storybook.
