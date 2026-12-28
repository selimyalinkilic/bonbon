/** The elements on a server, where there is no document. */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';

import '../src/index.js';

it('puts the points in their place before the script is there', async () => {
  const markup = await collectResult(
    render(
      html`<bb-hotspots label="The room"
        ><img src="/room.jpg" alt="Room" /><bb-hotspot x="27.5" y="140" label="Lamp"
          >$48</bb-hotspot
        ></bb-hotspots
      >`,
    ),
  );
  assert.match(markup, /shadowrootmode="open"/);
  assert.match(markup, /role="group"\s+aria-label="The room"/);
  assert.match(markup, /--_left:27.5%;--_top:100%/);
  assert.match(markup, /class="name">(<!--.*?-->)?Lamp/);
  assert.match(markup, /aria-expanded="false"/);
  assert.doesNotMatch(markup, /role="status"/);
});
