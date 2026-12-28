/**
 * axe-core scan of every playground component page, light and dark theme, against the WCAG 2.2
 * A/AA rule set. Complements the ARIA snapshot and keyboard checks in the per-component specs.
 * The icon page is added together with the icon playground page.
 */
import AxeBuilder from '@axe-core/playwright';
import { test } from '@playwright/test';

import { expect, setMotion, setTheme } from '../../packages/testing/src/main.js';

const pages = [
  'button',
  'loading-dots',
  'switch',
  'checkbox',
  'radio',
  'accordion',
  'card',
  'badge',
  'input',
  'textarea',
  'slider',
  'number-field',
  'combobox',
  'file-drop',
  'editor',
  'video',
  'cropper',
  'annotate',
  'hotspots',
  'form-builder',
  'charts',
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
  'segmented',
  'tabs',
  'tooltip',
  'select',
  'progress',
  'theme-toggle',
  'dialog',
  'lightbox',
  'drawer',
  'menu',
  'popover',
  'toast',
] as const;
const themes = ['light', 'dark'] as const;
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const name of pages) {
  for (const theme of themes) {
    test(`axe: ${name} (${theme}) has no WCAG 2.2 AA violations`, async ({ page }) => {
      await setMotion(page, 'reduced');
      await setTheme(page, theme);
      await page.goto(`/pages/${name}.html`);
      await page.evaluate(() => document.fonts.ready);
      // The short fades of reduced motion: a color measured half way through is not the real one.
      await page.evaluate(() =>
        Promise.allSettled(
          document
            .getAnimations()
            .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime))
            .map((a) => a.finished),
        ).then(() => undefined),
      );
      const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
      const summary = violations.map(
        (v) =>
          `${v.id} (${v.impact ?? 'n/a'}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
      );
      expect(summary).toEqual([]);
    });
  }
}
