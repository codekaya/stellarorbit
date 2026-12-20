import { defineConfig } from '@playwright/test';

const baseURL = 'http://localhost:5199/stellarorbit/';

export default defineConfig({
  testDir: 'tests',
  use: { baseURL },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npm run dev -- --port 5199 --strictPort',
    url: baseURL,
    reuseExistingServer: true,
  },
});
