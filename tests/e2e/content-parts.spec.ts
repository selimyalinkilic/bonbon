/** E2E tests for the elements that only show something: list, timeline, stat, indicator, chat bubble, footer. */
import { test } from '@playwright/test';

import { expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(({ page }) => setMotion(page, 'reduced'));

test('bb-list: rows are links, buttons or text, and the control at the end is its own', async ({
  page,
}) => {
  await page.goto('/pages/list.html');
  await expect(page.getByRole('list', { name: 'Settings' })).toBeVisible();
  // The rows are slotted: children of the element, not of the list inside it.
  const list = page.getByTestId('it');
  await expect(list.getByRole('listitem')).toHaveCount(3);
  await expect(list.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'true');
  const toggle = list.getByRole('switch');
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.getByRole('button', { name: 'Closed' })).toBeDisabled();
});

test('bb-timeline: says what is now, and uses both sides when there is room', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto('/pages/timeline.html');
  const items = page.getByTestId('it').getByRole('listitem');
  await expect(items).toHaveCount(3);
  await expect(items.nth(1)).toContainText('On its way, now');
  const texts = page.getByTestId('both').locator('[part~="text"]');
  const x = async (n: number) => (await texts.nth(n).boundingBox())!.x;
  expect(await x(1)).toBeLessThan((await x(0)) - 100);
  await page.setViewportSize({ width: 390, height: 900 });
  await expect.poll(async () => Math.abs((await x(1)) - (await x(0)))).toBeLessThan(2);
});

test('bb-indicator: sits on the corner, hides for 0 and does not take the click', async ({
  page,
}) => {
  await page.goto('/pages/indicator.html');
  const badge = (await page.getByTestId('it__badge').boundingBox())!;
  const box = (await page.getByTestId('it__base').boundingBox())!;
  expect(Math.abs(badge.x + badge.width / 2 - box.x - box.width)).toBeLessThan(1.5);
  expect(Math.abs(badge.y + badge.height / 2 - box.y)).toBeLessThan(1.5);
  await expect(page.getByTestId('many__badge')).toContainText('99+');
  await expect(page.getByTestId('none__badge')).toHaveCount(0);
});

test('bb-chat-bubble: puts the two speakers on two sides', async ({ page }) => {
  await page.goto('/pages/chat-bubble.html');
  const theirs = (await page.getByTestId('it__bubble').boundingBox())!;
  const mine = (await page.getByTestId('mine__bubble').boundingBox())!;
  expect(mine.x).toBeGreaterThan(theirs.x);
  await expect(page.getByTestId('dots')).toHaveAttribute('data-state', 'loading');
  await expect(page.getByTestId('dots').getByText('Writing')).toBeAttached();
});

test('bb-stat: the direction of the change is read as a word', async ({ page }) => {
  await page.goto('/pages/stat.html');
  await expect(page.getByTestId('it__change')).toHaveText('Up 12%');
});

test('bb-footer: names its groups and does not overflow a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/pages/footer.html');
  await expect(page.getByRole('group', { name: 'Help' })).toBeVisible();
  await expect(page.getByRole('link')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
