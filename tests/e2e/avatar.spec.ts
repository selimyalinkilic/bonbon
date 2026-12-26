/** E2E tests for bb-avatar on the playground fixture page `/pages/avatar.html`. */
import { test } from '@playwright/test';

import { avatar, expect, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-avatar', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/avatar.html');
  });

  test('is an image named by the person and the status', async ({ page }) => {
    const ada = avatar(page, 'ada');
    await expect(ada.base).toHaveRole('img');
    await expect(ada.base).toHaveAccessibleName('Ada Lovelace, online');
    await expect(ada.base).toHaveText('AL');
    await expect(avatar(page, 'large').base).toHaveText('I');
    await expect(avatar(page, 'nobody').base).toHaveAttribute('aria-hidden', 'true');
  });

  test('shows the picture when it loads and the initials when it fails', async ({ page }) => {
    await expect(avatar(page, 'photo').host).toHaveBbState('ready');
    await expect(avatar(page, 'photo').image).toHaveCSS('opacity', '1');
    await expect(avatar(page, 'broken').host).toHaveBbState('missing');
    await expect(avatar(page, 'broken').image).toHaveCount(0);
    await expect(avatar(page, 'broken').base).toHaveText('AT');
  });

  test('a new source gets a new chance', async ({ page }) => {
    const src = (await page.getByTestId('photo').getAttribute('src'))!;
    await page.getByTestId('broken').evaluate((el, next) => el.setAttribute('src', next), src);
    await expect(avatar(page, 'broken').host).toHaveBbState('ready');
  });

  test('a group shows up to max and counts the rest', async ({ page }) => {
    const team = page.getByTestId('team');
    await expect(team.getByRole('group')).toHaveAccessibleName('Team');
    await expect(team.locator('bb-avatar:visible')).toHaveCount(3);
    await expect(page.getByTestId('team__more')).toHaveText('+22 more');
    await team.evaluate((el) => el.lastElementChild!.remove());
    await expect(page.getByTestId('team__more')).toHaveText('+11 more');
    await team.evaluate((el) => el.setAttribute('max', '0'));
    await expect(team.locator('bb-avatar:visible')).toHaveCount(4);
  });
});
