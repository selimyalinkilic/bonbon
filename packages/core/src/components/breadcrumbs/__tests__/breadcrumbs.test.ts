/** Unit tests for bb-breadcrumbs. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbBreadcrumbs } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbBreadcrumbs> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-breadcrumbs')!;
  await settled(el);
  return el;
}
async function settled(el: BbBreadcrumbs): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-breadcrumbs', () => {
  it('marks the last entry, also when the way changes', async () => {
    const el = await fixture(
      '<bb-breadcrumbs><a href="#a">A</a><a href="#b">B</a></bb-breadcrumbs>',
    );
    const current = () =>
      [...el.querySelectorAll('[aria-current="page"]')].map((e) => e.textContent);
    expect(current()).toEqual(['B']);
    el.insertAdjacentHTML('beforeend', '<span>C</span>');
    await settled(el);
    expect(current()).toEqual(['C']);
  });
});
