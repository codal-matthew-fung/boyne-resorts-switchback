import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { signIn } from "./helpers/session";

// Automated checks catch only part of WCAG 2.2 AA (Req 25), so these do not replace a manual
// or third-party audit. They stop common regressions such as missing labels, bad landmarks and
// low contrast from reaching a commit.
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
}

test("homepage has no accessibility violations", async ({ page }) => {
  await page.goto("/");
  await expectNoViolations(page);
});

test("login page has no accessibility violations", async ({ page }) => {
  await page.goto("/login");
  await expectNoViolations(page);
});

for (const path of ["/shop", "/shop?category=bogus", "/shop/skylift-ripleys-combo", "/shop/cart"]) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expectNoViolations(page);
  });
}

test("sign-in page has no accessibility violations", async ({ page }) => {
  await page.goto("/account/sign-in?callbackUrl=%2Fshop");
  await expectNoViolations(page);
});

test("account page has no accessibility violations", async ({ context, page }) => {
  // Reads the session from the stub in e2e/helpers/session-stub.mjs (see playwright.config.ts).
  await signIn(context);
  await page.goto("/account");
  await expect(page.getByRole("heading", { level: 1, name: "Hi, Jordan" })).toBeVisible();
  await expectNoViolations(page);
});

test("open header menus have no accessibility violations", async ({ context, page }) => {
  await signIn(context);
  await page.goto("/shop");
  await page.getByRole("button", { name: /^Account menu for/ }).click();
  await expectNoViolations(page);
});
