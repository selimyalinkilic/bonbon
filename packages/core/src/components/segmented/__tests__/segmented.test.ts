/**
 * Unit tests for bb-segmented and bb-segment, run in a real browser by Vitest browser mode.
 *
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then wait for the group and its segments before reading.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 * - No sleeps: layout changes are awaited with `vi.waitFor`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbSegment, BbSegmented } from '../class.js';
import '../index.js';

type Updatable = { updateComplete?: Promise<unknown> };

/** Let every custom element under `host` finish rendering; twice, because a group render moves its segments. */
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
function group(host: ParentNode): BbSegmented {
  const el = host.querySelector<BbSegmented>('bb-segmented');
  if (!el) throw new Error('fixture: no bb-segmented');
  return el;
}

/** A segment with the given `data-testid`. */
function seg(host: ParentNode, testid: string): BbSegment {
  const el = host.querySelector<BbSegment>(`bb-segment[data-testid="${testid}"]`);
  if (!el) throw new Error(`fixture: no segment ${testid}`);
  return el;
}

/** The inner element of the group that carries the indicator variables. */
function base(el: BbSegmented): HTMLElement {
  const node = el.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
  if (!node) throw new Error('part base not rendered');
  return node;
}

/** Expected indicator position and width for `item` inside `container`, as the component computes them. */
function expectedIndicator(container: HTMLElement, item: HTMLElement, rtl: boolean) {
  const box = container.getBoundingClientRect();
  const rect = item.getBoundingClientRect();
  const x = rtl ? rect.right - box.right : rect.left - box.left;
  return { x: `${Math.round(x)}px`, w: `${Math.round(rect.width)}px` };
}

/** Three plain segments used by most tests. */
const THREE = `
  <bb-segment data-testid="a" value="a">First</bb-segment>
  <bb-segment data-testid="b" value="b">Second</bb-segment>
  <bb-segment data-testid="c" value="c">Third</bb-segment>`;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-segmented properties', () => {
  it('is a radiogroup with no selection by default', async () => {
    const host = await fixture(`<bb-segmented aria-label="Order">${THREE}</bb-segmented>`);
    const el = group(host);
    expect(el.getAttribute('role')).toBe('radiogroup');
    expect(el.value).toBe('');
    expect(el.hasAttribute('data-value')).toBe(false);
    for (const id of ['a', 'b', 'c']) {
      const s = seg(host, id);
      expect(s.getAttribute('role')).toBe('radio');
      expect(s.getAttribute('data-state')).toBe('inactive');
      expect(s.getAttribute('aria-checked')).toBe('false');
    }
  });

  it('selects the segment whose value matches the value attribute', async () => {
    const host = await fixture(`<bb-segmented value="b">${THREE}</bb-segmented>`);
    expect(group(host).getAttribute('data-value')).toBe('b');
    expect(seg(host, 'b').getAttribute('data-state')).toBe('active');
    expect(seg(host, 'b').getAttribute('aria-checked')).toBe('true');
    expect(seg(host, 'a').getAttribute('data-state')).toBe('inactive');
  });

  it('follows a value set in code and moves the active state with it', async () => {
    const host = await fixture(`<bb-segmented value="a">${THREE}</bb-segmented>`);
    const el = group(host);
    el.value = 'c';
    await settle(host);
    expect(el.getAttribute('data-value')).toBe('c');
    expect(seg(host, 'a').getAttribute('data-state')).toBe('inactive');
    expect(seg(host, 'c').getAttribute('data-state')).toBe('active');
  });

  it('takes the initial selection from a segment written with checked', async () => {
    const host = await fixture(`<bb-segmented>
      <bb-segment data-testid="a" value="x">First</bb-segment>
      <bb-segment data-testid="b" value="y" checked>Second</bb-segment>
    </bb-segmented>`);
    // The group adopts the preset on `slotchange`, after its first render.
    await vi.waitFor(() => expect(group(host).value).toBe('y'));
    await settle(host);
    expect(seg(host, 'b').getAttribute('data-state')).toBe('active');
  });

  it('defaults to size md and reflects a size set in code', async () => {
    const host = await fixture(`<bb-segmented>${THREE}</bb-segmented>`);
    const el = group(host);
    expect(el.size).toBe('md');
    el.size = 'lg';
    await settle(host);
    expect(el.getAttribute('size')).toBe('lg');
  });
});

describe('bb-segmented selection', () => {
  it('a click selects the segment and dispatches input then change', async () => {
    const host = await fixture(`<bb-segmented>${THREE}</bb-segmented>`);
    const el = group(host);
    const order: string[] = [];
    el.addEventListener('input', () => order.push('input'));
    el.addEventListener('change', () => order.push('change'));
    seg(host, 'b').click();
    await settle(host);
    expect(el.value).toBe('b');
    expect(order).toEqual(['input', 'change']);
  });

  it('a click on the selected segment dispatches nothing', async () => {
    const host = await fixture(`<bb-segmented value="b">${THREE}</bb-segmented>`);
    const spy = vi.fn();
    group(host).addEventListener('change', spy);
    seg(host, 'b').click();
    await settle(host);
    expect(spy).not.toHaveBeenCalled();
  });

  it('a disabled segment ignores clicks', async () => {
    const host = await fixture(`<bb-segmented value="a">
      <bb-segment data-testid="a" value="a">First</bb-segment>
      <bb-segment data-testid="b" value="b" disabled>Second</bb-segment>
    </bb-segmented>`);
    const spy = vi.fn();
    group(host).addEventListener('change', spy);
    seg(host, 'b').click();
    await settle(host);
    expect(group(host).value).toBe('a');
    expect(spy).not.toHaveBeenCalled();
    expect(seg(host, 'b').getAttribute('aria-disabled')).toBe('true');
  });

  it('a disabled group ignores clicks and marks every segment aria-disabled', async () => {
    const host = await fixture(`<bb-segmented disabled value="a">${THREE}</bb-segmented>`);
    seg(host, 'c').click();
    await settle(host);
    expect(group(host).value).toBe('a');
    expect(group(host).getAttribute('aria-disabled')).toBe('true');
    for (const id of ['a', 'b', 'c']) {
      expect(seg(host, id).getAttribute('aria-disabled')).toBe('true');
    }
  });

  it('removes aria-disabled from the segments when the group is enabled again', async () => {
    const host = await fixture(`<bb-segmented disabled>${THREE}</bb-segmented>`);
    group(host).disabled = false;
    await settle(host);
    expect(group(host).hasAttribute('aria-disabled')).toBe(false);
    expect(seg(host, 'a').hasAttribute('aria-disabled')).toBe(false);
  });
});

describe('bb-segmented roving tabindex', () => {
  it('only the selected segment is in the tab order', async () => {
    const host = await fixture(`<bb-segmented value="b">${THREE}</bb-segmented>`);
    expect(seg(host, 'b').getAttribute('tabindex')).toBe('0');
    expect(seg(host, 'a').getAttribute('tabindex')).toBe('-1');
    expect(seg(host, 'c').getAttribute('tabindex')).toBe('-1');
  });

  it('with no selection the first enabled segment is the tab stop', async () => {
    const host = await fixture(`<bb-segmented>
      <bb-segment data-testid="a" value="a" disabled>First</bb-segment>
      <bb-segment data-testid="b" value="b">Second</bb-segment>
      <bb-segment data-testid="c" value="c">Third</bb-segment>
    </bb-segmented>`);
    expect(seg(host, 'b').getAttribute('tabindex')).toBe('0');
    expect(seg(host, 'a').getAttribute('tabindex')).toBe('-1');
  });

  it('a disabled group has no tab stop', async () => {
    const host = await fixture(`<bb-segmented disabled value="a">${THREE}</bb-segmented>`);
    for (const id of ['a', 'b', 'c']) expect(seg(host, id).getAttribute('tabindex')).toBe('-1');
  });
});

describe('bb-segmented keyboard', () => {
  it('ArrowRight moves focus to and selects the next segment', async () => {
    const host = await fixture(`<bb-segmented value="a">${THREE}</bb-segmented>`);
    seg(host, 'a').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(document.activeElement).toBe(seg(host, 'b'));
    expect(group(host).value).toBe('b');
  });

  it('ArrowRight from the last segment wraps to the first', async () => {
    const host = await fixture(`<bb-segmented value="c">${THREE}</bb-segmented>`);
    seg(host, 'c').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('ArrowLeft from the first segment wraps to the last', async () => {
    const host = await fixture(`<bb-segmented value="a">${THREE}</bb-segmented>`);
    seg(host, 'a').focus();
    await userEvent.keyboard('{ArrowLeft}');
    await settle(host);
    expect(group(host).value).toBe('c');
  });

  it('ArrowDown and ArrowUp act like the next and previous segment', async () => {
    const host = await fixture(`<bb-segmented value="a">${THREE}</bb-segmented>`);
    seg(host, 'a').focus();
    await userEvent.keyboard('{ArrowDown}');
    await settle(host);
    expect(group(host).value).toBe('b');
    await userEvent.keyboard('{ArrowUp}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('Home and End select the first and last segment', async () => {
    const host = await fixture(`<bb-segmented value="b">${THREE}</bb-segmented>`);
    seg(host, 'b').focus();
    await userEvent.keyboard('{End}');
    await settle(host);
    expect(group(host).value).toBe('c');
    await userEvent.keyboard('{Home}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('arrow keys skip a disabled segment', async () => {
    const host = await fixture(`<bb-segmented value="a">
      <bb-segment data-testid="a" value="a">First</bb-segment>
      <bb-segment data-testid="b" value="b" disabled>Second</bb-segment>
      <bb-segment data-testid="c" value="c">Third</bb-segment>
    </bb-segmented>`);
    seg(host, 'a').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(group(host).value).toBe('c');
    expect(document.activeElement).toBe(seg(host, 'c'));
  });

  it('Space selects the focused segment', async () => {
    const host = await fixture(`<bb-segmented value="a">${THREE}</bb-segmented>`);
    seg(host, 'c').focus();
    await userEvent.keyboard(' ');
    await settle(host);
    expect(group(host).value).toBe('c');
  });

  it('reverses ArrowLeft and ArrowRight in RTL', async () => {
    const host = await fixture(`<bb-segmented value="a">${THREE}</bb-segmented>`, 'rtl');
    seg(host, 'a').focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(host);
    expect(group(host).value).toBe('c');
    await userEvent.keyboard('{ArrowLeft}');
    await settle(host);
    expect(group(host).value).toBe('a');
  });

  it('ignores every key while the group is disabled', async () => {
    const host = await fixture(`<bb-segmented disabled value="a">${THREE}</bb-segmented>`);
    seg(host, 'a').focus();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard(' ');
    await settle(host);
    expect(group(host).value).toBe('a');
  });
});

describe('bb-segmented indicator', () => {
  it('sits under the selected segment of five options', async () => {
    const host = await fixture(`<bb-segmented value="year">
      <bb-segment data-testid="s1" value="day">Day</bb-segment>
      <bb-segment data-testid="s2" value="week">Week</bb-segment>
      <bb-segment data-testid="s3" value="month">Month</bb-segment>
      <bb-segment data-testid="s4" value="year">Year</bb-segment>
      <bb-segment data-testid="s5" value="all">All</bb-segment>
    </bb-segmented>`);
    const el = group(host);
    const target = seg(host, 's4');
    await vi.waitFor(() => {
      const want = expectedIndicator(base(el), target, false);
      expect(base(el).style.getPropertyValue('--bb-indicator-x')).toBe(want.x);
      expect(base(el).style.getPropertyValue('--bb-indicator-w')).toBe(want.w);
    });
  });

  it('moves under the new segment after a selection', async () => {
    const host = await fixture(`<bb-segmented value="a">${THREE}</bb-segmented>`);
    const el = group(host);
    seg(host, 'c').click();
    await settle(host);
    await vi.waitFor(() => {
      const want = expectedIndicator(base(el), seg(host, 'c'), false);
      expect(base(el).style.getPropertyValue('--bb-indicator-x')).toBe(want.x);
    });
  });

  it('measures from the right edge in RTL', async () => {
    const host = await fixture(`<bb-segmented value="b">${THREE}</bb-segmented>`, 'rtl');
    const el = group(host);
    await vi.waitFor(() => {
      const want = expectedIndicator(base(el), seg(host, 'b'), true);
      expect(base(el).style.getPropertyValue('--bb-indicator-x')).toBe(want.x);
      expect(base(el).style.getPropertyValue('--bb-indicator-w')).toBe(want.w);
    });
  });

  it('collapses to zero width with no selection', async () => {
    const host = await fixture(`<bb-segmented>${THREE}</bb-segmented>`);
    const el = group(host);
    await vi.waitFor(() => {
      expect(base(el).style.getPropertyValue('--bb-indicator-w')).toBe('0px');
    });
  });

  it('re-measures when the selected label grows', async () => {
    const host = await fixture(`<bb-segmented value="b">${THREE}</bb-segmented>`);
    const el = group(host);
    const target = seg(host, 'b');
    target.textContent = 'A label that is much longer';
    await settle(host);
    await vi.waitFor(() => {
      const want = expectedIndicator(base(el), target, false);
      expect(base(el).style.getPropertyValue('--bb-indicator-w')).toBe(want.w);
    });
  });
});

describe('bb-segmented form', () => {
  it('submits the selected value under the group name', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<bb-segmented name="plan" value="yearly">
      <bb-segment value="monthly">Monthly</bb-segment>
      <bb-segment value="yearly">Yearly</bb-segment>
    </bb-segmented>`;
    document.body.append(form);
    await settle(form);
    expect(new FormData(form).get('plan')).toBe('yearly');
  });

  it('submits nothing when no segment is selected', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<bb-segmented name="plan">
      <bb-segment value="monthly">Monthly</bb-segment>
    </bb-segmented>`;
    document.body.append(form);
    await settle(form);
    expect(new FormData(form).get('plan')).toBeNull();
  });

  it('is invalid when required and empty, and valid once a value is selected', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<bb-segmented name="plan" required>
      <bb-segment value="monthly">Monthly</bb-segment>
    </bb-segmented>`;
    document.body.append(form);
    const el = group(form);
    await settle(form);
    expect(form.checkValidity()).toBe(false);
    el.value = 'monthly';
    await settle(form);
    expect(form.checkValidity()).toBe(true);
  });

  it('a form reset restores the initial value', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<bb-segmented name="plan" value="monthly">
      <bb-segment value="monthly">Monthly</bb-segment>
      <bb-segment value="yearly">Yearly</bb-segment>
    </bb-segmented>`;
    document.body.append(form);
    const el = group(form);
    await settle(form);
    el.value = 'yearly';
    await settle(form);
    form.reset();
    await settle(form);
    expect(el.value).toBe('monthly');
  });
});
