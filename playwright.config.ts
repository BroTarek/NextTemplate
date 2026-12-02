import { defineConfig, devices, type ReporterDescription } from "@playwright/test";

export const STORAGE_STATE = "playwright/.auth/manager.json";

/**
 * Projects:
 *   setup    logs in ONCE through the real UI and saves cookies to STORAGE_STATE
 *   chromium / mobile   E2E journeys, start already signed in (no login per test)
 *   a11y     axe scans of key pages, LTR and RTL
 *   visual   screenshot comparisons (+ Percy in CI)
 *
 * FIXED from the previous config:
 *   - testDir was ./tests/e2e, so `test:visual` (tests/visual) found 0 tests;
 *   - 5 browsers × every test on each run was slow; full cross-browser runs now
 *     belong to the nightly CI job (BROWSERS=all).
 */
const allBrowsers = process.env.BROWSERS === "all";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 5_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01 } },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  ...(process.env.CI ? { workers: 2 } : {}), // locally: Playwright picks based on CPU cores
  reporter: (process.env.CI ? [["html", { open: "never" }], ["github"]] : [["html"], ["list"]]) as ReporterDescription[],

  use: {
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    locale: "en-US",
    timezoneId: "Africa/Cairo",
  },

  projects: [
    { name: "setup", testMatch: /e2e\/auth\.setup\.ts/ },
    {
      name: "chromium",
      testMatch: /e2e\/.*\.spec\.ts/, testIgnore: /a11y\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE },
      dependencies: ["setup"],
    },
    {
      name: "mobile",
      testMatch: /e2e\/.*\.spec\.ts/, testIgnore: /a11y\.spec\.ts/,
      use: { ...devices["Pixel 7"], storageState: STORAGE_STATE },
      dependencies: ["setup"],
    },
    ...(allBrowsers
      ? [
          { name: "firefox", testMatch: /e2e\/.*\.spec\.ts/, testIgnore: /a11y\.spec\.ts/, use: { ...devices["Desktop Firefox"], storageState: STORAGE_STATE }, dependencies: ["setup"] },
          { name: "webkit", testMatch: /e2e\/.*\.spec\.ts/, testIgnore: /a11y\.spec\.ts/, use: { ...devices["Desktop Safari"], storageState: STORAGE_STATE }, dependencies: ["setup"] },
        ]
      : []),
    {
      name: "a11y",
      testMatch: /e2e\/a11y\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE },
      dependencies: ["setup"],
    },
    {
      name: "visual",
      testMatch: /visual\/.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE },
      dependencies: ["setup"],
    },
  ],

  // The app runs against the MSW mock API: deterministic data, no backend needed.
  webServer: {
    command: process.env.CI ? "npm run build && npm run start" : "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { NEXT_PUBLIC_API_MOCKING: "enabled" },
  },
});
