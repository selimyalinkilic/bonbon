/**
 * Unit tests for bb-badge, run in a real browser by Vitest browser mode.
 *
 * Pattern for the bonbon-add-test skill: one `describe` per behaviour group, `it` names the
 * observed behaviour, internals reached only through the stable `part` attribute.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbBadge } from '../class.js';
import '../index.js';

/** Mount markup, wait for the first render, and return the typed element. */
async function fixture(markup: string): Promise<BbBadge> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbBadge>('bb-badge');
  if (!el) throw new Error('fixture: no bb-badge in markup');
  await el.updateComplete;
  return el;
}

/** A node inside the shadow root, found by its `part`. */
function part(el: BbBadge, name: string): HTMLElement | null {
  return el.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`) ?? null;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-badge properties', () => {
  it('defaults to the accent variant at md size, without dot, pulse or live', async () => {
    const el = await fixture('<bb-badge>Active</bb-badge>');
    expect(el.variant).toBe('accent');
    expect(el.size).toBe('md');
    expect(el.dot).toBe(false);
    expect(el.pulse).toBe(false);
    expect(el.live).toBe(false);
    expect(el.getAttribute('data-state')).toBe('idle');
  });

  it('reflects variant, size and dot to attributes', async () => {
    const el = await fixture('<bb-badge variant="success" size="sm" dot>Ready</bb-badge>');
    expect(el.getAttribute('variant')).toBe('success');
    expect(el.getAttribute('size')).toBe('sm');
    expect(el.hasAttribute('dot')).toBe(true);
  });

  it('shows the visible text', async () => {
    const el = await fixture('<bb-badge variant="error">Error: payment failed</bb-badge>');
    expect(el.textContent?.trim()).toBe('Error: payment failed');
    // The text is slotted light DOM, so it shows in the default slot's assigned nodes.
    const slot = part(el, 'base')?.querySelector<HTMLSlotElement>('slot:not([name])');
    const assigned = slot
      ?.assignedNodes()
      .map((n) => n.textContent)
      .join('');
    expect(assigned).toContain('Error: payment failed');
  });
});

describe('bb-badge dot and pulse', () => {
  it('renders no dot by default', async () => {
    const el = await fixture('<bb-badge>Active</bb-badge>');
    expect(part(el, 'dot')).toBeNull();
  });

  it('renders a decorative dot hidden from assistive tech when dot is set', async () => {
    const el = await fixture('<bb-badge variant="success" dot>Ready</bb-badge>');
    const dot = part(el, 'dot');
    expect(dot).not.toBeNull();
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the dot when only pulse is set, because pulse implies dot', async () => {
    const el = await fixture('<bb-badge variant="info" pulse>Live</bb-badge>');
    expect(part(el, 'dot')).not.toBeNull();
  });
});

describe('bb-badge live announcement', () => {
  it('has no status role by default', async () => {
    const el = await fixture('<bb-badge>Active</bb-badge>');
    expect(part(el, 'base')?.hasAttribute('role')).toBe(false);
  });

  it('gets role="status" when live is set', async () => {
    const el = await fixture('<bb-badge live variant="warning">Waiting</bb-badge>');
    expect(part(el, 'base')?.getAttribute('role')).toBe('status');
  });

  it('removes role="status" when live is turned off again', async () => {
    const el = await fixture('<bb-badge live>Waiting</bb-badge>');
    el.live = false;
    await el.updateComplete;
    expect(part(el, 'base')?.hasAttribute('role')).toBe(false);
  });
});

describe('bb-badge content change', () => {
  it('does not pop on the first render', async () => {
    const el = await fixture('<bb-badge>Active</bb-badge>');
    expect(part(el, 'base')?.hasAttribute('data-popping')).toBe(false);
  });

  it('pops once when the text changes after the first render', async () => {
    const el = await fixture('<bb-badge live>Active</bb-badge>');
    el.textContent = 'Sent';
    await vi.waitFor(() => expect(part(el, 'base')?.hasAttribute('data-popping')).toBe(true));
  });
});
