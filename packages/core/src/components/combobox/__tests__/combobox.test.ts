/** Unit tests for bb-combobox: filtering, picking and what happens to unfinished text. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbCombobox } from '../class.js';
import '../index.js';

const cities = `<bb-option value="ank">Ankara</bb-option><bb-option value="ist">İstanbul</bb-option>
  <bb-option value="isp">Isparta</bb-option><bb-option value="mug">Muğla</bb-option>
  <bb-option value="van" disabled>Van</bb-option>`;

async function fixture(attributes = '', lang = 'en', options = cities): Promise<BbCombobox> {
  document.body.innerHTML = `<form lang="${lang}" data-motion="reduced">
    <bb-combobox name="city" label="City" ${attributes}>${options}</bb-combobox></form>`;
  const el = document.querySelector('bb-combobox')!;
  await settled(el);
  return el;
}
async function settled(el: BbCombobox): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}
const input = (el: BbCombobox) => el.shadowRoot!.querySelector('input')!;
async function type(el: BbCombobox, text: string): Promise<void> {
  input(el).focus();
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await settled(el);
}
async function press(el: BbCombobox, key: string): Promise<void> {
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }),
  );
  await settled(el);
}
const shown = (el: BbCombobox) =>
  [...el.querySelectorAll('bb-option')]
    .filter((o) => getComputedStyle(o).display !== 'none')
    .map((o) => o.value);

afterEach(() => document.body.replaceChildren());

describe('bb-combobox', () => {
  it('finds options without regard to case and accents', async () => {
    const cases: [string, string, string[]][] = [
      ['mugla', 'en', ['mug']],
      ['MUĞ', 'tr', ['mug']],
      ['is', 'tr', ['ist', 'isp']],
      ['IS', 'tr', ['ist', 'isp']],
      ['İS', 'en', ['ist', 'isp']],
      ['  ', 'en', ['ank', 'ist', 'isp', 'mug', 'van']],
      ['zzz', 'en', []],
    ];
    for (const [text, lang, values] of cases) {
      const el = await fixture('', lang);
      await type(el, text);
      expect(shown(el), `${text} (${lang})`).toEqual(values);
      expect(el.shadowRoot!.querySelector<HTMLElement>('[part="empty"]')!.hidden).toBe(
        values.length > 0,
      );
    }
  });

  it('typing is a search: only a pick sends input and change, after the form knows', async () => {
    const el = await fixture();
    const seen: unknown[] = [];
    for (const name of ['input', 'change'])
      el.addEventListener(name, () => seen.push(name, new FormData(el.form!).get('city')));
    await type(el, 'mu');
    expect(seen).toEqual([]);
    expect(el.value).toBe('');
    await press(el, 'Enter');
    expect(seen).toEqual(['input', 'mug', 'change', 'mug']);
    expect(input(el).value).toBe('Muğla');
    expect(el.dataset['state']).toBe('closed');
  });

  it('settles unfinished text on blur', async () => {
    const cases: [string, string, string][] = [
      ['anka', 'mug', 'Muğla'], // a part of a label: back to the choice
      ['ankara ', 'ank', 'Ankara'], // a full label picks it
      ['van', 'mug', 'Muğla'], // a disabled option cannot be picked
      ['', '', ''], // emptied: no choice
    ];
    for (const [text, value, label] of cases) {
      const el = await fixture('value="mug"');
      await type(el, text);
      input(el).blur();
      await settled(el);
      expect([el.value, input(el).value], text).toEqual([value, label]);
      expect(el.dataset['state']).toBe('closed');
    }
  });

  it('Escape closes and brings the label back', async () => {
    const el = await fixture('value="mug"');
    await type(el, 'ank');
    await press(el, 'Escape');
    expect([el.value, input(el).value, el.dataset['state']]).toEqual(['mug', 'Muğla', 'closed']);
  });

  it('opens with all options again after a search', async () => {
    const el = await fixture();
    await type(el, 'mu');
    await press(el, 'Enter');
    await press(el, 'ArrowDown');
    expect(shown(el)).toHaveLength(5);
    expect(el.querySelector('[data-active]')?.getAttribute('value')).toBe('mug');
  });

  it('takes the value of options that come later, and keeps a running search', async () => {
    const el = await fixture('value="b"', 'en', '');
    expect(input(el).value).toBe('');
    el.innerHTML = '<bb-option value="a">Apple</bb-option><bb-option value="b">Banana</bb-option>';
    await settled(el);
    expect(input(el).value).toBe('Banana');
    await type(el, 'ch');
    expect(shown(el)).toEqual([]);
    el.insertAdjacentHTML('beforeend', '<bb-option value="c">Cherry</bb-option>');
    await settled(el);
    expect(input(el).value).toBe('ch');
    expect(shown(el)).toEqual(['c']);
  });

  it('checks required, clears and resets', async () => {
    const el = await fixture('required clearable value="ank"');
    expect(el.validity?.valid).toBe(true);
    el.shadowRoot!.querySelector<HTMLElement>('[part="clear"]')!.click();
    await settled(el);
    expect(el.value).toBe('');
    expect(el.validity?.valueMissing).toBe(true);
    el.form!.reset();
    await settled(el);
    expect([el.value, input(el).value]).toEqual(['ank', 'Ankara']);
    expect(el.hasAttribute('data-invalid')).toBe(false);
  });
});
