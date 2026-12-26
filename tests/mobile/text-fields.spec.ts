/** bb-input and bb-textarea on a phone: taps, the on-screen keyboard and the narrow screen. */
import { test, type Locator, type Page } from '@playwright/test';

import { expectNoSidewaysScroll, expectOnScreen } from './helpers.js';
import { expect, input, setMotion, textarea } from '../../packages/testing/src/main.js';

const SIZES = ['sm', 'md', 'lg'] as const;

async function open(page: Page, name: 'input' | 'textarea'): Promise<void> {
  await setMotion(page, 'reduced');
  await page.goto(`/pages/${name}.html`);
}

const box = async (target: Locator) => {
  const found = await target.boundingBox();
  if (!found) throw new Error('box: the element has no box');
  return found;
};

const fontSize = (target: Locator) =>
  target.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

/** A tap inside the bordered box, but beside the native control. */
async function tapFieldEdge(field: Locator): Promise<void> {
  const { height } = await box(field);
  await field.tap({ position: { x: 6, y: height / 2 } });
}

/** A finger needs 24 by 24 CSS pixels (WCAG 2.2, target size minimum). */
async function expectTapTarget(target: Locator): Promise<void> {
  // Polled: the clear button pops in from a smaller scale.
  await expect
    .poll(async () => {
      const { width, height } = await box(target);
      return Math.min(width, height);
    })
    .toBeGreaterThanOrEqual(24);
}

/** What is typed into the host has to arrive on the control that opens the keyboard. */
const setOnHost = (host: Locator, name: string, value: string) =>
  host.evaluate((el, [attr, to]) => el.setAttribute(attr, to), [name, value] as const);

test.describe('bb-input on a phone', () => {
  test.beforeEach(({ page }) => open(page, 'input'));

  test('a tap on the label focuses the native input', async ({ page }) => {
    await page.getByTestId('plain__label').tap();
    await expect(page.getByTestId('plain__input')).toBeFocused();
  });

  test('a tap on the input focuses it', async ({ page }) => {
    await page.getByTestId('plain__input').tap();
    await expect(page.getByTestId('plain__input')).toBeFocused();
  });

  test('a tap on the padding of the field focuses the input', async ({ page }) => {
    await tapFieldEdge(page.getByTestId('plain__field'));
    await expect(page.getByTestId('plain__input')).toBeFocused();
  });

  test('the clear button is big enough, clears on tap and keeps the keyboard', async ({ page }) => {
    const field = input(page, 'clearable');
    await expectTapTarget(page.getByTestId('clearable__clear'));
    await page.getByTestId('clearable__input').tap();
    await page.getByTestId('clearable__clear').tap();
    await expect(field.input).toHaveValue('');
    await expect(field.input).toBeFocused();
    await expect(page.getByTestId('clearable__clear')).toHaveCount(0);
  });

  test('the reveal button is big enough and toggles on tap', async ({ page }) => {
    const field = input(page, 'password');
    const reveal = page.getByTestId('password__reveal');
    await expectTapTarget(reveal);
    await reveal.tap();
    await expect(field.input).toHaveAttribute('type', 'text');
    await reveal.tap();
    await expect(field.input).toHaveAttribute('type', 'password');
  });

  test('the type reaches the native input and picks the keyboard', async ({ page }) => {
    const host = page.getByTestId('plain');
    const control = page.getByTestId('plain__input');
    for (const type of ['email', 'tel', 'url', 'number', 'password', 'text']) {
      await setOnHost(host, 'type', type);
      await expect(control).toHaveAttribute('type', type);
    }
    // A text field with the keyboard of a search: the clear button of the browser would be a second one.
    await setOnHost(host, 'type', 'search');
    await expect(control).toHaveRole('searchbox');
    await expect(control).toHaveAttribute('inputmode', 'search');
  });

  test('autocomplete reaches the native input', async ({ page }) => {
    const host = page.getByTestId('plain');
    const control = page.getByTestId('plain__input');
    for (const hint of ['email', 'tel', 'one-time-code']) {
      await setOnHost(host, 'autocomplete', hint);
      await expect(control).toHaveAttribute('autocomplete', hint);
    }
    await expect(page.getByTestId('password__input')).toHaveAttribute(
      'autocomplete',
      'current-password',
    );
  });

  for (const size of SIZES) {
    test(`size ${size}: the text is at least 16px, so focus does not zoom`, async ({ page }) => {
      await setOnHost(page.getByTestId('plain'), 'size', size);
      await expect(page.getByTestId('plain')).toHaveAttribute('size', size);
      expect(await fontSize(page.getByTestId('plain__input'))).toBeGreaterThanOrEqual(16);
    });
  }

  test('nothing is wider than the screen, also with long text and errors', async ({ page }) => {
    await expectNoSidewaysScroll(page);
    await input(page, 'plain').fill('averylongvaluewithoutanyspaces'.repeat(6));
    await page.getByTestId('validation-submit').tap();
    await expect(page.getByTestId('required')).toHaveBbState('invalid');
    await expectNoSidewaysScroll(page);
    await page.setViewportSize({ width: 320, height: 640 });
    await expectNoSidewaysScroll(page);
    await page.getByTestId('clearable__field').scrollIntoViewIfNeeded();
    await expectOnScreen(page, page.getByTestId('clearable__clear'));
  });
});

test.describe('bb-textarea on a phone', () => {
  test.beforeEach(({ page }) => open(page, 'textarea'));

  test('a tap on the label focuses the native textarea', async ({ page }) => {
    await page.getByTestId('note__label').tap();
    await expect(page.getByTestId('note__input')).toBeFocused();
  });

  test('a tap near the edge of the field focuses the textarea', async ({ page }) => {
    await tapFieldEdge(page.getByTestId('note__field'));
    await expect(page.getByTestId('note__input')).toBeFocused();
  });

  test('autocomplete reaches the native textarea', async ({ page }) => {
    await setOnHost(page.getByTestId('note'), 'autocomplete', 'street-address');
    await expect(page.getByTestId('note__input')).toHaveAttribute('autocomplete', 'street-address');
  });

  for (const size of SIZES) {
    test(`size ${size}: the text is at least 16px, so focus does not zoom`, async ({ page }) => {
      await setOnHost(page.getByTestId('note'), 'size', size);
      await expect(page.getByTestId('note')).toHaveAttribute('size', size);
      expect(await fontSize(page.getByTestId('note__input'))).toBeGreaterThanOrEqual(16);
    });
  }

  test('grows as wrapped text is typed after a tap', async ({ page }) => {
    const control = page.getByTestId('note__input');
    await control.tap();
    const start = (await box(control)).height;
    // No line breaks: only the narrow screen makes this wrap.
    await page.keyboard.type('Leave the parcel with the neighbour. '.repeat(5));
    await expect.poll(async () => (await box(control)).height).toBeGreaterThan(start);
    const hidden = await control.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(hidden).toBeLessThanOrEqual(1);
    await expectNoSidewaysScroll(page);
  });

  test('nothing is wider than the screen, also with one long word', async ({ page }) => {
    await expectNoSidewaysScroll(page);
    await textarea(page, 'note').fill('averylongwordwithoutanyspaces'.repeat(6));
    await expectNoSidewaysScroll(page);
    await page.getByTestId('note__field').scrollIntoViewIfNeeded();
    await expectOnScreen(page, page.getByTestId('note__field'));
  });
});
