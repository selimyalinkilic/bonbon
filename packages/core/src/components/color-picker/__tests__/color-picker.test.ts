/** Unit tests for bb-color-picker. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbColorPicker } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbColorPicker> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-color-picker')!;
  await settled(el);
  return el;
}
async function settled(el: BbColorPicker): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-color-picker', () => {
  const input = (el: BbColorPicker) =>
    el.shadowRoot!.querySelector<HTMLInputElement>('[part="input"]')!;

  it('takes a typed code, and reports one that is none', async () => {
    const el = await fixture('<bb-color-picker></bb-color-picker>');
    const type = async (text: string) => {
      input(el).focus();
      input(el).value = text;
      input(el).dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
      input(el).dispatchEvent(new Event('change'));
      await settled(el);
      return [el.value, input(el).value, el.validity!.valid];
    };
    expect(await type('abc')).toEqual(['#aabbcc', '#aabbcc', true]);
    expect(await type('CDB4FF')).toEqual(['#cdb4ff', '#cdb4ff', true]);
    expect(await type('reddish')).toEqual(['', 'reddish', false]);
    expect(await type('')).toEqual(['', '', true]);
  });

  it('keeps the hue on the way through black', async () => {
    const el = await fixture('<bb-color-picker value="#00ff00"></bb-color-picker>');
    el.value = '#000000';
    await settled(el);
    expect(el._hsv.h).toBe(120);
  });
});
