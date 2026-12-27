/** E2E tests for bb-form-builder and bb-form-view on the page `/pages/form-builder.html`. */
import { test, type Page } from '@playwright/test';

import { expect, formBuilder, formView, setMotion } from '../../packages/testing/src/main.js';

interface Field {
  name: string;
  type: string;
  label: string;
  options?: string[];
  showIf?: { field: string; is: string };
  [key: string]: unknown;
}
const formOf = (page: Page) =>
  formBuilder(page, 'builder').host.evaluate(
    (el) =>
      JSON.parse((el as HTMLElement & { value: string }).value || '{"fields":[]}') as {
        title?: string;
        fields: Field[];
      },
  );
const labels = async (page: Page) => (await formOf(page)).fields.map((field) => field.label);
const add = (page: Page, name: string) =>
  formBuilder(page, 'builder').palette.getByRole('button', { name, exact: true }).click();
const field = (page: Page, name: string) =>
  formBuilder(page, 'builder').settings.getByRole('textbox', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/form-builder.html');
  await expect(formBuilder(page, 'builder').settings).toBeVisible();
});

test('fields are added, named and set up, and the form around it gets the JSON', async ({
  page,
}) => {
  const { settings, canvas } = formBuilder(page, 'builder');
  await field(page, 'Title').fill('Party');
  await add(page, 'Short text');
  await expect(field(page, 'Label')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Your name');
  await settings.getByRole('checkbox', { name: 'Required' }).click();
  await field(page, 'Help text').fill('As on your ticket');
  await add(page, 'Number');
  await settings.getByRole('spinbutton', { name: 'Highest' }).fill('5');
  await page.keyboard.press('Tab');
  expect(await formOf(page)).toEqual({
    title: 'Party',
    fields: [
      {
        name: 'text-1',
        type: 'text',
        label: 'Your name',
        help: 'As on your ticket',
        required: true,
      },
      { name: 'number-1', type: 'number', label: 'Number', max: 5 },
    ],
  });
  await expect(canvas.getByRole('heading', { name: 'Party' })).toBeVisible();
  const sent = await page.evaluate(() =>
    new FormData(document.querySelector<HTMLFormElement>('#page')!).get('form'),
  );
  expect(JSON.parse(sent as string)).toEqual(await formOf(page));
});

test('typing is one step back, a new field another', async ({ page }) => {
  const { undo, redo } = formBuilder(page, 'builder');
  await add(page, 'Email');
  await field(page, 'Label').fill('');
  await field(page, 'Label').pressSequentially('Your mail');
  expect(await labels(page)).toEqual(['Your mail']);
  await undo.click();
  expect(await labels(page)).toEqual(['Email']);
  await undo.click();
  expect(await labels(page)).toEqual([]);
  await expect(undo).toHaveAttribute('aria-disabled', 'true');
  await redo.click();
  await redo.click();
  expect(await labels(page)).toEqual(['Your mail']);
});

test('choices can be typed line by line, and a condition follows them', async ({ page }) => {
  const { settings } = formBuilder(page, 'builder');
  await add(page, 'One choice');
  await field(page, 'Choices, one on each line').fill('');
  await field(page, 'Choices, one on each line').pressSequentially('Pick up\n\nDeliver');
  await expect(field(page, 'Choices, one on each line')).toHaveValue('Pick up\n\nDeliver');
  await add(page, 'Short text');
  await settings.getByRole('combobox', { name: 'Show' }).click();
  await page.getByRole('option', { name: 'Only with: One choice' }).click();
  await settings.getByRole('combobox', { name: 'When the answer is' }).click();
  await page.getByRole('option', { name: 'Deliver' }).click();
  expect((await formOf(page)).fields[1]!.showIf).toEqual({ field: 'radio-1', is: 'Deliver' });
  const { canvas } = formBuilder(page, 'builder');
  await expect(canvas.getByText('Only when One choice is Deliver')).toBeVisible();
  // Another name and another spelling keep it.
  await canvas.getByRole('button', { name: 'Edit One choice, One choice' }).click();
  await field(page, 'Name in the data').fill('how');
  await page.keyboard.press('Tab');
  await field(page, 'Choices, one on each line').fill('Pick up\nBring it');
  expect((await formOf(page)).fields[1]!.showIf).toEqual({ field: 'how', is: 'Bring it' });
  // Without the choice there is nothing left to wait for.
  await field(page, 'Choices, one on each line').fill('Pick up');
  expect((await formOf(page)).fields[1]!.showIf).toBeUndefined();
});

test('a name in the data must be new and simple', async ({ page }) => {
  const { settings } = formBuilder(page, 'builder');
  await add(page, 'Short text');
  await add(page, 'Email');
  const name = field(page, 'Name in the data');
  await name.fill('text-1');
  await page.keyboard.press('Tab');
  await expect(settings.getByText('Another field has this name.')).toBeVisible();
  await name.fill('my mail');
  await page.keyboard.press('Tab');
  await expect(settings.getByText('Start with a letter')).toBeVisible();
  expect((await formOf(page)).fields[1]!.name).toBe('email-1');
  await name.fill('mail');
  await page.keyboard.press('Tab');
  expect((await formOf(page)).fields[1]!.name).toBe('mail');
});

test('fields are put in order, dragged in and deleted', async ({ page }) => {
  const { canvas, palette } = formBuilder(page, 'builder');
  await add(page, 'Short text');
  await add(page, 'Email');
  const handle = canvas.getByRole('button', { name: 'Move Email' });
  await handle.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect.poll(() => labels(page)).toEqual(['Email', 'Short text']);
  // Drop a date between the two.
  const from = (await palette.getByRole('button', { name: 'Date' }).boundingBox())!;
  const second = (await canvas
    .getByRole('button', { name: 'Edit Short text, Short text' })
    .boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(second.x + 60, second.y + 6, { steps: 6 });
  await expect(formBuilder(page, 'builder').host).toHaveAttribute('data-state', 'active');
  await page.mouse.up();
  expect(await labels(page)).toEqual(['Email', 'Date', 'Short text']);
  await expect(formBuilder(page, 'builder').host).toHaveAttribute('data-state', 'idle');
  // Beside the form nothing happens.
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 40, from.y + 60, { steps: 4 });
  await page.mouse.up();
  expect(await labels(page)).toHaveLength(3);
  await canvas.getByRole('button', { name: 'Edit Date, Date' }).focus();
  await page.keyboard.press('Delete');
  expect(await labels(page)).toEqual(['Email', 'Short text']);
  await expect(canvas.getByRole('button', { name: 'Edit Short text, Short text' })).toBeFocused();
});

test('on a phone the settings open under their field', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await add(page, 'Short text');
  await add(page, 'Checkbox');
  const { canvas, settings } = formBuilder(page, 'builder');
  await expect(canvas.getByTestId('builder__settings')).toBeVisible();
  await expect(settings).toHaveCount(1);
  await field(page, 'Label').fill('I agree');
  expect(await labels(page)).toEqual(['Short text', 'I agree']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('one can try the form', async ({ page }) => {
  const { host, preview } = formBuilder(page, 'builder');
  await add(page, 'Email');
  await preview.click();
  const form = host.locator('bb-form-view');
  await form.getByRole('textbox').fill('ada@example.com');
  await form.getByRole('button', { name: 'Send' }).click();
  await expect(host.getByText('All answers are valid. Nothing was sent.')).toBeVisible();
  await preview.click();
  await expect(host.getByRole('button', { name: 'Edit Email, Email' })).toBeVisible();
  expect(await labels(page)).toEqual(['Email']);
});

test('the view asks for what is missing and gives the answers', async ({ page }) => {
  const { host, submit, form } = formView(page, 'view');
  await host.evaluate((el) =>
    el.addEventListener('bb-submit', (event) => {
      el.dataset['answers'] = JSON.stringify((event as CustomEvent).detail.answers);
    }),
  );
  await submit.click();
  await expect(host).toHaveAttribute('data-state', 'invalid');
  await expect(host.getByRole('textbox', { name: 'Your name' })).toBeFocused();
  await expect(host.getByText('Choose at least one.')).toBeVisible();
  // Every field that is wrong says so.
  await expect(form.locator('.error, [part~=error]').filter({ hasText: /\w/ })).toHaveCount(5);
  await page.keyboard.type('Ada');
  await expect(host.getByRole('textbox', { name: 'Street' })).toHaveCount(0);
  await host.getByRole('radio', { name: 'Deliver' }).click();
  await host.getByRole('textbox', { name: 'Street' }).fill('Harbor Street 1');
  await host.getByRole('checkbox', { name: 'Bow' }).click();
  await expect(host.getByText('Choose at least one.')).toHaveCount(0);
  await host.getByRole('combobox', { name: 'Color' }).click();
  await page.getByRole('option', { name: 'Blue' }).click();
  await host.getByRole('checkbox', { name: 'I agree' }).click();
  await host.getByRole('spinbutton').fill('12');
  await submit.click();
  await expect(host).not.toHaveAttribute('data-answers');
  await host.getByRole('spinbutton').fill('3');
  await host.getByRole('radio', { name: 'Pick up' }).click();
  await submit.click();
  await expect(host).toHaveAttribute('data-answers', /./);
  expect(JSON.parse((await host.getAttribute('data-answers'))!)).toEqual({
    who: 'Ada',
    how: 'Pick up',
    extras: ['Bow'],
    count: 3,
    color: 'Blue',
    terms: true,
  });
  // The street is still there for who changes their mind.
  await host.getByRole('radio', { name: 'Deliver' }).click();
  await expect(host.getByRole('textbox', { name: 'Street' })).toHaveValue('Harbor Street 1');
  await host.evaluate((el) => (el as HTMLElement & { reset(): void }).reset());
  await expect(host.getByRole('textbox', { name: 'Your name' })).toHaveValue('');
  await expect(host.getByRole('checkbox', { name: 'Bow' })).not.toBeChecked();
});
