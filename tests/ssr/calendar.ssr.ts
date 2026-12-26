/** Server render of bb-calendar (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-calendar renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('calendar', { attrs: { value: '2026-12-17' }, content: '' });
  assertDsd(result);
  assert.match(result.html, /data-day="2026-12-17"/);
  t.assert.snapshot(result.html);
});
