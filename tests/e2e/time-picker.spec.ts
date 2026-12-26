/** E2E tests for bb-time-picker on the playground fixture page `/pages/time-picker.html`. */
import { test } from '@playwright/test';

import { timePicker, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/time-picker.html');
});

test('chooses a time from the columns and sends it', async ({ page }) => {
  const start = timePicker(page, 'start');
  await start.open.click();
  await expect(start.hours).toBeFocused();
  await start.hours.getByRole('option', { name: '08' }).click();
  // 08:00 would be too early.
  await expect(start.input).toHaveValue('08:15');
  await start.minutes.getByRole('option', { name: '45' }).click();
  await expect(start.input).toHaveValue('08:45');
  await expect(start.hours.getByRole('option', { name: '19' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(start.popover).toBeHidden();
  await expect(start.open).toBeFocused();
  const sent = await page
    .locator('form')
    .evaluate((form: HTMLFormElement) => [...new FormData(form)]);
  expect(sent).toEqual([
    ['start', '08:45'],
    ['alarm', '21:30'],
  ]);
});

test('changes between AM and PM and shows the chosen hour', async ({ page }) => {
  const alarm = timePicker(page, 'alarm');
  await expect(alarm.input).toHaveValue('9:30 PM');
  await alarm.open.click();
  await expect(alarm.hours.getByRole('option', { name: '9', exact: true })).toBeInViewport();
  await page.getByRole('option', { name: 'AM' }).click();
  await expect(alarm.input).toHaveValue('9:30 AM');
  await page.locator('h1').click();
  await expect(alarm.popover).toBeHidden();
});
