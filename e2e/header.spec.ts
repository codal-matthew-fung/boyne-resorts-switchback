import { expect, test } from "@playwright/test";

// The header depends on the login cookie. These tests set that cookie directly, so they
// do not need the API or Axess running.

const SESSION_COOKIE = { name: "access_token", value: "e2e-test-token", domain: "localhost", path: "/" };

test("logged out header offers Log in", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByTestId("site-header")).toHaveAttribute("data-logged-in", "false");
  await expect(page.getByTestId("header-login")).toBeVisible();
  await expect(page.getByTestId("header-logout")).toHaveCount(0);
});

test("logged in header offers My account and Log out", async ({ context, page }) => {
  await context.addCookies([SESSION_COOKIE]);
  await page.goto("/");

  await expect(page.getByTestId("site-header")).toHaveAttribute("data-logged-in", "true");
  await expect(page.getByTestId("header-account")).toBeVisible();
  await expect(page.getByTestId("header-logout")).toBeVisible();
  await expect(page.getByTestId("header-login")).toHaveCount(0);
});

test("log out clears the session and returns to the homepage", async ({ context, page }) => {
  await context.addCookies([SESSION_COOKIE]);
  await page.goto("/");

  await page.getByTestId("header-logout").click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("header-login")).toBeVisible();
  const cookies = await context.cookies();
  expect(cookies.find((cookie) => cookie.name === "access_token")).toBeUndefined();
});
