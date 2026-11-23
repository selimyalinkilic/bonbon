import { expect, test } from '@playwright/test';
import { setMotion } from '@bonbon-ui/testing';

// Fixture page /pages/icon.html is not owned by T-06 and does not exist yet (see report).
test.describe('bb-icon a11y', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/icon.html');
    await setMotion(page, 'reduced');
  });

  test('a decorative icon is hidden from assistive technology', async ({ page }) => {
    const icon = page.getByTestId('icon-decorative');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon).not.toHaveAttribute('role', /.+/);
    await expect(icon).not.toHaveAttribute('aria-label', /.+/);
  });

  test('a labelled icon is an image named by its label', async ({ page }) => {
    const icon = page.getByTestId('icon-labelled');
    await expect(icon).toHaveAttribute('role', 'img');
    await expect(icon).toHaveAttribute('aria-label', 'Tamam');
    await expect(icon).not.toHaveAttribute('aria-hidden', 'true');
  });

  test('icons are not part of the tab order', async ({ page }) => {
    await page.getByTestId('after-icons').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByTestId('before-icons')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('after-icons')).toBeFocused();
  });

  test('an unresolved name is reported as missing and hidden', async ({ page }) => {
    const icon = page.getByTestId('icon-missing');
    await expect(icon).toHaveAttribute('data-state', 'missing');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
  });
});
