/** Both elements on a server, where there is no document. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

import '../src/index.js';

const value = JSON.stringify({
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'a <b> ' },
        {
          type: 'text',
          text: 'link',
          marks: [{ type: 'link', attrs: { href: 'https://a.b/?q="x' } }],
        },
      ],
    },
  ],
});
const plain = (markup: string) => markup.replace(/<!--.*?-->/g, '');

it('the viewer writes the text and escapes it', async () => {
  const markup = plain(
    await collectResult(render(html`<bb-rich-text value=${value}></bb-rich-text>`)),
  );
  assert.match(markup, /shadowrootmode="open"/);
  assert.match(markup, /a &lt;b&gt; <a\s+href="https:\/\/a\.b\/\?q=&quot;x"/);
});

it('the editor renders its label and toolbar', async () => {
  const markup = plain(
    await collectResult(render(html`<bb-editor label="Message" value=${value}></bb-editor>`)),
  );
  assert.match(markup, />Message</);
  assert.match(markup, /data-tool="strong"/);
});
