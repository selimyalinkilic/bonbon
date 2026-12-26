/** Unit tests for bb-chat-bubble. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbChatBubble } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbChatBubble> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-chat-bubble')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-chat-bubble', () => {
  it('joins time and status', async () => {
    const el = await fixture('<bb-chat-bubble time="09:41" status="Read">Hi</bb-chat-bubble>');
    expect(el.shadowRoot!.querySelector('[part="meta"]')!.textContent).toBe('09:41 · Read');
  });
});
