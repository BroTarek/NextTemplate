import { test, expect } from "@playwright/test";
import percySnapshot from "@percy/playwright";

test.describe("Visual Regression & Pixel-Perfect UI Verification", () => {
  test("Homepage pixel-perfect visual snapshot", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // 1. Percy AI-Powered Visual Review (Runs on CI / Percy Cloud)
    // Percy captures DOM state + assets and compares across real cloud browsers with layout AI
    try {
      await percySnapshot(page, "Homepage - Full Page Layout", {
        widths: [375, 768, 1280], // Mobile, Tablet, Desktop
      });
    } catch {
      // Percy token optional when running locally without PERCY_TOKEN
    }

    // 2. Playwright Native Pixel Diffing (Local visual baseline comparison)
    await expect(page).toHaveScreenshot("homepage-baseline.png", {
      fullPage: true,
      animations: "disabled", // Freeze CSS animations to avoid false positives
    });
  });

  test("Custom 404 Page visual snapshot", async ({ page }) => {
    await page.goto("/page-not-found-snapshot-test");
    await page.waitForLoadState("networkidle");

    try {
      await percySnapshot(page, "404 Page - Error View", {
        widths: [375, 1280],
      });
    } catch {
      // Percy optional locally
    }

    await expect(page).toHaveScreenshot("not-found-baseline.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});
