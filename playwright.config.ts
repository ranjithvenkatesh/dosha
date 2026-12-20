import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests. By default they build the app and run `vite preview`.
 * Set BASE_URL to test something already running, such as the Docker image in CI
 * (docker run -p 8080:8080 ... then BASE_URL=http://localhost:8080).
 * BASE_URL may include a subpath, such as http://localhost:8081/dosha-quiz/ (keep the trailing slash).
 * Set CHROMIUM_PATH to use a locally installed Chromium instead of Playwright's own.
 */
const baseURL = process.env.BASE_URL ?? "http://localhost:4173";
const chromiumLaunch = process.env.CHROMIUM_PATH
  ? { launchOptions: { executablePath: process.env.CHROMIUM_PATH } }
  : {};

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "off" },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run build && npm run preview",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], ...chromiumLaunch } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    {
      name: "small-phone",
      use: {
        ...devices["Galaxy S9+"],
        viewport: { width: 360, height: 740 },
        ...chromiumLaunch,
      },
    },
    { name: "android", use: { ...devices["Pixel 7"], ...chromiumLaunch } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
    { name: "tablet", use: { ...devices["iPad (gen 11)"] } },
  ],
});
