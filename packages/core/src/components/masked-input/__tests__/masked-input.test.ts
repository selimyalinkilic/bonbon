/** Unit tests for bb-masked-input. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbMaskedInput } from '../class.js';
import '../index.js';

async function fixture(attributes = '', lang = 'en'): Promise<BbMaskedInput> {
  document.body.innerHTML = `<form lang="${lang}" data-motion="reduced"><bb-masked-input name="x" label="X" ${attributes}></bb-masked-input></form>`;
  const el = document.querySelector('bb-masked-input')!;
  await settled(el);
  return el;
}
async function settled(el: BbMaskedInput): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}
const input = (el: BbMaskedInput) => el.shadowRoot!.querySelector('input')!;
async function type(el: BbMaskedInput, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  await settled(el);
}
const sent = () => new FormData(document.querySelector('form')!).getAll('x');

afterEach(() => document.body.replaceChildren());

describe('bb-masked-input', () => {
  it('groups a card number, names its network and checks it', async () => {
    const cases: [string, string, string, string, boolean][] = [
      ['4242424242424242', '4242 4242 4242 4242', '4242424242424242', 'Visa', true],
      ['4242-4242 4242x4243', '4242 4242 4242 4243', '4242424242424243', 'Visa', false],
      ['378282246310005', '3782 822463 10005', '378282246310005', 'Amex', true],
      ['5555555555554444999', '5555 5555 5555 4444', '5555555555554444', 'Mastercard', true],
      ['2223003122003222', '2223 0031 2200 3222', '2223003122003222', 'Mastercard', true],
      ['9792', '9792', '9792', 'Troy', false],
      ['4242', '4242', '4242', 'Visa', false],
    ];
    for (const [typed, shown, value, brand, valid] of cases) {
      const el = await fixture();
      await type(el, typed);
      expect(input(el).value).toBe(shown);
      expect(el.value).toBe(value);
      expect(sent()).toEqual([value]);
      expect(el.brand).toBe(brand);
      expect(el.checkValidity(), typed).toBe(valid);
    }
  });

  it('reads an expiry date the way people and browsers write it', async () => {
    const year = String((new Date().getFullYear() + 2) % 100).padStart(2, '0');
    for (const typed of [`04${year}`, `4${year}`, `4/${year}`, `04 / 20${year}`, `04/${year}`]) {
      const el = await fixture('format="expiry"');
      await type(el, typed);
      expect(el.value, typed).toBe(`04/${year}`);
      expect(input(el).value).toBe(`04 / ${year}`);
      expect(el.checkValidity()).toBe(true);
    }
    for (const typed of ['0420', '1399', '0099', '04']) {
      const el = await fixture('format="expiry"');
      await type(el, typed);
      expect(el.checkValidity(), typed).toBe(false);
    }
    const now = new Date();
    const thisMonth = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getFullYear()).slice(2)}`;
    expect((await fixture(`format="expiry" value="${thisMonth}"`)).checkValidity()).toBe(true);
  });

  it('checks an IBAN', async () => {
    const el = await fixture('format="iban"');
    await type(el, 'gb82 west12345698765432');
    expect(input(el).value).toBe('GB82 WEST 1234 5698 7654 32');
    expect(el.value).toBe('GB82WEST12345698765432');
    expect(el.checkValidity()).toBe(true);
    await type(el, 'GB82WEST12345698765433');
    expect(el.checkValidity()).toBe(false);
  });

  it('follows a mask of its own', async () => {
    const cases: [string, string, string, string][] = [
      ['##.##.####', '01022026', '01.02.2026', '01022026'],
      ['##.##.####', '01.02.', '01.02', '0102'],
      ['AA-###', '12ab9x87', 'ab-987', 'ab987'],
      ['+90 ### ###', '+90 532 111', '+90 532 111', '532111'],
      ['+90 ### ###', '532111', '+90 532 111', '532111'],
    ];
    for (const [mask, typed, shown, value] of cases) {
      const el = await fixture(`mask="${mask}"`);
      await type(el, typed);
      expect(input(el).value, `${mask} ${typed}`).toBe(shown);
      expect(el.value).toBe(value);
    }
  });
});
