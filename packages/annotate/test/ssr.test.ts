/** The element on a server, where there is no document. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

import '../src/index.js';

it('shows the picture and the tools until the script is there', async () => {
  const markup = await collectResult(
    render(html`<bb-annotate tools="arrow hide"><img src="/lake.jpg" alt="Lake" /></bb-annotate>`),
  );
  assert.match(markup, /shadowrootmode="open"/);
  assert.match(markup, /<img src="\/lake.jpg" alt="Lake"/);
  assert.match(markup, /aria-label="Mark up the picture"/);
  assert.match(markup, /value="hide"/);
  assert.doesNotMatch(markup, /value="circle"|part="drawing"/);
});
