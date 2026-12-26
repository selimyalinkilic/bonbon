/** bb-select under a finger, on a narrow screen. */
import { test, type Page } from '@playwright/test';

import { center, expectNoSidewaysScroll, expectOnScreen, swipe } from './helpers.js';
import {
  expect,
  option,
  select,
  setMotion,
  waitForMotionIdle,
} from '../../packages/testing/src/main.js';

/** Tap the trigger and wait until the list has finished opening. */
async function tapOpen(page: Page, id: string): Promise<void> {
  await page.getByTestId(`${id}__trigger`).tap();
  await expect(page.getByTestId(id)).toHaveBbState('open');
  await expect(page.getByTestId(`${id}__listbox`)).toBeVisible();
  await waitForMotionIdle(page.getByTestId(id));
}

/** Give the city select more options than the list can show at once. */
async function makeLong(page: Page): Promise<void> {
  await page.getByTestId('sel-city').evaluate((el) => {
    for (let i = 1; i <= 40; i++) {
      const extra = document.createElement('bb-option');
      extra.setAttribute('value', `extra-${i}`);
      extra.textContent = `Option ${i}`;
      el.append(extra);
    }
  });
}

const scrollTopOf = (page: Page) =>
  page.getByTestId('sel-city__listbox').evaluate((el) => el.scrollTop);

test.describe('bb-select on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/select.html');
  });

  test('a tap opens the list and a tap on an option picks it and closes', async ({ page }) => {
    const city = select(page, 'sel-city');
    await tapOpen(page, 'sel-city');
    await option(page, 'opt-bursa').host.tap();
    await expect(city.host).toHaveBbState('closed');
    await expect(city.host).toHaveAttribute('data-value', 'bursa');
    await expect(page.getByTestId('sel-city__value')).toHaveText('Bursa');
    await expect(page.getByTestId('sel-city__listbox')).toBeHidden();
  });

  test('a second tap on the trigger closes the list and it stays closed', async ({ page }) => {
    const city = select(page, 'sel-city');
    await tapOpen(page, 'sel-city');
    await page.getByTestId('sel-city__trigger').tap();
    await expect(city.host).toHaveBbState('closed');
    await waitForMotionIdle(page.getByTestId('sel-city'));
    await expect(page.getByTestId('sel-city__listbox')).toBeHidden();
    await expect(city.host).not.toHaveAttribute('data-value', /.+/);
    // The next tap opens it again: nothing is left suppressed.
    await tapOpen(page, 'sel-city');
  });

  test('a tap outside closes the list without a change', async ({ page }) => {
    const preset = select(page, 'sel-preset');
    await tapOpen(page, 'sel-preset');
    const size = page.viewportSize()!;
    await page.touchscreen.tap(size.width - 8, size.height - 8);
    await expect(preset.host).toHaveBbState('closed');
    await expect(preset.host).toHaveAttribute('data-value', 'physics');
  });

  test('a tap on a disabled option picks nothing and keeps the list open', async ({ page }) => {
    const city = select(page, 'sel-city');
    await tapOpen(page, 'sel-city');
    const at = await center(option(page, 'opt-mugla').host);
    await page.touchscreen.tap(at.x, at.y);
    // An enabled option tapped afterwards proves that the first tap has been handled.
    await expect(city.host).toHaveBbState('open');
    await expect(city.host).not.toHaveAttribute('data-value', /.+/);
    await option(page, 'opt-edirne').host.tap();
    await expect(city.host).toHaveAttribute('data-value', 'edirne');
  });

  test('every option is tall enough for a finger', async ({ page }) => {
    await tapOpen(page, 'sel-city');
    for (const id of ['opt-ankara', 'opt-bursa', 'opt-denizli', 'opt-mugla', 'opt-edirne']) {
      const box = await option(page, id).host.boundingBox();
      expect(box?.height, id).toBeGreaterThanOrEqual(24);
    }
  });

  for (const id of ['sel-city', 'sel-preset', 'sel-enabled', 'sel-top']) {
    test(`the list of ${id} stays on the narrow screen`, async ({ page }) => {
      await tapOpen(page, id);
      await expectOnScreen(page, page.getByTestId(`${id}__listbox`));
      await expectNoSidewaysScroll(page);
    });
  }

  test('the list of a select at the right edge stays on the screen', async ({ page }) => {
    await page.getByTestId('sel-city').evaluate((el) => {
      el.style.inlineSize = '7rem';
      el.style.marginInlineStart = `${el.parentElement!.clientWidth - 7 * 16}px`;
    });
    await page.getByTestId('opt-denizli').evaluate((el) => {
      el.textContent = 'A rather long option name here';
    });
    await tapOpen(page, 'sel-city');
    await expectOnScreen(page, page.getByTestId('sel-city__listbox'));
    await expectNoSidewaysScroll(page);
  });

  test('a long list near the bottom of the screen stays on the screen', async ({ page }) => {
    await makeLong(page);
    await page.getByTestId('sel-city').evaluate((el) => {
      const spacer = document.createElement('div');
      spacer.style.blockSize = `${innerHeight - el.getBoundingClientRect().height - 40}px`;
      el.closest('section')!.before(spacer);
    });
    await tapOpen(page, 'sel-city');
    await expect(page.getByTestId('sel-city')).toHaveAttribute('data-side', 'top');
    await expectOnScreen(page, page.getByTestId('sel-city__listbox'));
  });

  test('a finger swipe scrolls a long list and picks nothing', async ({ page }) => {
    await makeLong(page);
    await tapOpen(page, 'sel-city');
    const list = page.getByTestId('sel-city__listbox');
    await expectOnScreen(page, list);
    const box = (await list.boundingBox())!;
    const x = box.x + box.width / 2;
    const pageTop = await page.evaluate(() => scrollY);
    await swipe(page, { x, y: box.y + box.height - 24 }, { x, y: box.y + 24 });
    await expect.poll(() => scrollTopOf(page)).toBeGreaterThan(50);
    await expect(page.getByTestId('sel-city')).toHaveBbState('open');
    await expect(page.getByTestId('sel-city')).not.toHaveAttribute('data-value', /.+/);
    expect(await page.evaluate(() => scrollY)).toBe(pageTop);
    await expectNoSidewaysScroll(page);
  });

  test('a swipe past the end of a long list does not scroll the page behind', async ({ page }) => {
    await makeLong(page);
    // Something to scroll behind the list.
    await page.evaluate(() => {
      const spacer = document.createElement('div');
      spacer.style.blockSize = '200vh';
      document.body.append(spacer);
    });
    await tapOpen(page, 'sel-city');
    const list = page.getByTestId('sel-city__listbox');
    await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
    const end = await scrollTopOf(page);
    const box = (await list.boundingBox())!;
    const x = box.x + box.width / 2;
    const pageTop = await page.evaluate(() => scrollY);
    await swipe(page, { x, y: box.y + box.height - 24 }, { x, y: box.y + 24 });
    // Two frames, so a scroll handed on to the page has been applied.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    expect(await scrollTopOf(page)).toBe(end);
    expect(await page.evaluate(() => scrollY), 'page scroll').toBe(pageTop);
  });
});
