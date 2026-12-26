/** Unit tests for bb-compare. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbCompare } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbCompare> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-compare')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-compare', () => {
  it('keeps the value between 0 and 100', async () => {
    const el = await fixture('<bb-compare value="140"></bb-compare>');
    expect(el.value).toBe(100);
  });
});
