/** Unit tests for bb-country-select. */
import { afterEach, describe, expect, it } from 'vitest';

import { countries } from '../../../internal/countries.js';
import type { BbCountrySelect } from '../class.js';
import '../index.js';

async function fixture(attributes: string, lang = 'en'): Promise<BbCountrySelect> {
  document.body.innerHTML = `<form lang="${lang}"><bb-country-select name="x" label="X" ${attributes}></bb-country-select></form>`;
  const el = document.querySelector('bb-country-select')!;
  await settled(el);
  return el;
}
async function settled(el: BbCountrySelect): Promise<void> {
  for (let i = 0; i < 3; i++) await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}
const box = (el: BbCountrySelect) => el.shadowRoot!.querySelector('bb-combobox')!;
const names = (el: BbCountrySelect) =>
  [...el.shadowRoot!.querySelectorAll('bb-option')].map((option) => option.label);

afterEach(() => document.body.replaceChildren());

describe('bb-country-select', () => {
  it('knows every country once, with a dial code', () => {
    const codes = countries().map(({ code }) => code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.length).toBeGreaterThan(230);
    expect(countries().every(({ dial }) => /^[1-9]\d{0,3}$/.test(dial))).toBe(true);
  });

  it('shows the chosen country in the language of the page', async () => {
    const input = (el: BbCountrySelect) => box(el).shadowRoot!.querySelector('input')!.value;
    expect(input(await fixture('value="de"', 'tr'))).toBe('Almanya');
    const el = await fixture('value="DE"', 'en');
    expect(input(el)).toBe('Germany');
    expect(new FormData(document.querySelector('form')!).get('x')).toBe('DE');
  });

  it('holds the whole list only once it is used', async () => {
    const el = await fixture('countries="TR DE NL" value="DE"');
    expect(names(el)).toEqual(['Germany']);
    box(el).focus();
    await settled(el);
    expect(names(el)).toEqual(['Türkiye', 'Germany', 'Netherlands']);
  });

  it('is required until something is chosen', async () => {
    const el = await fixture('required');
    expect(el.checkValidity()).toBe(false);
    el.value = 'TR';
    await settled(el);
    expect(el.checkValidity()).toBe(true);
  });
});
