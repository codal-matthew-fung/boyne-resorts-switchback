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

// PARKED: Auth0 session check. Not active, not yet configured or confirmed.
//
// This app is reached by redirect from another app, so it is not the full storefront. The
// login that is live is the Axess one (POST /v1/<resort>/auth/login on the local Node API,
// see src/app/login/actions.ts). Auth0 will only be used to tell whether the current session
// is valid. Uncomment the files marked PARKED when that is ready. See the Authentication
// section of the README for the full list.
//
// import type { BrowserContext } from "@playwright/test";
// import { encode } from "next-auth/jwt";
//
// // The test server runs with this secret (see playwright.config.ts), so the helper can sign
// // a session cookie it will accept.
// export const E2E_AUTH_SECRET = "e2e-only-secret-not-for-real-use";
//
// // Auth.js uses this cookie name over plain http, which is how the test server runs.
// // Chrome treats localhost as secure, but the app picks the name from the URL scheme.
// const SESSION_COOKIE = "authjs.session-token";
//
// /**
//  * Starts the browser context as a logged in visitor by setting a signed Auth.js session cookie.
//  * Use it for tests about what a logged in user sees. It skips Auth0, so those tests stay fast
//  * and do not depend on the network.
//  */
// export async function signIn(context: BrowserContext, accessToken = "e2e-test-token") {
//   const value = await encode({
//     token: { accessToken, email: "e2e@example.com", sub: "e2e-user" },
//     secret: E2E_AUTH_SECRET,
//     salt: SESSION_COOKIE,
//   });
//   await context.addCookies([{ name: SESSION_COOKIE, value, domain: "localhost", path: "/" }]);
// }
