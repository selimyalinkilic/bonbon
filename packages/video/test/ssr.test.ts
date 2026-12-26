/** The element on a server, where there is no document. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

import '../src/index.js';

it('leaves the controls to the browser until the script is there', async () => {
  const markup = await collectResult(
    render(
      html`<bb-video label="Lake" speed pip><video src="/lake.webm" controls></video></bb-video>`,
    ),
  );
  assert.match(markup, /shadowrootmode="open"/);
  assert.match(markup, /<video src="\/lake.webm" controls>/);
  assert.match(markup, /aria-label="Lake"/);
  assert.doesNotMatch(markup, /<button/);
});
