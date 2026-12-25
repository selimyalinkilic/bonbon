/**
 * State marks that swap (the switch cross and check, the checkbox check and minus) never show
 * together: the old one is gone before the new one starts to draw.
 */
import { expect, test } from '@playwright/test';

const cases = [
  { page: 'switch', id: 'plain', marks: ['.icon-on', '.icon-off'], prop: 'checked' },
  { page: 'checkbox', id: 'all', marks: ['.check', '.minus'], prop: 'indeterminate' },
];

for (const { page: name, id, marks, prop } of cases) {
  for (const motion of ['mechanical', 'soft', 'calm']) {
    test(`${name}: the marks do not overlap (${motion})`, async ({ page }) => {
      await page.goto(`/pages/${name}.html`);
      const overlaps = await page.getByTestId(id).evaluate(
        async (el, options) => {
          const host = el as HTMLElement &
            Record<string, unknown> & { updateComplete: Promise<void> };
          const frame = () => new Promise((done) => requestAnimationFrame(done));
          document.documentElement.dataset['motion'] = options.motion;
          if (options.prop === 'indeterminate') host['checked'] = true;
          await host.updateComplete;
          await frame();
          const animations = () =>
            [...host.shadowRoot!.querySelectorAll('*')].flatMap((node) => node.getAnimations());
          animations().forEach((animation) => animation.finish());
          const shown = (selector: string) => {
            const node = host.shadowRoot!.querySelector(selector)!;
            const path = node.matches('path') ? node : node.querySelector('path')!;
            const style = getComputedStyle(path);
            const opacity = Number(getComputedStyle(node).opacity) * Number(style.opacity);
            const width = style.scale === 'none' ? 1 : parseFloat(style.scale);
            return opacity > 0.02 && width > 0.02 && parseFloat(style.strokeDashoffset) < 0.999;
          };
          const found: string[] = [];
          for (const direction of [1, 2]) {
            host[options.prop] = !host[options.prop];
            await host.updateComplete;
            await frame();
            const running = animations();
            running.forEach((animation) => animation.pause());
            const end = Math.max(
              ...running.map((a) => Number(a.effect!.getComputedTiming().endTime)),
            );
            for (let time = 0; time < end; time += 10) {
              running.forEach((animation) => (animation.currentTime = time));
              if (options.marks.every(shown)) found.push(`change ${direction} at ${time} ms`);
            }
            running.forEach((animation) => animation.finish());
            await frame();
            if (options.marks.filter(shown).length !== 1)
              found.push(`change ${direction}: not one`);
          }
          return found;
        },
        { marks, prop, motion },
      );
      expect(overlaps).toEqual([]);
    });
  }
}
