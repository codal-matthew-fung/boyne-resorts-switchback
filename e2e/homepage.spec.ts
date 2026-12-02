import { expect, test } from "@playwright/test";

// Example end-to-end test. It drives a real browser against the running app:
// arrange (open a page), act (click a link), assert (what the user sees).

test("homepage shows its heading", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: "Homepage" })).toBeVisible();
});

test("log in link opens the login form", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Log in" }).click();

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { level: 1, name: "Log in" })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});
