/** Unit tests for bb-navbar. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbNavbar } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbNavbar> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-navbar')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-navbar', () => {
  it('says when the folded links are shown and hidden', async () => {
    const el = await fixture('<bb-navbar><a href="#a">A</a></bb-navbar>');
    const seen: string[] = [];
    for (const type of ['bb-open', 'bb-close']) el.addEventListener(type, () => seen.push(type));
    el.open = true;
    await el.updateComplete;
    el.querySelector('a')!.click();
    await el.updateComplete;
    expect(seen).toEqual(['bb-open', 'bb-close']);
  });
});
