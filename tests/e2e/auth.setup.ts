import { expect, test as setup } from "@playwright/test";
import { STORAGE_STATE } from "../../playwright.config";

/**
 * Log in ONCE through the real login form, then save cookies + localStorage.
 * Every other test starts from this state instead of logging in again
 * (faster, and login is tested once, properly, in auth-flow.spec.ts).
 */
setup("authenticate as manager", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("manager@example.com");
  await page.getByLabel("Password").fill("Password123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.context().storageState({ path: STORAGE_STATE });
});
