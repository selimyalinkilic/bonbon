/** E2E tests for bb-tree on the playground fixture page `/pages/tree.html`. */
import { test } from '@playwright/test';

import { tree, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/tree.html');
});

test('folds with a click and keeps one tab stop that can be seen', async ({ page }) => {
  const { host } = tree(page, 'files');
  const item = (name: string) => host.getByRole('treeitem', { name, exact: true });
  await expect(item('card.ts')).toHaveAttribute('aria-selected', 'true');
  await expect(item('card.ts')).toHaveAttribute('aria-level', '3');
  await item('src').click();
  await expect(item('src')).toHaveAttribute('aria-expanded', 'false');
  await expect(item('main.ts')).toBeHidden();
  await expect(host.locator('[role="treeitem"][tabindex="0"]')).toHaveText('src');
  await item('src').click();
  await expect(item('main.ts')).toBeVisible();
  await expect(host).toHaveJSProperty('value', 'src');
});
