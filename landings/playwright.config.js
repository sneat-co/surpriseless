import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4321",
    browserName: "chromium",
  },
  webServer: {
    command: "node tests/e2e/serve-dist.mjs",
    url: "http://127.0.0.1:4321/",
    // The test must execute the just-built artifact, not an unrelated local preview.
    reuseExistingServer: false,
  },
});
