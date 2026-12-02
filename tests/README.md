# Testing

| Layer | Tool | Folder | Command |
|---|---|---|---|
| Unit (pure logic) | Vitest | `tests/unit` | `npm test` |
| Component (DOM, a11y with axe) | Vitest + Testing Library + vitest-axe | `tests/component` | `npm test` |
| Integration (real hooks + cache, fake network) | Vitest + MSW | `tests/integration` | `npm test` |
| Component catalogue + interaction tests | Storybook (+ a11y addon) | `components/**/*.stories.tsx` | `npm run storybook` |
| End-to-end journeys | Playwright | `tests/e2e` | `npm run test:e2e` |
| Page-level accessibility | Playwright + axe | `tests/e2e/a11y.spec.ts` | `npm run test:a11y` |
| Visual regression | Playwright screenshots + Percy | `tests/visual` | `npm run test:visual` |

## What changed and why

- **Jest → Vitest.** The Jest suites crashed before running (`Cannot find module 'msw/node'`
  under jsdom). Vitest supports MSW v2 natively and needs no Babel/ts-node setup.
- **Tests now test real code.** The previous unit tests rendered components defined *inside
  the test file*, so they could not catch a bug in the app. Now covered:
  retry/backoff, circuit breaker, error mapping, Result, RBAC/ABAC, CSRF, rate limiting,
  `safeUrl`, open-redirect guard, CSP, server-error → form-field mapping, time zones,
  Intl formatting, message catalogue parity, `<Can>`, `<Dialog>`, `LoginForm`, `UsersTable`.
- **One set of mocks** (`mocks/handlers.ts`) for the browser, the Next server and tests.
- **Log in once** (`tests/e2e/auth.setup.ts` → `playwright/.auth/manager.json`); every other
  test reuses the session.
- **`test:visual` finds its tests** (it found 0 before: `testDir` pointed at `tests/e2e`).
- **5 browsers on every run → 2 projects** (desktop Chrome + mobile). `BROWSERS=all` runs
  Firefox and WebKit too (nightly CI).

## Writing a test

```tsx
import { renderWithProviders, makeSession } from "../test-utils";

renderWithProviders(<UsersTable />, {
  session: makeSession("admin"),   // role-dependent UI
  searchParams: "?q=ali&page=2",   // URL state (nuqs)
});
server.use(http.get("*/users", () => HttpResponse.json(...)));  // per-test API override
```

Query by role and accessible name (`getByRole("button", { name: "Delete" })`), not by CSS
classes or test IDs: if a test can't find an element that way, a screen reader can't either.
