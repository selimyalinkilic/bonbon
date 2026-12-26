/** E2E tests for bb-combobox on the playground fixture page `/pages/combobox.html`. */
import { test, type Page } from '@playwright/test';

import { combobox, expect, setMotion } from '../../packages/testing/src/main.js';

const visible = (page: Page) => page.locator('[data-testid="city"] bb-option:visible');
const activeText = (page: Page, id: string) =>
  page.getByTestId(`${id}__input`).evaluate((el) => {
    const input = el as HTMLInputElement & { ariaActiveDescendantElement: Element | null };
    return input.ariaActiveDescendantElement?.textContent?.trim() ?? '';
  });

test.describe('bb-combobox', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/combobox.html');
  });

  test('is a named combobox with a named list', async ({ page }) => {
    const city = combobox(page, 'city');
    await expect(city.input).toHaveRole('combobox');
    await expect(city.input).toHaveAccessibleName('City');
    await expect(city.input).toHaveAccessibleDescription('Where we deliver');
    await expect(city.input).toHaveAttribute('aria-expanded', 'false');
    await city.toggle.click();
    await expect(city.input).toHaveAttribute('aria-expanded', 'true');
    await expect(city.listbox).toHaveAccessibleName('City');
    await expect(city.input).toBeFocused();
  });

  test('typing filters, tells how many are left and Enter picks the first', async ({ page }) => {
    const city = combobox(page, 'city');
    await city.input.click();
    await page.keyboard.type('i');
    await expect(visible(page)).toHaveText(['İstanbul', 'İzmir']);
    await expect(page.getByTestId('city').getByRole('status')).toHaveText('Options: 2');
    expect(await activeText(page, 'city')).toBe('İstanbul');
    await page.keyboard.press('Enter');
    await expect(city.host).toHaveBbState('closed');
    await expect(city.input).toHaveValue('İstanbul');
    expect(await city.chosen()).toBe('istanbul');
  });

  test('says when nothing matches, and leaving the field drops the text', async ({ page }) => {
    const city = combobox(page, 'city');
    await city.input.click();
    await page.keyboard.type('xyz');
    await expect(city.empty).toBeVisible();
    await expect(city.empty).toHaveText('No matching options');
    await page.keyboard.press('Enter');
    await expect(city.host).toHaveBbState('open');
    await page.keyboard.press('Tab');
    await expect(city.input).toHaveValue('');
    await expect(city.listbox).toBeHidden();
  });

  test('a click picks an option and keeps the focus; a disabled one stays', async ({ page }) => {
    const city = combobox(page, 'city');
    await city.input.click();
    await page.getByTestId('van').click({ force: true });
    await expect(city.host).toHaveBbState('open');
    await page.getByTestId('mugla').click();
    await expect(city.host).toHaveBbState('closed');
    await expect(city.input).toHaveValue('Muğla');
    await expect(city.input).toBeFocused();
    await expect(page.getByTestId('mugla')).toHaveAttribute('aria-selected', 'true');
  });

  test('a click on a chosen field selects the label, so typing replaces it', async ({ page }) => {
    const fruit = combobox(page, 'preset');
    await expect(fruit.input).toHaveValue('Pear');
    await fruit.input.click();
    expect(await activeText(page, 'preset')).toBe('Pear');
    await page.keyboard.type('ap');
    await expect(fruit.input).toHaveValue('ap');
    await page.keyboard.press('Enter');
    await expect(fruit.input).toHaveValue('Apple');
  });

  test('the arrow button, a click elsewhere and the clear button', async ({ page }) => {
    const city = combobox(page, 'city');
    await city.toggle.click();
    await expect(city.host).toHaveBbState('open');
    await city.toggle.click();
    await expect(city.host).toHaveBbState('closed');
    await city.toggle.click();
    await page.getByRole('heading').click();
    await expect(city.host).toHaveBbState('closed');
    await city.input.click();
    await page.getByTestId('ankara').click();
    await city.clear.click();
    await expect(city.input).toHaveValue('');
    await expect(city.input).toBeFocused();
    await expect(city.clear).toHaveCount(0);
  });

  test('a required field without a choice blocks the submit', async ({ page }) => {
    const city = combobox(page, 'city');
    await page.getByTestId('form').evaluate((form) =>
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        document.body.dataset['sent'] = String(new FormData(form as HTMLFormElement).get('city'));
      }),
    );
    await page.getByTestId('send').click();
    await expect(city.error).toContainText('Please select an option');
    await expect(page.locator('body')).not.toHaveAttribute('data-sent');
    await city.fill('izm');
    await city.press('Enter');
    await expect(city.error).not.toContainText('Please');
    await city.press('Enter');
    await expect(page.locator('body')).toHaveAttribute('data-sent', 'izmir');
  });

  test('inside a dialog, Escape closes only the list', async ({ page }) => {
    await page.evaluate(() => {
      const dialog = document.createElement('dialog');
      dialog.id = 'around';
      dialog.append(document.querySelector('[data-testid="preset"]')!);
      document.body.append(dialog);
      dialog.showModal();
    });
    const fruit = combobox(page, 'preset');
    await fruit.toggle.click();
    await page.getByTestId('apple').hover();
    await page.keyboard.press('Escape');
    await expect(fruit.host).toHaveBbState('closed');
    await expect(page.locator('#around')).toBeVisible();
  });

  test('a disabled field does not open', async ({ page }) => {
    await expect(combobox(page, 'off').toggle).toBeDisabled();
    await page.getByTestId('off__field').click({ force: true, position: { x: 5, y: 5 } });
    await expect(combobox(page, 'off').host).toHaveBbState('closed');
  });
});

test('bb-combobox opens right under its field, as wide as it', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/combobox.html');
  await page.getByTestId('city__toggle').click();
  await expect
    .poll(async () => {
      const field = (await page.getByTestId('city__field').boundingBox())!;
      const list = (await page.getByTestId('city__listbox').boundingBox())!;
      const gap = list.y - field.y - field.height;
      return Math.abs(list.x - field.x) < 2 && list.width >= field.width - 1 && gap > 3 && gap < 10;
    })
    .toBe(true);
});

for (const markup of [
  '<bb-combobox value="a" clearable><bb-option value="a">A</bb-option></bb-combobox>',
  '<bb-input value="a" clearable style="inline-size: 12rem"></bb-input>',
  '<bb-number-field value="1" style="inline-size: 9rem"></bb-number-field>',
]) {
  test(`${markup.split(' ')[0]!.slice(1)} with all its buttons stays in its box`, async ({
    page,
  }) => {
    await page.goto('/pages/combobox.html');
    const over = await page.evaluate(async (html) => {
      document.querySelector('main')!.insertAdjacentHTML('afterbegin', html);
      const host = document.querySelector('main')!.firstElementChild!;
      await (host as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
      const field = host.shadowRoot!.querySelector('[part~="field"]')!;
      return field.getBoundingClientRect().width - host.getBoundingClientRect().width;
    }, markup);
    expect(over).toBeLessThan(0.5);
  });
}

test.describe('bb-combobox multiple', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/combobox.html');
  });
  const sent = (page: Page) =>
    page
      .getByTestId('many-form')
      .evaluate((form) => new FormData(form as HTMLFormElement).getAll('many'));

  test('every pick becomes a chip, the search starts over and the list stays', async ({ page }) => {
    const many = combobox(page, 'many');
    await expect(many.tags).toHaveText('Design');
    await many.input.click();
    await page.keyboard.type('su');
    await page.keyboard.press('Enter');
    await expect(many.input).toHaveValue('');
    await expect(many.host).toHaveBbState('open');
    await expect(page.locator('[data-testid="many"] bb-option:visible')).toHaveCount(4);
    await expect(many.host.getByRole('status')).toHaveText('Support added');
    await page.getByTestId('finance').click();
    expect(await sent(page)).toEqual(['design', 'support', 'finance']);
    // A second time takes it out.
    await page.getByTestId('design').click();
    expect(await sent(page)).toEqual(['support', 'finance']);
    await page.keyboard.press('Escape');
    await expect(many.host).toHaveBbState('closed');
  });

  test('chips go with their button, with Backspace and with clear', async ({ page }) => {
    const many = combobox(page, 'many');
    await many.input.click();
    await page.getByTestId('sales').click();
    await page.getByTestId('support').click();
    await many.input.press('Backspace');
    expect(await sent(page)).toEqual(['design', 'sales']);
    await many.host.getByRole('button', { name: 'Remove Design' }).click();
    await expect.poll(() => sent(page)).toEqual(['sales']);
    await many.host.getByRole('button', { name: 'Remove Sales' }).press('Enter');
    await expect.poll(() => sent(page)).toEqual([]);
    await expect(many.input).toBeFocused();
    await expect(many.input).toHaveAttribute('placeholder', 'Add a team');
    await many.input.click();
    await page.getByTestId('sales').click();
    await many.clear.click();
    expect(await sent(page)).toEqual([]);
  });

  test('text that is no option is dropped, and Tab does not choose', async ({ page }) => {
    const many = combobox(page, 'many');
    await many.input.click();
    await page.keyboard.type('fin');
    await page.keyboard.press('Tab');
    await expect(many.input).toHaveValue('');
    await expect(many.host).toHaveBbState('closed');
    expect(await sent(page)).toEqual(['design']);
  });

  test('many chips stay inside the field on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    const many = combobox(page, 'many');
    await many.host.evaluate((el) => {
      (el as HTMLElement & { value: string }).value = 'design,sales,support,finance';
    });
    await expect(many.tags.locator('bb-chip')).toHaveCount(4);
    expect(
      await many.field.evaluate((field) => {
        const box = field.getBoundingClientRect();
        const inner = [...field.querySelectorAll('bb-chip, input, button')].map((el) =>
          el.getBoundingClientRect(),
        );
        return (
          box.right <= innerWidth &&
          inner.every((r) => r.left >= box.left && r.right <= box.right && r.bottom <= box.bottom)
        );
      }),
    ).toBe(true);
  });
});
