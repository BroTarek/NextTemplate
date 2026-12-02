# Code quality

| Tool | What it enforces | Config | When |
|---|---|---|---|
| TypeScript (strict+) | `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns` | `tsconfig.json` | editor, pre-push, CI |
| ESLint | Next/React rules, jsx-a11y, RTL logical classes, SRI, consistent type imports | `eslint.config.mjs` | editor, pre-commit, CI |
| eslint-plugin-boundaries | layer rules: `app → features → components → lib`; features never import each other | `eslint.config.mjs` | same |
| `no-restricted-imports` + `server-only` | client code can't import server modules | `eslint.config.mjs`, `import "server-only"` | lint + build |
| Prettier (+ Tailwind class sorting) | formatting, nothing to discuss in review | `.prettierrc.json`, `.editorconfig` | pre-commit, CI |
| husky + lint-staged | lint/format staged files on commit; typecheck + tests on push | `.husky/`, `.lintstagedrc.mjs` | git hooks |
| commitlint | Conventional Commits (`feat:`, `fix:`, `chore:`…) | `commitlint.config.mjs` | commit-msg hook |
| browserslist | supported browsers (CSS prefixes, JS targets, support policy) | `package.json` → `browserslist` | build |

## Strict TypeScript, by example

```ts
const first = users[0];          // noUncheckedIndexedAccess: User | undefined
first.name;                      // ✗ error: possibly undefined → handle the empty case

type Props = { title?: string };
const p: Props = { title: undefined };   // ✗ exactOptionalPropertyTypes:
                                          // omit the key, or declare `title?: string | undefined`
```

Turning these on found ~80 real "could be undefined" cases (empty arrays, regex groups that
didn't match, `split()` results), including a runtime crash in `proxy.ts`
(`NextRequest` imported as a type but constructed as a value) and Zod v3 options
(`required_error`) that Zod v4 silently ignores.

## Layer rules

```
app/          routes, layouts, route handlers (may import everything below)
features/x/   one business feature: data, hooks, components (may NOT import features/y)
components/   shared UI, no business knowledge
lib/          framework-agnostic logic (auth, security, i18n, api clients)
external_api/ legacy axios layer (lib ⇄ external_api allowed)
```

Need something from another feature? Move it down to `components/` or `lib/`.
Example: the dashboard charts lived in `components/charts` but depended on dashboard data
types, so they moved to `features/dashboard/charts`.

## Supported browsers

Chrome/Edge ≥ 111, Firefox ≥ 113, Safari/iOS ≥ 16.4, Samsung Internet ≥ 22: the same
baseline as Next.js 16 itself. Older browsers see a translated notice (pure CSS, no JS
needed, see `.unsupported-browser` in `app/globals.css`).

## First run after cloning

```bash
npm install          # also installs the git hooks (prepare → husky)
npm run format       # one-time: reformat the whole repo in a single "style:" commit
npm run check        # typecheck + lint + format check + tests
```
