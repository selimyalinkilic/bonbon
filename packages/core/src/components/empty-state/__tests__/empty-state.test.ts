/** Unit tests for bb-empty-state. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbEmptyState } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbEmptyState> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-empty-state')!;
  await settled(el);
  return el;
}
async function settled(el: BbEmptyState): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-empty-state', () => {
  it('shows the heading, or what is in its slot', async () => {
    const el = await fixture(
      '<bb-empty-state heading="Nothing"><h2 slot="heading">No recipes</h2>Add one.</bb-empty-state>',
    );
    const slot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="heading"]')!;
    expect(slot.assignedElements()[0]!.textContent).toBe('No recipes');
    expect(slot.textContent).toBe('Nothing');
  });
});
