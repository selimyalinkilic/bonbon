/** Package-wide: importing the bundle leaves computed styles, adopted sheets and head unchanged. */
import { expect, test } from '@playwright/test';

import { checkLeak } from '../../../tools/standards/lib/index.ts';
import { modeOf } from '../global/support.ts';

test('importing every module leaks no global style or head change', async ({ page }, info) => {
  test.skip(modeOf(info) !== 'default', 'default projects only');
  await page.goto('/fixtures/pages/leak/index.html');
  const r = await checkLeak(page, '/dist/cdn/bonbon.js');
  expect(r.failures).toEqual([]);
});
