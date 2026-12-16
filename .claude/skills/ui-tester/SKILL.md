---
name: ui-tester
description: Run a full UI test of a page or flow in this Next.js app with three parallel browser agents (happy path, validation, edge cases) using the Playwright CLI, then return one consolidated report with screenshots and offer to turn the findings into Playwright tests for CI. Use when the user says "ui test", "test the form", "test this page", "run the UI tester", or after changing a page, form or user flow. Headless by default; say "headed" to watch the browsers.
allowed-tools: Bash(npx playwright:*) Bash(npx --no-install playwright:*) Bash(playwright-cli:*) Bash(npm run dev:*) Bash(curl:*) Bash(mkdir:*) Read Grep Glob Agent
---

# UI tester (parallel Playwright CLI agents)

This is a workflow skill. It does not drive the browser itself: each subagent it
starts uses the **`playwright-cli`** skill (installed by `scripts/setup-ui-automation.sh`
into `.claude/skills/playwright-cli`) for the actual browser commands. Read that
skill's `SKILL.md` before starting if you haven't in this session.

## Inputs

From the user's message, work out:

| Input | Default |
|---|---|
| **Target**: a route (`/demo/contact`), a page name or a flow ("sign-up") | Ask only if nothing in the message or recent changes points to one |
| **Base URL** | `http://localhost:3000` |
| **Mode** | headless. Use headed only if the user says "headed", "show me", "I want to watch" |
| **Agents** | 3 (happy path, validation, edge cases). Add angles from `references/angles.md` if the user asks for more (a11y, mobile, network, dark mode) |

If the target was not named, check `git diff --name-only` and `git status` for recently
changed files under `app/` or `components/` and propose that route.

## Step 1 — Prepare (you, not the subagents)

1. **CLI command.** Use `npx --no-install playwright cli` if `npx --no-install playwright --version`
   prints 1.59 or newer; otherwise use `playwright-cli`. If neither works, stop and tell the
   user to run `bash scripts/setup-ui-automation.sh`. Call the chosen command `$PW` below.
2. **Dev server.** `curl -s -o /dev/null -w "%{http_code}" <base-url>`. If it does not answer,
   start `npm run dev` in the background and poll until it answers (max ~60 s). Remember that
   you started it so you can tell the user at the end. Never start a second server on the same port.
3. **Read the code for the target** (the page, its components, its route handler / server
   action, its zod schema). Write down: every field, its rules, the submit endpoint, success
   and error UI. Subagents get this summary so they don't have to rediscover it — this is
   what makes the tests precise.
4. **Run folder.** `mkdir -p .playwright-cli/ui-tests/<yyyy-mm-dd-hhmm>-<target-slug>`.

## Step 2 — Spawn the agents in parallel

Start **all subagents in a single message** (one `Agent` call each) so they run at the same
time. Give each one this brief, filled in:

```
You are UI test agent "<angle>" for <base-url><route>.
Use the playwright-cli skill. Run every browser command with: <$PW> -s=<session>
Session name: ui-<angle>   (your own isolated browser — never use another session)
Open with: <$PW> -s=ui-<angle> open <base-url><route> <--headed if headed mode>

What the code says (from the lead):
<field list, rules, endpoint, success/error UI>

Your angle: <angle>
<the scenarios for this angle from references/angles.md>

Rules:
- Use `snapshot` to get element refs; prefer `find` over full snapshots on big pages.
- After each scenario take a screenshot:
  <$PW> -s=ui-<angle> screenshot --filename=<run-folder>/<angle>-<nn>-<short-name>.png
- Check `console error` and `requests --filter="/api/"` after each submit.
- Do not edit any source files. You are testing, not fixing.
- When done: <$PW> -s=ui-<angle> close
- Reply with ONLY a markdown table: | # | Scenario | Steps | Expected | Actual | Result (PASS/FAIL/WARN) | Screenshot |
  followed by a short "Bugs found" list with reproduction steps (or "None").
```

Default angles (details in `references/angles.md`):

1. **happy-path** — valid submissions, every optional field variant, success UI, network call.
2. **validation** — each rule broken one at a time, error messages, focus, no request sent.
3. **edge-cases** — boundaries, unicode/RTL, whitespace, injection strings, double submit,
   back/refresh, keyboard-only, narrow viewport, server-side error (`route` mock).

## Step 3 — Report

When all agents return, write `<run-folder>/REPORT.md` using `references/report-template.md`
and show the user:

- a one-line verdict (e.g. "2 bugs, 1 warning across 27 scenarios"),
- the bugs table (severity, repro, screenshot path),
- what passed, in one line per angle,
- whether you started the dev server (and that it is still running).

Then ask: **"Turn these into Playwright tests for CI?"** If yes, follow
`references/to-e2e.md`: write deterministic specs in `e2e/`, one `test()` per scenario
that matters (every bug + the key happy path), so CI keeps checking them on every PR.

## Rules

- Testing only: never change app code during a run. Report; let the user decide on fixes.
- Each agent uses its own `-s=` session; parallel agents must never share a browser.
- Headless unless asked. Headed runs open real windows — use 1 agent if the user just wants to watch.
- Keep artifacts in `.playwright-cli/` (gitignored). Never commit screenshots or snapshots.
- Never type real credentials. For logged-in flows use a saved test profile
  (`state-load`, see `docs/UI-AUTOMATION.md` → "Logged-in flows").
