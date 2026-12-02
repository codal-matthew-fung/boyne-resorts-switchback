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
