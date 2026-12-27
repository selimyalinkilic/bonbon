/** Server render of bb-board (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-board renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('board', {
    attrs: { label: 'Roastery' },
    content:
      '<bb-board-column heading="To do"><div>Order beans</div></bb-board-column><bb-board-column heading="Done"></bb-board-column>',
  });
  assertDsd(result);
  assert.match(result.html, /aria-label="Roastery"/);
  t.assert.snapshot(result.html);
});
