# UI automation with Claude Code + Playwright CLI

Claude Code can drive a real browser through the **Playwright CLI** to test what you just
built: open the page, fill the form, click, check the result, take screenshots. In this
repo that workflow is packaged as one skill, **`ui-tester`**, which sends three agents
in parallel at a page (happy path, validation, edge cases) and returns a single report.

```
/ui-tester /demo/contact
```

## Contents

1. [How it works](#how-it-works)
2. [Setup (2 minutes)](#setup-2-minutes)
3. [Using it](#using-it)
4. [How this improves the product and the tests](#how-this-improves-the-product-and-the-tests)
5. [Limits](#limits)
6. [What's in this branch](#whats-in-this-branch)
7. [Troubleshooting](#troubleshooting)

---

## How it works

Playwright reads a page through its **accessibility tree**: the structure screen readers
use, listing every heading, button, field and link with its name and role. Each element
gets a short ref (`e21`) that Claude can act on (`click e21`, `fill e5 "zoe@example.com"`).

The difference between the tools is where that tree goes:

| | Playwright CLI (this setup) | Playwright MCP | Claude in Chrome |
|---|---|---|---|
| How it sees the page | Accessibility tree **saved to disk**; Claude gets a summary and reads only what it needs | Whole accessibility tree sent into the conversation on every step | Screenshots |
| Context / token cost | Lowest | High | High |
| Headless (no windows) | ✅ default | ✅ | ❌ |
| Parallel browsers | ✅ named sessions | ✅ | ❌ one tab at a time |
| Persistent logins | ✅ `--persistent`, `state-save` | ✅ | ✅ uses your real Chrome |
| Best for | Testing your own app while coding | Long exploratory sessions that need the full tree every step | Sites where you're already logged in in your own browser |

Commonly cited figures put the same task at roughly 26K tokens with the CLI versus ~114K
with the MCP server. Treat those as illustrative; your numbers depend on page size. The
reason is documented by Playwright itself: the CLI keeps the large tree out of the
conversation and lets the agent read only the parts it needs.

## Setup (2 minutes)

You need Node 20+ and Claude Code.

```bash
bash scripts/setup-ui-automation.sh
```

That does three things:

| Step | Command it runs | Why |
|---|---|---|
| 1. Dependencies | `npm install` | `@playwright/test` ≥ 1.59 includes the CLI as `npx playwright cli`, so no global install is needed |
| 2. Browser engine | `npx playwright install chromium` | The browser the agents drive |
| 3. Official skill | `npx playwright cli install --skills` | Microsoft's `playwright-cli` skill → `.claude/skills/playwright-cli`, which teaches Claude the commands |

Prefer a global command? `bash scripts/setup-ui-automation.sh --global` also runs
`npm install -g @playwright/cli@latest`, giving you `playwright-cli` everywhere.

The official skill is **not committed**. It's installed by the script so it always
matches your CLI version. Re-run the script after upgrading Playwright.

Then start Claude Code in the repo (`claude`) and check it sees both skills:
ask *"what skills do you have for browser testing?"*

## Using it

### 1. One command: the `ui-tester` skill

Start the app (`npm run dev`), or let the skill start it for you, then:

| You type | What happens |
|---|---|
| `/ui-tester /demo/contact` | 3 headless agents test the contact form in parallel, then you get a report |
| `/ui-tester` | Picks the target from your recent `git` changes and asks you to confirm |
| `/ui-tester /demo/contact headed` | Same, with visible browser windows |
| `run the ui tester on the contact form, headed, one agent` | One visible browser, so you can watch it work |
| `/ui-tester /demo/contact with a11y and mobile angles` | 5 agents: adds accessibility and phone-size checks |
| *"test the form, I just changed validation"* | Plain language also triggers the skill |

What the skill does, step by step:

1. **Prepares**: finds the CLI, makes sure the dev server answers, and **reads the code
   for the target** (page, form component, zod schema, API route). Each agent knows the
   exact rules (e.g. "name 2–80 chars") instead of guessing.
2. **Spawns the agents in one go**, each in its own isolated browser session
   (`-s=ui-happy-path`, `-s=ui-validation`, `-s=ui-edge-cases`):
   - **happy-path**: valid submissions, every option, success message, the request sent.
   - **validation**: breaks each rule one at a time; checks the message, `aria-invalid`,
     focus, that nothing is sent, and that the **server** rejects the same data.
   - **edge-cases**: exact boundaries, Unicode/RTL (`محمد`, `Zoë`), `<script>` input,
     double-click submit, a mocked server 500, offline, keyboard-only, 375px width.
3. **Reports**: a one-line verdict, a bugs table with severity, repro steps and
   screenshots, and results per angle. Everything is saved in
   `.playwright-cli/ui-tests/<date>-<target>/REPORT.md`.
4. **Offers to turn the findings into CI tests** (see [§4](#4-turn-findings-into-ci-tests)).

The agents only test. They never edit app code; fixes are your call.

### 2. Plain language, no skill

The official skill alone is enough for one-off tasks:

```
Use the playwright-cli skill to open http://localhost:3000/demo/contact headed,
submit the form empty, and tell me which errors appear.
```

```
Spin up three parallel subagents with the playwright-cli skill and test the
contact form: happy path, validation, and edge cases.
```

The second prompt is what `ui-tester` packages, so you don't have to retype it, and
the run is the same every time.

### 3. Watch, or drive it yourself

```bash
npx playwright cli show            # live dashboard of every running session (take over with the mouse)
npx playwright cli open http://localhost:3000/demo/contact --headed
npx playwright cli snapshot        # see the refs
npx playwright cli fill e12 "Zoë"
npx playwright cli screenshot
npx playwright cli close-all
```

### 4. Turn findings into CI tests

Exploration finds bugs. Tests stop them from coming back. After a run, answer **yes**
to *"Turn these into Playwright tests for CI?"*. Claude writes specs in `e2e/` using
role/label locators (`getByRole('button', { name: 'Send message' })`), and the CI
workflow runs them on every PR.

`e2e/contact-form.spec.ts` is a worked example: each test there is the kind of
scenario the agents check (valid send, invalid email with no request, server-side 422,
server 500 keeps the input, double-click sends once, `<script>` shown as text, axe a11y).

### 5. Logged-in flows (persistent profiles)

Use a **test account**, never your real one:

```bash
npx playwright cli -s=auth open http://localhost:3000/login --headed
# log in by hand in the window, then:
npx playwright cli -s=auth state-save .playwright-cli/auth/test-user.json
npx playwright cli -s=auth close
```

Then: `/ui-tester /dashboard logged in with .playwright-cli/auth/test-user.json`. Each
agent runs `state-load` with that file first. `.playwright-cli/` is gitignored, so
the saved cookies never get committed. For a profile that survives restarts, use
`open --persistent`.

### Configuration

`.playwright/cli.config.json` (loaded automatically) sets headless Chromium, a
1280×800 viewport, a 5s action timeout, warning-level console capture, and writes all
output to `.playwright-cli/`. `.claude/settings.json` pre-approves the
`playwright cli` / `npx playwright test` commands so parallel agents aren't blocked
by permission prompts.

## How this improves the product and the tests

**1. Every change gets tested the moment it's made, not at PR time.**
Manual checking of a form is usually 2–3 tries of "does it submit?". A `ui-tester`
run covers ~20–30 scenarios in a few minutes while you keep coding. Bugs are found when
they're cheapest to fix: before commit, with the code still in your head.

**2. Coverage of the cases people skip.**
The edge-case agent goes after what manual testing and happy-path E2E tests rarely
check:

| Class of bug | How the agents catch it |
|---|---|
| Client and server disagree on rules | Validation agent sends bad data straight to the API |
| Double submissions / duplicate records | Double-click and Enter-twice scenarios, counting requests |
| Lost input on failure | Mocks a 500 / offline, checks the form keeps the data |
| XSS-style rendering issues | Injects `<script>` and SQL-looking strings, watches for dialogs and console errors |
| Accessibility regressions | Snapshots show missing labels; checks `aria-invalid`, focus, live regions, keyboard-only |
| Mobile layout breakage | Resizes to 375px, checks for overflow and overlaps |
| Internationalisation | Arabic (RTL), accented names, emoji |

**3. Tests that know the code.**
Because the lead reads the schema and route first, agents test the real boundaries
(exactly 80 and 81 characters) and the real endpoint. They don't guess from the UI.

**4. Evidence, not opinions.**
Each finding comes with numbered repro steps, expected vs actual, and a screenshot.
That's a ready-made bug report, and makes it easy to review whether the agent is right.

**5. A loop that makes CI stronger over time.**

```
 change code ─▶ /ui-tester (exploratory, parallel, AI) ─▶ bugs + report
      ▲                                                    │
      │                                      "turn into tests" (yes)
      │                                                    ▼
 fix bug ◀─ CI fails if it regresses ◀─ e2e/*.spec.ts (deterministic, every PR)
```

The AI run is broad but non-deterministic. The specs it produces are narrow but run the
same way every time. Together, each bug found once becomes a permanent guard. CI stays a
reliable merge gate, and the `e2e/` suite grows from real findings instead of guesswork.

**6. It's cheap enough to run often.**
Headless sessions don't take over your screen, parallel sessions finish in about the time
of one, and the CLI keeps page data on disk instead of in Claude's context. That makes
"run it after every meaningful UI change" a realistic habit.

## Limits

- **Not a merge gate.** Results vary run to run. Use `e2e/` specs (in CI) as the gate
  and `ui-tester` for discovery.
- **The agent can be wrong.** Check each reported bug before filing it. The screenshot
  and repro steps make that quick.
- **Uses tokens.** Three agents cost more than one. Use one agent for small changes.
- **Point it at local or preview environments**, not production with real data. It
  submits forms for real.
- **Needs the dev server** (or any `BASE_URL`). The skill starts `npm run dev` if
  nothing is answering, and leaves it running.

## What's in this branch

| Path | What it is |
|---|---|
| `.claude/skills/ui-tester/SKILL.md` | The workflow skill: prepare → parallel agents → report → CI tests |
| `.claude/skills/ui-tester/references/angles.md` | Scenario lists per angle (default and optional) |
| `.claude/skills/ui-tester/references/report-template.md` | Report format and severity scale |
| `.claude/skills/ui-tester/references/to-e2e.md` | Rules for converting findings into `e2e/` specs |
| `.claude/settings.json` | Pre-approved Playwright commands for Claude Code |
| `.playwright/cli.config.json` | Playwright CLI defaults (headless, viewport, output dir) |
| `scripts/setup-ui-automation.sh` | Install deps, Chromium and the official skill |
| `app/demo/contact/page.tsx`, `components/contact/*` | Demo contact form to practise on (client + server validation with one zod schema) |
| `app/api/contact/route.ts` | Demo API route (422 with field errors, 201 on success) |
| `components/contact/contactSchema.test.ts` | Unit tests for the schema |
| `e2e/contact-form.spec.ts` | Example of findings turned into CI tests |

## Troubleshooting

| Problem | Fix |
|---|---|
| `unknown command: cli` | Your Playwright is older than 1.59. Run `npm install`, or use `--global` |
| `Executable doesn't exist` | `npx playwright install chromium` |
| Claude doesn't use the skill | Check `.claude/skills/playwright-cli/SKILL.md` exists (re-run the setup script); restart Claude Code |
| Agents interfere with each other | Each must use its own `-s=<name>`; `npx playwright cli list` shows sessions |
| Leftover browsers | `npx playwright cli close-all` (or `kill-all`) |
| Disk filling up | Delete old runs in `.playwright-cli/ui-tests/`; `outputMaxSize` caps automatic files at 200 MB |
