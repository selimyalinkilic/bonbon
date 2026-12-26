/** E2E tests for `@bonbon-ui/charts` on the playground fixture page `/pages/charts.html`. */
import { test, type Page } from '@playwright/test';

import { chart, expect, setMotion } from '../../packages/testing/src/main.js';

/** Sizes of the bars as they are painted, without the patterns. */
const bars = (page: Page, id: string) =>
  page
    .getByTestId(id)
    .locator('.bar:not(.over):not(.swatch *)')
    .evaluateAll((all) =>
      all.map((one) => {
        const { x, y, width, height } = (one as SVGGraphicsElement).getBBox();
        return { x, y, width, height };
      }),
    );

test.describe('charts', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/charts.html');
    await expect(page.getByTestId('bars').locator('.picture')).toBeVisible();
  });

  test('bars are as high as their numbers, and a gap stays empty', async ({ page }) => {
    // Eight cells, one of them without a number.
    const all = await bars(page, 'bars');
    expect(all).toHaveLength(7);
    // Each foot goes 14px through the line of zero, where it is cut.
    const [monday, , tuesday] = all;
    expect((tuesday!.height - 14) / (monday!.height - 14)).toBeCloseTo(148 / 120, 1);
  });

  test('the readout follows the pointer and goes with it', async ({ page }) => {
    const { plot, tip } = chart(page, 'bars');
    const box = (await plot.boundingBox())!;
    await page.mouse.move(box.x + box.width - 30, box.y + 100);
    await expect(tip).toContainText('Thu');
    await expect(tip).toContainText('171');
    await expect(tip).toContainText('Tea');
    const at = (await tip.boundingBox())!;
    expect(at.x).toBeGreaterThanOrEqual(box.x - 1);
    expect(at.x + at.width).toBeLessThanOrEqual(box.x + box.width + 1);
    await page.mouse.move(box.x - 5, box.y - 40);
    await expect(tip).toHaveCount(0);
  });

  test('the keyboard goes from label to label, read aloud', async ({ page }) => {
    const { points, tip } = chart(page, 'bars');
    await points.focus();
    await expect(points).toHaveAccessibleName('Drinks');
    await expect(points).toHaveAttribute('aria-valuetext', 'Mon: Coffee 120, Tea 54');
    await page.keyboard.press('ArrowRight');
    await expect(points).toHaveAttribute('aria-valuetext', 'Tue: Coffee 148, Tea No value');
    await expect(tip).toContainText('Tue');
    await page.keyboard.press('End');
    await expect(tip).toContainText('Thu');
    await page.keyboard.press('Escape');
    await expect(tip).toHaveCount(0);
  });

  test('the legend switches series off, but never the last one', async ({ page }) => {
    const { legend, host } = chart(page, 'bars');
    const names = await host.evaluateHandle((el) => {
      const seen: string[] = [];
      el.addEventListener('bb-toggle', (event) =>
        seen.push(JSON.stringify((event as CustomEvent).detail)),
      );
      return seen;
    });
    const coffee = legend.getByRole('button', { name: 'Coffee' });
    await coffee.click();
    await expect(coffee).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => (await bars(page, 'bars')).length).toBe(3);
    await legend.getByRole('button', { name: 'Tea' }).click();
    expect(await bars(page, 'bars')).toHaveLength(3);
    await coffee.click();
    await expect.poll(async () => (await bars(page, 'bars')).length).toBe(7);
    expect(await names.jsonValue()).toEqual([
      '{"name":"Coffee","shown":false}',
      '{"name":"Coffee","shown":true}',
    ]);
  });

  test('the button turns the chart into its table and back', async ({ page }) => {
    const { toggle, plot, table } = chart(page, 'bars');
    // Screen readers have the table all the time.
    await expect(page.getByRole('cell', { name: '148' }).first()).toBeAttached();
    await toggle.click();
    await expect(plot).toBeHidden();
    expect((await table.boundingBox())!.height).toBeGreaterThan(100);
    await toggle.click();
    await expect(plot).toBeVisible();
    await expect(page.getByTestId('bars').locator('.bar').first()).toBeVisible();
  });

  test('the table on the page is read again when it changes', async ({ page }) => {
    await page
      .getByTestId('bars')
      .locator('td')
      .nth(1)
      .evaluate((cell) => (cell.textContent = '900'));
    await expect(
      page.getByTestId('bars').locator('.tick').filter({ hasText: '1,000' }),
    ).toHaveCount(1);
  });

  test('a line with a gap, a target and values', async ({ page }) => {
    const lines = page.getByTestId('lines');
    // Tea has no number on Tuesday: two pieces.
    const tea = await lines.locator('.picture .line').nth(1).getAttribute('d');
    expect(tea!.match(/M/g)).toHaveLength(2);
    await expect(lines.locator('.goal')).toHaveText('Target 100');
    await expect(lines.locator('.value')).toHaveText(['171', '61']);
  });

  test('the point that is looked at grows where it is', async ({ page }) => {
    const { plot, points } = chart(page, 'lines');
    await plot.scrollIntoViewIfNeeded();
    const middles = () =>
      page
        .getByTestId('lines')
        .locator('.picture .mark')
        .evaluateAll((all) =>
          all.map((one) => {
            const { x, y, width, height } = one.getBoundingClientRect();
            const { fill } = getComputedStyle(one);
            return { x: Math.round(x + width / 2), y: Math.round(y + height / 2), width, fill };
          }),
        );
    const before = await middles();
    await points.focus();
    await page.keyboard.press('End');
    await page.waitForTimeout(300);
    const after = await middles();
    const rest = (all: typeof before) => all.map(({ x, fill }) => ({ x, fill }));
    expect(rest(after)).toEqual(rest(before));
    expect(after.some(({ width }, i) => width > before[i]!.width * 1.3)).toBe(true);
  });

  test('the donut: shares, and the part under the pointer in the middle', async ({ page }) => {
    const { plot, center, legend, points } = chart(page, 'donut');
    await expect(center).toHaveText(/100\s*Total/);
    await expect(legend.getByRole('listitem')).toHaveText([/Card60\s*60%/, /Cash/, /Voucher/]);
    await plot.scrollIntoViewIfNeeded();
    const box = (await plot.boundingBox())!;
    // Three o'clock is a quarter: still the first part, which has 60 percent.
    await page.mouse.move(box.x + box.width - 25, box.y + box.height / 2);
    await expect(center).toHaveText(/60\s*Card/);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(center).toHaveText(/100\s*Total/);
    await points.focus();
    await page.keyboard.press('ArrowRight');
    await expect(points).toHaveAttribute('aria-valuetext', 'Cash: 30, 30%');
  });

  test('data from a script, lying, in money, right to left', async ({ page }) => {
    const data = page.getByTestId('data');
    await expect(data).toContainText('There is nothing to show yet.');
    await data.evaluate((el) =>
      Object.assign(el, {
        currency: 'USD',
        labels: ['Rent', 'Refund'],
        series: [{ name: 'Costs', values: [1200, -300] }],
      }),
    );
    await expect(data.locator('.value')).toHaveText(['$1,200', '-$300']);
    const [rent, refund] = await bars(page, 'data');
    expect(rent!.x).toBeGreaterThan(refund!.x);
    await data.evaluate((el) => (el.dir = 'rtl'));
    await data.evaluate((el) => (el as unknown as { requestUpdate(): void }).requestUpdate());
    await expect.poll(async () => (await bars(page, 'data'))[0]!.x < 200).toBe(true);
    const [right, left] = await bars(page, 'data');
    expect(left!.x).toBeGreaterThan(right!.x);
  });

  test('a sparkline says where it goes', async ({ page }) => {
    await expect(page.getByRole('img', { name: 'From 3 to 8, lowest 2, highest 8' })).toBeVisible();
  });

  test('marks wait until they are seen', async ({ page }) => {
    await page.evaluate(() => {
      const far = document.createElement('bb-bar-chart');
      far.id = 'far';
      Object.assign(far, { labels: ['A'], series: [{ name: 'B', values: [1] }] });
      far.style.marginBlockStart = '3000px';
      document.querySelector('main')!.append(far);
    });
    const far = page.locator('#far');
    await expect(far.locator('.picture')).toBeAttached();
    await expect(far).not.toHaveAttribute('data-seen');
    await far.scrollIntoViewIfNeeded();
    await expect(far).toHaveAttribute('data-seen');
  });

  for (const width of [320, 390])
    test(`nothing is wider than ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      const { plot } = chart(page, 'lines');
      await expect.poll(async () => (await plot.boundingBox())!.width).toBeLessThan(width);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0);
    });
});
