/**
 * Unit tests for bb-tooltip, run in a real browser by Vitest browser mode.
 *
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then wait for the element before reading the DOM.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 * - No sleeps: open and close after a delay are awaited with `vi.waitFor`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbTooltip } from '../class.js';
import '../index.js';

/** Mount markup, wait for the first render, and return the typed tooltip. */
async function fixture(markup: string): Promise<BbTooltip> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbTooltip>('bb-tooltip');
  if (!el) throw new Error('fixture: no bb-tooltip in markup');
  await el.updateComplete;
  return el;
}

/** The trigger button inside the fixture. */
function trigger(el: BbTooltip): HTMLButtonElement {
  const button = el.querySelector<HTMLButtonElement>('button');
  if (!button) throw new Error('fixture: no trigger button');
  return button;
}

/** A shadow part of the tooltip. */
function part(el: BbTooltip, name: string): HTMLElement {
  const node = el.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  if (!node) throw new Error(`part ${name} not rendered`);
  return node;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-tooltip description', () => {
  it('links the trigger to the text with aria-describedby', async () => {
    const el = await fixture(
      '<bb-tooltip content="About shipping"><button>Shipping</button></bb-tooltip>',
    );
    const text = el.querySelector<HTMLElement>(':scope > [data-bb-tooltip-text]');
    expect(text?.textContent).toBe('About shipping');
    const ids = (trigger(el).getAttribute('aria-describedby') ?? '').split(/\s+/);
    expect(ids).toContain(text?.id);
  });

  it('references a rich content element directly', async () => {
    const el = await fixture(
      '<bb-tooltip><button>Details</button><span slot="content" id="rich-text">Seven days</span></bb-tooltip>',
    );
    expect(trigger(el).getAttribute('aria-describedby')).toContain('rich-text');
  });

  it('puts the tooltip role on the popover surface inside the shadow root', async () => {
    const el = await fixture('<bb-tooltip content="Note"><button>Note</button></bb-tooltip>');
    expect(part(el, 'tooltip').getAttribute('role')).toBe('tooltip');
    expect(part(el, 'tooltip').hasAttribute('tabindex')).toBe(false);
  });
});

describe('bb-tooltip opening and closing', () => {
  it('starts closed', async () => {
    const el = await fixture('<bb-tooltip content="Note"><button>Note</button></bb-tooltip>');
    expect(el.open).toBe(false);
    expect(el.getAttribute('data-state')).toBe('closed');
  });

  it('opens when the trigger receives focus and closes when focus leaves', async () => {
    const el = await fixture('<bb-tooltip content="Note"><button>Note</button></bb-tooltip>');
    trigger(el).focus();
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('open'));
    trigger(el).blur();
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('closed'));
  });

  it('opens on hover after the delay', async () => {
    const el = await fixture(
      '<bb-tooltip content="Note" delay="0"><button>Note</button></bb-tooltip>',
    );
    await userEvent.hover(part(el, 'anchor'));
    await vi.waitFor(() => expect(el.open).toBe(true));
  });

  it('closes on Escape and keeps focus on the trigger', async () => {
    const el = await fixture('<bb-tooltip content="Note"><button>Note</button></bb-tooltip>');
    trigger(el).focus();
    await vi.waitFor(() => expect(el.open).toBe(true));
    await userEvent.keyboard('{Escape}');
    expect(el.open).toBe(false);
    expect(document.activeElement).toBe(trigger(el));
  });

  it('never opens while disabled', async () => {
    const el = await fixture(
      '<bb-tooltip content="Note" disabled><button>Note</button></bb-tooltip>',
    );
    trigger(el).focus();
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('shows and hides when the open property changes', async () => {
    const el = await fixture('<bb-tooltip content="Note"><button>Note</button></bb-tooltip>');
    el.open = true;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('open');
    el.open = false;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('closed');
  });
});

describe('bb-tooltip events and placement', () => {
  it('fires bb-open once when it opens', async () => {
    const el = await fixture('<bb-tooltip content="Note"><button>Note</button></bb-tooltip>');
    const spy = vi.fn();
    el.addEventListener('bb-open', spy);
    el.open = true;
    await el.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('fires bb-close when it closes', async () => {
    const el = await fixture('<bb-tooltip content="Note" open><button>Note</button></bb-tooltip>');
    const spy = vi.fn();
    el.addEventListener('bb-close', spy);
    el.open = false;
    await el.updateComplete;
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('starts on the side of its placement', async () => {
    const el = await fixture(
      '<bb-tooltip content="On the right" placement="right"><button>On the right</button></bb-tooltip>',
    );
    expect(el.getAttribute('data-side')).toBe('right');
  });
});

describe('bb-tooltip motion state', () => {
  it('carries data-animating while it opens and closes, and clears it afterwards', async () => {
    const el = await fixture('<bb-tooltip content="Note"><button>Note</button></bb-tooltip>');
    expect(el.hasAttribute('data-animating')).toBe(false);
    el.open = true;
    await el.updateComplete;
    expect(el.hasAttribute('data-animating')).toBe(true);
    await vi.waitFor(() => expect(el.hasAttribute('data-animating')).toBe(false), {
      timeout: 3000,
    });
    el.open = false;
    await el.updateComplete;
    expect(el.hasAttribute('data-animating')).toBe(true);
    await vi.waitFor(() => expect(el.hasAttribute('data-animating')).toBe(false), {
      timeout: 3000,
    });
  });
});
