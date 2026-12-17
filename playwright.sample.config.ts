import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "browser-tests/sample", testMatch: /.*\.spec\.ts/, timeout: 30_000, workers: 2, reporter: [["list"]],
  use: { baseURL: "http://localhost:5176" },
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } }, { name: "firefox", use: { ...devices["Desktop Firefox"] } }, { name: "safari-webkit", use: { ...devices["Desktop Safari"] } }],
});
