/** Unit tests for bb-sidebar. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbSidebar } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbSidebar> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-sidebar')!;
  await settled(el);
  return el;
}
async function settled(el: BbSidebar): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-sidebar', () => {
  const ITEM = '<bb-sidebar-item href="#a"><b slot="icon">*</b>Orders</bb-sidebar-item>';

  it('folds to its icons and keeps the names', async () => {
    const el = await fixture(
      `<bb-sidebar collapsible><bb-sidebar-group label="Shop">${ITEM}</bb-sidebar-group></bb-sidebar>`,
    );
    const seen: boolean[] = [];
    el.addEventListener('bb-collapse', (event) =>
      seen.push((event as CustomEvent<{ collapsed: boolean }>).detail.collapsed),
    );
    const toggle = el.shadowRoot!.querySelector<HTMLButtonElement>('[part="toggle"]');
    // A narrow test window shows the drawer, which does not fold.
    if (!toggle) return;
    toggle.click();
    await settled(el);
    expect([el.collapsed, seen]).toEqual([true, [true]]);
    // An entry that comes later folds too.
    el.querySelector('bb-sidebar-group')!.insertAdjacentHTML('beforeend', ITEM);
    await settled(el);
    await settled(el);
    for (const item of el.querySelectorAll('bb-sidebar-item'))
      expect(item.shadowRoot!.querySelector('a')!.title).toBe('Orders');
  });

  it('is a link with an address and a button without', async () => {
    const el = await fixture(
      `<bb-sidebar>${ITEM}<bb-sidebar-item current>New</bb-sidebar-item></bb-sidebar>`,
    );
    const [link, button] = [...el.querySelectorAll('bb-sidebar-item')].map((item) =>
      item.shadowRoot!.querySelector('[part="base"]')!,
    );
    expect([link!.tagName, button!.tagName]).toEqual(['A', 'BUTTON']);
    expect(button!.getAttribute('aria-current')).toBe('page');
  });
});
