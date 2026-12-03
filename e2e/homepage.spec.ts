import { expect, test } from "@playwright/test";

// Example end-to-end test. It drives a real browser against the running app:
// arrange (open a page), act (click a link), assert (what the user sees).
// Behind the POC proxy `/` is the brochure site; this checks the app's own placeholder page.

test("homepage shows its heading", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Homepage" })).toBeVisible();
});

test("the placeholder login form is still reachable", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByRole("heading", { level: 1, name: "Log in" })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});
