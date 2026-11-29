import { defineConfig, devices } from "@playwright/test";

// Visual regression tests for @gija/ui (`npm run test:visual`). Kept apart from vitest so `npm test` stays fast.
// Baselines are per platform: font rendering differs between macOS and Linux, so each OS compares
// against its own PNGs. CI (Linux) uses the ones under __screenshots__/linux, generated in the
// official Playwright container (see packages/ui/visual/README.md).
export default defineConfig({
  testDir: "packages/ui/visual",
  testMatch: "**/*.visual.tsx",
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{testFileName}/{arg}{ext}",
  outputDir: "test-results/visual",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]] : [["list"]],
  expect: {
    toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css", maxDiffPixelRatio: 0 },
  },
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "en-IE",
    timezoneId: "UTC",
  },
  projects: [{ name: "chromium" }],
});
