import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env['BONBON_TESTING_PORT'] ?? 4180);

/** Self-test of the helpers against the playground sample pages (uses the Vite dev server). */
export default defineConfig({
  testDir: 'test',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm --filter @bonbon-ui/playground exec vite --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
