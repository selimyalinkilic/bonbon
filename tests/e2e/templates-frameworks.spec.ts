/** The templates that are written for a framework: they do what the HTML of the docs does. */
import { existsSync, readdirSync } from 'node:fs';

import { expect, test } from '@playwright/test';

import { flows } from '../shared/templates.ts';

const folder = 'apps/docs/src/templates';

for (const kind of ['react', 'vue', 'svelte', 'angular', 'solid'].filter((one) =>
  existsSync(`${folder}/${one}`),
))
  for (const file of readdirSync(`${folder}/${kind}`)) {
    const name = file.replace(/\.\w+$/, '');
    const { title, run } = flows[name]!;
    test(`${name}, ${kind}: ${title}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (one) => {
        // WebKit warns about modules that are loaded early when the machine is slow.
        if (one.text().includes('preloaded using link preload')) return;
        if (['error', 'warning'].includes(one.type())) errors.push(one.text());
      });
      await run(page, `/pages/templates.html?name=${name}&kind=${kind}`);
      expect(errors).toEqual([]);
    });
  }
