/**
 * The simple components on a phone: bb-button, bb-card, bb-badge, bb-progress, bb-loading-dots and
 * bb-theme-toggle. Only what a touch screen shows; the desktop behaviour is in `tests/e2e`.
 */
import { test, type Locator, type Page } from '@playwright/test';

import { center, expectNoSidewaysScroll, swipe } from './helpers.js';
import { expect, setMotion } from '../../packages/testing/src/main.js';

type CountingWindow = Window & { __counts?: Record<string, number> };

async function open(page: Page, name: string): Promise<void> {
  await setMotion(page, 'reduced');
  await page.goto(`/pages/${name}.html`);
}

/** Count the events of one type that reach an element; returns a reader for the count. */
async function count(target: Locator, type: string): Promise<() => Promise<number>> {
  const key = `${type}:${Math.random()}`;
  await target.evaluate(
    (el, [type, key]) => {
      const w = window as CountingWindow;
      const counts = (w.__counts ??= {});
      counts[key] = 0;
      el.addEventListener(type, () => (counts[key] = (counts[key] ?? 0) + 1));
    },
    [type, key] as const,
  );
  return () =>
    target.page().evaluate((key) => (window as CountingWindow).__counts?.[key] ?? 0, key);
}

/** A finger on the spot, with no wait for the control to be enabled (`tap()` would wait). */
async function tapSpot(page: Page, target: Locator): Promise<void> {
  const { x, y } = await center(target);
  const hit = await target.evaluate((el, [x, y]) => el.contains(document.elementFromPoint(x, y)), [
    x,
    y,
  ] as const);
  expect(hit, 'the finger lands on the element').toBe(true);
  await page.touchscreen.tap(x, y);
}

/** The parts of the look that hover and press change. */
function depth(part: Locator): Promise<{ translate: string; shadow: string }> {
  return part.evaluate(async (el) => {
    // Let a running transition end, or its first frame would still read as the resting look.
    getComputedStyle(el).getPropertyValue('translate');
    await Promise.all(el.getAnimations().map((animation) => animation.finished));
    const style = getComputedStyle(el);
    // Lengths only: the shadow colour follows the theme.
    return {
      translate: style.translate,
      shadow: (style.boxShadow.match(/-?[\d.]+px/g) ?? []).join(' '),
    };
  });
}

/** Swipe the page upwards, starting on the element. The page is made long enough to scroll. */
async function swipeUpFrom(page: Page, target: Locator): Promise<void> {
  await page.addStyleTag({ content: 'body { padding-block: 100vh; }' });
  await target.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const from = await center(target);
  const top = await page.evaluate(() => scrollY);
  await swipe(page, from, { x: from.x, y: from.y - 200 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 50);
}

async function expectTouchTarget(target: Locator): Promise<void> {
  const box = await target.boundingBox();
  expect(box, 'the control has a box').not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(24);
  expect(box!.height).toBeGreaterThanOrEqual(24);
}

test.describe('simple components fit a phone', () => {
  for (const name of [
    'button',
    'card',
    'badge',
    'progress',
    'loading-dots',
    'theme-toggle',
    'editor',
    'video',
    'cropper',
    'annotate',
    'hotspots',
    'form-builder',
    'time-picker',
    'sidebar',
    'field-group',
    'empty-state',
    'tour',
    'board',
    'audio',
    'hover-card',
    'countdown',
    'signature',
    'qr-code',
    'code',
    'timeline',
    'stat',
    'chat-bubble',
    'compare',
    'indicator',
    'list',
    'navbar',
    'footer',
    'scrollspy',
    'range-slider',
    'lightbox',
    'context-menu',
    'download-button',
    'copy-button',
    'table',
    'sortable',
    'tree',
    'command',
    'carousel',
    'toolbar',
    'marquee',
    'sticker',
    'rating',
    'color-picker',
    'date-picker',
    'calendar',
    'celebrate',
    'stepper',
    'breadcrumbs',
    'pagination',
    'tag-input',
    'country-select',
    'phone-input',
    'pin-input',
    'password-input',
    'masked-input',
    'alert',
    'avatar',
    'chip',
    'divider',
    'kbd',
    'skeleton',
  ]) {
    test(`the ${name} page does not scroll sideways`, async ({ page }) => {
      await open(page, name);
      await expect(page.locator(`bb-${name} >> nth=0`)).toBeAttached();
      await expect
        .poll(() => page.evaluate((tag) => !!customElements.get(tag), `bb-${name}`))
        .toBe(true);
      await expectNoSidewaysScroll(page);
    });
  }
});

test('long labels of a segmented control wrap instead of leaving their box', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page, 'segmented');
  await page.evaluate(() => {
    document.body.innerHTML = `<bb-segmented value="a">
      <bb-segment value="a">Notifications</bb-segment>
      <bb-segment value="b">Integrations</bb-segment>
      <bb-segment value="c">Appearance</bb-segment>
    </bb-segmented>`;
  });
  const host = page.locator('bb-segmented');
  await expect(host).toHaveAttribute('data-ready', '');
  const [box, last] = await Promise.all([
    host.boundingBox(),
    page.locator('bb-segment').last().boundingBox(),
  ]);
  expect(last!.x + last!.width).toBeLessThanOrEqual(box!.x + box!.width);
  await expectNoSidewaysScroll(page);
});

test.describe('bb-button on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 'button');
  });

  for (const id of ['solid', 'ghost', 'danger', 'with-icons']) {
    test(`one tap on the ${id} button is one click`, async ({ page }) => {
      const clicks = await count(page.getByTestId(id), 'click');
      await page.getByTestId(id).tap();
      await expect.poll(clicks).toBe(1);
    });
  }

  test('one tap flips a toggle button once', async ({ page }) => {
    const host = page.getByTestId('pressed-off');
    const clicks = await count(host, 'click');
    await host.tap();
    await expect(host).toHaveAttribute('data-pressed', 'on');
    expect(await clicks()).toBe(1);
  });

  test('one tap submits the form once', async ({ page }) => {
    const submits = await count(page.getByTestId('profile-form'), 'submit');
    await page.getByTestId('submit').tap();
    await expect(page.getByTestId('form-result')).toContainText('"intent":"save"');
    expect(await submits()).toBe(1);
  });

  for (const id of ['disabled', 'loading', 'ghost-loading', 'submit-loading', 'link-disabled']) {
    test(`the ${id} button ignores a tap`, async ({ page }) => {
      const clicks = await count(page.getByTestId(id), 'click');
      const submits = await count(page.getByTestId('profile-form'), 'submit');
      const url = page.url();
      await tapSpot(page, page.getByTestId(id));

      // A tap elsewhere that does arrive shows the first one has been handled.
      const later = await count(page.getByTestId('solid'), 'click');
      await page.getByTestId('solid').tap();
      await expect.poll(later).toBe(1);
      expect(await clicks()).toBe(0);
      expect(await submits()).toBe(0);
      expect(page.url()).toBe(url);
    });
  }

  for (const id of ['solid', 'ghost', 'danger']) {
    test(`the ${id} button does not stay lifted or pressed after a tap`, async ({ page }) => {
      const base = page.getByTestId(`${id}__base`);
      await base.scrollIntoViewIfNeeded();
      const rest = await depth(base);
      await page.getByTestId(id).tap();
      await expect.poll(() => depth(base)).toEqual(rest);
    });
  }

  for (const id of ['solid', 'pressed-off']) {
    test(`a swipe that starts on the ${id} button scrolls and does not click`, async ({ page }) => {
      const host = page.getByTestId(id);
      const clicks = await count(host, 'click');
      await swipeUpFrom(page, host);
      expect(await clicks()).toBe(0);
      if (id === 'pressed-off') await expect(host).toHaveAttribute('data-pressed', 'off');
    });
  }

  test('every button is at least 24px both ways', async ({ page }) => {
    const bases = page.locator('bb-button [part~="base"]');
    await expect(bases.first()).toBeVisible();
    for (const base of await bases.all()) await expectTouchTarget(base);
  });
});

test.describe('bb-card on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 'card');
  });

  for (const id of ['link', 'slotted-link']) {
    test(`one tap on the body of the ${id} card follows the link once`, async ({ page }) => {
      const clicks = await count(page.locator('body'), 'click');
      await page.getByTestId(`${id}__body`).scrollIntoViewIfNeeded();
      // The stretched link lies over the body, so tap the spot rather than the covered element.
      const { x, y } = await center(page.getByTestId(`${id}__body`));
      await page.touchscreen.tap(x, y);
      await expect(page).toHaveURL(/#detail$/);
      expect(await clicks()).toBe(1);
    });
  }

  test('a tap on the footer button clicks it once and does not follow the link', async ({
    page,
  }) => {
    const clicks = await count(page.getByTestId('footer-action'), 'click');
    const links = await count(page.getByTestId('link__header'), 'click');
    await page.getByTestId('footer-action').tap();
    await expect.poll(clicks).toBe(1);
    expect(await links()).toBe(0);
    expect(page.url()).not.toContain('#detail');
  });

  test('a linked card does not stay lifted or pressed after a tap', async ({ page }) => {
    const base = page.getByTestId('link__base');
    await base.scrollIntoViewIfNeeded();
    const rest = await depth(base);
    const { x, y } = await center(page.getByTestId('link__body'));
    await page.touchscreen.tap(x, y);
    await expect(page).toHaveURL(/#detail$/);
    await expect.poll(() => depth(base)).toEqual(rest);
  });

  for (const id of ['link', 'slotted-link']) {
    test(`a swipe that starts on the ${id} card scrolls and does not follow it`, async ({
      page,
    }) => {
      const clicks = await count(page.getByTestId(id), 'click');
      await swipeUpFrom(page, page.getByTestId(id));
      expect(await clicks()).toBe(0);
      expect(page.url()).not.toContain('#detail');
    });
  }

  test('the tappable parts of the cards are at least 24px both ways', async ({ page }) => {
    await expectTouchTarget(page.getByTestId('link__base'));
    await expectTouchTarget(page.getByTestId('slotted-link__base'));
  });
});

test.describe('bb-theme-toggle on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 'theme-toggle');
  });

  test('each tap changes the theme once', async ({ page }) => {
    const changes = await count(page.getByTestId('default'), 'bb-theme-change');
    const root = page.locator('html');
    await page.getByTestId('default__button').tap();
    await expect(root).toHaveAttribute('data-theme', 'dark');
    expect(await changes()).toBe(1);
    await page.getByTestId('default__button').tap();
    await expect(root).toHaveAttribute('data-theme', 'light');
    expect(await changes()).toBe(2);
  });

  test('taps walk the three-way cycle on its own target', async ({ page }) => {
    const toggle = page.getByTestId('three');
    const button = page.getByTestId('three__button');
    for (const mode of ['light', 'dark', 'system']) {
      await button.tap();
      await expect(toggle).toHaveAttribute('data-state', mode);
    }
    await expect(page.getByTestId('scope')).not.toHaveAttribute('data-theme');
  });

  test('the button does not stay lifted or pressed after a tap', async ({ page }) => {
    const button = page.getByTestId('default__button');
    const rest = await depth(button);
    await button.tap();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(() => depth(button)).toEqual(rest);
  });

  test('a swipe that starts on the toggle scrolls and keeps the theme', async ({ page }) => {
    const changes = await count(page.getByTestId('default'), 'bb-theme-change');
    await swipeUpFrom(page, page.getByTestId('default__button'));
    expect(await changes()).toBe(0);
    await expect(page.getByTestId('default')).toHaveAttribute('data-state', 'system');
  });

  test('both toggles are at least 24px both ways', async ({ page }) => {
    await expectTouchTarget(page.getByTestId('default__button'));
    await expectTouchTarget(page.getByTestId('three__button'));
  });
});
