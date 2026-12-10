/**
 * Unit tests for bb-toast, bb-toast-region and the toast() API, run in a real browser by Vitest
 * browser mode.
 *
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Timers are faked only where a test advances time; everything else waits on real events.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbToast, BbToastRegion } from '../class.js';
import { toast } from '../toast-api.js';
import '../index.js';

/** Wait for the next animation frame, so slotchange-driven re-flows have run. */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/** Let pending microtasks (slotchange, focusout) run without relying on timers. */
async function flush(): Promise<void> {
  for (let i = 0; i < 4; i += 1) await Promise.resolve();
}

/** Mount markup, wait for the first render, and return the typed toast element. */
async function fixture(markup: string): Promise<BbToast> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbToast>('bb-toast');
  if (!el) throw new Error('fixture: no bb-toast in markup');
  await el.updateComplete;
  return el;
}

/** A shadow part of a toast (`part="close"`, `part="toast"`, ...). */
function part(el: BbToast, name: string): HTMLElement {
  const found = el.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  if (!found) throw new Error(`fixture: no part "${name}"`);
  return found;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('toast() API', () => {
  it('creates a region and the toast when the page has none', () => {
    const handle = toast({ message: 'Kaydedildi.', testId: 'saved' });
    const region = document.querySelector<BbToastRegion>('bb-toast-region');
    expect(region).not.toBeNull();
    expect(region?.placement).toBe('bottom-end');
    expect(handle.element?.parentElement).toBe(region);
    expect(handle.element?.textContent?.trim()).toBe('Kaydedildi.');
    expect(handle.element?.getAttribute('data-testid')).toBe('saved');
  });

  it('uses the placement option for the region it creates', async () => {
    toast({ message: 'Üstte', placement: 'top-start' });
    const region = document.querySelector<BbToastRegion>('bb-toast-region');
    await region?.updateComplete;
    expect(region?.getAttribute('placement')).toBe('top-start');
  });

  it('uses the first region already on the page instead of creating one', async () => {
    const host = document.createElement('div');
    host.innerHTML = '<bb-toast-region data-testid="existing"></bb-toast-region>';
    document.body.append(host);
    const region = host.querySelector<BbToastRegion>('bb-toast-region');
    const handle = toast('Aynı bölge');
    expect(document.querySelectorAll('bb-toast-region')).toHaveLength(1);
    expect(handle.element?.parentElement).toBe(region);
  });

  it('dismiss() closes the toast and resolves closed with api', async () => {
    const handle = toast({ message: 'Kapanacak', duration: 0 });
    handle.dismiss();
    expect(await handle.closed).toBe('api');
    expect(handle.element?.isClosing).toBe(true);
  });

  it('resolves closed with timeout when its duration runs out', async () => {
    const handle = toast({ message: 'Kısa', duration: 30 });
    expect(await handle.closed).toBe('timeout');
  });

  it('an action button runs onClick once and dismisses with dismiss', async () => {
    const onClick = vi.fn();
    const handle = toast({
      message: 'Geri alınabilir',
      duration: 0,
      action: { label: 'Geri al', onClick },
    });
    const action = handle.element?.querySelector<HTMLButtonElement>('button[slot="action"]');
    expect(action?.textContent).toBe('Geri al');
    action?.click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(await handle.closed).toBe('dismiss');
  });

  it('keeps a toast with duration 0 until it is dismissed', async () => {
    vi.useFakeTimers();
    const handle = toast({ message: 'Kalıcı', duration: 0 });
    await flush();
    vi.advanceTimersByTime(60_000);
    expect(handle.element?.getAttribute('data-state')).toBe('open');
    handle.dismiss();
    expect(handle.element?.getAttribute('data-state')).toBe('closed');
  });
});

describe('region queue', () => {
  it('shows at most max toasts and queues the rest', async () => {
    const host = document.createElement('div');
    host.innerHTML =
      '<bb-toast-region max="2"><bb-toast duration="0">Bir</bb-toast><bb-toast duration="0">İki</bb-toast><bb-toast duration="0">Üç</bb-toast></bb-toast-region>';
    document.body.append(host);
    const toasts = Array.from(host.querySelectorAll<BbToast>('bb-toast'));
    await nextFrame();
    expect(toasts.map((t) => t.released)).toEqual([true, true, false]);
    expect(toasts[2]?.hidden).toBe(true);
  });

  it('a dismissed toast lets the next queued one in', async () => {
    const host = document.createElement('div');
    host.innerHTML =
      '<bb-toast-region max="1"><bb-toast duration="0">Bir</bb-toast><bb-toast duration="0">İki</bb-toast></bb-toast-region>';
    document.body.append(host);
    const [first, second] = Array.from(host.querySelectorAll<BbToast>('bb-toast'));
    await nextFrame();
    expect(second?.released).toBe(false);

    first?.dismiss('dismiss');
    await expect.poll(() => second?.released).toBe(true);
  });
});

describe('timer and pause', () => {
  it('hover pauses the timer, and leaving resumes it with the time that was left', async () => {
    vi.useFakeTimers();
    const handle = toast({ message: 'Üzerinde dur', duration: 1000 });
    await flush();
    const el = handle.element as BbToast;

    vi.advanceTimersByTime(600);
    el.dispatchEvent(new PointerEvent('pointerenter'));
    expect(el.hasAttribute('data-paused')).toBe(true);
    vi.advanceTimersByTime(5000);
    expect(el.getAttribute('data-state')).toBe('open');

    el.dispatchEvent(new PointerEvent('pointerleave'));
    expect(el.hasAttribute('data-paused')).toBe(false);
    vi.advanceTimersByTime(399);
    expect(el.getAttribute('data-state')).toBe('open');
    vi.advanceTimersByTime(1);
    expect(el.getAttribute('data-state')).toBe('closed');
  });

  it('focus inside the toast pauses the timer until focus leaves', async () => {
    vi.useFakeTimers();
    const handle = toast({ message: 'Odak', duration: 1000 });
    await flush();
    const el = handle.element as BbToast;

    part(el, 'close').focus();
    expect(el.hasAttribute('data-paused')).toBe(true);
    vi.advanceTimersByTime(5000);
    expect(el.getAttribute('data-state')).toBe('open');

    const other = document.createElement('button');
    document.body.append(other);
    other.focus();
    await flush();
    expect(el.hasAttribute('data-paused')).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(el.getAttribute('data-state')).toBe('closed');
  });
});

describe('keyboard and roles', () => {
  it('Escape on a focused toast dismisses it with reason dismiss', async () => {
    const handle = toast({ message: 'Escape ile kapan', duration: 0 });
    await nextFrame();
    part(handle.element as BbToast, 'close').focus();
    await userEvent.keyboard('{Escape}');
    expect(await handle.closed).toBe('dismiss');
  });

  it('an error toast is announced with role alert', async () => {
    const el = await fixture(
      '<bb-toast variant="error" duration="0">Bağlantı kurulamadı.</bb-toast>',
    );
    expect(part(el, 'toast').getAttribute('role')).toBe('alert');
    expect(part(el, 'toast').localName).toBe('div');
  });

  it('the other variants are output elements, which are polite status', async () => {
    for (const variant of ['info', 'success', 'warning', 'neutral']) {
      const el = await fixture(`<bb-toast variant="${variant}" duration="0">Not</bb-toast>`);
      expect(part(el, 'toast').localName).toBe('output');
      expect(part(el, 'toast').hasAttribute('role')).toBe(false);
      document.body.innerHTML = '';
    }
  });
});
