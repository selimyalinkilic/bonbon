/** Unit tests for bb-stepper. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbStepper } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbStepper> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-stepper')!;
  await settled(el);
  return el;
}
async function settled(el: BbStepper): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-stepper', () => {
  it('tells its steps where they are', async () => {
    const el = await fixture(
      '<bb-stepper step="2"><bb-step>A</bb-step><bb-step>B</bb-step><bb-step invalid>C</bb-step></bb-stepper>',
    );
    const states = () => [...el.querySelectorAll('bb-step')].map((step) => step.dataset['state']);
    expect(states()).toEqual(['complete', 'active', 'invalid']);
    expect(el.dataset['state']).toBe('idle');
    el.step = 4;
    await settled(el);
    await settled(el);
    expect(states()).toEqual(['complete', 'complete', 'invalid']);
    expect(el.dataset['state']).toBe('complete');
  });
});
