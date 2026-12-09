import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'smoke.spec.ts',
  use: { baseURL: 'http://localhost:4191' },
  webServer: {
    command: 'pnpm exec vite --config test-app/vite.config.ts',
    url: 'http://localhost:4191',
    reuseExistingServer: !process.env['CI'],
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
