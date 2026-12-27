/**
 * What a visitor does on each template: the same steps for the HTML of the docs (`tests/a11y`) and for
 * the versions of the frameworks (`tests/e2e`).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const problems = async (page: Page): Promise<string[]> => {
  const firefox = page.context().browser()?.browserType().name() === 'firefox';
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    // This rule crashes the tab of Firefox on some pages; the other browsers check it.
    .disableRules(firefox ? ['button-name'] : [])
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`));
};

export interface Flow {
  title: string;
  run: (page: Page, url: string) => Promise<void>;
}

export const flows: Record<string, Flow> = {
  store: {
    title: 'from the search to the order',
    run: async (page, url) => {
      // Not `getByLabel`: after it, axe's rule `button-name` crashes the tab of Firefox on this page.
      const field = (name: string) => page.getByRole('textbox', { name, exact: true });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url, { waitUntil: 'networkidle' });
      const names = page.locator('.store-goods h2');
      await expect(names).toHaveCount(8);
      await page.getByRole('radio', { name: 'Coffee' }).click();
      await expect(names).toHaveCount(3);
      await page.getByRole('searchbox', { name: 'Search' }).fill('nothing like it');
      await expect(page.getByRole('heading', { name: 'Nothing fits' })).toBeVisible();
      await page.getByRole('button', { name: 'Show everything' }).click();
      await expect(names).toHaveCount(8);
      await page.getByRole('slider').first().press('End');
      await expect(names).toHaveCount(0);
      await page.getByRole('button', { name: 'Show everything' }).click();

      await page.getByRole('button', { name: 'Details of Winter roast' }).click();
      await page.getByRole('button', { name: 'Add for $18' }).click();
      const basket = page.locator('.store-basket');
      await expect(basket).toHaveAttribute('data-state', 'open');
      // Below $40 the shipping costs $5.
      await expect(basket.getByText('$23')).toBeVisible();
      await basket.getByRole('button', { name: /increase|more|plus|add/i }).click();
      await basket.getByRole('button', { name: /increase|more|plus|add/i }).click();
      await expect(basket.getByText('$54')).toBeVisible();
      expect(await problems(page)).toEqual([]);

      await page.getByRole('button', { name: 'Go to checkout' }).click();
      await expect(page.getByRole('heading', { name: 'Checkout' })).toBeFocused();
      await expect(page.getByRole('button', { name: 'Pay $54' })).toBeVisible();
      expect(await problems(page)).toEqual([]);
      await field('Name').fill('Maya Chen');
      await field('Street and number').fill('1 Lake Road');
      await field('City').fill('Bath');
      await field('Card number').pressSequentially('4242424242424242');
      await field('Name on the card').fill('Maya Chen');
      await field('Valid until').pressSequentially('1230');
      await field('Security code').pressSequentially('123');
      await page.getByRole('button', { name: 'Pay $54' }).click();
      await expect(page.getByRole('heading', { name: 'Your order is on its way' })).toBeVisible();
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: 'Back to the shop' }).click();
      await expect(names).toHaveCount(8);
      await page.getByRole('button', { name: 'Basket' }).click();
      await expect(page.getByRole('heading', { name: 'Still empty' })).toBeVisible();
    },
  },
  blog: {
    title: 'search, read, like, comment and go back',
    run: async (page, url) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url, { waitUntil: 'networkidle' });
      const list = page.locator('[data-view="list"]');
      const cards = list.locator('.blog-list li');
      await expect(cards).toHaveCount(6);
      await page.getByRole('radio', { name: 'Food' }).click();
      await expect(cards).toHaveCount(1);
      await page.getByRole('searchbox').fill('nothing like it');
      await expect(page.getByRole('heading', { name: 'No story about that yet' })).toBeVisible();
      await page.getByRole('button', { name: 'Show all stories' }).click();
      await expect(cards).toHaveCount(6);

      await cards.getByRole('link', { name: 'The soup that saved a Tuesday' }).click();
      const title = page.getByRole('heading', { level: 1, name: 'The soup that saved a Tuesday' });
      await expect(title).toBeFocused();
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: '77 likes' }).click();
      await expect(page.getByRole('button', { name: '78 likes' })).toBeVisible();
      await page.locator('bb-scrollspy').getByRole('link', { name: 'With it' }).click();
      await expect(page.getByRole('heading', { name: 'With it' })).toBeInViewport();
      await expect
        .poll(() => page.locator('.blog-read').evaluate((el) => (el as HTMLProgressElement).value))
        .toBeGreaterThan(50);
      await page.getByRole('textbox', { name: 'Your name' }).fill('Nora');
      await page.getByRole('textbox', { name: 'Your comment' }).fill('I made it twice.');
      await page.getByRole('button', { name: 'Send the comment' }).click();
      await expect(page.locator('.blog-said')).toContainText('I made it twice.');
      await page.locator('.blog-next').getByRole('link').first().click();
      await expect(title).toHaveCount(0);
      await page.getByRole('link', { name: 'All stories' }).click();
      await expect(cards.first()).toBeInViewport();
      // The button of the bar works in a story as well.
      await cards.first().getByRole('link').click();
      await expect(list).toBeHidden();
      await page.getByRole('link', { name: 'Subscribe' }).click();
      await expect(page.getByRole('heading', { name: 'One letter a month' })).toBeInViewport();
    },
  },
  portfolio: {
    title: 'filter, look at a picture, send a request',
    run: async (page, url) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url, { waitUntil: 'networkidle' });
      const pictures = page.locator('.folio-work a');
      await expect(pictures).toHaveCount(8);
      await page.getByRole('radio', { name: 'Walls' }).click();
      await expect(pictures).toHaveCount(2);
      await pictures.nth(1).click();
      const large = page.locator('.folio-work').getByRole('dialog');
      await expect(large).toContainText('Harbour fish, 2024');
      await page.keyboard.press('ArrowRight');
      await expect(large).toContainText('Lights on, floor five, 2025');
      await page.keyboard.press('Escape');
      await expect(large).toBeHidden();
      await page.getByRole('textbox', { name: 'Name' }).fill('Maya');
      await page.getByRole('textbox', { name: 'Email' }).fill('maya@example.com');
      await page.getByRole('textbox', { name: 'Your idea' }).fill('A fish on our wall');
      await page.getByRole('button', { name: 'Send it' }).click();
      await expect(page.getByText('Maya, I will write to maya@example.com.')).toBeVisible();
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: 'Write another one' }).click();
      await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('');
    },
  },
  chat: {
    title: 'rooms, messages, an answer, search and emptying a room',
    run: async (page, url) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url, { waitUntil: 'networkidle' });
      const bubbles = page.locator('.talk-log bb-chat-bubble');
      await expect(bubbles).toHaveCount(5);
      await expect(bubbles.last()).toBeInViewport();
      await page.getByRole('link', { name: 'Design' }).click();
      await expect(page.getByRole('heading', { level: 1, name: 'Design' })).toBeFocused();
      // Read now.
      await expect(
        page.locator('bb-sidebar-item', { hasText: 'Design' }).locator('bb-badge'),
      ).toHaveCount(0);
      const field = page.getByRole('textbox', { name: 'Message to Design' });
      await field.fill('Show me');
      await field.press('Enter');
      await expect(bubbles.nth(2)).toContainText('Show me');
      // The dots go, the answer comes.
      await expect(bubbles.last()).toHaveAttribute('side', 'start', { timeout: 5000 });
      await expect(page.locator('.talk-log [typing]')).toHaveCount(0, { timeout: 5000 });
      await expect(bubbles).toHaveCount(4);
      // An answer for a room that was left waits there.
      await field.fill('One more');
      await field.press('Enter');
      await page.keyboard.press('ControlOrMeta+k');
      await page.getByRole('combobox').fill('lun');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: 'Lunch' })).toBeFocused();
      await expect(
        page.locator('bb-sidebar-item', { hasText: 'Design' }).locator('bb-badge'),
      ).toHaveText('1');
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: 'About this room' }).click();
      await expect(page.locator('.talk-about bb-list-item')).toHaveCount(4);
      await page.getByRole('button', { name: 'Delete the messages' }).click();
      await page.getByRole('button', { name: 'Delete', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Nothing here yet' })).toBeVisible();
      await expect(page.locator('.talk-about')).toHaveAttribute('data-state', 'closed');
    },
  },
  admin: {
    title: 'search, pages, sorting, packing and every part of the menu',
    run: async (page, url) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url, { waitUntil: 'networkidle' });
      const menu = page.locator('bb-sidebar');
      await menu.getByRole('link', { name: /Orders/ }).click();
      const rows = page.locator('bb-table tbody tr');
      await expect(rows).toHaveCount(6);
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: /Total/ }).click();
      await expect(rows.first()).toContainText('$6');
      await page.locator('bb-pagination').getByText('2', { exact: true }).click();
      await expect(rows).toHaveCount(5);
      await expect(rows.last()).toContainText('$64');
      await page.getByLabel('Search a customer').fill('maya');
      await expect(rows).toHaveCount(2);

      const pack = page.getByRole('button', { name: 'Mark as packed' });
      await expect(pack).toBeDisabled();
      await rows.filter({ hasText: 'Winter roast' }).locator('input').check();
      await pack.click();
      await expect(page.getByText('One order is packed.')).toBeVisible();
      await expect(rows.filter({ hasText: 'Winter roast' })).toContainText('Packed');
      await expect(menu.locator('bb-badge')).toHaveText('3');
      await page.getByRole('button', { name: 'Open order 1042' }).click();
      await expect(page.getByRole('heading', { name: 'Order 1042' })).toBeVisible();
      await page.keyboard.press('Escape');

      for (const name of ['Customers', 'Settings', 'Overview']) {
        await menu.getByRole('link', { name }).click();
        await expect(page.locator('h1:visible')).toHaveCount(1);
        await expect(page.locator('h1:visible')).toBeFocused();
        expect(await problems(page), name).toEqual([]);
      }
    },
  },
  restaurant: {
    title: 'the menu without meat, the Thursday and a table',
    run: async (page, url) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      // A Monday: nobody is there.
      await page.clock.setFixedTime('2027-01-04T12:00:00');
      await page.goto(url, { waitUntil: 'networkidle' });
      await expect(page.getByText('Closed now, see you tomorrow')).toBeVisible();
      await expect(page.getByRole('row', { name: 'Monday, today Closed' })).toBeVisible();
      await page.getByRole('tab', { name: 'Mains' }).click();
      await expect(page.getByText('Sea bream', { exact: true })).toBeVisible();
      await page.getByRole('switch').click();
      await expect(page.getByText('Sea bream', { exact: true })).toHaveCount(0);
      await expect(page.getByText('Pasta of the day')).toBeVisible();

      // Not right before the page is loaded again: WebKit still loads the closing animation then.
      await page.locator('.resto-pictures a').last().click();
      const large = page.locator('.resto-pictures').getByRole('dialog');
      await expect(large).toContainText('Lemon tart');
      await page.keyboard.press('Escape');
      await expect(large).toBeHidden();

      await page.getByRole('button', { name: 'Book a Thursday' }).click();
      await expect(page.locator('.booking bb-date-picker')).toHaveJSProperty('value', '2027-01-07');
      await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
      await page.keyboard.type('Maya Chen');
      await page.getByRole('textbox', { name: 'Phone' }).fill('7400123456');
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: 'Book the table' }).click();
      await expect(page.getByText('Thursday, January 7 at 19:00, for 2.')).toBeVisible();

      // An hour before it opens, and a Sunday after it closed.
      await page.clock.setFixedTime('2027-01-08T16:00:00');
      await page.reload();
      await expect(page.getByText('Opens today at 17:00')).toBeVisible();
      await page.clock.setFixedTime('2027-01-10T21:30:00');
      await page.reload();
      await expect(page.getByText('Closed now, see you on Tuesday')).toBeVisible();
    },
  },
  event: {
    title: 'my day, a speaker and a ticket',
    run: async (page, url) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.clock.setFixedTime('2027-01-04T12:00:00');
      await page.goto(url, { waitUntil: 'networkidle' });
      await expect(page.getByText('Saturday, February 6, from nine to five')).toBeVisible();
      await expect(page.getByRole('timer')).toHaveAccessibleName(/32 days/);

      const rows = page.locator('.fest-programme li');
      await expect(rows).toHaveCount(8);
      await page.getByRole('radio', { name: 'My day' }).click();
      await expect(page.getByText('Your day is still empty')).toBeVisible();
      await page.getByRole('radio', { name: 'Garden' }).click();
      await expect(rows).toHaveCount(4);
      const heart = page.getByRole('button', { name: 'Put Lunch and a swim into my day' });
      await heart.click();
      await expect(heart).toHaveAttribute('aria-pressed', 'true');
      await page.getByRole('radio', { name: 'My day' }).click();
      await expect(rows).toHaveCount(1);
      await heart.click();
      await expect(page.getByText('Your day is still empty')).toBeVisible();
      await expect(page.getByRole('radio', { name: 'My day' })).toBeFocused();

      await page.getByRole('button', { name: 'More about Leo Novak' }).click();
      await expect(page.locator('.fest-person')).toContainText(
        '14:30, Draw your own label (Garden)',
      );
      expect(await problems(page)).toEqual([]);
      await page.keyboard.press('Escape');

      await page.getByRole('radio', { name: /breakfast/ }).click();
      await page.getByRole('textbox', { name: 'Name on the ticket' }).fill('Ada Park');
      await page.getByRole('textbox', { name: 'Email' }).fill('ada@example.com');
      await page.getByRole('button', { name: 'Pay $36' }).click();
      const ticket = page.locator('.ticket');
      await expect(ticket).toContainText('With breakfast');
      await expect(ticket).toContainText('Saturday, February 6');
      await expect(ticket).toContainText('Ada Park');
      const code = await ticket.locator('code').textContent();
      await expect(ticket.locator('bb-qr-code')).toHaveJSProperty(
        'value',
        `https://example.com/ticket/${code}`,
      );
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: 'Get another one' }).click();
      await expect(page.getByRole('button', { name: 'Pay $24' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Name on the ticket' })).toHaveValue('');
    },
  },
  project: {
    title: 'move, search, change, add and delete a task',
    run: async (page, url) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.clock.setFixedTime('2027-01-13T12:00:00');
      await page.goto(url, { waitUntil: 'networkidle' });
      const column = (value: string) => page.locator(`[value="${value}"] .proj-card`);
      await expect(column('todo')).toHaveCount(3);
      await expect(page.getByText('Jan 12, late')).toBeVisible();
      expect(await problems(page)).toEqual([]);

      // Moved while the search hides the others: they keep their places.
      await page.getByRole('searchbox').fill('label');
      await expect(page.getByText('1 of 8 tasks')).toBeVisible();
      await page.locator('[value="todo"] [part~="handle"]').focus();
      for (const key of ['Space', 'ArrowRight', 'Space']) await page.keyboard.press(key);
      await expect(column('doing')).toHaveText(/Write the label/);
      await expect(page.locator('[value="doing"] [part~="handle"]')).toBeFocused();
      await page.getByRole('searchbox').fill('');
      await expect(column('todo')).toHaveCount(2);
      await expect(column('doing')).toHaveCount(3);

      await expect(
        page.getByRole('button', { name: 'Move Price for the big bag', exact: true }),
      ).toBeVisible();

      // A drag with the mouse does not open the task, a click does.
      const card = (await column('check').boundingBox())!;
      const goal = (await column('done').first().boundingBox())!;
      await page.mouse.move(card.x + 60, card.y + card.height - 8);
      await page.mouse.down();
      await page.mouse.move(goal.x + 60, goal.y + 10, { steps: 8 });
      await page.mouse.up();
      await expect(column('done')).toHaveCount(3);
      const task = page.locator('.proj-task');
      await expect(task).toHaveJSProperty('open', false);

      await page.getByRole('button', { name: 'Order beans from Huila', exact: true }).click();
      await expect(task).toContainText('Last year they were late.');
      await task.getByRole('checkbox').nth(1).click();
      await expect(task.locator('bb-progress')).toHaveJSProperty('value', 2);
      await page.getByRole('textbox', { name: 'Write a note' }).fill('Done, on Friday.');
      await task.getByRole('button', { name: 'Send' }).click();
      await expect(task.locator('.proj-notes li')).toHaveCount(2);
      await page.getByRole('combobox', { name: 'Where it stands' }).click();
      await page.getByRole('option', { name: 'To check' }).click();
      await expect(column('check')).toContainText('2/3');
      expect(await problems(page)).toEqual([]);
      await page.keyboard.press('Escape');

      await page.getByRole('button', { name: 'New task' }).click();
      await page.getByRole('textbox', { name: 'What is to do?' }).fill('Call the baker');
      await page.getByRole('textbox', { name: 'Until when?' }).fill('1/20/2027');
      await page.getByRole('button', { name: 'Add it' }).click();
      await expect(column('todo').last()).toContainText('Call the baker');

      await page.getByRole('link', { name: 'Calendar' }).click();
      await expect(page.getByRole('heading', { name: 'Calendar' })).toBeFocused();
      await expect(page.getByRole('heading', { name: 'January 2027' })).toBeVisible();
      const day = page.locator('.proj-days li:not([data-other])');
      await expect(day).toHaveCount(31);
      await expect(day.nth(19)).toContainText('Call the baker');
      await expect(day.nth(12)).toHaveAttribute('data-today');
      expect(await problems(page)).toEqual([]);
      await day.nth(19).getByRole('button').click();
      await page.getByRole('button', { name: 'Delete the task' }).click();
      await expect(page.getByText('Call the baker is deleted').first()).toBeVisible();
      await expect(day.nth(19).getByRole('button')).toHaveCount(0);
      await page.getByRole('button', { name: 'Month after' }).click();
      await expect(page.getByRole('heading', { name: 'February 2027' })).toBeVisible();
      await page.setViewportSize({ width: 390, height: 800 });
      await expect(page.getByText('Nothing is due this month.')).toBeVisible();
      await page.getByRole('button', { name: 'Today' }).click();
      await expect(day.filter({ visible: true }).first()).toContainText('7 January, Thursday');

      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('link', { name: 'Team' }).click();
      await expect(page.locator('.proj-team li')).toHaveCount(4);
      expect(await problems(page)).toEqual([]);
      await page.getByRole('button', { name: 'Show on the board: Omar Haddad' }).click();
      await expect(page.getByText('2 of 8 tasks')).toBeVisible();
    },
  },
};
