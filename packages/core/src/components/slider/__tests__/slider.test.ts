/** Unit tests for bb-slider. Pointer, keyboard and geometry in a page are in the e2e suite. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbSlider } from '../class.js';
import '../index.js';

async function fixture(markup: string, lang = 'en'): Promise<BbSlider> {
  document.body.innerHTML = `<div lang="${lang}">${markup}</div>`;
  const el = document.querySelector<BbSlider>('bb-slider');
  if (!el) throw new Error('fixture: no bb-slider');
  await el.updateComplete;
  return el;
}

const native = (el: BbSlider) => {
  const found = el.shadowRoot?.querySelector('input');
  if (!found) throw new Error('fixture: no native input');
  return found;
};
const text = (el: BbSlider) =>
  el.shadowRoot?.querySelector('[part="value"]')?.textContent?.replace(/\s+/g, ' ').trim();

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-slider', () => {
  it('keeps the value in the range and on a step, like the native input', async () => {
    const cases: [string, number][] = [
      ['value="150"', 100],
      ['value="-5"', 0],
      ['min="10" max="20"', 10],
      ['min="1" max="10" step="4" value="10"', 9],
      ['max="1" step="0.1" value="0.3"', 0.3],
      ['max="1" step="0" value="0.123"', 0.123],
      ['min="-10" max="-5" value="0"', -5],
      ['value="abc"', 0],
      ['min="50" max="10" value="20"', 50],
      ['max="2000000000000" value="1766700000123"', 1766700000123],
      ['min="-0.3" max="0.3" step="0.1" value="0"', 0],
      ['min="-1000" step="0.01" value="0.01"', 0.01],
      ['max="0.000001" step="1e-7" value="3e-7"', 3e-7],
      ['step="-1" value="37.4"', 37],
    ];
    for (const [attributes, value] of cases) {
      const el = await fixture(`<bb-slider ${attributes}></bb-slider>`);
      expect(el.value, attributes).toBe(value);
      expect(Number(native(el).value), `native, ${attributes}`).toBe(value);
    }
  });

  it('takes strings, which frameworks set as properties, and a removed step', async () => {
    const el = await fixture('<bb-slider step="5"></bb-slider>');
    Object.assign(el, { min: '1', max: '10', value: '4' });
    el.removeAttribute('step');
    await el.updateComplete;
    expect(el.value).toBe(4);
    expect(native(el).max).toBe('10');
    expect(native(el).step).toBe('1');
  });

  it('gives the form the clamped value when only the maximum changes', async () => {
    const el = await fixture('<form><bb-slider name="v" value="50"></bb-slider></form>');
    el.max = 10;
    await el.updateComplete;
    expect(new FormData(el.form ?? undefined).get('v')).toBe('10');
  });

  it('restores a saved value and ignores anything else', async () => {
    const el = await fixture('<bb-slider value="40"></bb-slider>');
    for (const [state, value] of [
      ['70', 70],
      ['', 70],
      ['abc', 70],
    ] as const) {
      el.onFormStateRestore(state);
      await el.updateComplete;
      expect(el.value, state).toBe(value);
    }
  });

  it('takes a value beyond the old maximum when both change together', async () => {
    const el = await fixture('<bb-slider value="50"></bb-slider>');
    el.value = 150;
    el.max = 200;
    await el.updateComplete;
    expect(el.value).toBe(150);
    expect(native(el).value).toBe('150');
  });

  it('gives the form the new value before the input handlers run, and resets', async () => {
    const el = await fixture('<form><bb-slider name="v" value="40"></bb-slider></form>');
    const read = () => new FormData(el.form ?? undefined).get('v');
    expect(read()).toBe('40');
    const seen: unknown[] = [];
    el.addEventListener('input', () => seen.push(read(), el.value));
    native(el).value = '70';
    native(el).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    expect(seen).toEqual(['70', 70]);
    el.form?.reset();
    await el.updateComplete;
    expect(el.value).toBe(40);
    expect(native(el).value).toBe('40');
  });

  it('writes the value in the language of the page', async () => {
    const markup = '<bb-slider value="40" show-value unit="percent"></bb-slider>';
    const en = await fixture(markup);
    expect(text(en)).toBe('40%');
    expect(native(en).getAttribute('aria-valuetext')).toBe('40%');
    expect(text(await fixture(markup, 'tr'))).toBe('%40');
  });

  it('shows the bare number for an unknown unit and prefers formatValue', async () => {
    const el = await fixture('<bb-slider value="4" show-value unit="cups of tea"></bb-slider>');
    expect(text(el)).toBe('4');
    el.formatValue = (value) => `${value} cups`;
    await el.updateComplete;
    expect(text(el)).toBe('4 cups');
    expect(native(el).getAttribute('aria-valuetext')).toBe('4 cups');
  });
});
