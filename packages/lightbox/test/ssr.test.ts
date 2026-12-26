/** The element on a server, where there is no document. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

import '../src/index.js';

it('renders closed, and its links stay links', async () => {
  const markup = await collectResult(
    render(
      html`<bb-lightbox label="Photos" autoplay thumbnails fullscreen
        ><a href="/lake.svg"><img src="/lake.svg" alt="The lake" /></a
      ></bb-lightbox>`,
    ),
  );
  assert.match(markup, /shadowrootmode="open"/);
  assert.match(markup, /data-state="closed"/);
  assert.match(markup, /<a href="\/lake.svg">/);
  assert.doesNotMatch(markup, /<dialog[^>]* open/);
});
