/** Unit tests for bb-date-picker. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbDatePicker } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbDatePicker> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-date-picker')!;
  await settled(el);
  return el;
}
async function settled(el: BbDatePicker): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-date-picker', () => {
  const input = (el: BbDatePicker) => el.shadowRoot!.querySelector('input')!;
  async function type(el: BbDatePicker, text: string): Promise<void> {
    input(el).focus();
    for (const data of text) {
      input(el).value += data;
      input(el).dispatchEvent(
        new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data }),
      );
      await settled(el);
    }
  }

  it('writes the points itself, also for those who type them', async () => {
    for (const text of ['26122026', '26.12.2026']) {
      const el = await fixture('<bb-date-picker lang="tr"></bb-date-picker>');
      await type(el, text);
      expect([input(el).value, el.value]).toEqual(['26.12.2026', '2026-12-26']);
    }
    const el = await fixture('<bb-date-picker lang="tr"></bb-date-picker>');
    await type(el, '1.2.2026');
    expect(el.value).toBe('2026-02-01');
  });

  it('reports a date that does not exist or is out of its limits', async () => {
    const el = await fixture('<bb-date-picker lang="en-GB" min="2026-12-10"></bb-date-picker>');
    await type(el, '31022026');
    input(el).dispatchEvent(new Event('change'));
    await settled(el);
    expect([el.value, el.validity!.valid, input(el).value]).toEqual(['', false, '31/02/2026']);
    expect(el.shadowRoot!.querySelector('[part="error"]')!.textContent).toContain('no such date');
    el.value = '2026-12-01';
    await settled(el);
    expect(el.shadowRoot!.querySelector('[part="error"]')!.textContent).toContain(
      '10 December 2026',
    );
  });

  it('forgets a wrong text when the form is reset', async () => {
    const el = await fixture('<form><bb-date-picker></bb-date-picker></form>');
    await type(el, '99');
    input(el).dispatchEvent(new Event('change'));
    el.closest('form')!.reset();
    await settled(el);
    expect(input(el).value).toBe('');
  });

  it('reads two days', async () => {
    const el = await fixture('<bb-date-picker lang="tr" range></bb-date-picker>');
    await type(el, '18.12.2026 - 9.12.2026');
    input(el).dispatchEvent(new Event('change'));
    await settled(el);
    expect([el.value, input(el).value]).toEqual([
      '2026-12-09/2026-12-18',
      '09.12.2026 – 18.12.2026',
    ]);
  });
});
