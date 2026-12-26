/** Unit tests for bb-sortable. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbSortable } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbSortable> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-sortable')!;
  await settled(el);
  return el;
}
async function settled(el: BbSortable): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-sortable', () => {
  it('leaves the page alone when the event is prevented', async () => {
    const el = await fixture('<bb-sortable><p>A</p><p>B</p></bb-sortable>');
    const key = async (name: string) => {
      el.shadowRoot!.querySelector('button')!.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true }),
      );
      await settled(el);
    };
    const seen: unknown[] = [];
    el.addEventListener('bb-reorder', (event) => {
      const { from, to } = (event as CustomEvent<{ from: number; to: number }>).detail;
      seen.push([from, to]);
      if (seen.length === 1) event.preventDefault();
    });
    for (const name of [' ', 'ArrowDown', ' ']) await key(name);
    expect([el.textContent, seen]).toEqual(['AB', [[0, 1]]]);
    for (const name of [' ', 'ArrowDown', ' ']) await key(name);
    expect([el.textContent, seen]).toEqual([
      'BA',
      [
        [0, 1],
        [0, 1],
      ],
    ]);
    for (const name of [' ', ' ']) await key(name);
    expect(seen).toHaveLength(2);
  });
});
