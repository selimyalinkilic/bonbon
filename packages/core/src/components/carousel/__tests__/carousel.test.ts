/** Unit tests for bb-carousel. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbCarousel } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbCarousel> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-carousel')!;
  await settled(el);
  return el;
}
async function settled(el: BbCarousel): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-carousel', () => {
  it('names its slides and keeps a role of their own', async () => {
    const el = await fixture(
      '<bb-carousel><p>A</p><a role="link" aria-label="B">B</a></bb-carousel>',
    );
    expect([...el.children].map((slide) => slide.getAttribute('aria-label'))).toEqual([
      '1 / 2',
      'B',
    ]);
    expect(el.shadowRoot!.querySelectorAll('.dot')).toHaveLength(2);
    el.lastElementChild!.remove();
    await settled(el);
    await settled(el);
    expect(el.shadowRoot!.querySelector('[part="controls"]')).toBeNull();
  });
});
