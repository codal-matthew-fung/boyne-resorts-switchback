import { expect, test } from "@playwright/test";
import { E2E_USER, signIn } from "./helpers/session";

// The shared site header (legacy integration POC). It mirrors the brochure site's header, takes
// its menus from Sanity and reads the session from `/api/auth/session` (a stub in these tests, see
// playwright.config.ts). Signed-in tests set the session cookie directly through `signIn`.
//
// Locators find things the way a user does, by role and accessible name. We never use
// `getByTestId`. If an element cannot be found by role, label or text, fix the markup.

test.describe("header, signed out", () => {
  test("shows the logo, main navigation, cart and account menu", async ({ page }) => {
    await page.goto("/shop");

    const header = page.getByRole("banner");
    await expect(header.getByRole("navigation", { name: "Main" })).toBeVisible();
    // The logo goes to the brochure homepage with a full page load.
    await expect(header.getByRole("link", { name: "Gatlinburg Skypark" })).toHaveAttribute(
      "href",
      "/",
    );
    await expect(header.getByRole("link", { name: "Cart, 0 items" })).toHaveAttribute(
      "href",
      "/shop/cart",
    );
    await expect(header.getByRole("button", { name: "Account menu", exact: true })).toBeVisible();
  });

  test("the account menu offers Sign in that returns to the current page", async ({ page }) => {
    await page.goto("/shop?category=single-ride");

    const accountButton = page.getByRole("button", { name: "Account menu", exact: true });
    await accountButton.click();
    await expect(accountButton).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/account/sign-in?callbackUrl=%2Fshop%3Fcategory%3Dsingle-ride",
    );
    await expect(page.getByRole("link", { name: "Sign out" })).toHaveCount(0);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
    await expect(accountButton).toBeFocused();
  });

  test("the account page sends a signed-out visitor to sign in", async ({ page }) => {
    await page.goto("/account");

    await expect(page).toHaveURL(/\/account\/sign-in\?callbackUrl=%2Faccount$/);
    await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
  });

  test("adding to the cart updates the header count", async ({ page }) => {
    await page.goto("/shop/family-bundle");

    await page.getByRole("button", { name: "Add to cart" }).click();

    await expect(page.getByRole("status")).toContainText("Added 1 × Family Bundle");
    await expect(page.getByRole("link", { name: "Cart, 1 item" })).toBeVisible();
  });
});

test.describe("header, signed in", () => {
  test.beforeEach(async ({ context }) => {
    await signIn(context);
  });

  test("shows the first initial and offers My Account and Sign out", async ({ page }) => {
    await page.goto("/shop");

    const accountButton = page.getByRole("button", { name: `Account menu for ${E2E_USER.name}` });
    await expect(accountButton).toHaveText("J");
    await accountButton.click();

    await expect(page.getByText("Hi, Jordan")).toBeVisible();
    await expect(page.getByRole("link", { name: "My Account" })).toHaveAttribute(
      "href",
      "/account",
    );
    // Sign out belongs to Auth.js (the proxy in the POC), so it is a plain link, not a form.
    await expect(page.getByRole("link", { name: "Sign out" })).toHaveAttribute(
      "href",
      "/api/auth/signout?callbackUrl=%2Fshop",
    );
    await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
  });

  test("My Account opens the account page", async ({ page }) => {
    await page.goto("/shop");

    await page.getByRole("button", { name: /^Account menu for/ }).click();
    await page.getByRole("link", { name: "My Account" }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { level: 1, name: "Hi, Jordan" })).toBeVisible();
    await expect(page.getByText(`Signed in as ${E2E_USER.email}`)).toBeVisible();
  });
});

test("signing in returns to an app page", async ({ page }) => {
  await page.goto("/account/sign-in?callbackUrl=%2Fshop%2Fcart");

  await page.getByRole("button", { name: "Sign in with Auth0 (POC stand-in)" }).click();

  await expect(page).toHaveURL(/\/shop\/cart$/);
  await expect(page.getByRole("button", { name: /^Account menu for/ })).toBeVisible();
});
