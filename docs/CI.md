# CI/CD in this repo

Every workflow lives in `.github/workflows/`. Third-party actions are pinned to a
commit SHA (with the version in a comment), and every workflow starts with
`permissions: contents: read` and only widens permissions per job.

## First-time setup

1. `npm install` — regenerates `package-lock.json` for the new dev dependencies
   (`npm ci` in CI fails until the lockfile matches `package.json`).
2. `npx playwright install` — browsers for E2E tests locally.
3. Merge into the default branch (`Permissions`). Schedules, Dependabot,
   `pull_request_target` and comment triggers only run from the default branch.
4. `bash scripts/setup-repo.sh` — branch ruleset (required checks + merge queue),
   `staging` / `production` environments, secret scanning + push protection.
5. Add the secrets / variables below for the optional jobs you want.

## Workflows

| File | Tier | What it does |
|---|---|---|
| `ci.yml` | 1, 2 | Changed-file detection, lint, format, typecheck, unit + component tests with coverage comment (Node 20 + 22 matrix), production build with `.next/cache`, E2E sharded 4 ways on the same build, merged Playwright report, OpenAPI contract drift, translation keys |
| `reusable-quality.yml` | technique | The lint/format/typecheck/test jobs as a `workflow_call` workflow other repos can reuse |
| `ui-quality.yml` | 3 | Storybook build + interaction/a11y tests (test-runner), Chromatic visual regression, Lighthouse budgets, broken links (lychee) |
| `performance.yml` | 4 | size-limit PR comment, Next.js route-size comparison vs the default branch, knip, `npm dedupe` check |
| `security.yml` | 5 | CodeQL, dependency review, `npm audit`, gitleaks, Trivy scan of the Docker image |
| `scorecard.yml` | 5 | OpenSSF Scorecard |
| `pr-metadata.yml` | 6 | Conventional PR title, path labels, size labels (`pull_request_target`, never runs PR code) |
| `pr-checks.yml` | 6 | commitlint, reviewdog inline ESLint comments |
| `claude.yml` | 6 | Automatic Claude PR review + responds to `@claude` mentions |
| `stale.yml` | 6 | Marks/closes stale issues and PRs |
| `preview-e2e.yml` | 2, 7 | Waits for the Vercel preview of a PR, runs Playwright against it |
| `release.yml` | 7 | release-please (version + changelog), release tarball, Docker → GHCR, Sentry release, deploy staging → production |
| `deploy.yml` | 7 | Reusable + manual deploy: Azure OIDC login (no stored keys), environment gate, post-deploy smoke test |
| `pages.yml` | 7 | Manual static export to GitHub Pages (only once the app has no API routes) |
| `scheduled.yml` | 8 | Nightly 3-browser E2E + Lighthouse on production; weekly audit + link check |

Also: `.github/actions/setup` (composite action: setup-node + cache + `npm ci`),
`.github/dependabot.yml`, `.github/labeler.yml`, `.github/CODEOWNERS`.

## Secrets and variables

| Name | Kind | Used by | Needed for |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | secret | `claude.yml` | AI review (or run `/install-github-app` in Claude Code) |
| `CHROMATIC_ENABLED` = `true` | variable | `ui-quality.yml` | turns on Chromatic |
| `CHROMATIC_PROJECT_TOKEN` | secret | `ui-quality.yml` | Chromatic |
| `VERCEL_PREVIEW_E2E` = `true` | variable | `preview-e2e.yml` | E2E against Vercel previews (install the Vercel GitHub app) |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | secret | `preview-e2e.yml` | only if previews are protected |
| `SENTRY_ORG`, `SENTRY_PROJECT` | variables | `release.yml` | Sentry release |
| `SENTRY_AUTH_TOKEN` | secret | `release.yml` | Sentry release |
| `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_RESOURCE_GROUP`, `AZURE_WEBAPP_NAME` | environment variables (staging / production) | `deploy.yml` | OIDC deploy |
| `APP_URL` | environment variable | `deploy.yml` | smoke test after deploy |
| `PRODUCTION_URL` | variable | `scheduled.yml` | nightly Lighthouse, weekly link check |

Jobs whose settings are missing skip themselves instead of failing.

## Local equivalents

```bash
npm run check            # typecheck → lint → format → tests with coverage
npm run e2e              # Playwright (starts `next dev`)
npm run storybook        # Storybook on :6006
npm run test-storybook   # interaction + a11y tests against a running Storybook
npm run knip             # unused files/exports/deps
npm run size             # bundle size (after `npm run build`)
npm run check:i18n       # translation keys (messages/*.json)
```

## Contract drift

Put the backend's spec in `openapi/openapi.json` and run `npm run gen:api` to
generate `types/api.d.ts`. CI regenerates it and fails if the committed types are
stale. Until the spec exists the job is a no-op.
