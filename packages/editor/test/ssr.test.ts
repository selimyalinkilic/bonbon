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

it('the viewer writes tables and pictures', async () => {
  const cell = (type: string, text: string, attrs = {}) => ({
    type,
    attrs,
    content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
  });
  const markup = plain(
    await collectResult(
      render(
        html`<bb-rich-text
          value=${JSON.stringify({
            type: 'doc',
            content: [
              { type: 'image', attrs: { src: 'https://a.b/c.png', alt: '" onload="x' } },
              {
                type: 'table',
                content: [
                  { type: 'table_row', content: [cell('table_header', 'Day', { colspan: 2 })] },
                  {
                    type: 'table_row',
                    content: [cell('table_cell', '1'), cell('table_cell', '2')],
                  },
                ],
              },
            ],
          })}
        ></bb-rich-text>`,
      ),
    ),
  );
  assert.match(markup, /<img\s+src="https:\/\/a\.b\/c\.png"\s+alt="&quot; onload=&quot;x"/);
  assert.match(markup, /<th\s+colspan="2"\s*>\s*<p>Day<\/p>/);
  assert.match(markup, /<td\s*>\s*<p>2<\/p>/);
});

it('the editor renders its label and toolbar', async () => {
  const markup = plain(
    await collectResult(render(html`<bb-editor label="Message" value=${value}></bb-editor>`)),
  );
  assert.match(markup, />Message</);
  assert.match(markup, /data-tool="strong"/);
});
