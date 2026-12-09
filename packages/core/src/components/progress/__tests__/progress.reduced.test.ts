// Runs in the reduced-motion browser project (see packages/core/vitest.config.ts).
import { afterEach, describe, expect, it } from 'vitest';

import type { BbProgress } from '../class.js';
import '../index.js';

async function mount(markup: string): Promise<BbProgress> {
  const el = document.createElement('div');
  el.innerHTML = markup;
  document.body.append(el);
  const bar = el.querySelector<BbProgress>('bb-progress');
  if (!bar) throw new Error('fixture: no bb-progress in markup');
  await bar.updateComplete;
  return bar;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-progress under reduced motion', () => {
  it('does not play the completion pop', async () => {
    const el = await mount('<bb-progress label="Kurulum" value="100"></bb-progress>');
    const track = el.shadowRoot?.querySelector<HTMLElement>('[part~="track"]');
    expect(track).toBeTruthy();
    expect(getComputedStyle(track as HTMLElement).animationName).toBe('none');
  });

  it('does not drift the stripes while indeterminate', async () => {
    const el = await mount('<bb-progress label="Hazırlanıyor" indeterminate></bb-progress>');
    const fill = el.shadowRoot?.querySelector<HTMLElement>('[part~="fill"]');
    expect(fill).toBeTruthy();
    expect(getComputedStyle(fill as HTMLElement, '::before').animationName).toBe('none');
  });
});
