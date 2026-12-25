/** Unit tests for bb-textarea. Growing, typing and forms in a page are in the e2e suite. */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbTextarea } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbTextarea> {
  document.body.innerHTML = `<div lang="en">${markup}</div>`;
  const el = document.querySelector<BbTextarea>('bb-textarea');
  if (!el) throw new Error('fixture: no bb-textarea');
  await el.updateComplete;
  return el;
}

const native = (el: BbTextarea) => {
  const found = el.shadowRoot?.querySelector('textarea');
  if (!found) throw new Error('fixture: no native textarea');
  return found;
};

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('bb-textarea', () => {
  it('starts empty, valid and three lines high', async () => {
    const el = await fixture('<bb-textarea label="Note"></bb-textarea>');
    expect(native(el).rows).toBe(3);
    expect(el.dataset['state']).toBe('valid');
    expect(el.hasAttribute('data-empty')).toBe(true);
  });

  it('gives the form the new value before the input handlers run', async () => {
    const el = await fixture('<form><bb-textarea name="note"></bb-textarea></form>');
    const seen: unknown[] = [];
    el.addEventListener('input', () => {
      if (el.form) seen.push(new FormData(el.form).get('note'));
    });
    const input = native(el);
    input.value = 'Hello';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    expect(seen).toEqual(['Hello']);
  });

  it('checks required, minlength, maxlength and error', async () => {
    const el = await fixture('<bb-textarea required minlength="3" maxlength="5"></bb-textarea>');
    const check = async (value: string, flag: keyof ValidityState) => {
      el.value = value;
      await el.updateComplete;
      expect(el.validity?.[flag], `${value}: ${flag}`).toBe(true);
    };
    await check('', 'valueMissing');
    await check('ab', 'tooShort');
    await check('abcdef', 'tooLong');
    await check('abcd', 'valid');
    el.error = 'Not this one';
    await el.updateComplete;
    expect(el.validity?.customError).toBe(true);
    expect(el.dataset['state']).toBe('invalid');
  });

  it('sets the height itself where field-sizing is missing', async () => {
    vi.spyOn(CSS, 'supports').mockReturnValue(false);
    const el = await fixture('<bb-textarea value="one"></bb-textarea>');
    // This browser has it, so switch it off and let the element measure again.
    native(el).style.setProperty('field-sizing', 'fixed');
    el.value = '';
    await el.updateComplete;
    const before = native(el).offsetHeight;
    el.value = 'a\nb\nc\nd\ne\nf\ng';
    await el.updateComplete;
    expect(native(el).style.blockSize).toMatch(/px$/);
    expect(native(el).offsetHeight).toBeGreaterThan(before);
    expect(native(el).scrollHeight - native(el).clientHeight).toBeLessThanOrEqual(1);
    el.value = '';
    await el.updateComplete;
    expect(native(el).offsetHeight).toBe(before);
  });
});
