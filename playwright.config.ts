import { defineConfig, devices } from "@playwright/test";

/** Real browsers: Chrome and Edge (installed channels), Firefox, and WebKit (the engine behind Safari on Mac and iPhone). */
export default defineConfig({
  testDir: "browser-tests",
  testMatch: /.*\.spec\.ts/,
  timeout: 30_000,
  fullyParallel: true,
  workers: 2, // Firefox crashes when many windows run at once on a laptop
  reporter: [["list"]],
  use: { baseURL: "http://localhost:5199" },
  webServer: { command: "npx vite --config browser-tests/vite.config.ts", url: "http://localhost:5199", reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" } },
    { name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "safari-webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
