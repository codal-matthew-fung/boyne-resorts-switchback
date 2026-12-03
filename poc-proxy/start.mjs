// Starts the new app on 3100 and the proxy on 8080 together, for `npm run poc`.
// The brochure site (legacy repo) must already be running on LEGACY_ORIGIN (default http://localhost:3000).
import { spawn } from "node:child_process";

const env = {
  ...process.env,
  NEXT_BOYNE_BRAND: process.env.NEXT_BOYNE_BRAND ?? "gatlinburg",
  NEXT_BOYNE_THEME: process.env.NEXT_BOYNE_THEME ?? "default",
  // Direct visits to the app's own port are redirected here (see src/proxy.ts).
  POC_PUBLIC_ORIGIN: process.env.POC_PUBLIC_ORIGIN ?? "http://localhost:8080",
};

const children = [
  spawn("npx", ["next", "dev", "-p", "3100"], { stdio: "inherit", env }),
  spawn(process.execPath, ["poc-proxy/server.mjs"], { stdio: "inherit", env }),
];

const stop = () => {
  for (const child of children) child.kill("SIGTERM");
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const child of children) {
  child.on("exit", (code) => {
    stop();
    process.exitCode = code ?? 0;
  });
}

console.log(
  "POC: open http://localhost:8080 (Shift+R or ?ribbon=1 toggles the 'Served by' ribbon)",
);
