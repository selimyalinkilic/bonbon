/** Unit tests for bb-calendar. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbCalendar } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbCalendar> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-calendar')!;
  await settled(el);
  return el;
}
async function settled(el: BbCalendar): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-calendar', () => {
  const day = (el: BbCalendar, iso: string) =>
    el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${iso}"]`)!;

  it('always shows six whole weeks', async () => {
    for (const month of ['2026-02', '2026-08', '2027-02']) {
      const el = await fixture(`<bb-calendar value="${month}-10" week-start="1"></bb-calendar>`);
      const days = [...el.shadowRoot!.querySelectorAll('[data-day]')];
      expect(days).toHaveLength(42);
      expect(day(el, `${month}-01`)).not.toBeNull();
    }
  });

  it('chooses a range in either direction, with one change at the end', async () => {
    const el = await fixture('<bb-calendar range value="2026-12-09/2026-12-18"></bb-calendar>');
    const changes: string[] = [];
    el.addEventListener('change', () => changes.push(el.value));
    day(el, '2026-12-22').click();
    await settled(el);
    expect(el.dataset['state']).toBe('active');
    expect(el.shadowRoot!.querySelectorAll('.chosen')).toHaveLength(1);
    day(el, '2026-12-20').click();
    await settled(el);
    expect(changes).toEqual(['2026-12-20/2026-12-22']);
    expect(el.shadowRoot!.querySelectorAll('[aria-selected="true"]')).toHaveLength(3);
  });

  it('stays within its limits', async () => {
    const el = await fixture(
      '<bb-calendar value="2026-12-17" min="2026-12-10" max="2026-12-24"></bb-calendar>',
    );
    el.isDisabled = (iso) => iso === '2026-12-12';
    await settled(el);
    for (const iso of ['2026-12-09', '2026-12-25', '2026-12-12']) day(el, iso).click();
    expect(el.value).toBe('2026-12-17');
    const next = el.shadowRoot!.querySelector<HTMLElement>('[part~="next"]')!;
    expect(next.getAttribute('aria-disabled')).toBe('true');
    next.click();
    await settled(el);
    expect(day(el, '2026-12-17')).not.toBeNull();
  });
});
