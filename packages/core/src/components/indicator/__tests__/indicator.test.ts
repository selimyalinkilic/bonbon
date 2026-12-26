/** Unit tests for bb-indicator. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbIndicator } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbIndicator> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-indicator')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-indicator', () => {
  it('writes the count in the language of the page and pops when it changes', async () => {
    const el = await fixture('<bb-indicator count="5" max="1000"></bb-indicator>');
    const badge = () => el.shadowRoot!.querySelector('[part="badge"]')!;
    expect(badge().hasAttribute('data-popping')).toBe(false);
    el.count = 2000;
    await el.updateComplete;
    expect(badge().textContent).toBe('1,000+');
    expect(badge().hasAttribute('data-popping')).toBe(true);
  });
});
