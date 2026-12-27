/** Server render of bb-audio (Declarative Shadow DOM) in Node; see input.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-audio renders Declarative Shadow DOM and leaves the native controls', async (t) => {
  const result = await renderComponent('audio', {
    attrs: { heading: 'Music box' },
    content: '<audio controls src="/tune.flac"></audio>',
  });
  assertDsd(result);
  assert.match(result.html, /<audio controls/);
  t.assert.snapshot(result.html);
});
