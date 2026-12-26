/** Unit tests for bb-footer. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbFooter } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbFooter> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-footer')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-footer', () => {
  it('names a group by its label', async () => {
    const el = await fixture(
      '<bb-footer><bb-footer-group label="Shop"></bb-footer-group></bb-footer>',
    );
    const group = el.querySelector('bb-footer-group')!.shadowRoot!;
    expect(group.querySelector('[part="label"]')!.textContent).toBe('Shop');
  });
});
