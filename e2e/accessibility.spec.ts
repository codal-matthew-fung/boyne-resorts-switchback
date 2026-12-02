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

test("account page has no accessibility violations", async ({ context, page }) => {
  await signIn(context);
  await page.goto("/account");
  await expectNoViolations(page);
});
