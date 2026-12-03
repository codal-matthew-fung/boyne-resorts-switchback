import type { BrowserContext } from "@playwright/test";

// Must match SESSION_COOKIE and POC_USER in src/lib/poc/session.ts. Repeated here on purpose:
// the Playwright runner should not load app modules.
const SESSION_COOKIE = "poc_session";
export const E2E_USER = { name: "Jordan Rivers", email: "jordan.rivers@example.com" };

/**
 * Starts the browser context as a signed-in visitor by setting the POC session cookie
 * (base64url JSON, as the legacy integration contract specifies). The app reads the session from
 * `POC_SESSION_ORIGIN/api/auth/session`: in these tests that is the stub in
 * `e2e/helpers/session-stub.mjs`, or the POC proxy when a running dev server is reused.
 */
export async function signIn(context: BrowserContext, user = E2E_USER) {
  const value = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  await context.addCookies([{ name: SESSION_COOKIE, value, domain: "localhost", path: "/" }]);
}
