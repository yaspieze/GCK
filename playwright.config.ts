import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  webServer: {
    command: "npm run dev -- --port 5174",
    url: "http://127.0.0.1:5174/GCK/",
    reuseExistingServer: true,
  },
  use: { headless: true },
});
