/** Unit tests for bb-timeline. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbTimeline } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbTimeline> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-timeline')!;
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-timeline', () => {
  it('stands the same before and after its items were told anything', async () => {
    const el = await fixture(
      '<bb-timeline><bb-timeline-item status="current"></bb-timeline-item></bb-timeline>',
    );
    expect(el.shadowRoot!.querySelector('[part="base"]')!.getAttribute('aria-label')).toBe(
      'Timeline',
    );
    const item = el.querySelector('bb-timeline-item')!;
    expect(item.dataset['state']).toBe('active');
    expect(getComputedStyle(item.shadowRoot!.querySelector('[part="line"]')!).display).toBe('none');
  });
});
