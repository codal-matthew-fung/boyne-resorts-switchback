import { defineConfig, devices } from "@playwright/test";

// Port 3100 keeps the test server clear of `next dev` on 3000.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Builds and serves the production app so tests run against what ships, not the dev server.
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: baseURL,
    // Locally, a server already on this port is reused to save the build. It may be stale, so
    // stop it if tests disagree with the code. CI always builds and starts fresh.
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});

// PARKED: Auth0 variants of the tests above. Not run, since Auth0 is not set up or confirmed yet.
// Auth0 will only be used to tell whether the session is valid. Restore these, and the Auth0
// signIn helper in e2e/helpers/session.ts, when it is enabled.
//
// import { E2E_AUTH_SECRET } from "./e2e/helpers/session";
//
// // In webServer, after `timeout`:
// // Auth0 is not called in tests. These values only let Auth.js start and accept signed cookies.
// // env: {
// //   AUTH_SECRET: E2E_AUTH_SECRET,
// //   AUTH_TRUST_HOST: "true",
// //   AUTH_URL: baseURL,
// //   NEXT_PUBLIC_AUTH_AUTH0_ID: "e2e-client-id",
// //   AUTH_AUTH0_SECRET: "e2e-client-secret",
// //   NEXT_PUBLIC_AUTH_AUTH0_ISSUER: "https://e2e.invalid",
// // },
