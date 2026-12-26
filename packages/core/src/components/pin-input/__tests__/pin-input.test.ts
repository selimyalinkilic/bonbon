/** Unit tests for bb-pin-input. */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbPinInput } from '../class.js';
import '../index.js';

async function fixture(attributes = '', lang = 'en'): Promise<BbPinInput> {
  document.body.innerHTML = `<form lang="${lang}" data-motion="reduced"><bb-pin-input name="x" label="X" ${attributes}></bb-pin-input></form>`;
  const el = document.querySelector('bb-pin-input')!;
  await settled(el);
  return el;
}
async function settled(el: BbPinInput): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}
const input = (el: BbPinInput) => el.shadowRoot!.querySelector('input')!;
async function type(el: BbPinInput, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  await settled(el);
}
const sent = () => new FormData(document.querySelector('form')!).getAll('x');

afterEach(() => document.body.replaceChildren());

describe('bb-pin-input', () => {
  it('takes only what fits and says once when it is complete', async () => {
    const el = await fixture('length="4"');
    const done: string[] = [];
    el.addEventListener('bb-complete', (event) =>
      done.push((event as CustomEvent<{ value: string }>).detail.value),
    );
    await type(el, '12a');
    expect(el.value).toBe('12');
    expect(el.checkValidity()).toBe(false);
    await type(el, '12-34 56');
    expect(el.value).toBe('1234');
    expect(input(el).value).toBe('1234');
    expect(sent()).toEqual(['1234']);
    expect(el.checkValidity()).toBe(true);
    await vi.waitFor(() => expect(done).toEqual(['1234']));
  });

  it('takes letters when asked, and draws dots for a secret', async () => {
    const el = await fixture('length="4" letters masked');
    await type(el, 'a1-b');
    expect(el.value).toBe('A1B');
    expect(el.shadowRoot!.querySelectorAll('.dot')).toHaveLength(3);
    expect(el.shadowRoot!.querySelector('b')).toBeNull();
  });

  it('is silent when the page sets the value', async () => {
    const el = await fixture('length="4"');
    let done = 0;
    el.addEventListener('bb-complete', () => done++);
    el.value = '1234';
    await settled(el);
    // The event has a task of its own.
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(done).toBe(0);
  });
});
