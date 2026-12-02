import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Automated WCAG 2.2 AA scan of every important page, in English (LTR) and
 * Arabic (RTL). Catches missing labels, contrast problems, bad ARIA, duplicate
 * IDs, missing landmarks… Manual keyboard/screen-reader checks are still
 * needed (docs/accessibility.md).
 */
const pages = ["/dashboard", "/users", "/fields", "/audit", "/users/directory"];

for (const locale of ["", "/ar"]) {
  for (const path of pages) {
    test(`${locale || "/en"}${path} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto(`${locale}${path}`);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .exclude("[data-sonner-toaster]") // third-party toasts are tested upstream
        .analyze();
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
}

test.describe("signed out pages", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("/login has no violations", async ({ page }) => {
    await page.goto("/login");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(results.violations).toEqual([]);
  });
});

test("keyboard: skip link moves focus to main content", async ({ page }) => {
  await page.goto("/dashboard");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});
