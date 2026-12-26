/**
 * The code of the blocks for React and Vue. Each one has to be the same as its HTML version, on the
 * screen and for a screen reader, and has to do the same.
 */
import { readdirSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

const slugs = readdirSync('apps/docs/src/blocks')
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.slice(0, -5));

const open = async (page: Page, name: string, kind: string) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (one) => {
    if (['error', 'warning'].includes(one.type()) && !one.text().includes('Failed to load'))
      errors.push(one.text());
  });
  await page.goto(`/pages/blocks.html?name=${name}&kind=${kind}`);
  await expect(page.locator('#app')).toHaveAttribute('data-ready', '');
  return errors;
};

for (const name of slugs)
  test(`${name}: React and Vue show what the HTML shows`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const app = page.locator('#app');
    const measure = () =>
      app.evaluate((root) =>
        [...root.querySelectorAll('*')]
          .filter((one) => one.checkVisibility())
          .map((one) => {
            const { x, y, width, height } = one.getBoundingClientRect();
            return `${one.localName} ${[x, y, width, height].map(Math.round).join(' ')}`;
          }),
      );
    await open(page, name, 'html');
    // The elements draw themselves a moment after they are there.
    await page.waitForTimeout(300);
    const tree = await app.ariaSnapshot();
    const boxes = await measure();
    for (const kind of ['react', 'vue']) {
      const errors = await open(page, name, kind);
      await expect.poll(() => app.ariaSnapshot(), { message: kind }).toBe(tree);
      await expect.poll(measure, { message: kind }).toEqual(boxes);
      expect(errors, kind).toEqual([]);
    }
  });

/** Fills every field and sends the form; the sample answers in the console. */
const sign = async (page: Page, answer: string) => {
  for (const box of await page.locator('bb-checkbox').all()) await box.click();
  for (const field of await page.locator('form input:not([type="checkbox"])').all())
    await field.fill('maya@example.com');
  const said = page.waitForEvent('console', (one) => one.text().startsWith(answer));
  await page.locator('bb-button[type="submit"]').click();
  expect((await said).text()).toContain(`${answer} maya@example.com`);
};

const works: Record<string, (page: Page) => Promise<void>> = {
  'sign-in': (page) => sign(page, 'sign in'),
  'sign-up': (page) => sign(page, 'sign up'),
  pricing: async (page) => {
    await page.getByRole('radio', { name: /Yearly/ }).click();
    await expect(page.getByText('$210')).toBeVisible();
    await expect(page.getByText('a year')).toHaveCount(3);
  },
  newsletter: async (page) => {
    await page.getByLabel('Email').fill('maya@example.com');
    await page.getByRole('button', { name: 'Send it to me' }).click();
    await expect(page.getByRole('status')).toContainText('goes to maya@example.com');
    await expect(page.getByLabel('Email')).toHaveValue('');
  },
  contact: async (page) => {
    for (const field of await page.getByRole('textbox').all()) await field.fill('maya@example.com');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByText('We answer within a day.', { exact: false }).last()).toBeVisible();
    await expect(page.getByRole('textbox').first()).toHaveValue('');
  },
  password: async (page) => {
    await page.getByLabel('Email').fill('maya@example.com');
    await page.getByRole('button', { name: 'Send the link' }).click();
    await expect(page.locator('.reset-sent')).toBeFocused();
    await expect(page.locator('.reset-sent')).toContainText('maya@example.com');
    await page.getByRole('button', { name: 'Use another email' }).click();
    await expect(page.getByLabel('Email')).toBeFocused();
  },
  code: async (page) => {
    await page.clock.fastForward(31_000);
    await expect(page.getByText('Nothing arrived?')).toBeVisible();
    const boxes = page.getByRole('textbox');
    await boxes.first().click();
    await page.keyboard.type('111111');
    await expect(page.getByText('This code is not right').first()).toBeVisible();
    await page.getByRole('button', { name: 'Send a new code' }).click();
    await expect(page.getByText('in 30 seconds')).toBeVisible();
    await expect(page.locator('bb-pin-input')).toHaveJSProperty('value', '');
    await page.keyboard.type('123456');
    await expect(page.getByText('Thank you, you are in.')).toBeVisible();
    await expect(page.getByText('This code is not right')).toHaveCount(0);
  },
  settings: async (page) => {
    await page.locator('bb-button[type="submit"]').click();
    await expect(page.getByText('Your settings are saved').first()).toBeVisible();
  },
  cart: async (page) => {
    const more = page.getByRole('button', { name: /increase|more|plus/i });
    const less = page.getByRole('button', { name: /decrease|less|minus/i });
    await expect(page.locator('.cart-total dd')).toHaveText('$60');
    await more.last().click();
    await expect(page.locator('.cart-total dd')).toHaveText('$84');
    await less.last().click();
    await less.last().click();
    await expect(page.locator('.cart-total dd')).toHaveText('$41');
  },
  checkout: async (page) => {
    const fill = async (name: string, value: string) => {
      const field = page.getByRole('textbox', { name, exact: true });
      await field.click();
      await field.pressSequentially(value);
    };
    await expect(page.locator('bb-stepper')).toHaveJSProperty('step', 2);
    await fill('Name', 'Maya Chen');
    await fill('Street and number', '1 Lake Road');
    await fill('City', 'Bath');
    await fill('Card number', '4242424242424242');
    await fill('Name on the card', 'Maya Chen');
    await fill('Valid until', '1230');
    await fill('Security code', '123');
    await page.locator('bb-button[type="submit"]').click();
    await expect(page.locator('bb-stepper')).toHaveJSProperty('step', 4);
  },
  products: async (page) => {
    await page.getByRole('button', { name: 'Add Lake cup' }).click();
    await expect(page.getByText('Lake cup is in the basket').first()).toBeVisible();
  },
  product: async (page) => {
    await page.getByRole('radio', { name: '1 kg' }).click();
    await expect(page.locator('.product-price')).toHaveText('$32');
    await page
      .getByRole('button', { name: /increase|more|plus/i })
      .first()
      .click();
    // Another size leaves the number of bags alone.
    await page.getByRole('radio', { name: '250 g' }).click();
    await expect(page.locator('.product-price')).toHaveText('$10');
    await page.getByRole('button', { name: 'Add to basket' }).click();
    await expect(page.getByText('Winter roast is in the basket: 2').first()).toBeVisible();
  },
  files: async (page) => {
    await page.getByRole('button', { name: 'More for Farm photos' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'More for Orders of November' })).toBeFocused();
    await expect(page.getByText('Farm photos is deleted').first()).toBeVisible();
  },
  notifications: async (page) => {
    await page.getByText('Three orders are waiting').click();
    await expect(page.getByText('1 new')).toBeVisible();
    await page.getByRole('radio', { name: 'New' }).click();
    await expect(page.getByText('Three orders are waiting')).toBeHidden();
    await page.getByRole('button', { name: 'Mark all as read' }).click();
    await expect(page.getByRole('heading', { name: 'All read' })).toBeVisible();
    await page.getByRole('radio', { name: 'All' }).click();
    await expect(page.getByText('Three orders are waiting')).toBeVisible();
  },
  chat: async (page) => {
    const field = page.getByRole('textbox');
    await field.fill('Yes, please');
    await field.press('Enter');
    await expect(page.locator('bb-chat-bubble')).toHaveCount(4);
    await expect(page.locator('bb-chat-bubble').last()).toContainText('Yes, please');
    await expect(field).toHaveValue('');
    await field.press('Enter');
    await expect(page.locator('bb-chat-bubble')).toHaveCount(4);
    await expect
      .poll(() =>
        page.locator('.chat-log').evaluate((e) => e.scrollHeight - e.clientHeight - e.scrollTop),
      )
      .toBeLessThan(2);
  },
  table: async (page) => {
    await expect(page.getByText('8 customers')).toBeVisible();
    await page.getByRole('button', { name: /next/i }).click();
    await expect(page.getByText('Sara Kim')).toBeVisible();
    await page.getByRole('searchbox').fill('ada');
    await expect(page.getByText('1 customers')).toBeVisible();
    await expect(page.getByText('Ada Park')).toBeVisible();
    await page.getByRole('checkbox').last().click();
    await expect(page.getByText('1 chosen')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Write to them' })).toBeVisible();
    await page.getByRole('button', { name: /clear/i }).first().click();
    await expect(page.getByText('Maya Chen')).toBeVisible();
  },
  dashboard: async (page) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('link', { name: 'Customers' })).toBeInViewport();
  },
};
for (const [name, work] of Object.entries(works))
  for (const kind of ['html', 'react', 'vue'])
    test(`${name}: works in ${kind}`, async ({ page }) => {
      if (name === 'code') await page.clock.install();
      const errors = await open(page, name, kind);
      await work(page);
      expect(errors).toEqual([]);
    });
