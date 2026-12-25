/** Unit tests for bb-drawer: what it adds to bb-dialog. Swipes and edges are in the e2e suite. */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BbDialog } from '../../dialog/class.js';
import type { BbDrawer } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbDrawer> {
  document.body.innerHTML = markup;
  const el = document.querySelector<BbDrawer>('bb-drawer');
  if (!el) throw new Error('fixture: no bb-drawer');
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-drawer', () => {
  it('opens at the end edge in the medium size by default', async () => {
    const el = await fixture('<bb-drawer label="Filters"></bb-drawer>');
    expect(el).toBeInstanceOf(BbDialog);
    expect(el.getAttribute('placement')).toBe('end');
    expect(el.getAttribute('size')).toBe('md');
    expect(el.dataset['state']).toBe('closed');
  });

  it('does not register bb-dialog', () => {
    expect(customElements.get('bb-dialog')).toBeUndefined();
  });

  it('shows, asks to close and closes', async () => {
    const el = await fixture('<bb-drawer label="Filters"></bb-drawer>');
    const asked = vi.fn((event: Event) => event.preventDefault());
    el.addEventListener('bb-request-close', asked, { once: true });
    el.show();
    await el.updateComplete;
    expect(el.dataset['state']).toBe('open');
    expect(el.close()).toBe(false);
    expect(asked).toHaveBeenCalledOnce();
    expect(el.close()).toBe(true);
    await el.updateComplete;
    expect(el.dataset['state']).toBe('closed');
  });

  it('is named by its own built-in text without a label or heading', async () => {
    const el = await fixture('<div lang="en"><bb-drawer></bb-drawer></div>');
    expect(el.shadowRoot?.querySelector('dialog')?.getAttribute('aria-label')).toBe('Panel');
  });
});
