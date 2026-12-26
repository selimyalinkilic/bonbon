/** Unit tests for bb-list. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbList } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbList> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-list')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-list', () => {
  it('is a button for a link that cannot be used', async () => {
    const el = await fixture(
      '<bb-list><bb-list-item href="#a" disabled>A</bb-list-item></bb-list>',
    );
    const row = el.querySelector('bb-list-item')!.shadowRoot!.querySelector('[part="row"]')!;
    expect(row.localName).toBe('button');
  });
});
