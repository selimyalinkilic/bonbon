/** Package-wide: every tag renders with 0 CSP / Trusted Types violations, client and SSR. */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import type { Cem } from '../../../tools/standards/cem-to-html-validate.ts';
import { cspViolations } from '../../../tools/standards/lib/index.ts';
import { tagsOf } from '../../../tools/standards/pages.ts';
import { modeOf } from '../global/support.ts';

const coreDist = resolve(import.meta.dirname, '..', '..', '..', 'packages/core/dist');
const cem = JSON.parse(readFileSync(join(coreDist, 'custom-elements.json'), 'utf8')) as Cem;

for (const tag of tagsOf(cem)) {
  test(`${tag}: no CSP or Trusted Types violations (client and SSR)`, async ({ page }, info) => {
    test.skip(modeOf(info) !== 'default', 'default projects only');
    const client = await cspViolations(page, `/csp-client/__page/${tag}.html`);
    const ssr = await cspViolations(page, `/csp-ssr/__ssr/${tag}.html`);
    expect([
      ...client.failures.map((f) => `client: ${f}`),
      ...ssr.failures.map((f) => `ssr: ${f}`),
    ]).toEqual([]);
  });
}
