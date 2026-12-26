/** Unit tests for bb-stat. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbStat } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbStat> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-stat')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-stat', () => {
  it('leaves the change out when there is none', async () => {
    const el = await fixture('<bb-stat label="Orders" value="3"></bb-stat>');
    expect(el.shadowRoot!.querySelector('[part="change"]')).toBeNull();
  });
});
