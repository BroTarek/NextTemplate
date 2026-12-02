import { expect, test } from "@playwright/test";

test.describe("users table", () => {
  test("filters live in the URL and survive a reload", async ({ page }) => {
    await page.goto("/users");
    await page.getByPlaceholder("Search by name or email…").fill("sara");
    await expect(page).toHaveURL(/q=sara/);
    await page.getByRole("combobox").first().selectOption("manager");
    await expect(page).toHaveURL(/role=manager/);

    await page.reload();
    await expect(page.getByPlaceholder("Search by name or email…")).toHaveValue("sara");
    await expect(page.getByRole("combobox").first()).toHaveValue("manager");
  });

  test("clicking a user opens an intercepted modal; Back closes it", async ({ page }) => {
    await page.goto("/users");
    const first = page.getByRole("table").getByRole("link").first();
    const name = await first.textContent();
    await first.click();

    await expect(page).toHaveURL(/\/users\/\d+$/);
    await expect(page.getByRole("dialog", { name: name! })).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible(); // list still underneath

    await page.goBack();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL(/\/users$/);
  });

  test("a direct visit renders the full profile page (no modal)", async ({ page }) => {
    await page.goto("/users/1");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Arabic renders right-to-left with Arabic plurals", async ({ page }) => {
    await page.goto("/ar/users");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "المستخدمون" })).toBeVisible();
  });
});

test("dashboard streams sections independently", async ({ page }) => {
  // Make one section fail: the rest of the dashboard must still work.
  await page.route("**/dashboard/signups-by-role", (route) => route.fulfill({ status: 500, body: "{}" }));
  await page.goto("/dashboard");
  await expect(page.getByText("Revenue", { exact: true })).toBeVisible();
  await expect(page.getByText("Recent activity")).toBeVisible();
});
