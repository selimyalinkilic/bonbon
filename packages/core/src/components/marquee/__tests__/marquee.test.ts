/** Unit tests for bb-marquee. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbMarquee } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbMarquee> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-marquee')!;
  await settled(el);
  return el;
}
async function settled(el: BbMarquee): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-marquee', () => {
  it('stands still under reduced motion', async () => {
    const el = await fixture('<bb-marquee><span>A</span></bb-marquee>');
    expect([el.dataset['state'], el.shadowRoot!.querySelector('button')]).toEqual(['off', null]);
  });
});
