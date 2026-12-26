/** E2E tests for bb-alert on the playground fixture page `/pages/alert.html`. */
import { test } from '@playwright/test';

import { alert, expect, setMotion } from '../../packages/testing/src/main.js';

test('bb-alert names its kind, and only a live one is announced', async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/alert.html');
  await expect(page.getByTestId('careful').getByRole('img')).toHaveAccessibleName('Warning');
  await expect(alert(page, 'info').heading).toHaveText('New version');
  await expect(alert(page, 'failed').base).toHaveRole('alert');
  await expect(page.getByRole('alert')).toHaveCount(1);
  await expect(alert(page, 'info').close).toHaveAccessibleName('Close');
  await expect(alert(page, 'done').close).toHaveCount(0);
});

for (const motion of ['reduced', 'soft'] as const) {
  test(`bb-alert closes once, moves the rest up and can come back (${motion})`, async ({
    page,
  }) => {
    await setMotion(page, motion);
    await page.goto('/pages/alert.html');
    const info = alert(page, 'info');
    const top = () => page.getByTestId('after').evaluate((el) => el.getBoundingClientRect().top);
    const before = await top();
    await info.host.evaluate((el) =>
      el.addEventListener('bb-close', () => {
        el.dataset['closed'] = `${el.dataset['closed'] ?? ''}x`;
      }),
    );
    await info.close.click();
    await expect(info.host).toBeHidden();
    await expect(info.host).toHaveBbState('closed');
    await expect(info.host).toHaveAttribute('data-closed', 'x');
    expect(await top()).toBeLessThan(before - 40);
    await info.host.evaluate((el) => (el.hidden = false));
    await expect(info.host).toBeVisible();
    await expect(info.host).toHaveBbState('open');
  });
}
