/** Unit tests for bb-pagination. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbPagination } from '../class.js';
import { pageList } from '../pages.js';
import '../index.js';

async function fixture(markup: string): Promise<BbPagination> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-pagination')!;
  await settled(el);
  return el;
}
async function settled(el: BbPagination): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-pagination', () => {
  it('keeps its length, both ends and never hides a single page', () => {
    const cases: [number, number, number, number[]][] = [
      [1, 1, 1, [1]],
      [3, 7, 1, [1, 2, 3, 4, 5, 6, 7]],
      [1, 20, 1, [1, 2, 3, 4, 5, 0, 20]],
      [4, 20, 1, [1, 2, 3, 4, 5, 0, 20]],
      [5, 20, 1, [1, 0, 4, 5, 6, 0, 20]],
      [17, 20, 1, [1, 0, 16, 17, 18, 19, 20]],
      [20, 20, 0, [1, 0, 18, 19, 20]],
    ];
    for (const [page, total, around, list] of cases)
      expect(pageList(page, total, around), `${page} of ${total}`).toEqual(list);
    for (let page = 1; page <= 20; page++) expect(pageList(page, 20, 2)).toHaveLength(9);
  });

  it('stays when the page prevents the event, and at the ends', async () => {
    const el = await fixture('<bb-pagination page="1" total="3"></bb-pagination>');
    const buttons = () => [...el.shadowRoot!.querySelectorAll('button')];
    const asked: number[] = [];
    el.addEventListener('bb-page-change', (event) => {
      const { page } = (event as CustomEvent<{ page: number }>).detail;
      asked.push(page);
      if (page === 3) event.preventDefault();
    });
    buttons()[0]!.click();
    expect([el.page, asked]).toEqual([1, []]);
    buttons()[3]!.click();
    expect([el.page, asked]).toEqual([1, [3]]);
    buttons()[4]!.click();
    expect([el.page, asked]).toEqual([2, [3, 2]]);
  });
});
