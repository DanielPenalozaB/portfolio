import { defineConfig, devices } from "@playwright/test";

const port = 4411;

// Visual snapshots of the production build. Fonts render differently on each OS, so the
// reference images are made and compared only inside the official Playwright Linux image,
// the same one CI uses: run `npm run test:visual:docker` (or `:update` after a deliberate
// design change) instead of running this config directly on macOS.
export default defineConfig({
  testDir: "tests/visual",
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  expect: {
    toHaveScreenshot: {
      // Small tolerance for anti-aliasing; a real layout change moves far more pixels.
      maxDiffPixelRatio: 0.002,
      animations: "disabled",
      caret: "hide",
      scale: "css",
    },
  },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    // Stops the orbits, reveals and dot grid, so every run captures the same frame.
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "node tests/e2e/serve.mjs",
    url: `http://127.0.0.1:${port}/`,
    env: { PORT: String(port) },
    reuseExistingServer: !process.env.CI,
  },
});
