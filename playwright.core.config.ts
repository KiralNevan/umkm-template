import { defineConfig, devices } from "@playwright/test";

import "./tests/e2e/env";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "core.spec.ts",
  use: { baseURL: "http://127.0.0.1:3100" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    env: {
      FEATURE_EVENTS: "false",
      FEATURE_B2B: "false",
      FEATURE_PRICE_LIST: "false",
      FEATURE_GALLERY: "false",
      FEATURE_FAQ: "false",
      FEATURE_SEASONAL: "false",
    },
  },
});
