/** Unit tests for bb-command. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbCommand } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbCommand> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-command')!;
  await settled(el);
  return el;
}
async function settled(el: BbCommand): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-command', () => {
  it('clicks the element behind a command after closing, unless that is prevented', async () => {
    const el = await fixture(
      '<bb-command open><button value="a"><i data-icon>*</i>Alpha</button><button value="b" disabled>Beta</button></bb-command>',
    );
    const log: string[] = [];
    el.querySelector('button')!.addEventListener('click', () => log.push(`click ${el.open}`));
    el.addEventListener('bb-choose', (event) => {
      log.push((event as CustomEvent<{ value: string }>).detail.value);
      if (log.length > 2) event.preventDefault();
    });
    const items = () => el.shadowRoot!.querySelectorAll<HTMLElement>('[part="item"]');
    expect(items()[0]!.querySelector('.text')!.textContent).toBe('Alpha');
    items()[1]!.click();
    items()[0]!.click();
    await settled(el);
    expect(log).toEqual(['a', 'click false']);
    el.open = true;
    await settled(el);
    items()[0]!.click();
    await settled(el);
    expect(log).toEqual(['a', 'click false', 'a']);
  });
});
