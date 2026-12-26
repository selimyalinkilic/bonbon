/** Unit tests for bb-time-picker. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbTimePicker } from '../class.js';
import { parseTime } from '../../../internal/time.js';
import '../index.js';

async function fixture(markup: string): Promise<BbTimePicker> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-time-picker')!;
  await settled(el);
  return el;
}
async function settled(el: BbTimePicker): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-time-picker', () => {
  const input = (el: BbTimePicker) => el.shadowRoot!.querySelector('input')!;
  async function type(el: BbTimePicker, text: string): Promise<void> {
    input(el).focus();
    input(el).value = text;
    input(el).dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    input(el).dispatchEvent(new Event('change'));
    await settled(el);
  }

  it('reads what people write', () => {
    const read = (text: string) => parseTime(text, 'en');
    expect(['9', '930', '9.30', '21:30', '9:30 pm', '12 am', '12 p.m.', '9h30'].map(read)).toEqual([
      '09:00',
      '09:30',
      '09:30',
      '21:30',
      '21:30',
      '00:00',
      '12:00',
      '09:30',
    ]);
    expect(['25:00', '9:61', 'noon', '13 pm', ''].map(read)).toEqual(['', '', '', '', '']);
    expect(parseTime('오후 9:30', 'ko')).toBe('21:30');
  });

  it('writes the time in the language and keeps HH:MM as its value', async () => {
    const el = await fixture('<bb-time-picker lang="en-US"></bb-time-picker>');
    await type(el, '2130');
    expect([el.value, input(el).value]).toEqual(['21:30', '9:30 PM']);
    el.lang = 'tr';
    el.requestUpdate();
    await settled(el);
    expect(input(el).value).toBe('21:30');
  });

  it('reports a time that does not exist or is out of its limits', async () => {
    const el = await fixture(
      '<form><bb-time-picker hours="24" max="18:00"></bb-time-picker></form>',
    );
    await type(el, '25:70');
    expect([el.value, el.validity!.valid, input(el).value]).toEqual(['', false, '25:70']);
    await type(el, '19:00');
    expect(el.shadowRoot!.querySelector('[part="error"]')!.textContent).toContain(
      'Not after 18:00',
    );
    await type(el, '99');
    el.closest('form')!.reset();
    await settled(el);
    expect(input(el).value).toBe('');
  });
});
