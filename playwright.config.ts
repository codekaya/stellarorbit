import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:5174/stellarorbit/', testIdAttribute: 'data-test' },
  webServer: { command: 'npx vite --port 5174 --strictPort --bypass-lock', url: 'http://localhost:5174/stellarorbit/', reuseExistingServer: true },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
});
