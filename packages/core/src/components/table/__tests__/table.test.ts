/** Unit tests for bb-table. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbTable } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbTable> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-table')!;
  await settled(el);
  return el;
}
async function settled(el: BbTable): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-table', () => {
  const names = (el: BbTable) =>
    [...el.shadowRoot!.querySelectorAll('tbody tr')].map(
      (row) => row.querySelector('td:not(.check)')!.textContent,
    );
  const make = async (rows: unknown[]) => {
    const el = await fixture('<bb-table selectable></bb-table>');
    el.columns = [{ key: 'n', label: 'N', sortable: true }];
    el.rows = rows as typeof el.rows;
    await settled(el);
    return el;
  };
  const sort = async (el: BbTable) => {
    el.shadowRoot!.querySelector<HTMLElement>('.sort')!.click();
    await settled(el);
    return names(el);
  };

  it('sorts numbers and words, keeps the empty ones last and the rows as they were', async () => {
    const el = await make([{ n: 10 }, { n: null }, { n: 9 }, { n: 100 }]);
    expect(await sort(el)).toEqual(['9', '10', '100', '']);
    expect(await sort(el)).toEqual(['100', '10', '9', '']);
    expect(await sort(el)).toEqual(['10', '', '9', '100']);
    expect(await sort(await make([{ n: 'item 10' }, { n: 'Item 9' }, { n: 'ärmel' }]))).toEqual([
      'ärmel',
      'Item 9',
      'item 10',
    ]);
  });

  it('leaves sorting to the page when the event is prevented', async () => {
    const el = await make([{ n: 2 }, { n: 1 }]);
    el.addEventListener('bb-sort', (event) => event.preventDefault());
    expect(await sort(el)).toEqual(['2', '1']);
    expect(el.shadowRoot!.querySelector('[aria-sort="ascending"]')).not.toBeNull();
  });

  it('selects one and all', async () => {
    const el = await make([
      { id: 'x', n: 2 },
      { id: 'y', n: 1 },
    ]);
    const boxes = () => [...el.shadowRoot!.querySelectorAll('input')];
    boxes()[2]!.click();
    await settled(el);
    expect([el.selected, boxes()[0]!.indeterminate]).toEqual([['y'], true]);
    boxes()[0]!.click();
    await settled(el);
    expect([[...el.selected].sort(), boxes()[0]!.checked]).toEqual([['x', 'y'], true]);
    boxes()[0]!.click();
    await settled(el);
    expect(el.selected).toEqual([]);
  });
});
