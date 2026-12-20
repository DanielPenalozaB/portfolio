import { defineConfig, devices } from "@playwright/test";

const port = 4410;
/** The build with every flag on (`npm run build:flags`). */
const flagsPort = 4411;

// Runs against the production build (`npm run build` first), served from dist/.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // A touch phone: no hover, so the experience toggle buttons and the mobile menu show.
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: /(experience|navigation|a11y)\.spec\.ts/,
    },
  ],
  webServer: [
    { port, dist: "dist" },
    { port: flagsPort, dist: "dist-flags" },
  ].map(({ port, dist }) => ({
    command: "node tests/e2e/serve.mjs",
    url: `http://127.0.0.1:${port}/`,
    env: { PORT: String(port), DIST: dist },
    reuseExistingServer: !process.env.CI,
  })),
});
