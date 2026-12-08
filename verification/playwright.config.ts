import { defineConfig, devices } from "@playwright/test";

// Playwright config for brand-icon-harness verification.
// verify-brand.mjs renders SVGs at 16/32/64/256px (logos) and
// 320/640px (illustrations) on light #FAFAFA and dark #111318.
// This config is for the full Playwright test run; the .mjs
// verifier works without it (static fallback) when Playwright
// is not installed.
export default defineConfig({
  testDir: "./",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: 1,
  reporter: [["list"], ["json", { outputFile: ".verify-artifacts/playwright-report.json" }]],
  use: {
    baseURL: "http://localhost:4173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium-light", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "chromium-dark", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
  ],
  webServer: {
    command: "python3 -m http.server 4173 --directory starters/brand-kit-starter",
    url: "http://localhost:4173/brand-sheet.html",
    reuseExistingServer: true,
    timeout: 10_000,
  },
});
