/** Unit tests for bb-kbd. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbKbd } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbKbd> {
  document.body.innerHTML = markup;
  const el = document.querySelector('bb-kbd')!;
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-kbd', () => {
  it('reads keys joined by plus, the plus key included', async () => {
    const caps = async (keys: string) => {
      const el = await fixture(`<bb-kbd lang="en" keys="${keys}"></bb-kbd>`);
      await el.updateComplete;
      return [...el.shadowRoot!.querySelectorAll('kbd')].map(
        (key) => (key.querySelector('.sr') ?? key).textContent,
      );
    };
    expect(await caps('Shift + A')).toEqual(['Shift', 'A']);
    expect(await caps('Ctrl++')).toEqual(['Control', '+']);
    expect(await caps('+')).toEqual(['+']);
    expect(await caps('space')).toEqual(['Space']);
  });
});
