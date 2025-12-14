// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    actionTimeout: 10_000,
    baseURL: process.env.FRONTEND_URL || 'http://localhost:3001',
    ignoreHTTPSErrors: true,
  },
  webServer: {
    // Start backend dev server in the parent folder, then build+serve frontend
    command: 'sh -c "npm run dev --prefix ../backend & npm run build && npx serve -s build -l 3001"',
    port: 3001,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
