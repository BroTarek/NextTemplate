import { expect, test } from "@playwright/test";

test.describe("signed out", () => {
  // Override the saved session: these tests need a fresh, anonymous browser.
  test.use({ storageState: { cookies: [], origins: [] } });

  test("protected routes redirect to login and come back after signing in", async ({ page }) => {
    await page.goto("/users?role=admin");
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fusers%3Frole%3Dadmin/);

    await page.getByLabel("Email").fill("viewer@example.com");
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/users\?role=admin$/);
  });

  test("wrong password shows one generic error", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("locked@example.com");
    await page.getByLabel("Password").fill("nope");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toHaveText("Email or password is incorrect.");
  });

  test("MFA step is required for MFA accounts", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("mfa@example.com");
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/mfa/);
    await page.getByLabel("Verification code").fill("123456");
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("open redirects are blocked", async ({ page }) => {
    await page.goto("/login?callbackUrl=https://evil.example");
    await page.getByLabel("Email").fill("viewer@example.com");
    await page.getByLabel("Password").fill("Password123!");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/localhost:3000\/dashboard$/);
  });
});

test.describe("signed in as manager", () => {
  test("login page bounces back to the dashboard", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("admin-only route shows 403 with the URL unchanged", async ({ page }) => {
    const response = await page.goto("/admin");
    expect(response?.status()).toBe(403);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "You don't have access to this page" })).toBeVisible();
  });

  test("custom 404 page", async ({ page }) => {
    await page.goto("/some-random-route-that-does-not-exist");
    await expect(page.getByText("Lost in the digital space?")).toBeVisible();
  });

  test("sign out clears the session", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByText("manager").first().click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
