/** Server render of bb-timeline (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-timeline renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('timeline', {
    attrs: { label: 'Order' },
    content:
      '<bb-timeline-item time="Monday, 09:12" heading="Order placed">Two cups and a bag of beans.</bb-timeline-item><bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current">The courier has your parcel.</bb-timeline-item><bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>',
  });
  assertDsd(result);
  assert.match(result.html, /part="base"/);
  t.assert.snapshot(result.html);
});
