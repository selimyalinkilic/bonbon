/**
 * Unit tests for bb-loading-dots, run in a real browser by Vitest browser mode.
 *
 * The component is a status region: the tests check its accessible name and role, not its
 * animation. Dots are reached through their `part` attribute.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbLoadingDots } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbLoadingDots> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbLoadingDots>('bb-loading-dots');
  if (!el) throw new Error('fixture: no bb-loading-dots in markup');
  await el.updateComplete;
  return el;
}

function dots(el: BbLoadingDots): HTMLElement[] {
  return Array.from(el.shadowRoot?.querySelectorAll<HTMLElement>('[part~="dot"]') ?? []);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-loading-dots', () => {
  it('renders three dots inside a status region', async () => {
    const el = await fixture('<bb-loading-dots></bb-loading-dots>');
    expect(dots(el)).toHaveLength(3);
    expect(el.shadowRoot?.querySelector('[role="status"]')).not.toBeNull();
  });

  it('sets data-state="loading" on the host', async () => {
    const el = await fixture('<bb-loading-dots></bb-loading-dots>');
    expect(el.getAttribute('data-state')).toBe('loading');
  });

  it('announces the built-in label in the document language when no label is given', async () => {
    const el = await fixture('<bb-loading-dots></bb-loading-dots>');
    const label = el.shadowRoot?.querySelector('[role="status"]')?.textContent?.trim();
    expect(label).toBeTruthy();
  });

  it('announces a custom label instead of the built-in one', async () => {
    const el = await fixture('<bb-loading-dots label="Veriler getiriliyor"></bb-loading-dots>');
    expect(el.shadowRoot?.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Veriler getiriliyor',
    );
  });

  it('reflects size to an attribute and defaults to md', async () => {
    const el = await fixture('<bb-loading-dots></bb-loading-dots>');
    expect(el.size).toBe('md');
    expect(el.getAttribute('size')).toBe('md');

    el.size = 'lg';
    await el.updateComplete;
    expect(el.getAttribute('size')).toBe('lg');
  });

  it('pauses (data-paused) once it leaves the viewport', async () => {
    const el = await fixture('<bb-loading-dots></bb-loading-dots>');
    el.style.marginTop = '200vh';
    // The observer reports asynchronously; retry until it has run instead of sleeping.
    await vi.waitFor(() => expect(el.hasAttribute('data-paused')).toBe(true));
  });
});
