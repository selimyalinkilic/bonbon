/**
 * Unit tests for bb-progress, run in a real browser by Vitest browser mode.
 *
 * The bar is a progressbar: the tests read its ARIA values and its state attribute, and reach the
 * track and the live region through their `part` attribute.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbProgress } from '../class.js';
import '../index.js';

/** Mount markup in a Turkish context, wait for the first render, and return the element. */
async function fixture(markup: string): Promise<BbProgress> {
  const host = document.createElement('div');
  host.lang = 'tr';
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbProgress>('bb-progress');
  if (!el) throw new Error('fixture: no bb-progress in markup');
  await el.updateComplete;
  return el;
}

const liveRegion = (el: BbProgress): HTMLElement | null =>
  el.shadowRoot?.querySelector<HTMLElement>('[aria-live]') ?? null;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-progress semantics', () => {
  it('exposes a progressbar with min, max, now and a percent text', async () => {
    const el = await fixture('<bb-progress label="Yükleme" value="40"></bb-progress>');
    expect(el.getAttribute('role')).toBe('progressbar');
    expect(el.getAttribute('aria-valuemin')).toBe('0');
    expect(el.getAttribute('aria-valuemax')).toBe('100');
    expect(el.getAttribute('aria-valuenow')).toBe('40');
    expect(el.getAttribute('aria-valuetext')).toMatch(/40/);
  });

  it('measures the value against a custom max', async () => {
    const el = await fixture('<bb-progress label="Adım" value="2" max="8"></bb-progress>');
    expect(el.getAttribute('aria-valuemax')).toBe('8');
    expect(el.getAttribute('aria-valuenow')).toBe('2');
    expect(el.getAttribute('data-value')).toBe('25');
  });

  it('clamps values to the range from 0 to max', async () => {
    const el = await fixture('<bb-progress label="Yükleme" value="150"></bb-progress>');
    expect(el.getAttribute('aria-valuenow')).toBe('100');
    el.value = -20;
    await el.updateComplete;
    expect(el.getAttribute('aria-valuenow')).toBe('0');
    expect(el.getAttribute('data-value')).toBe('0');
  });

  it('rounds the percentage on data-value', async () => {
    const el = await fixture('<bb-progress label="Yükleme" value="66.6"></bb-progress>');
    expect(el.getAttribute('data-value')).toBe('67');
  });

  it('indeterminate: no aria-valuenow, no data-value, loading text, and its own state', async () => {
    const el = await fixture('<bb-progress label="Hazırlanıyor" indeterminate></bb-progress>');
    expect(el.getAttribute('role')).toBe('progressbar');
    expect(el.hasAttribute('aria-valuenow')).toBe(false);
    expect(el.hasAttribute('data-value')).toBe(false);
    expect(el.getAttribute('data-state')).toBe('indeterminate');
    expect(el.getAttribute('aria-valuetext')).toBe('Yükleniyor');
  });

  it('is in the complete state at max and reports 100', async () => {
    const el = await fixture('<bb-progress label="Kurulum" value="100"></bb-progress>');
    expect(el.getAttribute('data-state')).toBe('complete');
    expect(el.getAttribute('data-value')).toBe('100');
  });
});

describe('bb-progress naming', () => {
  it('takes its accessible name from the label attribute', async () => {
    const el = await fixture('<bb-progress label="Yükleme" value="10"></bb-progress>');
    expect(el.getAttribute('aria-label')).toBe('Yükleme');
  });

  it('takes its accessible name from the label slot when there is no label attribute', async () => {
    const el = await fixture(
      '<bb-progress value="10"><span slot="label">Dosya</span></bb-progress>',
    );
    await vi.waitFor(() => expect(el.getAttribute('aria-label')).toBe('Dosya'));
  });
});

describe('bb-progress visible text', () => {
  it('shows the percentage only with show-value, hidden from assistive tech', async () => {
    const shown = await fixture(
      '<bb-progress label="Yükleme" value="40" show-value></bb-progress>',
    );
    const value = shown.shadowRoot?.querySelector<HTMLElement>('[part~="value"]');
    expect(value?.textContent).toMatch(/40/);
    expect(value?.getAttribute('aria-hidden')).toBe('true');

    const hidden = await fixture('<bb-progress label="Yükleme" value="40"></bb-progress>');
    expect(hidden.shadowRoot?.querySelector('[part~="value"]')).toBeNull();
  });

  it('draws the ring variant with a fill on a circle', async () => {
    const el = await fixture(
      '<bb-progress variant="ring" label="Halka" value="65" show-value></bb-progress>',
    );
    expect(el.shadowRoot?.querySelector('[part~="track"].ring')).not.toBeNull();
    expect(el.shadowRoot?.querySelector('circle[part~="fill"]')).not.toBeNull();
  });
});

describe('bb-progress completion', () => {
  it('announces completion once through the live region', async () => {
    const el = await fixture('<bb-progress label="İndirme" value="40"></bb-progress>');
    expect(liveRegion(el)?.textContent?.trim()).toBe('');

    el.value = 100;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('complete');
    expect(liveRegion(el)?.textContent?.trim()).toBe('Tamamlandı');

    // Setting the same value again is not a new completion, so the text does not repeat.
    el.value = 100;
    await el.updateComplete;
    expect(liveRegion(el)?.textContent?.trim()).toBe('Tamamlandı');

    el.value = 60;
    await el.updateComplete;
    expect(liveRegion(el)?.textContent?.trim()).toBe('');
  });

  it('keeps exactly one live region in the shadow root', async () => {
    const el = await fixture('<bb-progress label="İndirme" value="40"></bb-progress>');
    expect(el.shadowRoot?.querySelectorAll('[aria-live]')).toHaveLength(1);
  });

  it('does not announce when it mounts already complete', async () => {
    const el = await fixture('<bb-progress label="Kurulum" value="100"></bb-progress>');
    expect(liveRegion(el)?.textContent?.trim()).toBe('');
  });
});
