/** Unit tests for bb-rating. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbRating } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbRating> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-rating')!;
  await settled(el);
  return el;
}
async function settled(el: BbRating): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-rating', () => {
  it('sends the stars, nothing without one, and says so when one is needed', async () => {
    const el = await fixture('<form><bb-rating name="x" required></bb-rating></form>');
    const sent = () => new FormData(document.querySelector('form')!).get('x');
    expect([sent(), el.checkValidity()]).toEqual([null, false]);
    await settled(el);
    expect(el.dataset['state']).toBe('invalid');
    el.shadowRoot!.querySelectorAll('input')[3]!.click();
    await settled(el);
    expect([el.value, sent(), el.checkValidity(), el.dataset['state']]).toEqual([
      4,
      '4',
      true,
      'idle',
    ]);
    document.querySelector('form')!.reset();
    expect(el.value).toBe(0);
  });

  it('shows halves only read-only', async () => {
    const el = await fixture('<bb-rating readonly value="3.4"></bb-rating>');
    expect(el.shadowRoot!.querySelectorAll('[data-on]')).toHaveLength(4);
    expect(el.shadowRoot!.querySelectorAll('.half')).toHaveLength(1);
    expect(el.shadowRoot!.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe(
      'Rating: 3.4 out of 5',
    );
  });
});
