/** The stand-in exit for browsers without `overlay`, forced here in a browser that has it. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BbPopover } from '../../components/popover/class.js';
import '../../components/popover/index.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

async function open(): Promise<{ el: BbPopover; surface: HTMLElement }> {
  // The component loads it when it first opens; have it ready.
  await import('../exit.js');
  document.body.innerHTML = `<div style="--bb-dur:400ms"><bb-popover><button slot="trigger">View</button><p>Text</p></bb-popover></div>`;
  const el = document.querySelector<BbPopover>('bb-popover');
  const surface = el?.shadowRoot?.querySelector<HTMLElement>('[part~="popover"]');
  if (!el) throw new Error('fixture: no bb-popover');
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  await wait(50);
  const found = surface ?? el.shadowRoot?.querySelector<HTMLElement>('[part~="popover"]');
  if (!found) throw new Error('fixture: no surface');
  return { el, surface: found };
}

beforeEach(() => {
  const real = CSS.supports.bind(CSS);
  vi.spyOn(CSS, 'supports').mockImplementation((...args: string[]) =>
    args[0] === 'overlay' ? false : real(...(args as [string, string])),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('exit without overlay support', () => {
  it('keeps the closed popover displayed until its transitions are done', async () => {
    const { el, surface } = await open();
    el.close();
    await el.updateComplete;
    expect(el.dataset['state']).toBe('closed');
    expect(surface.matches(':popover-open')).toBe(false);
    expect(surface.hasAttribute('data-closing')).toBe(true);
    expect(getComputedStyle(surface).display).toBe('block');
    await vi.waitFor(() => expect(surface.hasAttribute('data-closing')).toBe(false));
    expect(el.style.willChange).toBe('');
  });

  it('also when the browser closes it', async () => {
    const { el, surface } = await open();
    surface.hidePopover();
    expect(surface.hasAttribute('data-closing')).toBe(true);
    await vi.waitFor(() => expect(el.open).toBe(false));
    await vi.waitFor(() => expect(surface.hasAttribute('data-closing')).toBe(false));
  });

  it('ends the exit when it opens again', async () => {
    const { el, surface } = await open();
    el.close();
    await el.updateComplete;
    expect(surface.hasAttribute('data-closing')).toBe(true);
    el.show();
    await el.updateComplete;
    expect(surface.hasAttribute('data-closing')).toBe(false);
    await wait(100);
    expect(surface.matches(':popover-open')).toBe(true);
  });

  it('skips the exit with reduced motion', async () => {
    const { el, surface } = await open();
    el.setAttribute('data-motion', 'reduced');
    el.close();
    await el.updateComplete;
    await wait(50);
    expect(surface.hasAttribute('data-closing')).toBe(false);
  });
});
