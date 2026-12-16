# Turning findings into CI tests

Exploratory runs find problems; `@playwright/test` specs in `e2e/` stop them coming back.
CI (`.github/workflows/ci.yml`) runs everything in `e2e/` on every PR, sharded 4 ways.

1. One spec file per page/flow: `e2e/<target-slug>.spec.ts`. Reuse it if it exists.
2. One `test()` per bug found (named after the behaviour, not the bug number) plus the
   main happy path. Tag the happy path `@smoke` so the post-deploy smoke test runs it.
3. **Locators:** use the ones the CLI generated — `playwright-cli generate-locator <ref>`
   gives role/label-based locators (`getByRole('button', { name: 'Send' })`). Never use
   snapshot refs (`e21`) or CSS classes in specs.
4. **Server errors:** mock with `page.route('**/api/...', r => r.fulfill({ status: 500 }))`,
   not by breaking the real backend.
5. **Assertions:** web-first only (`await expect(locator).toBeVisible()` /
   `toHaveText` / `toHaveAttribute('aria-invalid', 'true')`). No `waitForTimeout`.
6. Count requests with `page.on('request', ...)` for double-submit checks.
7. Run `npx playwright test e2e/<file> --project=chromium` and make it pass before
   handing back. A test for an unfixed bug should be added with `test.fail()` and a
   comment linking the report, so CI stays green until the fix lands and then flags
   that the `fail` marker can be removed.

`e2e/contact-form.spec.ts` is a worked example of this.
