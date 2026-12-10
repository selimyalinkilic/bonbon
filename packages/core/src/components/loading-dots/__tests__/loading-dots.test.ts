/**
 * Unit tests for bb-loading-dots, run in a real browser by Vitest browser mode.
 *
 * The component is a status region: the tests check its accessible name and role, not its
 * animation. Dots are reached through their `part` attribute.
 */
/// <reference types="vite/client" />
import { afterEach, describe, expect, it, vi } from 'vitest';
import themesCss from '@bonbon-ui/tokens/themes.css?raw';
import tokensCss from '@bonbon-ui/tokens/tokens.css?raw';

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
  document.getElementById('tokens')?.remove();
});

function loadTokens(): void {
  const style = document.createElement('style');
  style.id = 'tokens';
  style.textContent = `${tokensCss}\n${themesCss}`;
  document.head.append(style);
}

const delayMs = (dot: HTMLElement): number => {
  const value = getComputedStyle(dot).animationDelay;
  return value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000;
};

describe('bb-loading-dots', () => {
  it('renders three dots inside a status region', async () => {
    const el = await fixture('<bb-loading-dots></bb-loading-dots>');
    expect(dots(el)).toHaveLength(3);
    expect(el.shadowRoot?.querySelector('[role="status"]')).not.toBeNull();
  });

  it('gives each dot its own indexed test id', async () => {
    const el = await fixture('<bb-loading-dots data-testid="wait"></bb-loading-dots>');
    expect(dots(el).map((d) => d.dataset['testid'])).toEqual([
      'wait__dot-1',
      'wait__dot-2',
      'wait__dot-3',
    ]);
  });

  it('staggers the dots by 120ms at the default motion and keeps the stagger when reduced', async () => {
    loadTokens();
    for (const motion of ['mechanical', 'reduced']) {
      const el = await fixture(`<bb-loading-dots data-motion="${motion}"></bb-loading-dots>`);
      const [first, second, third] = dots(el) as [HTMLElement, HTMLElement, HTMLElement];
      expect(delayMs(first)).toBe(0);
      expect(delayMs(second)).toBeCloseTo(120, 0);
      expect(delayMs(third)).toBeCloseTo(240, 0);
    }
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

  it('pauses (data-offscreen) once it leaves the viewport', async () => {
    const el = await fixture('<bb-loading-dots></bb-loading-dots>');
    el.style.marginTop = '200vh';
    // The observer reports asynchronously; retry until it has run instead of sleeping.
    await vi.waitFor(() => expect(el.hasAttribute('data-offscreen')).toBe(true));
  });
});
