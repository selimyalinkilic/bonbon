/** Unit tests for bb-copy-button. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BbCopyButton } from '../class.js';
import '../index.js';

const write = vi.fn<(text: string) => Promise<void>>();

async function fixture(markup: string): Promise<BbCopyButton> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-copy-button')!;
  await el.updateComplete;
  return el;
}

beforeEach(() => {
  write.mockReset().mockResolvedValue();
  vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(write);
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('bb-copy-button', () => {
  it('copies its value and shows it for a moment', async () => {
    const el = await fixture('<bb-copy-button value="abc"></bb-copy-button>');
    vi.useFakeTimers();
    await el.copy();
    await el.updateComplete;
    expect(write).toHaveBeenCalledWith('abc');
    expect(el.dataset['state']).toBe('complete');
    expect(el.shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('Copied');
    vi.advanceTimersByTime(2000);
    await el.updateComplete;
    expect(el.dataset['state']).toBe('idle');
  });

  it('copies from a field or from a text', async () => {
    const el = await fixture(
      '<input id="field" value="typed" /><p id="text"> read </p><bb-copy-button from="field"></bb-copy-button>',
    );
    await el.copy();
    el.from = 'text';
    await el.copy();
    expect(write.mock.calls).toEqual([['typed'], ['read']]);
  });

  it('says when the browser refuses', async () => {
    write.mockRejectedValue(new Error('no'));
    const el = await fixture('<bb-copy-button value="abc"></bb-copy-button>');
    const error = vi.fn();
    el.addEventListener('bb-error', error);
    await el.copy();
    await el.updateComplete;
    expect([error.mock.calls.length, el.dataset['state']]).toEqual([1, 'invalid']);
  });
});
