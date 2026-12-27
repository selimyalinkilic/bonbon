/** The elements on a server, where there is no document. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

import '../src/index.js';

const value = JSON.stringify({
  title: 'Sign <up>',
  fields: [
    { name: 'mail', type: 'email', label: 'Your email', required: true },
    { name: 'size', type: 'radio', label: 'Size', options: ['S', 'M'] },
  ],
});

it('the form is there before the script is', async () => {
  const markup = await collectResult(render(html`<bb-form-view value=${value}></bb-form-view>`));
  assert.match(markup, /Sign &lt;up&gt;/);
  assert.match(markup, /<bb-input[^>]*label="Your email \*"/);
  assert.match(markup, /<bb-radio[^>]*value="M"/);
});

it('so is the builder', async () => {
  const markup = await collectResult(
    render(html`<bb-form-builder value=${value}></bb-form-builder>`),
  );
  assert.match(markup, /aria-label="Edit Your email, Email"/);
  assert.match(markup, /data-type="checks"/);
});
