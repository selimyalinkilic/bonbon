/** E2E tests for bb-stepper on the playground fixture page `/pages/stepper.html`. */
import { test } from '@playwright/test';

import { stepper, expect, setMotion } from '../../packages/testing/src/main.js';

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/stepper.html');
});

test('says where one is, and goes back to a done step only', async ({ page }) => {
  const { host, base } = stepper(page, 'order');
  await expect(base).toHaveRole('list');
  await expect(host.getByRole('listitem')).toHaveCount(4);
  await expect(host.locator('[aria-current="step"]')).toContainText('current step');
  await expect(host.getByRole('button')).toHaveCount(1);
  await host.getByRole('button', { name: 'Cart' }).click();
  await expect(host).toHaveAttribute('step', '1');
  await expect(host.getByRole('button')).toHaveCount(0);
  await host.evaluate((el) => el.setAttribute('step', '5'));
  await expect(host).toHaveBbState('complete');
});

test('the lines run from marker to marker', async ({ page }) => {
  for (const id of ['order', 'tall']) {
    const gaps = await page.getByTestId(id).evaluate((el) => {
      const box = (step: Element, part: string) =>
        step.shadowRoot!.querySelector(`[part="${part}"]`)!.getBoundingClientRect();
      const steps = [...el.querySelectorAll('bb-step')];
      return steps.slice(0, -1).map((step, i) => {
        const line = box(step, 'line');
        const next = box(steps[i + 1]!, 'marker');
        return el.getAttribute('orientation') === 'vertical'
          ? next.top - line.bottom
          : next.left - line.right;
      });
    });
    for (const gap of gaps) expect(Math.abs(gap - 4), id).toBeLessThanOrEqual(4);
  }
});
