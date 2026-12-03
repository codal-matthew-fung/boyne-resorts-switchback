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

// PARKED: Auth0 variants of the tests above. Not run, since Auth0 is not set up or confirmed yet.
// Auth0 will only be used to tell whether the session is valid. Restore these, and the Auth0
// signIn helper in e2e/helpers/session.ts, when it is enabled.
//
// test("log in link starts the Auth0 login", async ({ page }) => {
//   await page.goto("/");
//
//   // Auth0 is not reachable in tests, so check the link target instead of following it.
//   await expect(page.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
// });
