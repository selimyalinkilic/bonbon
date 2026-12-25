/** Unit tests for bb-popover. Mouse, placement and nesting are in the e2e suite. */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbPopover } from '../class.js';
import '../index.js';

async function fixture(content: string): Promise<BbPopover> {
  document.body.innerHTML = `<div lang="en"><bb-popover><button slot="trigger">View</button>${content}</bb-popover><button id="after">After</button></div>`;
  const el = document.querySelector<BbPopover>('bb-popover');
  if (!el) throw new Error('fixture: no bb-popover');
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const surface = (el: BbPopover) => el.shadowRoot?.querySelector<HTMLElement>('[part~="popover"]');
const command = (name: string) => Object.assign(new Event('command'), { command: name });

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-popover', () => {
  it('is named by the trigger, or by label', async () => {
    const el = await fixture('<p>Text</p>');
    expect(surface(el)?.getAttribute('aria-label')).toBe('View');
    el.label = 'Calendar view';
    await el.updateComplete;
    expect(surface(el)?.getAttribute('aria-label')).toBe('Calendar view');
  });

  it('opens and closes with commands, focus goes in and back', async () => {
    const el = await fixture('<p>Text</p>');
    const events: string[] = [];
    for (const name of ['bb-open', 'bb-close']) el.addEventListener(name, () => events.push(name));
    el.dispatchEvent(command('--show'));
    await el.updateComplete;
    expect(el.dataset['state']).toBe('open');
    await vi.waitFor(() => expect(el.shadowRoot?.activeElement).toBe(surface(el)));
    el.dispatchEvent(command('--close'));
    await el.updateComplete;
    expect(el.dataset['state']).toBe('closed');
    expect(document.activeElement).toBe(el.querySelector('button'));
    expect(events).toEqual(['bb-open', 'bb-close']);
  });

  it('closes when the focus moves out, and leaves it there', async () => {
    const el = await fixture('<button id="in">In</button>');
    el.show();
    await el.updateComplete;
    document.querySelector<HTMLElement>('#in')?.focus();
    await el.updateComplete;
    expect(el.open).toBe(true);
    const after = document.querySelector<HTMLElement>('#after');
    after?.focus();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(document.activeElement).toBe(after);
  });
});
