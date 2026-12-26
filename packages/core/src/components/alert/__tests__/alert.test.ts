/** Unit tests for bb-alert. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbAlert } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbAlert> {
  document.body.innerHTML = markup;
  const el = document.querySelector('bb-alert')!;
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-alert', () => {
  it('interrupts only for a live error', async () => {
    const role = async (attributes: string) =>
      (await fixture(`<bb-alert ${attributes}>A</bb-alert>`))
        .shadowRoot!.querySelector('[part="base"]')!
        .getAttribute('role');
    expect(await role('variant="error"')).toBeNull();
    expect(await role('live')).toBe('status');
    expect(await role('live variant="error"')).toBe('alert');
  });
});
