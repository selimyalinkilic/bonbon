import { expect, test } from '@playwright/test';

/**
 * Browsers without CSS anchor positioning get their position from script. The popup has to show up
 * next to its trigger; it must not travel there from the corner of the page.
 */
const cases = [
  { page: 'tooltip', tag: 'bb-tooltip', testId: 'tip-right' },
  { page: 'tooltip', tag: 'bb-tooltip', testId: 'tip-edge' },
  { page: 'select', tag: 'bb-select', testId: undefined },
  { page: 'combobox', tag: 'bb-combobox', testId: undefined },
];

for (const { page: name, tag, testId } of cases) {
  test(`${testId ?? tag} appears in place without anchor positioning`, async ({ page }) => {
    await page.addInitScript(() => {
      const supports = CSS.supports.bind(CSS);
      CSS.supports = ((...args: [string, string]) =>
        args[0] === 'anchor-name' ? false : supports(...args)) as typeof CSS.supports;
    });
    await page.goto(`/pages/${name}.html`);
    const host = testId ? page.getByTestId(testId) : page.locator(tag).first();
    await expect(host).toHaveAttribute('data-anchor', 'js');

    const travel = await host.evaluate(async (el) => {
      const popup = el.shadowRoot!.querySelector<HTMLElement>('[popover]')!;
      if (el.localName === 'bb-tooltip') el.setAttribute('open', '');
      else
        el.shadowRoot!.querySelector<HTMLElement>('[part~="trigger"], [part~="toggle"]')!.click();
      const seen: { x: number; y: number }[] = [];
      const end = performance.now() + 700;
      while (performance.now() < end) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        if (getComputedStyle(popup).visibility !== 'visible') continue;
        // The centre: the entrance also scales the popup, which moves its edges.
        const box = popup.getBoundingClientRect();
        seen.push({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
      }
      const last = seen.at(-1);
      if (!last) return Number.NaN;
      return Math.max(...seen.map((p) => Math.hypot(p.x - last.x, p.y - last.y)));
    });
    // The entrance itself moves a few pixels.
    expect(travel).toBeLessThan(16);
  });
}
