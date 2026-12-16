/**
 * Worked example of turning `ui-tester` findings into CI tests
 * (see .claude/skills/ui-tester/references/to-e2e.md).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const defaults = {
  name: "Zoë Müller",
  email: "zoe@example.com",
  topic: "support",
  message: "Hello, I need some help with my order.",
};

const fill = async (page: Page, overrides: Partial<typeof defaults> = {}) => {
  const v = { ...defaults, ...overrides };
  await page.getByLabel("Name").fill(v.name);
  await page.getByLabel("Email").fill(v.email);
  await page.getByLabel("Topic").selectOption(v.topic);
  await page.getByLabel("Message").fill(v.message);
};

test.beforeEach(async ({ page }) => {
  await page.goto("/demo/contact");
});

test("sends a valid message @smoke", async ({ page }) => {
  await fill(page);
  await page.getByLabel(/I agree/).check();
  const response = page.waitForResponse("**/api/contact");
  await page.getByRole("button", { name: "Send message" }).click();

  expect((await response).status()).toBe(201);
  await expect(page.getByRole("status")).toHaveText("Thanks! Your message has been sent.");
  await expect(page.getByLabel("Name")).toHaveValue("");
});

test("shows field errors and sends nothing when invalid", async ({ page }) => {
  let requests = 0;
  page.on("request", (r) => {
    if (r.url().includes("/api/contact")) requests++;
  });

  await fill(page, { email: "a@b" });
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText("Enter a valid email address")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByText("You must agree before sending")).toBeVisible();
  expect(requests).toBe(0);
});

test("server rejects invalid data even without the UI", async ({ request }) => {
  const res = await request.post("/api/contact", {
    data: { name: "x", email: "nope", topic: "support", message: "short", consent: false },
  });
  expect(res.status()).toBe(422);
  const body = (await res.json()) as { errors: Record<string, string> };
  expect(Object.keys(body.errors).sort()).toEqual(["consent", "email", "message", "name"]);
});

test("keeps the input and explains when the server fails", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ status: 500 }));
  await fill(page);
  await page.getByLabel(/I agree/).check();
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByRole("alert")).toHaveText("Something went wrong. Please try again.");
  await expect(page.getByLabel("Name")).toHaveValue("Zoë Müller");
});

test("submits only once on a double click", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/contact", async (route) => {
    requests++;
    await new Promise((r) => setTimeout(r, 300)); // keep the request in flight
    await route.fulfill({ status: 201, json: { ok: true } });
  });
  await fill(page);
  await page.getByLabel(/I agree/).check();
  await page.getByRole("button", { name: "Send message" }).dblclick();

  await expect(page.getByRole("status")).toBeVisible();
  expect(requests).toBe(1);
});

test("renders injection-looking input as text", async ({ page }) => {
  let dialog = false;
  page.on("dialog", async (d) => {
    dialog = true;
    await d.dismiss();
  });
  await fill(page, { name: "<script>alert(1)</script>" });
  await page.getByLabel(/I agree/).check();
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByRole("status")).toBeVisible();
  expect(dialog).toBe(false);
});

test("has no detectable accessibility violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(results.violations).toEqual([]);
});
