/** Accessibility checks for bb-drawer: name, close button and the open panel under axe. */
import AxeBuilder from '@axe-core/playwright';
import { test } from '@playwright/test';

import { expect, setMotion, setTheme, waitForMotionIdle } from '../../packages/testing/src/main.js';

type Drawer = HTMLElement & { show(): void };

for (const theme of ['light', 'dark'] as const) {
  test(`bb-drawer (${theme}): an open drawer is named by its heading and has no violations`, async ({
    page,
  }) => {
    await setMotion(page, 'reduced');
    await setTheme(page, theme);
    await page.goto('/pages/drawer.html');
    await page.getByTestId('end').evaluate((el) => (el as Drawer).show());
    await waitForMotionIdle(page.getByTestId('end'));
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
    await expect(page.getByTestId('end__close')).toHaveAccessibleName('Close');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
  });
}
