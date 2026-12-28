/**
 * The code of the blocks for the frameworks. Each one has to be the same as its HTML version, on the
 * screen and for a screen reader, and has to do the same.
 */
import { readdirSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

const slugs = readdirSync('apps/docs/src/blocks')
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.slice(0, -5));

const kinds = ['react', 'vue', 'svelte', 'angular', 'solid'];

const open = async (page: Page, name: string, kind: string) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (one) => {
    // WebKit warns about modules that are loaded early when the machine is slow.
    const noise = /Failed to load|preloaded using link preload/;
    if (['error', 'warning'].includes(one.type()) && !noise.test(one.text()))
      errors.push(one.text());
  });
  await page.goto(`/pages/blocks.html?name=${name}&kind=${kind}`);
  await expect(page.locator('#app')).toHaveAttribute('data-ready', '');
  return errors;
};

for (const name of slugs)
  test(`${name}: every framework shows what the HTML shows`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // A countdown says the same in all three only while the time stands still.
    if (name === 'coming-soon') await page.clock.setFixedTime('2027-01-04T09:00:00Z');
    const app = page.locator('#app');
    const measure = () =>
      app.evaluate((root) =>
        [...root.querySelectorAll('*')]
          // Angular has an element around each block.
          .filter((one) => one.checkVisibility() && !one.localName.startsWith('app-'))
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
    for (const kind of kinds) {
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
    // One choice is told once.
    let told = 0;
    page.on('console', (one) => (told += Number(one.text().startsWith('upload'))));
    await page.locator('bb-file-drop input[type="file"]').setInputFiles({
      name: 'list.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('list'),
    });
    await expect.poll(() => told).toBe(1);
    await page.getByRole('button', { name: 'More for Farm photos' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.locator('bb-list-item')).toHaveCount(2);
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
  tasks: async (page) => {
    const cards = (state: string) => page.locator(`[value="${state}"] .tasks-card`);
    await page.getByRole('button', { name: 'New task' }).click();
    await page.getByLabel('What is to do?').fill('Call the baker');
    await page.getByRole('checkbox', { name: 'It cannot wait' }).click();
    await page.getByRole('button', { name: 'Add it' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(cards('todo')).toHaveCount(4);
    await expect(cards('todo').last()).toContainText('Call the baker');
    await expect(cards('todo').last()).toContainText('Urgent');
    await expect(page.getByText('1 of 7 tasks are done')).toBeVisible();
    // The last card of the first column goes to the top of the last one.
    await page.locator('[value="todo"] [part~="handle"]').last().focus();
    for (const key of ['Space', 'ArrowRight', 'ArrowRight', 'Home', 'Space'])
      await page.keyboard.press(key);
    await expect(cards('done').first()).toContainText('Call the baker');
    await expect(page.locator('[value="done"] [part~="handle"]').first()).toBeFocused();
    await expect(cards('todo')).toHaveCount(3);
    await expect(page.getByText('2 of 7 tasks are done')).toBeVisible();
    // And the first card of the second one goes one down.
    await page.locator('[value="doing"] [part~="handle"]').first().focus();
    for (const key of ['Space', 'ArrowDown', 'Space']) await page.keyboard.press(key);
    await expect(cards('doing').last()).toContainText('Taste batch 12');
  },
  look: async (page) => {
    await page.getByRole('button', { name: 'Armchair, $320' }).click();
    const box = page.getByRole('dialog', { name: 'Armchair, $320' });
    await page.getByRole('button', { name: 'Add Armchair' }).click();
    await expect(page.getByText('Armchair is in the basket').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(box).toBeHidden();
    await page.getByRole('button', { name: 'Add all four' }).click();
    await expect(page.getByText('The reading corner is in the basket').first()).toBeVisible();
  },
  profile: async (page) => {
    const picture = page.locator('.profile-picture img');
    await page.getByRole('button', { name: 'Change the picture' }).click();
    await expect(page.locator('bb-cropper')).toBeInViewport();
    await page.locator('bb-file-drop input[type="file"]').setInputFiles({
      name: 'blue.svg',
      mimeType: 'image/svg+xml',
      buffer: Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><path fill="#00f" d="M0 0h300v200H0z"/></svg>',
      ),
    });
    await expect(page.locator('bb-cropper [part~="picture"]')).toHaveJSProperty(
      'naturalWidth',
      300,
    );
    await page.getByRole('button', { name: 'Use it' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(picture).toHaveAttribute('src', /^blob:/);
    await expect(picture).toHaveJSProperty('naturalWidth', 256);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Your profile is saved').first()).toBeVisible();
  },
  reservation: async (page) => {
    const form = page.locator('.booking form');
    const day = page.getByRole('textbox', { name: 'Day' });
    await day.fill('1/11/2027');
    await page.getByRole('textbox', { name: 'Time' }).fill('7:30 PM');
    await page.getByRole('textbox', { name: 'Name' }).fill('Maya Chen');
    await page.getByRole('textbox', { name: 'Phone' }).fill('7400123456');
    await page.getByRole('button', { name: 'Book the table' }).click();
    // The eleventh is a Monday.
    await expect(form).toBeVisible();
    await day.fill('1/12/2027');
    await page.getByRole('button', { name: 'Book the table' }).click();
    await expect(form).toBeHidden();
    await expect(page.locator('.booking bb-empty-state')).toBeFocused();
    await expect(page.getByText('Tuesday, January 12 at 19:30, for 2.')).toBeVisible();
    await page.getByRole('button', { name: 'Change it' }).click();
    await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Maya Chen');
    await expect(day).toBeFocused();
  },
  'coming-soon': async (page) => {
    await expect(page.getByRole('timer')).toContainText('12');
    await page.getByLabel('Email').fill('maya@example.com');
    await page.getByRole('button', { name: 'Tell me first' }).click();
    await expect(page.getByText('We write to maya@example.com.')).toBeVisible();
    await expect(page.getByLabel('Email')).toHaveValue('');
  },
  reviews: async (page) => {
    const names = page.locator('.reviews-who strong');
    await page.getByRole('radio', { name: 'Worst' }).click();
    await expect(names).toHaveText(['Omar Haddad', 'Ada Park', 'Maya Chen']);
    await page.getByRole('button', { name: 'Write a review' }).click();
    await page.getByLabel('Name').fill('Leo Novak');
    await page.getByLabel('What should others know?').fill('Good.');
    // No stars, no review.
    await page.getByRole('button', { name: 'Send it' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.locator('.reviews form bb-rating label').nth(1).click();
    await page.getByRole('button', { name: 'Send it' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(names.first()).toHaveText('Leo Novak');
    await expect(page.getByRole('radio', { name: 'Newest' })).toBeChecked();
    await page.getByRole('radio', { name: 'Best' }).click();
    await expect(names.last()).toHaveText('Leo Novak');
  },
  contract: async (page) => {
    await page.getByRole('checkbox').click();
    await page.getByRole('button', { name: 'Sign it' }).click();
    await expect(page.locator('.contract figure:visible')).toHaveCount(0);
    const box = (await page
      .locator('bb-signature canvas, bb-signature svg')
      .first()
      .boundingBox())!;
    await page.mouse.move(box.x + 30, box.y + 40);
    await page.mouse.down();
    await page.mouse.move(box.x + 120, box.y + 70, { steps: 6 });
    await page.mouse.up();
    await page.getByRole('button', { name: 'Sign it' }).click();
    await expect(page.locator('.contract figure')).toBeFocused();
    await expect(page.getByRole('img', { name: 'Your signature' })).toHaveAttribute(
      'src',
      /^data:image\/svg/,
    );
    await expect(page.locator('.contract form')).toBeHidden();
    await expect(page.locator('.contract bb-badge')).toHaveText('Signed');
  },
  dashboard: async (page) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('link', { name: 'Customers' })).toBeInViewport();
  },
};
for (const [name, work] of Object.entries(works))
  for (const kind of ['html', ...kinds])
    test(`${name}: works in ${kind}`, async ({ page }) => {
      if (name === 'code') await page.clock.install();
      if (name === 'reservation') await page.clock.setFixedTime('2027-01-04T09:00:00Z');
      const errors = await open(page, name, kind);
      await work(page);
      expect(errors).toEqual([]);
    });
