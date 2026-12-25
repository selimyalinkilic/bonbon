/** Server render of bb-menu and bb-menu-item (Declarative Shadow DOM) in Node; see select.ssr.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assertDsd, renderComponent } from './harness.ts';

test('bb-menu renders Declarative Shadow DOM with its trigger, menu and items', async (t) => {
  const result = await renderComponent('menu', {
    content: `<button slot="trigger">File</button><bb-menu-item value="copy">Copy</bb-menu-item><bb-menu-item type="checkbox" checked>Grid</bb-menu-item>`,
  });
  assertDsd(result);
  assert.match(result.html, /part="anchor"/);
  assert.match(result.html, /part="menu"/);
  assert.match(result.html, /data-state="checked"/);
  t.assert.snapshot(result.html);
});
