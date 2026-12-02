import type { BrowserContext } from "@playwright/test";

// Must match ACCESS_TOKEN_COOKIE in src/lib/session.ts. It is repeated here on purpose:
// that file imports `next/headers`, which cannot be loaded by the Playwright runner.
const ACCESS_TOKEN_COOKIE = "access_token";

/**
 * Starts the browser context as a logged in visitor by setting the login cookie.
 * Use it for tests about what a logged in user sees. It skips the real login, so those
 * tests stay fast and do not depend on the API or Axess.
 */
export async function signIn(context: BrowserContext, accessToken = "e2e-test-token") {
  await context.addCookies([
    { name: ACCESS_TOKEN_COOKIE, value: accessToken, domain: "localhost", path: "/" },
  ]);
}
