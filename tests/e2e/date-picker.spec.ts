/** E2E tests for bb-date-picker on the playground fixture page `/pages/date-picker.html`. */
import { test } from '@playwright/test';

import { datePicker, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/date-picker.html');
});

test('chooses a day and gives the focus back', async ({ page }) => {
  const day = datePicker(page, 'day');
  await day.open.click();
  await expect(day.popover).toBeVisible();
  await day.host.locator('[data-day]:not([aria-disabled="true"])').first().click();
  await expect(day.popover).toBeHidden();
  await expect(day.open).toBeFocused();
  await expect(day.input).not.toHaveValue('');
  const sent = await page
    .locator('form')
    .evaluate((form: HTMLFormElement) => new FormData(form).get('day'));
  expect(sent).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test('its button closes it again, and so does a click beside it', async ({ page }) => {
  const trip = datePicker(page, 'trip');
  await trip.open.click();
  await expect(trip.popover).toBeVisible();
  await trip.open.click();
  await expect(trip.popover).toBeHidden();
  await trip.open.click();
  await expect(trip.host.locator('[data-day="2026-12-09"]')).toBeFocused();
  await page.locator('h1').click();
  await expect(trip.popover).toBeHidden();
});

test('a range closes after its second day', async ({ page }) => {
  const trip = datePicker(page, 'trip');
  await trip.open.click();
  await trip.host.locator('[data-day="2026-12-21"]').click();
  await expect(trip.popover).toBeVisible();
  await trip.host.locator('[data-day="2026-12-23"]').click();
  await expect(trip.popover).toBeHidden();
  await expect(trip.input).toHaveValue('12/21/2026 – 12/23/2026');
});
