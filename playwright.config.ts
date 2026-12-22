// Layout and smoke checks in a real browser (the installed Chrome: no browser download to drive C:).
// Runs against the Vite dev server. Widths: phone 360, tablet 768, desktop 1280.
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  reporter: [["list"]],
  webServer: { command: "npx vite --port 5179 --strictPort", port: 5179, reuseExistingServer: true },
  timeout: 60_000,
  use: { actionTimeout: 8_000, baseURL: "http://localhost:5179", channel: "chrome", headless: true },
  projects: [
    { name: "phone", use: { viewport: { width: 360, height: 780 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
