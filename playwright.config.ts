import { defineConfig, devices } from "@playwright/test";

// Port 3100 keeps the test server clear of `next dev` on 3000.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
// Stand-in for `/api/auth/session` (legacy integration POC), so the tests do not need the proxy.
const SESSION_STUB_PORT = 3199;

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
  webServer: [
    {
      command: "node e2e/helpers/session-stub.mjs",
      url: `http://localhost:${SESSION_STUB_PORT}/healthz`,
      env: { SESSION_STUB_PORT: String(SESSION_STUB_PORT) },
      reuseExistingServer: !process.env.CI,
    },
    {
      // Builds and serves the production app so tests run against what ships, not the dev server.
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: baseURL,
      env: { POC_SESSION_ORIGIN: `http://localhost:${SESSION_STUB_PORT}` },
      // Locally, a server already on this port is reused to save the build. It may be stale, so
      // stop it if tests disagree with the code. CI always builds and starts fresh. A reused POC dev
      // server asks the POC proxy for the session instead, which reads the same cookie.
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
    },
  ],
});
