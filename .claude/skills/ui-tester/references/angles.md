# Test angles

Pick scenarios that apply to the target. Each agent should end up with roughly 6–12 scenarios.

## 1. happy-path (default)

- Submit with all required fields valid → success UI shown, form reset or redirected.
- Submit with every optional field filled, and again with none of them.
- Each option of every select / radio group at least once.
- The submit sends exactly one request to the expected endpoint with the expected body
  (`requests --filter`, then `request-body <n>`) and gets a 2xx.
- After success: no console errors, page still usable (submit again).

## 2. validation (default)

For **each** rule from the code summary, break only that rule:

- Required field empty / only spaces.
- Too short / too long (exactly min-1 and max+1).
- Wrong format (email without `@`, `a@b`, trailing dot).
- Required checkbox unchecked.

Check for each: a clear message next to the right field, `aria-invalid` set,
no request sent (`requests --filter`), focus moves to the first invalid field,
the message disappears once the field is fixed.
Also: does the **server** reject the same bad data? Send it directly with
`run-code` (`await page.request.post(...)`) and expect a 4xx with field errors.

## 3. edge-cases (default)

- Boundaries: exactly min and exactly max length (should pass).
- Unicode and RTL text (`محمد`, `Zoë`, emoji), leading/trailing whitespace.
- Injection-looking input: `<script>alert(1)</script>`, `' OR 1=1 --` — must be shown
  as text, never executed (no dialog, check `console`).
- Double-click submit / press Enter twice → only one request.
- Server failure: `route "**/api/<endpoint>" --status=500` then submit → friendly error,
  form data kept. `unroute` afterwards.
- Slow / offline: `network-state-set offline`, submit, then `online` → sensible message.
- Keyboard only: Tab through every control in a logical order, submit with Enter.
- Narrow viewport: `resize 375 812` → nothing overflows or overlaps.
- Back / refresh after submit → no duplicate submission.

## Optional angles (only when asked)

- **a11y** — every control has a label (`snapshot` shows names), errors are announced
  (`role=alert` / `aria-live`), contrast in `set-color-scheme dark`, `set-forced-colors active`.
- **mobile** — `open --device="iPhone 15"`, tap targets, on-screen keyboard types
  (`inputmode`, `type=email`).
- **visual** — full-page screenshots at 375 / 768 / 1280 in light and dark.
- **auth** — protected route redirects when logged out; works with a saved profile.
