/** E2E tests for bb-chip on the playground fixture page `/pages/chip.html`. */
import { test } from '@playwright/test';

import { chip, expect, setMotion } from '../../packages/testing/src/main.js';

for (const motion of ['reduced', 'soft'] as const) {
  test(`bb-chip asks once to be removed, and the focus moves on (${motion})`, async ({ page }) => {
    await setMotion(page, motion);
    await page.goto('/pages/chip.html');
    await page.getByTestId('row').evaluate((row) =>
      row.addEventListener('bb-remove', (event) => {
        const el = event.target as HTMLElement;
        document.body.dataset['log'] =
          `${document.body.dataset['log'] ?? ''}${el.dataset['testid']}`;
        el.remove();
      }),
    );
    await expect(chip(page, 'a').remove).toHaveAccessibleName('Remove Coffee');
    // Twice at once: the chip is asked for only once.
    await page.getByTestId('a__remove').focus();
    await page.getByTestId('a__remove').evaluate((el) => {
      (el as HTMLElement).click();
      (el as HTMLElement).click();
    });
    await expect(page.getByTestId('a')).toHaveCount(0);
    await expect(page.getByTestId('b__remove')).toBeFocused();
    await page.keyboard.press('Delete');
    await expect(page.getByTestId('b')).toHaveCount(0);
    await expect(page.getByTestId('c__remove')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('c')).toHaveCount(0);
    await expect(page.locator('body')).toHaveAttribute('data-log', 'abc');
    await expect(chip(page, 'fixed').remove).toHaveCount(0);
  });
}

test('bb-chip comes back when the page keeps it', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/chip.html');
  await page.getByTestId('a__remove').click();
  await expect(page.getByTestId('a')).toHaveAttribute('data-removing');
  await expect(page.getByTestId('a')).not.toHaveAttribute('data-removing');
  await expect(page.getByTestId('a__base')).toHaveCSS('opacity', '1');
});

test('a double click on the remove button does not lose the focus', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/chip.html');
  await page
    .getByTestId('row')
    .evaluate((row) =>
      row.addEventListener('bb-remove', (event) => (event.target as HTMLElement).remove()),
    );
  const box = (await page.getByTestId('b__remove').boundingBox())!;
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByTestId('b')).toHaveCount(0);
  await expect(page.getByTestId('c__remove')).toBeFocused();
});
