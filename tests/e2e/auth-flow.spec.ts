import { test, expect } from "@playwright/test";

test.describe("Full User Journey & Middleware Auth (Playwright E2E)", () => {
  test("homepage loads and displays core elements", async ({ page }) => {
    await page.goto("/");

    // Verify main page responds
    await expect(page).toHaveTitle(/Create Next App|Next/i);
  });

  test("unauthenticated access to /dashboard is intercepted and redirected by middleware", async ({
    page,
  }) => {
    // Attempt visiting private route
    await page.goto("/dashboard");

    // Middleware should redirect to /login with callbackUrl
    await expect(page).toHaveURL(/.*\/login\?callbackUrl=%2Fdashboard/);
  });

  test("visiting non-existent route shows custom 404 page", async ({ page }) => {
    await page.goto("/some-random-route-that-does-not-exist");

    // Verify custom 404 UI renders
    await expect(page.getByText(/404/i)).toBeVisible();
    await expect(page.getByText(/Lost in the digital space/i)).toBeVisible();
  });
});
