/** Unit tests for bb-toolbar. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbToolbar } from '../class.js';
import '../../button/index.js';
import '../index.js';

async function fixture(markup: string): Promise<BbToolbar> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-toolbar')!;
  await settled(el);
  return el;
}
async function settled(el: BbToolbar): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-toolbar', () => {
  it('a group keeps one value, or several in the order of its buttons', async () => {
    const markup = (at: string) =>
      `<bb-toolbar><bb-toggle-group ${at}><bb-button value="a">A</bb-button><bb-button value="b">B</bb-button></bb-toggle-group></bb-toolbar>`;
    const press = async (value: string) => {
      const group = document.querySelector('bb-toggle-group')!;
      group.querySelector<HTMLElement>(`[value="${value}"]`)!.click();
      await group.updateComplete;
      const on = [...group.querySelectorAll('bb-button')].filter((button) => button.pressed);
      expect(on.map((button) => button.getAttribute('value')).join(' ')).toBe(group.value);
      return group.value;
    };
    await fixture(markup('value="a"'));
    expect([await press('b'), await press('b'), await press('a')]).toEqual(['b', '', 'a']);
    await fixture(markup('multiple'));
    expect([await press('b'), await press('a'), await press('b')]).toEqual(['b', 'a b', 'a']);
  });
});
