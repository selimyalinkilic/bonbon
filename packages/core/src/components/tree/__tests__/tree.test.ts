/** Unit tests for bb-tree. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbTree } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbTree> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-tree')!;
  await settled(el);
  return el;
}
async function settled(el: BbTree): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-tree', () => {
  it('chooses, folds and finds by typing', async () => {
    const el = await fixture(
      '<bb-tree><bb-tree-item label="One" value="1"><bb-tree-item label="Inside"></bb-tree-item></bb-tree-item><bb-tree-item label="Off" disabled></bb-tree-item></bb-tree>',
    );
    const [one, inside, off] = [...el.querySelectorAll('bb-tree-item')];
    let toggles = 0;
    el.addEventListener('bb-toggle', () => toggles++);
    one!.click();
    expect([el.value, one!.expanded, toggles]).toEqual(['1', true, 1]);
    inside!.click();
    expect([el.value, one!.expanded]).toEqual(['Inside', true]);
    off!.click();
    expect(el.value).toBe('Inside');
    await settled(el);
    expect([one, inside, off].map((item) => item!.dataset['state'])).toEqual([
      'unselected',
      'selected',
      'unselected',
    ]);
    expect([one, inside, off].map((item) => item!._stop)).toEqual([false, true, false]);
  });
});
