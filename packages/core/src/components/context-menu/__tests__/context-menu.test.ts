/** Unit tests for bb-context-menu. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbContextMenu } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbContextMenu> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-context-menu')!;
  await settled(el);
  return el;
}
async function settled(el: BbContextMenu): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-context-menu', () => {
  const M =
    '<bb-context-menu label="File"><p slot="area">plan</p><bb-menu-item value="open">Open</bb-menu-item></bb-context-menu>';
  const ask = (el: BbContextMenu, init: MouseEventInit = {}) => {
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      composed: true,
      cancelable: true,
      button: 2,
      clientX: 40,
      clientY: 30,
      ...init,
    });
    el.querySelector('p')!.dispatchEvent(event);
    return event;
  };

  it('opens at the pointer instead of the menu of the browser', async () => {
    const el = await fixture(M);
    expect(ask(el).defaultPrevented).toBe(true);
    await settled(el);
    expect(el.open).toBe(true);
    const box = el.shadowRoot!.querySelector('[part="anchor"]')!.getBoundingClientRect();
    expect([Math.round(box.left), Math.round(box.top)]).toEqual([40, 30]);
  });

  it('leaves the menu of the browser to a click with Shift', async () => {
    const el = await fixture(M);
    expect(ask(el, { shiftKey: true }).defaultPrevented).toBe(false);
    await settled(el);
    expect(el.open).toBe(false);
  });

  it('opens only the inner one of two', async () => {
    const outer = await fixture(
      `<bb-context-menu label="Outer"><div slot="area">${M}</div><bb-menu-item>Paste</bb-menu-item></bb-context-menu>`,
    );
    const inner = outer.querySelector('bb-context-menu')!;
    ask(inner);
    await settled(inner);
    expect([outer.open, inner.open]).toEqual([false, true]);
  });
});
