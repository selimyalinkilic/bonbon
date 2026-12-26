/** The elements on a server, where there is no document. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html, type TemplateResult } from 'lit';

import '../src/index.js';

const markup = (template: TemplateResult) => collectResult(render(template));

it('shows the numbers as a table until the script is there', async () => {
  const chart = await markup(
    html`<bb-bar-chart
      label="Cups"
      labels='["Mon","Tue"]'
      series='[{"name":"Cups","values":[120,null]}]'
    ></bb-bar-chart>`,
  );
  assert.match(chart, /shadowrootmode="open"/);
  assert.match(chart, />120</);
  assert.match(chart, /No value/);
  assert.doesNotMatch(chart, /<input/);
});

it('draws the sparkline already', async () => {
  const line = await markup(html`<bb-sparkline values="3, 5, 2"></bb-sparkline>`);
  assert.match(line, /From 3 to 2, lowest 2, highest 5/);
  assert.match(line, /class="line"/);
});
