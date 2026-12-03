import { expect, test } from "@playwright/test";
import { signIn } from "./helpers/session";

// The header changes with the login cookie. These tests set that cookie directly through
// `signIn`, so they do not need the API or Axess running.
//
// Locators find things the way a user does, by role and accessible name. We never use
// `getByTestId`. If an element cannot be found by role, label or text, fix the markup.

test.describe("header, logged out", () => {
  test("offers Log in and hides account actions", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
    await expect(page.getByRole("link", { name: "My account" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);
  });
});

test.describe("header, logged in", () => {
  test.beforeEach(async ({ context }) => {
    await signIn(context);
  });

  test("offers My account and Log out, and hides Log in", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("link", { name: "My account" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Log in" })).toHaveCount(0);
  });

  test("My account opens the account page", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "My account" }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { level: 1, name: "My Account" })).toBeVisible();
  });

  test("Log out clears the session and returns to the homepage", async ({ context, page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Log out" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
    expect((await context.cookies()).map((cookie) => cookie.name)).not.toContain("access_token");
  });
});

test("account page sends a logged out visitor to the login form", async ({ page }) => {
  await page.goto("/account");

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { level: 1, name: "Log in" })).toBeVisible();
});

// PARKED: Auth0 variants of the tests above. Not run, since Auth0 is not set up or confirmed yet.
// Auth0 will only be used to tell whether the session is valid. Restore these, and the Auth0
// signIn helper in e2e/helpers/session.ts, when it is enabled.
//
// test("Log out clears the session and ends the Auth0 session", async ({ context, page }) => {
//   // Auth0 is not reachable in tests, so answer its logout URL with a stub page.
//   await page.route("https://e2e.invalid/**", (route) =>
//     route.fulfill({ contentType: "text/html", body: "<h1>Auth0 logout</h1>" }),
//   );
//   await page.goto("/");
//
//   await page.getByRole("button", { name: "Log out" }).click();
//
//   await expect(page).toHaveURL(/^https:\/\/e2e\.invalid\/v2\/logout\?client_id=e2e-client-id/);
//   expect((await context.cookies()).map((cookie) => cookie.name)).not.toContain(
//     "authjs.session-token",
//   );
// });
//
// test("account page sends a logged out visitor to login", async ({ page }) => {
//   // Stub the login route, which would otherwise continue on to Auth0.
//   await page.route("**/login?**", (route) =>
//     route.fulfill({ contentType: "text/html", body: "<h1>Login</h1>" }),
//   );
//
//   await page.goto("/account");
//
//   await expect(page).toHaveURL(/\/login\?redirect=%2Faccount$/);
// });
