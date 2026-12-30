import { defineConfig } from "@playwright/test";

// Tests the built site in _site, or a deployed one when BASE_URL is set.
const live = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: live ?? "http://localhost:4000", screenshot: "only-on-failure" },
  webServer: live ? undefined : { command: "python3 -m http.server 4000 --directory _site", port: 4000, reuseExistingServer: true, stderr: "ignore" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: "phone", use: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } },
  ],
});
