/** Unit tests for bb-number-field and its number parser. */
import { afterEach, describe, expect, it } from 'vitest';

import { parseNumber } from '../../../internal/number.js';
import type { BbNumberField } from '../class.js';
import '../index.js';

async function fixture(markup: string, lang = 'en'): Promise<BbNumberField> {
  document.body.innerHTML = `<div lang="${lang}" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector<BbNumberField>('bb-number-field');
  if (!el) throw new Error('fixture: no bb-number-field');
  await el.updateComplete;
  return el;
}
const part = <T extends HTMLElement>(el: BbNumberField, name: string) =>
  el.shadowRoot?.querySelector<T>(`[part~="${name}"]`) as T;
const input = (el: BbNumberField) => part<HTMLInputElement>(el, 'input');
async function type(el: BbNumberField, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('parseNumber', () => {
  it('reads numbers as the language writes them', () => {
    const cases: [string, string, number | null][] = [
      ['1.234,5', 'tr', 1234.5],
      ['1.234', 'tr', 1234],
      ['1.5', 'tr', 1.5],
      ['1,5', 'tr', 1.5],
      ['1,234.5', 'en', 1234.5],
      ['1,5', 'en', 1.5],
      ['1.234', 'en', 1.234],
      ['1\u202f234,5', 'fr', 1234.5],
      ['\u22125', 'en', -5],
      ['.5', 'en', 0.5],
      ['  ', 'en', null],
      ['abc', 'en', Number.NaN],
      ['1.2.3', 'en', Number.NaN],
      ['-', 'en', Number.NaN],
    ];
    for (const [text, lang, value] of cases) {
      expect(parseNumber(text, lang), `${text} (${lang})`).toBe(value);
    }
  });
});

describe('bb-number-field', () => {
  it('starts empty and valid', async () => {
    const el = await fixture('<bb-number-field label="Cups"></bb-number-field>');
    expect(el.value).toBeNull();
    expect(input(el).value).toBe('');
    expect(el.dataset['state']).toBe('valid');
  });

  it('writes the value in the language of the page', async () => {
    const markup = '<bb-number-field value="1234.5" step="0.5"></bb-number-field>';
    expect(input(await fixture(markup)).value).toBe('1,234.5');
    expect(input(await fixture(markup, 'tr')).value).toBe('1.234,5');
  });

  it('steps from min, stops at the limits and does not lose decimals', async () => {
    const cases: [string, 'increment' | 'decrement', number][] = [
      ['', 'increment', 0],
      ['min="3"', 'increment', 3],
      ['value="0.2" step="0.1"', 'increment', 0.3],
      ['value="4" max="4"', 'increment', 4],
      ['value="7" min="1" max="10" step="4"', 'increment', 9],
      ['value="9" min="1" max="10" step="4"', 'increment', 9],
      ['value="2.5"', 'decrement', 2],
      ['value="2.5"', 'increment', 3],
      ['value="2.5" step="0"', 'increment', 3.5],
      ['value="1" min="0"', 'decrement', 0],
    ];
    for (const [attributes, button, value] of cases) {
      const el = await fixture(`<bb-number-field ${attributes}></bb-number-field>`);
      part(el, button).click();
      await el.updateComplete;
      expect(el.value, `${attributes} ${button}`).toBe(value);
    }
  });

  it('keeps the text while typing and tidies it on change', async () => {
    const el = await fixture('<bb-number-field step="0"></bb-number-field>');
    await type(el, '1234.');
    expect(el.value).toBe(1234);
    expect(input(el).value).toBe('1234.');
    input(el).dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(input(el).value).toBe('1,234');
  });

  it('checks every constraint', async () => {
    const el = await fixture(
      '<bb-number-field required min="2" max="10" step="2"></bb-number-field>',
    );
    const check = async (text: string, flag: keyof ValidityState) => {
      await type(el, text);
      expect(el.validity?.[flag], `${text}: ${flag}`).toBe(true);
    };
    await check('', 'valueMissing');
    await check('abc', 'badInput');
    await check('1', 'rangeUnderflow');
    await check('12', 'rangeOverflow');
    expect(el.validationMessage).toBe('Must be at most 10');
    await check('3', 'stepMismatch');
    await check('4', 'valid');
  });

  it('gives the form the new value before the handlers run, and resets', async () => {
    const el = await fixture('<form><bb-number-field name="n" value="2"></bb-number-field></form>');
    const seen: unknown[] = [];
    for (const name of ['input', 'change'])
      el.addEventListener(name, () => seen.push(name, new FormData(el.form ?? undefined).get('n')));
    part(el, 'increment').click();
    expect(seen).toEqual(['input', '3', 'change', '3']);
    await type(el, 'abc');
    expect(new FormData(el.form ?? undefined).get('n')).toBe('');
    el.form?.reset();
    await el.updateComplete;
    expect(el.value).toBe(2);
    expect(input(el).value).toBe('2');
  });
});
