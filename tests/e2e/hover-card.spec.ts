/** E2E tests for bb-hover-card on the playground fixture page `/pages/hover-card.html`. */
import { test } from '@playwright/test';

import { hoverCard, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/hover-card.html');
});

test('opens on hover, can be entered and closes when the pointer leaves', async ({ page }) => {
  const { host, popover } = hoverCard(page, 'card');
  await expect(popover).toBeHidden();
  await page.getByRole('link', { name: 'Maya Lin' }).hover();
  await expect(popover).toBeVisible();
  await expect(popover).toHaveAccessibleName('Maya Lin');
  await page.getByRole('button', { name: 'Follow' }).hover();
  await page.waitForTimeout(300);
  await expect(host).toHaveAttribute('data-state', 'open');
  await page.getByRole('heading').hover();
  await expect(popover).toBeHidden();
});

test('a pointer that only passes by opens nothing', async ({ page }) => {
  const { host, popover } = hoverCard(page, 'card');
  await host.evaluate((el) => ((el as HTMLElement & { delay: number }).delay = 300));
  await page.getByRole('link', { name: 'Maya Lin' }).hover();
  await page.getByRole('heading').hover();
  await page.waitForTimeout(450);
  await expect(popover).toBeHidden();
});

test('Escape closes it while the pointer is on it', async ({ page }) => {
  const { popover } = hoverCard(page, 'card');
  await page.getByRole('link', { name: 'Maya Lin' }).hover();
  await expect(popover).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(popover).toBeHidden();
});

test('disabled closes it and keeps it closed', async ({ page }) => {
  const { host, popover } = hoverCard(page, 'card');
  await page.getByRole('link', { name: 'Maya Lin' }).focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(popover).toBeVisible();
  await host.evaluate((el) => el.setAttribute('disabled', ''));
  await expect(popover).toBeHidden();
  await page.getByRole('link', { name: 'Maya Lin' }).hover();
  await page.waitForTimeout(150);
  await expect(popover).toBeHidden();
});
