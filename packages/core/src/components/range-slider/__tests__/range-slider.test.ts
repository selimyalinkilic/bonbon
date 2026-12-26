/** Unit tests for bb-range-slider. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbRangeSlider } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbRangeSlider> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-range-slider')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-range-slider', () => {
  it('keeps both numbers in the range, on a step and in order', async () => {
    const el = await fixture(
      '<bb-range-slider min="0" max="10" step="2" value="9/1"></bb-range-slider>',
    );
    expect(el.value).toBe('2/10');
    el.value = '-5/40';
    await el.updateComplete;
    expect(el.value).toBe('0/10');
  });

  it('starts with the whole range and writes values its own way', async () => {
    const el = await fixture('<bb-range-slider show-value></bb-range-slider>');
    expect(el.value).toBe('0/100');
    el.formatValue = (value) => `$${value}`;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part="value"]')!.textContent).toBe('$0 – $100');
  });
});
