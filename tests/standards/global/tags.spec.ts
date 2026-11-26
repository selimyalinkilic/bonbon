/** Package-wide: every tag in the manifest renders its gate page with no page or console errors. */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import type { Cem } from '../../../tools/standards/cem-to-html-validate.ts';
import { tagsOf } from '../../../tools/standards/pages.ts';
import { modeOf, openGate } from './support.ts';

const coreDist = resolve(import.meta.dirname, '..', '..', '..', 'packages/core/dist');
const cem = JSON.parse(readFileSync(join(coreDist, 'custom-elements.json'), 'utf8')) as Cem;

for (const tag of tagsOf(cem)) {
  test(`${tag} gate page loads without page or console errors`, async ({ page }, info) => {
    test.skip(modeOf(info) !== 'default', 'default projects only');
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    await openGate(page, tag);
    expect(errors).toEqual([]);
  });
}
