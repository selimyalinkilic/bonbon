/** Unit tests for bb-celebrate. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbCelebrate } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbCelebrate> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-celebrate')!;
  await settled(el);
  return el;
}
async function settled(el: BbCelebrate): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-celebrate', () => {
  it('takes `active` away and says so once, however often it was started', async () => {
    const el = await fixture('<bb-celebrate>Hi</bb-celebrate>');
    let finished = 0;
    el.addEventListener('bb-finish', () => finished++);
    await Promise.all([el.celebrate(), el.celebrate()]);
    expect([el.active, finished]).toEqual([false, 1]);
    const again = new Promise((done) => el.addEventListener('bb-finish', done, { once: true }));
    el.active = true;
    await again;
    expect([el.active, finished]).toEqual([false, 2]);
  });
});
