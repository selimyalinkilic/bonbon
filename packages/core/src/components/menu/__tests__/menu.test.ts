/** Unit tests for bb-menu and bb-menu-item. Keys and mouse are in the e2e and keyboard suites. */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbMenu, BbMenuItem } from '../class.js';
import '../index.js';

async function fixture(items: string, attrs = ''): Promise<BbMenu> {
  document.body.innerHTML = `<div lang="en"><bb-menu ${attrs}><button slot="trigger">File</button>${items}</bb-menu></div>`;
  const el = document.querySelector<BbMenu>('bb-menu');
  if (!el) throw new Error('fixture: no bb-menu');
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const surface = (el: BbMenu) => el.shadowRoot?.querySelector('[part~="menu"]');
const item = (el: BbMenu, index = 0) => {
  const found = el.querySelectorAll<BbMenuItem>('bb-menu-item')[index];
  if (!found) throw new Error('fixture: no item');
  return found;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-menu', () => {
  it('is named by the trigger, or by label', async () => {
    const el = await fixture('<bb-menu-item>Copy</bb-menu-item>');
    expect(surface(el)?.getAttribute('role')).toBe('menu');
    expect(surface(el)?.getAttribute('aria-label')).toBe('File');
    el.label = 'File actions';
    await el.updateComplete;
    expect(surface(el)?.getAttribute('aria-label')).toBe('File actions');
  });

  it('show() focuses the first enabled item, close() gives the focus back', async () => {
    const el = await fixture(
      '<bb-menu-item disabled>Move</bb-menu-item><bb-menu-item>Copy</bb-menu-item>',
    );
    const events: string[] = [];
    for (const name of ['bb-open', 'bb-close']) el.addEventListener(name, () => events.push(name));
    el.show();
    await el.updateComplete;
    expect(el.dataset['state']).toBe('open');
    await vi.waitFor(() => expect(document.activeElement).toBe(item(el, 1)));
    el.close();
    await el.updateComplete;
    expect(el.dataset['state']).toBe('closed');
    expect(document.activeElement).toBe(el.querySelector('button'));
    expect(events).toEqual(['bb-open', 'bb-close']);
  });

  it('setting open to false also gives the focus back', async () => {
    const el = await fixture('<bb-menu-item>Copy</bb-menu-item>');
    el.open = true;
    await el.updateComplete;
    await vi.waitFor(() => expect(document.activeElement).toBe(item(el)));
    el.open = false;
    await el.updateComplete;
    expect(document.activeElement).toBe(el.querySelector('button'));
  });

  it('does not run click handlers of a disabled item', async () => {
    const el = await fixture('<bb-menu-item disabled>Move</bb-menu-item>');
    const clicked = vi.fn();
    const chosen = vi.fn();
    item(el).addEventListener('click', clicked);
    el.addEventListener('bb-choose', chosen);
    item(el).click();
    expect(clicked).not.toHaveBeenCalled();
    expect(chosen).not.toHaveBeenCalled();
  });
});

describe('bb-menu-item', () => {
  it('a checkbox item toggles, fires change and reports checked', async () => {
    const el = await fixture('<bb-menu-item type="checkbox" value="grid">Grid</bb-menu-item>');
    const grid = item(el);
    const change = vi.fn();
    const detail = vi.fn();
    grid.addEventListener('change', change);
    el.addEventListener('bb-choose', (event) => detail((event as CustomEvent).detail));
    expect(grid.getAttribute('role')).toBe('menuitemcheckbox');
    expect(grid.getAttribute('aria-checked')).toBe('false');
    grid.click();
    await grid.updateComplete;
    expect(grid.getAttribute('aria-checked')).toBe('true');
    expect(grid.dataset['state']).toBe('checked');
    expect(change).toHaveBeenCalledOnce();
    expect(detail).toHaveBeenCalledWith({ value: 'grid', checked: true });
  });

  it('its label leaves out the start and end slots', async () => {
    const el = await fixture(
      '<bb-menu-item><i slot="start">x</i> Zoom in <span slot="end">+</span></bb-menu-item>',
    );
    expect(item(el).label).toBe('Zoom in');
    expect(item(el).getAttribute('role')).toBe('menuitem');
  });

  it('a danger item looks active only when it is', async () => {
    const el = await fixture(
      '<bb-menu-item>Copy</bb-menu-item><bb-menu-item variant="danger">Delete</bb-menu-item>',
    );
    el.show();
    await el.updateComplete;
    const row = (i: number) => item(el, i).shadowRoot!.querySelector('[part~="item"]')!;
    expect(getComputedStyle(row(1)).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });
});
