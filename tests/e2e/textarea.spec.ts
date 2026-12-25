/** E2E tests for bb-textarea on the playground fixture page `/pages/textarea.html`. */
import { test, type Page } from '@playwright/test';

import { expect, setMotion, textarea } from '../../packages/testing/src/main.js';

const height = async (page: Page, id: string) =>
  (await page.getByTestId(`${id}__input`).boundingBox())?.height ?? 0;
const lines = (n: number) => Array.from({ length: n }, (_, i) => `Line ${i + 1}`).join('\n');

test.describe('bb-textarea', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/textarea.html');
  });

  test('is named by its label and described by its description', async ({ page }) => {
    const { input } = textarea(page, 'note');
    await expect(input).toHaveAccessibleName('Note for the courier');
    await expect(input).toHaveAccessibleDescription('It grows as you write');
  });

  test('grows with the text and shrinks back, without a scrollbar', async ({ page }) => {
    const field = textarea(page, 'note');
    const start = await height(page, 'note');
    await field.fill(lines(3));
    expect(await height(page, 'note')).toBeCloseTo(start, 0);
    await field.fill(lines(9));
    await expect.poll(() => height(page, 'note')).toBeGreaterThan(start * 2);
    const hidden = await page
      .getByTestId('note__input')
      .evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(hidden).toBeLessThanOrEqual(1);
    await field.fill('');
    await expect.poll(() => height(page, 'note')).toBeCloseTo(start, 0);
  });

  test('grows when the field gets narrower', async ({ page }) => {
    await textarea(page, 'note').fill(
      'A sentence that needs more lines in a narrow field. '.repeat(3),
    );
    const wide = await height(page, 'note');
    await page.getByTestId('note').evaluate((el) => (el.style.inlineSize = '9rem'));
    await expect.poll(() => height(page, 'note')).toBeGreaterThan(wide * 1.5);
  });

  test('stops at max-rows and scrolls', async ({ page }) => {
    const two = await height(page, 'capped');
    await textarea(page, 'capped').fill(lines(4));
    await expect.poll(() => height(page, 'capped')).toBeGreaterThan(two * 1.5);
    const four = await height(page, 'capped');
    await textarea(page, 'capped').fill(lines(12));
    expect(await height(page, 'capped')).toBeCloseTo(four, 0);
  });

  test('resize none keeps its height, vertical has a handle', async ({ page }) => {
    const before = await height(page, 'fixed');
    await textarea(page, 'fixed').fill(lines(8));
    expect(await height(page, 'fixed')).toBeCloseTo(before, 0);
    await expect(page.getByTestId('fixed__input')).toHaveCSS('resize', 'none');
    await expect(page.getByTestId('handle__input')).toHaveCSS('resize', 'vertical');
  });

  test('the counter follows the typing, which stops at maxlength', async ({ page }) => {
    const field = textarea(page, 'counted');
    await expect(field.counter).toContainText('0 / 10');
    await page.getByTestId('counted__input').focus();
    await page.keyboard.type('Hello there, all');
    await expect(field.input).toHaveValue('Hello ther');
    await expect(field.counter).toContainText('10 / 10');
    await expect(field.input).toHaveAccessibleDescription(/10 \/ 10 characters/);
  });

  test('an empty required field blocks the submit and says why', async ({ page }) => {
    await page.getByTestId('form').evaluate((form) =>
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = new FormData(form as HTMLFormElement);
        document.body.dataset['sent'] = String(data.get('message'));
      }),
    );
    const field = textarea(page, 'message');
    await page.getByTestId('send').click();
    await expect(field.host).toHaveBbState('invalid');
    await expect(field.error).toContainText('Please fill in this field');
    await expect(page.locator('body')).not.toHaveAttribute('data-sent');
    await page.getByTestId('message__input').focus();
    await page.keyboard.type('One');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Two');
    await page.getByTestId('send').click();
    await expect(page.locator('body')).toHaveAttribute('data-sent', /One\r?\nTwo/);
    await page.getByTestId('reset').click();
    await expect(field.input).toHaveValue('');
    await expect(field.host).toHaveBbState('valid');
  });

  test('a disabled field cannot be edited', async ({ page }) => {
    await expect(page.getByTestId('off__input')).toBeDisabled();
  });
});
