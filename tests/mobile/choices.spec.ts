/** bb-switch, bb-checkbox, bb-radio-group and bb-segmented under a finger. */
import { test, type Locator, type Page } from '@playwright/test';

import { center, expectNoSidewaysScroll, swipe } from './helpers.js';
import { expect, setMotion, waitForMotionIdle } from '../../packages/testing/src/main.js';

interface TapCase {
  /** What the finger lands on. */
  what: string;
  target: (page: Page) => Locator;
  /** The element that fires `input` and `change`. */
  host: string;
  attribute: 'aria-checked' | 'data-value';
  before: string | null;
  after: string;
}

const byId =
  (testId: string) =>
  (page: Page): Locator =>
    page.getByTestId(testId);

const byText =
  (text: string) =>
  (page: Page): Locator =>
    page.getByText(text, { exact: true });

/** Records every `input` and `change` that reaches the document, by the test id of its target. */
async function recordEvents(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const log: string[] = [];
    Object.assign(window, { eventLog: log });
    for (const type of ['input', 'change']) {
      document.addEventListener(type, (event) => {
        log.push(`${type}:${(event.target as HTMLElement).dataset['testid'] ?? ''}`);
      });
    }
  });
  return () => page.evaluate(() => (window as unknown as { eventLog: string[] }).eventLog);
}

/** A real tap on the middle of the element, also when it reports itself as disabled. */
async function fingerTap(page: Page, target: Locator): Promise<void> {
  const at = await center(target);
  await page.touchscreen.tap(at.x, at.y);
}

/** Lets a click that a tap might still produce arrive before asserting that nothing happened. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await waitForMotionIdle(page.locator('body'));
}

async function expectOneChange(page: Page, row: TapCase): Promise<void> {
  const host = page.getByTestId(row.host);
  if (row.before !== null) await expect(host).toHaveAttribute(row.attribute, row.before);
  const events = await recordEvents(page);
  await row.target(page).tap();
  await expect(host).toHaveAttribute(row.attribute, row.after);
  await settle(page);
  await expect(host).toHaveAttribute(row.attribute, row.after);
  expect(await events()).toEqual([`input:${row.host}`, `change:${row.host}`]);
}

/** Makes the page long enough to scroll, so that a swipe has somewhere to go. */
async function makeScrollable(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.body.style.paddingBlockEnd = '200vh';
  });
}

async function expectSwipeScrolls(page: Page, start: Locator, host: string): Promise<void> {
  await makeScrollable(page);
  const read = () =>
    page
      .getByTestId(host)
      .evaluate((el) => [el.getAttribute('aria-checked'), el.getAttribute('data-value')]);
  const from = await center(start);
  const value = await read();
  const top = await page.evaluate(() => scrollY);
  const events = await recordEvents(page);
  await swipe(page, from, { x: from.x, y: from.y - 200 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(top + 50);
  await settle(page);
  expect(await read()).toEqual(value);
  expect(await events()).toEqual([]);
}

/** Each element is a big enough target for a finger (WCAG 2.5.8). */
async function expectTouchTargets(targets: Locator): Promise<void> {
  const boxes = await targets.evaluateAll((els) =>
    els.map((el) => {
      const { width, height } = el.getBoundingClientRect();
      return { id: (el as HTMLElement).dataset['testid'] ?? el.textContent, width, height };
    }),
  );
  expect(boxes.length).toBeGreaterThan(0);
  for (const box of boxes) {
    expect(box.width, `width of ${box.id}`).toBeGreaterThanOrEqual(24);
    expect(box.height, `height of ${box.id}`).toBeGreaterThanOrEqual(24);
  }
}

/** The properties the hover and pressed rules change. */
const lift = (part: Locator) =>
  part.evaluate((el) => {
    const { boxShadow, translate } = getComputedStyle(el);
    return `${boxShadow} | ${translate}`;
  });

async function expectNoStuckLift(page: Page, host: string, part: string): Promise<void> {
  const surface = page.getByTestId(part);
  await waitForMotionIdle(page.locator('body'));
  const rest = await lift(surface);
  const state = await page.getByTestId(host).getAttribute('aria-checked');
  await page.getByTestId(host).tap();
  await expect(page.getByTestId(host)).not.toHaveAttribute('aria-checked', state ?? '');
  await waitForMotionIdle(page.locator('body'));
  await expect.poll(() => lift(surface)).toBe(rest);
}

async function openFixture(page: Page, name: string): Promise<void> {
  await setMotion(page, 'reduced');
  await page.goto(`/pages/${name}.html`);
}

test.describe('bb-switch on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, 'switch');
  });

  const taps: TapCase[] = [
    {
      what: 'the track',
      target: byId('plain__track'),
      host: 'plain',
      attribute: 'aria-checked',
      before: 'false',
      after: 'true',
    },
    {
      what: 'the label text',
      target: byId('plain__label'),
      host: 'plain',
      attribute: 'aria-checked',
      before: 'false',
      after: 'true',
    },
    {
      what: 'a <label for> outside it',
      target: byText('Kampanya e-postaları'),
      host: 'label-switch',
      attribute: 'aria-checked',
      before: 'false',
      after: 'true',
    },
  ];
  for (const row of taps) {
    test(`one tap on ${row.what} changes the value once`, async ({ page }) => {
      await expectOneChange(page, row);
    });
  }

  test('a disabled switch ignores a tap', async ({ page }) => {
    const events = await recordEvents(page);
    for (const id of ['off-disabled', 'on-disabled']) {
      await fingerTap(page, page.getByTestId(`${id}__track`));
      await fingerTap(page, page.getByTestId(`${id}__label`));
    }
    await settle(page);
    await expect(page.getByTestId('off-disabled')).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByTestId('on-disabled')).toHaveAttribute('aria-checked', 'true');
    expect(await events()).toEqual([]);
  });

  for (const part of ['plain__track', 'plain__label']) {
    test(`a swipe from ${part} scrolls the page and does not toggle`, async ({ page }) => {
      await expectSwipeScrolls(page, page.getByTestId(part), 'plain');
    });
  }

  test('every switch is at least 24px to the finger', async ({ page }) => {
    await expectTouchTargets(page.locator('bb-switch'));
  });

  test('no hover or pressed look sticks after a tap', async ({ page }) => {
    await expectNoStuckLift(page, 'plain', 'plain__track');
  });

  test('the page does not scroll sideways', async ({ page }) => {
    await expectNoSidewaysScroll(page);
  });
});

test.describe('bb-checkbox on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, 'checkbox');
  });

  const taps: TapCase[] = [
    {
      what: 'the box',
      target: byId('plain__box'),
      host: 'plain',
      attribute: 'aria-checked',
      before: 'false',
      after: 'true',
    },
    {
      what: 'the label text',
      target: byId('plain__label'),
      host: 'plain',
      attribute: 'aria-checked',
      before: 'false',
      after: 'true',
    },
    {
      what: 'the description',
      target: byText('Ayda bir e-posta'),
      host: 'with-description',
      attribute: 'aria-checked',
      before: 'false',
      after: 'true',
    },
    {
      what: 'a <label for> outside it',
      target: byText('Kampanya e-postaları'),
      host: 'label-checkbox',
      attribute: 'aria-checked',
      before: 'false',
      after: 'true',
    },
  ];
  for (const row of taps) {
    test(`one tap on ${row.what} changes the value once`, async ({ page }) => {
      await expectOneChange(page, row);
    });
  }

  test('a disabled checkbox ignores a tap', async ({ page }) => {
    // iOS gives a tap on something that takes none to a neighbor close by: keep them apart.
    await page.addStyleTag({ content: 'bb-checkbox { margin: 40px }' });
    const events = await recordEvents(page);
    for (const id of ['disabled', 'checked-disabled']) {
      await fingerTap(page, page.getByTestId(`${id}__box`));
      await fingerTap(page, page.getByTestId(`${id}__label`));
    }
    await settle(page);
    await expect(page.getByTestId('disabled')).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByTestId('checked-disabled')).toHaveAttribute('aria-checked', 'true');
    expect(await events()).toEqual([]);
  });

  for (const part of ['plain__box', 'plain__label']) {
    test(`a swipe from ${part} scrolls the page and does not toggle`, async ({ page }) => {
      await expectSwipeScrolls(page, page.getByTestId(part), 'plain');
    });
  }

  test('every checkbox is at least 24px to the finger', async ({ page }) => {
    await expectTouchTargets(page.locator('bb-checkbox'));
  });

  test('no hover or pressed look sticks after a tap', async ({ page }) => {
    await expectNoStuckLift(page, 'plain', 'plain__box');
  });

  test('the page does not scroll sideways', async ({ page }) => {
    await expectNoSidewaysScroll(page);
  });
});

test.describe('bb-radio-group on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, 'radio');
  });

  const taps: TapCase[] = [
    {
      what: 'the circle',
      target: byId('channel-mail__control'),
      host: 'channel',
      attribute: 'data-value',
      before: null,
      after: 'mail',
    },
    {
      what: 'the label text',
      target: byId('channel-push__label'),
      host: 'channel',
      attribute: 'data-value',
      before: null,
      after: 'push',
    },
  ];
  for (const row of taps) {
    test(`one tap on ${row.what} changes the value once`, async ({ page }) => {
      await expectOneChange(page, row);
    });
  }

  test('a tap on the selected radio fires nothing', async ({ page }) => {
    const events = await recordEvents(page);
    await page.getByTestId('form-channel-sms').tap();
    await settle(page);
    await expect(page.getByTestId('form-channel')).toHaveAttribute('data-value', 'sms');
    expect(await events()).toEqual([]);
  });

  test('a disabled radio or group ignores a tap', async ({ page }) => {
    const events = await recordEvents(page);
    await fingerTap(page, page.getByTestId('partly-transfer__control'));
    await fingerTap(page, page.getByTestId('partly-transfer__label'));
    await fingerTap(page, page.getByTestId('group-cargo__control'));
    await fingerTap(page, page.getByTestId('group-cargo__label'));
    await settle(page);
    await expect(page.getByTestId('partly-transfer')).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByTestId('partly-disabled')).not.toHaveAttribute('data-value');
    await expect(page.getByTestId('group-disabled')).toHaveAttribute('data-value', 'card');
    expect(await events()).toEqual([]);
  });

  for (const part of ['channel-mail__control', 'channel-mail__label']) {
    test(`a swipe from ${part} scrolls the page and does not select`, async ({ page }) => {
      await expectSwipeScrolls(page, page.getByTestId(part), 'channel');
    });
  }

  test('every radio is at least 24px to the finger', async ({ page }) => {
    await expectTouchTargets(page.locator('bb-radio'));
  });

  test('no hover or pressed look sticks after a tap', async ({ page }) => {
    await expectNoStuckLift(page, 'channel-sms', 'channel-sms__control');
  });

  test('the page does not scroll sideways', async ({ page }) => {
    await expectNoSidewaysScroll(page);
  });
});

/** Every control lies within the screen's width and keeps its segments and labels inside. */
async function expectSegmentedFits(page: Page): Promise<void> {
  const spills = await page.locator('bb-segmented').evaluateAll((groups) =>
    groups.flatMap((group) => {
      const outer = group.getBoundingClientRect();
      const found: string[] = [];
      const id = (group as HTMLElement).dataset['testid'];
      if (outer.left < -0.5 || outer.right > document.documentElement.clientWidth + 0.5)
        found.push(`${id} leaves the screen`);
      for (const segment of group.querySelectorAll<HTMLElement>('bb-segment')) {
        const box = segment.getBoundingClientRect();
        if (box.left < outer.left - 0.5 || box.right > outer.right + 0.5)
          found.push(`${segment.dataset['testid']} spills out of ${id}`);
      }
      return found;
    }),
  );
  expect(spills).toEqual([]);
}

test.describe('bb-segmented on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, 'segmented');
  });

  test('one tap on a segment label changes the value once', async ({ page }) => {
    await expectOneChange(page, {
      what: 'a label',
      target: byId('seg-month__segment-label'),
      host: 'seg-default',
      attribute: 'data-value',
      before: 'week',
      after: 'month',
    });
  });

  test('one tap on the padding of a segment changes the value once', async ({ page }) => {
    const events = await recordEvents(page);
    await page.getByTestId('seg-year').tap({ position: { x: 3, y: 3 } });
    await expect(page.getByTestId('seg-default')).toHaveAttribute('data-value', 'year');
    await settle(page);
    expect(await events()).toEqual(['input:seg-default', 'change:seg-default']);
  });

  test('a tap on the selected segment fires nothing', async ({ page }) => {
    const events = await recordEvents(page);
    await page.getByTestId('seg-week').tap();
    await settle(page);
    await expect(page.getByTestId('seg-default')).toHaveAttribute('data-value', 'week');
    expect(await events()).toEqual([]);
  });

  test('a disabled segment or group ignores a tap', async ({ page }) => {
    const events = await recordEvents(page);
    await fingerTap(page, page.getByTestId('seg-transfer'));
    await fingerTap(page, page.getByTestId('seg-pickup'));
    await settle(page);
    await expect(page.getByTestId('seg-partly')).toHaveAttribute('data-value', 'card');
    await expect(page.getByTestId('seg-group-disabled')).toHaveAttribute('data-value', 'cargo');
    expect(await events()).toEqual([]);
  });

  test('a swipe from a segment scrolls the page and does not select', async ({ page }) => {
    await expectSwipeScrolls(page, page.getByTestId('seg-month'), 'seg-default');
  });

  for (const size of ['sm', 'md', 'lg']) {
    test(`every ${size} segment is at least 24px to the finger`, async ({ page }) => {
      await page.locator('bb-segmented').evaluateAll((groups, value) => {
        for (const group of groups) group.setAttribute('size', value);
      }, size);
      await waitForMotionIdle(page.locator('body'));
      await expectTouchTargets(page.locator('bb-segment'));
    });
  }

  test('fits the screen', async ({ page }) => {
    await expectSegmentedFits(page);
    await expectNoSidewaysScroll(page);
  });

  test('still fits after a label grows', async ({ page }) => {
    await page.getByTestId('seg-grow').tap();
    await expect(page.getByTestId('seg-resize-b')).toContainText('uzun');
    await waitForMotionIdle(page.locator('body'));
    await expectSegmentedFits(page);
    await expectNoSidewaysScroll(page);
  });

  test('a segment that was tapped and left looks untouched', async ({ page }) => {
    const look = () =>
      page.getByTestId('seg-month__segment').evaluate((el) => {
        const { color, backgroundColor, boxShadow, translate } = getComputedStyle(el);
        return `${color} | ${backgroundColor} | ${boxShadow} | ${translate}`;
      });
    const rest = await look();
    await page.getByTestId('seg-month').tap();
    await page.getByTestId('seg-day').tap();
    await expect(page.getByTestId('seg-default')).toHaveAttribute('data-value', 'day');
    await waitForMotionIdle(page.locator('body'));
    await expect.poll(look).toBe(rest);
  });
});
