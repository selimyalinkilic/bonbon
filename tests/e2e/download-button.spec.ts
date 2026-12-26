/** E2E tests for bb-download-button on the playground fixture page `/pages/download-button.html`. */
import { test } from '@playwright/test';

import { downloadButton, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/download-button.html');
});

test('saves the file under the name the server gives', async ({ page }) => {
  await page.route('**/files/plan.pdf', (route) =>
    route.fulfill({
      body: 'hello',
      headers: { 'content-disposition': 'attachment; filename="year-plan.pdf"' },
    }),
  );
  const { host } = downloadButton(page, 'it');
  const [file] = await Promise.all([page.waitForEvent('download'), host.click()]);
  expect(file.suggestedFilename()).toBe('year-plan.pdf');
  await expect(host).toHaveBbState('complete');
  await expect(host.getByRole('status')).toHaveText('Downloaded');
  await expect(host).toHaveBbState('idle');
});

test('keeps its width in every state and can be tried again after an error', async ({ page }) => {
  let broken = true;
  await page.route('**/files/plan.pdf', (route) =>
    broken ? route.fulfill({ status: 500 }) : route.fulfill({ body: 'hello' }),
  );
  const { host } = downloadButton(page, 'it');
  const width = () => host.evaluate((el) => el.getBoundingClientRect().width);
  const rest = await width();
  await host.click();
  await expect(host).toHaveBbState('invalid');
  expect(await width()).toBe(rest);
  broken = false;
  await host.click();
  await expect(host).toHaveBbState('complete');
  expect(await width()).toBe(rest);
});
