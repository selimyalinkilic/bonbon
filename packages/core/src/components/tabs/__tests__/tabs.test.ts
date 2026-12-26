/**
 * Unit tests for bb-tabs, bb-tab and bb-tab-panel, run in a real browser by Vitest browser mode.
 *
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then wait for the group, its tabs and its panels before reading.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 * - No sleeps: layout and focus changes are awaited with `vi.waitFor` or `settle()`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbTab, BbTabPanel, BbTabs } from '../class.js';
import '../index.js';

type Updatable = { updateComplete?: Promise<unknown> };

/** Let every custom element under `host` finish rendering; twice, because a group render moves its tabs. */
async function settle(host: ParentNode): Promise<void> {
  for (let round = 0; round < 2; round += 1) {
    const els = Array.from(host.querySelectorAll<HTMLElement>('*')) as (HTMLElement & Updatable)[];
    await Promise.all(els.map((el) => el.updateComplete));
  }
}

/** Mount markup (optionally inside a `dir` wrapper), wait for render, and return the wrapper. */
async function fixture(markup: string, dir?: 'rtl'): Promise<HTMLElement> {
  const host = document.createElement('div');
  if (dir) host.setAttribute('dir', dir);
  host.innerHTML = markup;
  document.body.append(host);
  await settle(host);
  return host;
}

/** The group inside a fixture. */
function group(host: ParentNode): BbTabs {
  const el = host.querySelector<BbTabs>('bb-tabs');
  if (!el) throw new Error('fixture: no bb-tabs');
  return el;
}

/** A tab with the given `data-testid`. */
function tab(host: ParentNode, testid: string): BbTab {
  const el = host.querySelector<BbTab>(`bb-tab[data-testid="${testid}"]`);
  if (!el) throw new Error(`fixture: no tab ${testid}`);
  return el;
}

/** A panel with the given `data-testid`. */
function panel(host: ParentNode, testid: string): BbTabPanel {
  const el = host.querySelector<BbTabPanel>(`bb-tab-panel[data-testid="${testid}"]`);
  if (!el) throw new Error(`fixture: no panel ${testid}`);
  return el;
}

/** The inner element of the group that carries the indicator variables. */
function tablist(el: BbTabs): HTMLElement {
  const node = el.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
  if (!node) throw new Error('part tablist not rendered');
  return node;
}

/** Three tabs with one panel each, used by most tests. */
const THREE = `
  <bb-tab data-testid="ta" value="a">First</bb-tab>
  <bb-tab data-testid="tb" value="b">Second</bb-tab>
  <bb-tab data-testid="tc" value="c">Third</bb-tab>
  <bb-tab-panel data-testid="pa" value="a">A content</bb-tab-panel>
  <bb-tab-panel data-testid="pb" value="b">B content</bb-tab-panel>
  <bb-tab-panel data-testid="pc" value="c">C content</bb-tab-panel>`;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-tabs roles and wiring', () => {
  it('puts role tablist on the inner list and no role on the host', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    expect(tablist(group(host)).getAttribute('role')).toBe('tablist');
    expect(group(host).hasAttribute('role')).toBe(false);
  });

  it('gives every tab role tab and links it to its panel', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    for (const id of ['ta', 'tb', 'tc']) {
      expect(tab(host, id).getAttribute('role')).toBe('tab');
      expect(tab(host, id).getAttribute('slot')).toBe('tab');
    }
    const pairs: [string, string][] = [
      ['ta', 'pa'],
      ['tb', 'pb'],
      ['tc', 'pc'],
    ];
    for (const [t, p] of pairs) {
      const controls = tab(host, t).getAttribute('aria-controls');
      expect(controls).toBeTruthy();
      expect(panel(host, p).id).toBe(controls);
      expect(panel(host, p).getAttribute('aria-labelledby')).toBe(tab(host, t).id);
      expect(panel(host, p).getAttribute('role')).toBe('tabpanel');
    }
  });

  it('gives panels and tabs unique ids', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    const ids = ['ta', 'tb', 'tc'].map((id) => tab(host, id).id);
    expect(new Set(ids).size).toBe(3);
    expect(ids.every((id) => id.length > 0)).toBe(true);
  });
});

describe('bb-tabs selection state', () => {
  it('selects the first enabled tab when no value is given', async () => {
    const host = await fixture(`<bb-tabs>${THREE}</bb-tabs>`);
    expect(group(host).value).toBe('a');
    expect(group(host).getAttribute('data-value')).toBe('a');
    expect(tab(host, 'ta').getAttribute('aria-selected')).toBe('true');
  });

  it('marks the selected tab and panel and hides the others', async () => {
    const host = await fixture(`<bb-tabs value="b">${THREE}</bb-tabs>`);
    expect(tab(host, 'tb').getAttribute('data-state')).toBe('active');
    expect(tab(host, 'tb').getAttribute('aria-selected')).toBe('true');
    expect(tab(host, 'ta').getAttribute('aria-selected')).toBe('false');
    expect(tab(host, 'ta').getAttribute('data-state')).toBe('inactive');
    expect(panel(host, 'pb').hasAttribute('active')).toBe(true);
    expect(panel(host, 'pb').getAttribute('data-state')).toBe('active');
    expect(panel(host, 'pa').checkVisibility()).toBe(false);
    expect(panel(host, 'pb').checkVisibility()).toBe(true);
  });

  it('follows a value set in code', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    group(host).value = 'c';
    await settle(host);
    expect(tab(host, 'tc').getAttribute('aria-selected')).toBe('true');
    expect(panel(host, 'pc').checkVisibility()).toBe(true);
    expect(panel(host, 'pa').checkVisibility()).toBe(false);
  });

  it('falls back to the first enabled tab when the value matches no tab', async () => {
    const host = await fixture(`<bb-tabs value="zzz">${THREE}</bb-tabs>`);
    expect(group(host).value).toBe('a');
    expect(tab(host, 'ta').getAttribute('aria-selected')).toBe('true');
  });

  it('a disabled tab is never the initial selection', async () => {
    const host = await fixture(`<bb-tabs>
      <bb-tab data-testid="ta" value="a" disabled>First</bb-tab>
      <bb-tab data-testid="tb" value="b">Second</bb-tab>
      <bb-tab-panel value="a">A content</bb-tab-panel>
      <bb-tab-panel value="b">B content</bb-tab-panel>
    </bb-tabs>`);
    expect(group(host).value).toBe('b');
    expect(tab(host, 'ta').getAttribute('aria-disabled')).toBe('true');
  });

  it('reflects orientation and activation to attributes', async () => {
    const host = await fixture(`<bb-tabs>${THREE}</bb-tabs>`);
    const el = group(host);
    expect(el.orientation).toBe('horizontal');
    expect(el.activation).toBe('auto');
    el.orientation = 'vertical';
    el.activation = 'manual';
    await settle(host);
    expect(el.getAttribute('orientation')).toBe('vertical');
    expect(el.getAttribute('activation')).toBe('manual');
    expect(tablist(el).getAttribute('aria-orientation')).toBe('vertical');
  });
});

describe('bb-tabs roving tabindex', () => {
  it('only the selected tab is in the tab order', async () => {
    const host = await fixture(`<bb-tabs value="b">${THREE}</bb-tabs>`);
    expect(tab(host, 'tb').tabIndex).toBe(0);
    expect(tab(host, 'ta').tabIndex).toBe(-1);
    expect(tab(host, 'tc').tabIndex).toBe(-1);
  });

  it('a disabled tab is not a tab stop', async () => {
    const host = await fixture(`<bb-tabs value="a">
      <bb-tab data-testid="ta" value="a">First</bb-tab>
      <bb-tab data-testid="tb" value="b" disabled>Second</bb-tab>
      <bb-tab-panel value="a">A content</bb-tab-panel>
    </bb-tabs>`);
    expect(tab(host, 'tb').tabIndex).toBe(-1);
  });

  it('the selected panel is a tab stop only when it has nothing focusable inside', async () => {
    const host = await fixture(`<bb-tabs value="a">
      <bb-tab data-testid="ta" value="a">First</bb-tab>
      <bb-tab data-testid="tb" value="b">Second</bb-tab>
      <bb-tab-panel data-testid="pa" value="a">Plain text</bb-tab-panel>
      <bb-tab-panel data-testid="pb" value="b"><button type="button">Button</button></bb-tab-panel>
    </bb-tabs>`);
    expect(panel(host, 'pa').getAttribute('tabindex')).toBe('0');
    await vi.waitFor(() => expect(panel(host, 'pb').hasAttribute('tabindex')).toBe(false));
    group(host).value = 'b';
    await settle(host);
    expect(panel(host, 'pb').hasAttribute('tabindex')).toBe(false);
    expect(panel(host, 'pa').hasAttribute('tabindex')).toBe(false);
  });

  it('a panel with one of our own fields inside is no extra tab stop', async () => {
    await import('../../textarea/index.js');
    const host = await fixture(`<bb-tabs value="a">
      <bb-tab value="a">Note</bb-tab>
      <bb-tab-panel data-testid="pa" value="a"><bb-textarea label="Note"></bb-textarea></bb-tab-panel>
    </bb-tabs>`);
    await settle(host);
    expect(panel(host, 'pa').hasAttribute('tabindex')).toBe(false);
  });
});

describe('bb-tabs click activation', () => {
  it('a click selects the tab, focuses it and dispatches bb-change with its value', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    const spy = vi.fn();
    group(host).addEventListener('bb-change', spy);
    tab(host, 'tb').click();
    await settle(host);
    expect(group(host).value).toBe('b');
    expect(document.activeElement).toBe(tab(host, 'tb'));
    expect(spy).toHaveBeenCalledOnce();
    expect((spy.mock.calls[0]?.[0] as CustomEvent<{ value: string }>).detail).toEqual({
      value: 'b',
    });
  });

  it('a click on the selected tab dispatches nothing', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    const spy = vi.fn();
    group(host).addEventListener('bb-change', spy);
    tab(host, 'ta').click();
    await settle(host);
    expect(spy).not.toHaveBeenCalled();
  });

  it('a disabled tab ignores clicks and dispatches nothing', async () => {
    const host = await fixture(`<bb-tabs value="a">
      <bb-tab data-testid="ta" value="a">First</bb-tab>
      <bb-tab data-testid="tb" value="b" disabled>Second</bb-tab>
      <bb-tab-panel value="a">A content</bb-tab-panel>
      <bb-tab-panel value="b">B content</bb-tab-panel>
    </bb-tabs>`);
    const spy = vi.fn();
    group(host).addEventListener('bb-change', spy);
    tab(host, 'tb').click();
    await settle(host);
    expect(group(host).value).toBe('a');
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('bb-tabs keyboard, automatic activation', () => {
  it('ArrowRight moves focus to and selects the next tab', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    tab(host, 'ta').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(document.activeElement).toBe(tab(host, 'tb'));
    expect(group(host).value).toBe('b');
  });

  it('ArrowLeft from the first tab wraps to the last', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    tab(host, 'ta').focus();
    await userEvent.keyboard('{ArrowLeft}');
    await settle(host);
    expect(group(host).value).toBe('c');
  });

  it('ArrowRight from the last tab wraps to the first', async () => {
    const host = await fixture(`<bb-tabs value="c">${THREE}</bb-tabs>`);
    tab(host, 'tc').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('Home and End move to and select the first and last tab', async () => {
    const host = await fixture(`<bb-tabs value="b">${THREE}</bb-tabs>`);
    tab(host, 'tb').focus();
    await userEvent.keyboard('{End}');
    await settle(host);
    expect(group(host).value).toBe('c');
    await userEvent.keyboard('{Home}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('arrow keys skip a disabled tab', async () => {
    const host = await fixture(`<bb-tabs value="a">
      <bb-tab data-testid="ta" value="a">First</bb-tab>
      <bb-tab data-testid="tb" value="b" disabled>Second</bb-tab>
      <bb-tab data-testid="tc" value="c">Third</bb-tab>
      <bb-tab-panel value="a">A</bb-tab-panel>
      <bb-tab-panel value="c">C</bb-tab-panel>
    </bb-tabs>`);
    tab(host, 'ta').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(document.activeElement).toBe(tab(host, 'tc'));
    expect(group(host).value).toBe('c');
  });

  it('reverses ArrowLeft and ArrowRight in RTL', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`, 'rtl');
    tab(host, 'ta').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(group(host).value).toBe('c');
    await userEvent.keyboard('{ArrowLeft}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('Enter and Space select the focused tab', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    tab(host, 'tc').focus();
    await userEvent.keyboard('{Enter}');
    await settle(host);
    expect(group(host).value).toBe('c');
    tab(host, 'tb').focus();
    await userEvent.keyboard(' ');
    await settle(host);
    expect(group(host).value).toBe('b');
  });
});

describe('bb-tabs keyboard, manual activation', () => {
  it('arrow keys move focus without changing the selection', async () => {
    const host = await fixture(`<bb-tabs activation="manual" value="a">${THREE}</bb-tabs>`);
    tab(host, 'ta').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(document.activeElement).toBe(tab(host, 'tb'));
    expect(group(host).value).toBe('a');
    expect(tab(host, 'tb').getAttribute('aria-selected')).toBe('false');
  });

  it('Enter selects the focused tab', async () => {
    const host = await fixture(`<bb-tabs activation="manual" value="a">${THREE}</bb-tabs>`);
    tab(host, 'ta').focus();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await settle(host);
    expect(group(host).value).toBe('b');
  });

  it('Space selects the focused tab', async () => {
    const host = await fixture(`<bb-tabs activation="manual" value="a">${THREE}</bb-tabs>`);
    tab(host, 'ta').focus();
    await userEvent.keyboard('{End}');
    await userEvent.keyboard(' ');
    await settle(host);
    expect(group(host).value).toBe('c');
  });

  it('Home and End move focus only', async () => {
    const host = await fixture(`<bb-tabs activation="manual" value="b">${THREE}</bb-tabs>`);
    tab(host, 'tb').focus();
    await userEvent.keyboard('{End}');
    await settle(host);
    expect(document.activeElement).toBe(tab(host, 'tc'));
    expect(group(host).value).toBe('b');
  });
});

describe('bb-tabs vertical orientation', () => {
  it('ArrowDown and ArrowUp move between tabs and ArrowRight does nothing', async () => {
    const host = await fixture(`<bb-tabs orientation="vertical" value="a">${THREE}</bb-tabs>`);
    tab(host, 'ta').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(document.activeElement).toBe(tab(host, 'ta'));
    await userEvent.keyboard('{ArrowDown}');
    await settle(host);
    expect(group(host).value).toBe('b');
    await userEvent.keyboard('{ArrowUp}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('places the indicator at the selected tab on the block axis', async () => {
    const host = await fixture(`<bb-tabs orientation="vertical" value="b">${THREE}</bb-tabs>`);
    const el = group(host);
    await vi.waitFor(() => {
      const list = tablist(el).getBoundingClientRect();
      const item = tab(host, 'tb').getBoundingClientRect();
      expect(tablist(el).style.getPropertyValue('--bb-indicator-y')).toBe(
        `${Math.round(item.top - list.top)}px`,
      );
      expect(tablist(el).style.getPropertyValue('--bb-indicator-h')).toBe(
        `${Math.round(item.height)}px`,
      );
    });
  });
});

describe('bb-tabs indicator', () => {
  it('sits under the selected tab in the inline axis', async () => {
    const host = await fixture(`<bb-tabs value="c">${THREE}</bb-tabs>`);
    const el = group(host);
    await vi.waitFor(() => {
      const list = tablist(el).getBoundingClientRect();
      const item = tab(host, 'tc').getBoundingClientRect();
      expect(tablist(el).style.getPropertyValue('--bb-indicator-x')).toBe(
        `${Math.round(item.left - list.left)}px`,
      );
      expect(tablist(el).style.getPropertyValue('--bb-indicator-w')).toBe(
        `${Math.round(item.width)}px`,
      );
    });
  });

  it('re-measures when the selected label grows', async () => {
    const host = await fixture(`<bb-tabs value="b">${THREE}</bb-tabs>`);
    const el = group(host);
    const target = tab(host, 'tb');
    target.textContent = 'A tab name that is much longer';
    await settle(host);
    await vi.waitFor(() => {
      const item = target.getBoundingClientRect();
      expect(tablist(el).style.getPropertyValue('--bb-indicator-w')).toBe(
        `${Math.round(item.width)}px`,
      );
    });
  });
});

describe('bb-tabs motion state', () => {
  it('carries data-animating while the indicator and panel move, not on the first render', async () => {
    const host = await fixture(`<bb-tabs value="a">${THREE}</bb-tabs>`);
    const el = group(host);
    await vi.waitFor(() => expect(el.hasAttribute('data-animating')).toBe(false), {
      timeout: 3000,
    });
    el.value = 'b';
    await el.updateComplete;
    expect(el.hasAttribute('data-animating')).toBe(true);
    await vi.waitFor(() => expect(el.hasAttribute('data-animating')).toBe(false), {
      timeout: 3000,
    });
  });
});
