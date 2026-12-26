/** Unit tests for bb-scrollspy. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbScrollspy } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbScrollspy> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-scrollspy')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-scrollspy', () => {
  it('ignores links without a section', async () => {
    const el = await fixture(
      '<bb-scrollspy><a href="#nowhere">A</a><a href="/other">B</a></bb-scrollspy>',
    );
    expect(el.querySelector('[aria-current]')).toBeNull();
  });
});
