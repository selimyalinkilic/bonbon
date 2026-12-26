/** bb-file-drop under a finger. */
import { test } from '@playwright/test';

import { expectNoSidewaysScroll } from './helpers.js';
import { expect, fileDrop, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-file-drop on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/file-drop.html');
  });

  test('a tap opens the picker; a long name keeps its end and fits', async ({ page }) => {
    const picker = page.waitForEvent('filechooser');
    await page.getByTestId('papers__field').tap();
    const name = `${'a-very-long-name-'.repeat(8)}.txt`;
    await (await picker).setFiles([{ name, mimeType: 'text/plain', buffer: Buffer.from('x') }]);
    await expect(page.getByTestId('papers__file-0')).toBeVisible();
    await expectNoSidewaysScroll(page);
    const end = await page.getByTestId('papers__file-0').evaluate((el) => {
      const row = el.getBoundingClientRect();
      const box = el.querySelector('.name > :last-child')!.getBoundingClientRect();
      return box.width > 10 && box.right < row.right;
    });
    expect(end).toBe(true);
  });

  test('the remove button suits a finger', async ({ page }) => {
    await page
      .getByTestId('papers__input')
      .setInputFiles([{ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }]);
    // Not the bounding box: the entrance scales the row for a moment.
    const width = await page
      .getByTestId('papers__remove-0')
      .evaluate((el) => (el as HTMLElement).offsetWidth);
    expect(width).toBeGreaterThanOrEqual(40);
    await page.getByTestId('papers__remove-0').tap();
    await expect(fileDrop(page, 'papers').list).toHaveCount(0);
  });
});
