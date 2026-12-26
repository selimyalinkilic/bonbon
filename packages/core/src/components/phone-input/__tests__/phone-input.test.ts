/** Unit tests for bb-phone-input. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbPhoneInput } from '../class.js';
import '../index.js';

async function fixture(attributes = '', lang = 'en'): Promise<BbPhoneInput> {
  document.body.innerHTML = `<form lang="${lang}" data-motion="reduced"><bb-phone-input name="x" label="X" ${attributes}></bb-phone-input></form>`;
  const el = document.querySelector('bb-phone-input')!;
  await settled(el);
  return el;
}
async function settled(el: BbPhoneInput): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}
const input = (el: BbPhoneInput) => el.shadowRoot!.querySelector('input')!;
async function type(el: BbPhoneInput, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  await settled(el);
}
const sent = () => new FormData(document.querySelector('form')!).getAll('x');

afterEach(() => document.body.replaceChildren());

describe('bb-phone-input', () => {
  it('groups the number of its country and gives it internationally', async () => {
    const cases: [string, string, string, string, boolean][] = [
      ['TR', '5321234567', '532 123 45 67', '+905321234567', true],
      ['TR', '0532 123 45 67 89', '532 123 45 67', '+905321234567', true],
      ['TR', '532', '532', '+90532', false],
      ['US', '2015550123', '(201) 555-0123', '+12015550123', true],
      ['IT', '0612345678', '061 234 5678', '+390612345678', true],
      ['IS', '4101000', '410 100 0', '+3544101000', true],
    ];
    for (const [country, typed, shown, value, valid] of cases) {
      const el = await fixture(`country="${country}"`);
      await type(el, typed);
      expect(input(el).value, typed).toBe(shown);
      expect(el.value).toBe(value);
      expect(sent()).toEqual([value]);
      expect(el.checkValidity()).toBe(valid);
    }
  });

  it('follows the dial code of an international number', async () => {
    const el = await fixture('country="TR"');
    await type(el, '+4');
    expect([input(el).value, el.value]).toEqual(['+4', '']);
    await type(el, '+44 7911 123456');
    expect([el.country, input(el).value, el.value]).toEqual(['GB', '7911 123456', '+447911123456']);
    el.value = '+1 242 555 0123';
    await settled(el);
    expect([el.country, el.value]).toEqual(['BS', '+12425550123']);
    // A shared dial code keeps the country that is chosen.
    const ca = await fixture('country="CA" value="+14165550123"');
    expect([ca.country, input(ca).value]).toEqual(['CA', '(416) 555-0123']);
  });

  it('starts with the country of the language', async () => {
    const text = (el: BbPhoneInput) =>
      el.shadowRoot!.querySelector('[part="country"]')!.getAttribute('aria-label');
    expect(text(await fixture('', 'tr'))).toBe('Country code: Türkiye +90');
    expect(text(await fixture('', 'en'))).toBe('Country code: United States +1');
    expect(text(await fixture('countries="NL DE"', 'en'))).toBe('Country code: Netherlands +31');
  });
});
