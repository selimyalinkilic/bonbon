/** Unit tests for bb-password-input. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbPasswordInput } from '../class.js';
import { strength } from '../strength.js';
import '../index.js';

async function fixture(attributes = '', lang = 'en'): Promise<BbPasswordInput> {
  document.body.innerHTML = `<form lang="${lang}" data-motion="reduced"><bb-password-input name="x" label="X" ${attributes}></bb-password-input></form>`;
  const el = document.querySelector('bb-password-input')!;
  await settled(el);
  return el;
}
async function settled(el: BbPasswordInput): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}
const input = (el: BbPasswordInput) => el.shadowRoot!.querySelector('input')!;
async function type(el: BbPasswordInput, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  await settled(el);
}
const sent = () => new FormData(document.querySelector('form')!).getAll('x');

afterEach(() => document.body.replaceChildren());

describe('bb-password-input', () => {
  it('rates length and variety, not repeats and runs', () => {
    const cases: [string, number][] = [
      ['', 0],
      ['abc', 1],
      ['aaaaaaaaaaaaaaaaaaaa', 1],
      ['12345678901234567890', 1],
      ['abcdefghijklmnop', 1],
      ['Tr0ub4dor&3', 3],
      ['correct horse battery staple', 4],
    ];
    for (const [value, level] of cases) expect(strength(value), value).toBe(level);
  });

  it('ticks off its rules and is not valid before the last one', async () => {
    const el = await fixture('rules="8 upper number"');
    const met = () =>
      [...el.shadowRoot!.querySelectorAll('li')].map((li) => li.hasAttribute('data-met'));
    expect(met()).toEqual([false, false, false]);
    await type(el, 'abcdefgh');
    expect(met()).toEqual([true, false, false]);
    expect(el.checkValidity()).toBe(false);
    await type(el, 'abcdefG1');
    expect(met()).toEqual([true, true, true]);
    expect(el.checkValidity()).toBe(true);
    expect(sent()).toEqual(['abcdefG1']);
  });

  it('tells the browser whether the password is new', async () => {
    expect(input(await fixture()).autocomplete).toBe('current-password');
    expect(input(await fixture('meter')).autocomplete).toBe('new-password');
  });
});
