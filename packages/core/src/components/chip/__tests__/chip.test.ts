/** Unit tests for bb-chip. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbChip } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbChip> {
  document.body.innerHTML = markup;
  const el = document.querySelector('bb-chip')!;
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-chip', () => {
  it('has no button unless it is removable', async () => {
    const el = await fixture('<bb-chip>A</bb-chip>');
    expect(el.shadowRoot!.querySelector('button')).toBeNull();
    el.removable = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('button')).not.toBeNull();
  });
});
