/** E2E tests for bb-number-field on the playground fixture page `/pages/number-field.html`. */
import { test, type Page } from '@playwright/test';

import { expect, numberField, setMotion } from '../../packages/testing/src/main.js';

const record = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => {
    for (const type of ['input', 'change'])
      el.addEventListener(type, () => {
        el.dataset['log'] = `${el.dataset['log'] ?? ''}${type[0]}`;
      });
  });
const log = async (page: Page, id: string) =>
  (await page.getByTestId(id).getAttribute('data-log')) ?? '';

test.describe('bb-number-field', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/number-field.html');
  });

  test('is a named spinbutton with its value and limits', async ({ page }) => {
    const { input } = numberField(page, 'cups');
    await expect(input).toHaveRole('spinbutton');
    await expect(input).toHaveAccessibleName('Cups');
    await expect(input).toHaveAccessibleDescription('Up to twelve');
    await expect(input).toHaveAttribute('aria-valuenow', '2');
    await expect(input).toHaveAttribute('aria-valuemax', '12');
  });

  test('a press is one step with one input and one change', async ({ page }) => {
    const field = numberField(page, 'cups');
    await record(page, 'cups');
    await field.increment.click();
    await expect(field.input).toHaveValue('3');
    expect(await log(page, 'cups')).toBe('ic');
  });

  test('a held button goes on to the limit and commits once', async ({ page }) => {
    const field = numberField(page, 'cups');
    await record(page, 'cups');
    await page.getByTestId('cups__increment').hover();
    await page.mouse.down();
    await expect(field.input).toHaveValue('12');
    await expect(page.getByTestId('cups__increment')).toBeDisabled();
    await page.mouse.up();
    await expect.poll(() => log(page, 'cups')).toBe(`${'i'.repeat(10)}c`);
    await field.decrement.click();
    await expect(field.input).toHaveValue('11');
  });

  test('letting go stops it', async ({ page }) => {
    await page.getByTestId('big__increment').hover();
    await page.mouse.down();
    await expect
      .poll(async () => Number(await numberField(page, 'big').value()))
      .toBeGreaterThan(101);
    await page.mouse.up();
    const at = await numberField(page, 'big').value();
    await page.waitForTimeout(250); // longer than two repeats
    expect(await numberField(page, 'big').value()).toBe(at);
  });

  test('typing out of range is kept and explained', async ({ page }) => {
    const field = numberField(page, 'cups');
    await field.fill('15');
    await expect(field.host).toHaveBbState('valid');
    await field.press('Tab');
    await expect(field.host).toHaveBbState('invalid');
    await expect(field.error).toContainText('Must be at most 12');
    await expect(field.input).toHaveValue('15');
  });

  test('an empty required field blocks the submit and says why', async ({ page }) => {
    const field = numberField(page, 'count');
    await page.getByTestId('form').evaluate((form) =>
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        document.body.dataset['sent'] = String(new FormData(form as HTMLFormElement).get('count'));
      }),
    );
    await page.getByTestId('send').click();
    await expect(field.error).toContainText('Please fill in this field');
    await field.fill('4');
    await field.press('Enter');
    await expect(page.locator('body')).toHaveAttribute('data-sent', '4');
  });

  test('disabled and read-only fields do not step', async ({ page }) => {
    for (const id of ['off', 'fixed']) {
      await expect(page.getByTestId(`${id}__increment`)).toBeDisabled();
      await expect(page.getByTestId(`${id}__decrement`)).toBeDisabled();
    }
    await numberField(page, 'fixed').press('ArrowUp');
    await expect(numberField(page, 'fixed').input).toHaveValue('3');
  });
});

test('bb-number-field rolls the changed digits right over the text', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/number-field.html');
  const seen = await page.getByTestId('price').evaluate(async (host) => {
    const root = host.shadowRoot!;
    root.querySelector<HTMLElement>('[part~="increment"]')!.click();
    await (host as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    const digits = root.querySelector('.digits')!;
    const input = root.querySelector('input')!;
    // The text of an input has no box of its own: measure the same text in the same type.
    const probe = document.createElement('span');
    const type = getComputedStyle(input);
    for (const name of ['font-family', 'font-size', 'font-weight', 'font-variant-numeric'])
      probe.style.setProperty(name, type.getPropertyValue(name));
    probe.style.position = 'absolute';
    probe.textContent = input.value;
    document.body.append(probe);
    const text = probe.getBoundingClientRect().width;
    probe.remove();
    const range = document.createRange();
    range.selectNodeContents(digits);
    const box = input.getBoundingClientRect();
    const drawn = range.getBoundingClientRect();
    return {
      value: input.value,
      changed: [...digits.querySelectorAll('.digit > span:last-child')].map((s) => s.textContent),
      hidden: getComputedStyle(input).color,
      offCenter: Math.abs(drawn.x + drawn.width / 2 - box.x - box.width / 2),
      width: Math.abs(drawn.width - text),
    };
  });
  expect(seen.value).toBe('1,300');
  expect(seen.changed).toEqual(['3', '0']);
  expect(seen.hidden).toBe('rgba(0, 0, 0, 0)');
  expect(seen.offCenter).toBeLessThan(1);
  expect(seen.width).toBeLessThan(1);
  // Afterwards the input shows its own text again.
  await expect(page.getByTestId('price').locator('.digits')).toHaveCount(0);
  await expect(numberField(page, 'price').input).not.toHaveCSS('color', 'rgba(0, 0, 0, 0)');
});
