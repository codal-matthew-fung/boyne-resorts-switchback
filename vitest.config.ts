import path from "node:path";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    // Playwright specs run under `npm run test:e2e`, not Vitest. The POC proxy uses node:test.
    exclude: [...configDefaults.exclude, "e2e/**", "poc-proxy/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.{ts,tsx}", "scripts/lib/**/*.mjs"],
      exclude: ["**/*.stories.tsx", "**/index.ts"],
    },
  },
});
