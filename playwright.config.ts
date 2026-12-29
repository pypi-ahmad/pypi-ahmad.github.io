import { defineConfig } from "@playwright/test";

// Run `npm run build` first: the tests exercise the built site through `astro preview`.
// Parallel work can use its own build and port: E2E_DIST=dist-name E2E_PORT=4180 npx playwright test
const port = process.env.E2E_PORT ?? "4173";
const outDir = process.env.E2E_DIST ? ` --outDir ${process.env.E2E_DIST}` : "";
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: { baseURL: `http://127.0.0.1:${port}`, channel: "chrome" },
  webServer: {
    command: `npm run preview --${outDir} --port ${port} --host 127.0.0.1`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
