/** Server render of bb-code (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-code renders Declarative Shadow DOM', async (t) => {
  const result = await renderComponent('code', {
    attrs: { syntax: 'js', value: 'const cups = 2;' },
    content: '',
  });
  assertDsd(result);
  assert.match(result.html, /<span class="keyword">(?:<!--[^>]*-->)?const/);
  t.assert.snapshot(result.html);
});
