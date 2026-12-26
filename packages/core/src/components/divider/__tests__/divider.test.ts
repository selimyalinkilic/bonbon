/** Unit tests for bb-divider. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbDivider } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbDivider> {
  document.body.innerHTML = markup;
  const el = document.querySelector('bb-divider')!;
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-divider', () => {
  it('has a name only with a label', async () => {
    const el = await fixture('<bb-divider></bb-divider>');
    const base = el.shadowRoot!.querySelector('[part="base"]')!;
    expect(base.hasAttribute('aria-label')).toBe(false);
    el.label = 'or';
    await el.updateComplete;
    expect(base.getAttribute('aria-label')).toBe('or');
    expect(base.textContent?.trim()).toBe('or');
  });
});
