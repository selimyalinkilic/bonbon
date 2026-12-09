import { expect, test } from '@playwright/test';

test.describe('@bonbon-ui/react smoke', () => {
  test('<Button onClick> runs the handler', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('btn').click();
    await page.getByTestId('btn').click();
    await expect(page.getByTestId('clicks')).toHaveText('2');
  });

  test('<Switch onChange> reports the user toggle', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('sw').click();
    await expect(page.getByTestId('state')).toHaveText('on');
    await expect(page.getByTestId('sw')).toHaveAttribute('data-state', 'on');
  });

  test('a prop change is applied as a property', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('force-on').click();
    await expect(page.getByTestId('sw')).toHaveJSProperty('checked', true);
  });

  test('data-testid passes through to the host', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('bb-button[data-testid="btn"]')).toHaveCount(1);
  });
});
