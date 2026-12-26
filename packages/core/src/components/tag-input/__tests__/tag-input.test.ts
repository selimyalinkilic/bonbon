/** Unit tests for bb-tag-input. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbTagInput } from '../class.js';
import '../index.js';

async function fixture(attributes = '', lang = 'en'): Promise<BbTagInput> {
  document.body.innerHTML = `<form lang="${lang}" data-motion="reduced"><bb-tag-input name="x" label="X" ${attributes}></bb-tag-input></form>`;
  const el = document.querySelector('bb-tag-input')!;
  await settled(el);
  return el;
}
async function settled(el: BbTagInput): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}
const input = (el: BbTagInput) => el.shadowRoot!.querySelector('input')!;
async function type(el: BbTagInput, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  await settled(el);
}
const sent = () => new FormData(document.querySelector('form')!).getAll('x');

afterEach(() => document.body.replaceChildren());

describe('bb-tag-input', () => {
  it('splits what is typed or pasted at commas and lines, without doubles', async () => {
    const el = await fixture();
    let inputs = 0;
    el.addEventListener('input', () => inputs++);
    await type(el, 'tea');
    expect([el.value, inputs]).toEqual(['', 0]);
    await type(el, 'tea, green  tea ,tea,co');
    expect([el.value, inputs]).toEqual(['tea,green tea', 1]);
    expect(input(el).value).toBe('co');
    expect(sent()).toEqual(['tea', 'green tea']);
  });

  it('stops at max and is empty without tags', async () => {
    const el = await fixture('max="2" required');
    expect(el.checkValidity()).toBe(false);
    await type(el, 'a,b,c,');
    expect(el.tags).toEqual(['a', 'b']);
    expect(el.checkValidity()).toBe(true);
  });
});
