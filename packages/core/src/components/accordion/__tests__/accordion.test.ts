/**
 * Unit tests for bb-accordion and bb-accordion-item, run in a real browser by Vitest browser mode.
 *
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then wait for every element's `updateComplete` before reading.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 * - No sleeps: async state (the native `toggle` event) is awaited with `vi.waitFor`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbAccordion, BbAccordionItem } from '../class.js';
import '../index.js';

/** Mount markup, wait for the group and then its items to render, and return the host. */
async function fixture(markup: string): Promise<HTMLElement> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const group = host.querySelector<BbAccordion>('bb-accordion');
  if (group) await group.updateComplete;
  await Promise.all(
    Array.from(host.querySelectorAll<BbAccordionItem>('bb-accordion-item')).map(
      (el) => el.updateComplete,
    ),
  );
  return host;
}

/** The item with the given `data-testid`. */
function item(host: ParentNode, testid: string): BbAccordionItem {
  const el = host.querySelector<BbAccordionItem>(`bb-accordion-item[data-testid="${testid}"]`);
  if (!el) throw new Error(`fixture: no item ${testid}`);
  return el;
}

/** A node inside the item's shadow root, found by its `part`. */
function part(el: BbAccordionItem, name: string): HTMLElement {
  const node = el.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  if (!node) throw new Error(`part ${name} not rendered`);
  return node;
}

/** Three items used by the group tests. */
const THREE = `
  <bb-accordion-item data-testid="a"><span slot="summary">First</span><p>A content</p></bb-accordion-item>
  <bb-accordion-item data-testid="b"><span slot="summary">Second</span><p>B content</p></bb-accordion-item>
  <bb-accordion-item data-testid="c"><span slot="summary">Third</span><p>C content</p></bb-accordion-item>
`;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-accordion-item properties', () => {
  it('starts closed, enabled, at heading level 3', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x"><span slot="summary">Question</span></bb-accordion-item>',
    );
    const el = item(host, 'x');
    expect(el.open).toBe(false);
    expect(el.disabled).toBe(false);
    expect(el.headingLevel).toBe(3);
    expect(el.getAttribute('data-state')).toBe('closed');
    expect(part(el, 'heading').tagName).toBe('H3');
  });

  it('reflects open and disabled to attributes', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x"><span slot="summary">Question</span></bb-accordion-item>',
    );
    const el = item(host, 'x');
    el.open = true;
    el.disabled = true;
    await el.updateComplete;
    expect(el.hasAttribute('open')).toBe(true);
    expect(el.hasAttribute('disabled')).toBe(true);
    expect(el.getAttribute('data-state')).toBe('open');
  });

  it.each([2, 4, 6])('renders a native h%i for heading-level="%i"', async (level) => {
    const host = await fixture(
      `<bb-accordion-item data-testid="x" heading-level="${level}"><span slot="summary">Question</span></bb-accordion-item>`,
    );
    expect(part(item(host, 'x'), 'heading').tagName).toBe(`H${level}`);
  });

  it('falls back to h3 for a heading level outside 2 to 6', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x" heading-level="7"><span slot="summary">Question</span></bb-accordion-item>',
    );
    expect(part(item(host, 'x'), 'heading').tagName).toBe('H3');
  });
});

describe('bb-accordion-item toggling', () => {
  it('opens on a click of the summary and emits bb-toggle with open true', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x"><span slot="summary">Question</span><p>Answer</p></bb-accordion-item>',
    );
    const el = item(host, 'x');
    const spy = vi.fn();
    el.addEventListener('bb-toggle', spy);
    part(el, 'summary').click();
    expect(part(el, 'details').matches('[open]')).toBe(true);
    await vi.waitFor(() => expect(el.open).toBe(true));
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('open');
    expect(spy).toHaveBeenCalledOnce();
    expect((spy.mock.calls[0]?.[0] as CustomEvent<{ open: boolean }>).detail).toEqual({
      open: true,
    });
  });

  it('closes on a second click and emits bb-toggle with open false', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x" open><span slot="summary">Question</span><p>Answer</p></bb-accordion-item>',
    );
    const el = item(host, 'x');
    const spy = vi.fn();
    el.addEventListener('bb-toggle', spy);
    part(el, 'summary').click();
    await vi.waitFor(() => expect(el.open).toBe(false));
    expect(spy).toHaveBeenCalledOnce();
    expect((spy.mock.calls[0]?.[0] as CustomEvent<{ open: boolean }>).detail).toEqual({
      open: false,
    });
  });

  it('shows the content once the item is open', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x"><span slot="summary">Question</span><p>Answer</p></bb-accordion-item>',
    );
    const el = item(host, 'x');
    const content = part(el, 'content');
    expect(content.checkVisibility()).toBe(false);
    part(el, 'summary').click();
    await vi.waitFor(() => expect(el.open).toBe(true));
    expect(content.checkVisibility()).toBe(true);
  });

  it('keeps the item closed and the summary out of the tab order when disabled', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x" disabled><span slot="summary">Question</span><p>Answer</p></bb-accordion-item>',
    );
    const el = item(host, 'x');
    const summary = part(el, 'summary');
    const spy = vi.fn();
    el.addEventListener('bb-toggle', spy);
    expect(summary.getAttribute('tabindex')).toBe('-1');
    expect(summary.getAttribute('aria-disabled')).toBe('true');
    summary.click();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('details')?.open).toBe(false);
    expect(el.open).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('removes the disabled markers when the item is enabled again', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x" disabled><span slot="summary">Question</span></bb-accordion-item>',
    );
    const el = item(host, 'x');
    el.disabled = false;
    await el.updateComplete;
    expect(part(el, 'summary').hasAttribute('aria-disabled')).toBe(false);
    expect(part(el, 'summary').hasAttribute('tabindex')).toBe(false);
  });
});

describe('bb-accordion-item keyboard', () => {
  it('toggles with Enter on the focused summary', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x"><span slot="summary">Question</span><p>Answer</p></bb-accordion-item>',
    );
    const el = item(host, 'x');
    part(el, 'summary').focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(el.open).toBe(true));
  });

  it('toggles with Space on the focused summary', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x"><span slot="summary">Question</span><p>Answer</p></bb-accordion-item>',
    );
    const el = item(host, 'x');
    part(el, 'summary').focus();
    await userEvent.keyboard(' ');
    await vi.waitFor(() => expect(el.open).toBe(true));
  });

  it('does not toggle with Enter when disabled', async () => {
    const host = await fixture(
      '<bb-accordion-item data-testid="x" disabled><span slot="summary">Question</span></bb-accordion-item>',
    );
    const el = item(host, 'x');
    part(el, 'summary').focus();
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.open).toBe(false);
  });
});

describe('bb-accordion exclusive group', () => {
  it('reflects exclusive to an attribute and is off by default', async () => {
    const host = await fixture(`<bb-accordion data-testid="g">${THREE}</bb-accordion>`);
    const group = host.querySelector<BbAccordion>('bb-accordion')!;
    expect(group.exclusive).toBe(false);
    group.exclusive = true;
    await group.updateComplete;
    expect(group.hasAttribute('exclusive')).toBe(true);
  });

  it('gives every item the same native group name only while exclusive', async () => {
    const host = await fixture(`<bb-accordion exclusive>${THREE}</bb-accordion>`);
    const names = ['a', 'b', 'c'].map((id) => item(host, id).name);
    expect(names[0]).not.toBe('');
    expect(new Set(names).size).toBe(1);

    const group = host.querySelector<BbAccordion>('bb-accordion')!;
    group.exclusive = false;
    await group.updateComplete;
    for (const id of ['a', 'b', 'c']) expect(item(host, id).name).toBe('');
  });

  it('closes the open item when another item opens', async () => {
    const host = await fixture(`<bb-accordion exclusive>${THREE}</bb-accordion>`);
    const a = item(host, 'a');
    const b = item(host, 'b');
    part(a, 'summary').click();
    await vi.waitFor(() => expect(a.open).toBe(true));

    part(b, 'summary').click();
    await vi.waitFor(() => expect(b.open).toBe(true));
    await vi.waitFor(() => expect(a.open).toBe(false));
    expect(item(host, 'c').open).toBe(false);
  });

  it('keeps several items open when the group is not exclusive', async () => {
    const host = await fixture(`<bb-accordion>${THREE}</bb-accordion>`);
    const a = item(host, 'a');
    const b = item(host, 'b');
    part(a, 'summary').click();
    await vi.waitFor(() => expect(a.open).toBe(true));
    part(b, 'summary').click();
    await vi.waitFor(() => expect(b.open).toBe(true));
    expect(a.open).toBe(true);
  });

  it('keeps only the first of several items that start open', async () => {
    const host = await fixture(`
      <bb-accordion exclusive>
        <bb-accordion-item data-testid="a" open><span slot="summary">First</span></bb-accordion-item>
        <bb-accordion-item data-testid="b" open><span slot="summary">Second</span></bb-accordion-item>
      </bb-accordion>`);
    await vi.waitFor(() => expect(item(host, 'b').open).toBe(false));
    expect(item(host, 'a').open).toBe(true);
  });
});
