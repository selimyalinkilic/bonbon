/** The focus ring and the hard shadow in one color: where they touch, they are one dark blot. */
import { expect, test } from '@playwright/test';

import { setMotion } from '../../packages/testing/src/main.js';

for (const name of [
  'button',
  'theme-toggle',
  'table',
  'calendar',
  'sidebar',
  'tree',
  'carousel',
  'pagination',
])
  test(`${name}: the ring does not run into the shadow`, async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto(`/pages/${name}.html`);
    let rings = 0;
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const found = await page.evaluate(async () => {
        const all: Element[] = [];
        const walk = (root: Document | ShadowRoot) => {
          for (const el of root.querySelectorAll('*')) {
            all.push(el);
            if (el.shadowRoot) walk(el.shadowRoot);
          }
        };
        walk(document);
        const ringed = all.filter((el) => {
          const { outlineStyle, outlineOffset } = getComputedStyle(el);
          // A ring that lies on the border (offset 0) covers the shadow as a whole.
          return outlineStyle !== 'none' && parseFloat(outlineOffset) > 0;
        });
        await Promise.all(
          ringed.flatMap((el) => el.getAnimations().map((one) => one.finished.catch(() => null))),
        );
        return ringed.map((el) => {
          const { outlineOffset, boxShadow } = getComputedStyle(el);
          const depth = Math.max(
            0,
            ...[...boxShadow.matchAll(/ (-?[\d.]+)px (-?[\d.]+)px/g)].flatMap(([, x, y]) => [
              Number(x),
              Number(y),
            ]),
          );
          return {
            el: `${el.localName} ${el.getAttribute('part')}`,
            gap: parseFloat(outlineOffset) - depth,
          };
        });
      });
      rings += found.length;
      expect(found.filter(({ gap }) => gap <= 0)).toEqual([]);
    }
    expect(rings).toBeGreaterThan(0);
  });
