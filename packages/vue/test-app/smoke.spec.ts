import { expect, test } from '@playwright/test';

test.describe('@bonbon-ui/vue smoke', () => {
  test('<BbButton @click> runs the handler', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('btn').click();
    await page.getByTestId('btn').click();
    await expect(page.getByTestId('clicks')).toHaveText('2');
  });

  test('v-model on BbSwitch updates in both directions', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('sw').click();
    await expect(page.getByTestId('state')).toHaveText('on');
    await expect(page.getByTestId('sw')).toHaveJSProperty('checked', true);
    await page.getByTestId('sw').click();
    await expect(page.getByTestId('state')).toHaveText('off');
    await page.getByTestId('force-on').click();
    await expect(page.getByTestId('sw')).toHaveJSProperty('checked', true);
  });

  test('named slot content is projected into bb-card', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('bb-card > span[slot="heading"]')).toHaveText('Heading');
  });

  test('v-model on BbTabs follows the selected tab', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('tab-b').click();
    await expect(page.getByTestId('tab-value')).toHaveText('b');
  });

  test('data-testid passes through to the host', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('bb-button[data-testid="btn"]')).toHaveCount(1);
  });
});
