# UI test report — <target> (<date time>)

**Verdict:** <N bugs, N warnings across N scenarios> · Mode: <headless|headed> · Base URL: <url>

## Bugs

| # | Severity | Angle | What happens | Expected | Repro steps | Screenshot |
|---|---|---|---|---|---|---|
| 1 | high / medium / low | | | | 1. … 2. … | `<file>.png` |

Severity: **high** = data loss, wrong data saved, security, flow blocked ·
**medium** = wrong/missing message, a11y blocker, layout broken on a common size ·
**low** = cosmetic, wording.

## Warnings

Things that work but look risky (slow responses, console warnings, unclear copy).

## Results by angle

### happy-path — <passed>/<total>
<table from the agent>

### validation — <passed>/<total>
<table from the agent>

### edge-cases — <passed>/<total>
<table from the agent>

## Suggested Playwright tests for CI

- `<test name>` — covers bug #1
- `<test name>` — key happy path
