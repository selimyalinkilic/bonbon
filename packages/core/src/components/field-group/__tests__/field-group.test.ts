/** Unit tests for bb-field-group. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbFieldGroup } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbFieldGroup> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-field-group')!;
  await settled(el);
  return el;
}
async function settled(el: BbFieldGroup): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-field-group', () => {
  it('names the group and tells the error', async () => {
    const el = await fixture(
      '<bb-field-group label="Address" description="Where to"></bb-field-group>',
    );
    const group = el.shadowRoot!.querySelector('[role="group"]')!;
    const text = (id: string) => el.shadowRoot!.getElementById(id)!.textContent!.trim();
    expect(text(group.getAttribute('aria-labelledby')!)).toBe('Address');
    expect(el.dataset['state']).toBe('valid');
    el.error = 'We do not deliver there.';
    await settled(el);
    expect(el.dataset['state']).toBe('invalid');
    expect(text('error')).toBe('We do not deliver there.');
  });
});
