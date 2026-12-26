/** Many pages begin with `* { margin: 0; padding: 0 }`. It must not squeeze what an element lays out. */
import { afterEach, beforeEach, expect, it } from 'vitest';

import '../../components/avatar/index.js';
import '../../components/button/index.js';
import '../../components/checkbox/index.js';
import '../../components/context-menu/index.js';
import '../../components/menu/index.js';

const reset = document.createElement('style');
reset.textContent = `*, ::before, ::after { margin: 0; padding: 0 }
  :root { --bb-space-1: 4px; --bb-space-2: 8px; --bb-space-4: 16px }`;
beforeEach(() => document.head.append(reset));
afterEach(() => {
  reset.remove();
  document.body.innerHTML = '';
});

const show = async (markup: string) => {
  document.body.innerHTML = markup;
  for (const el of document.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>(
    '*',
  ))
    await el.updateComplete;
};
const margin = (selector: string, side: string) =>
  parseFloat(getComputedStyle(document.querySelector(selector)!).getPropertyValue(side));

it.each(['bb-menu', 'bb-context-menu'])('%s keeps space around its line', async (tag) => {
  await show(`<${tag}><bb-menu-item>A</bb-menu-item><hr><bb-menu-item>B</bb-menu-item></${tag}>`);
  expect(margin('hr', 'margin-top')).toBeGreaterThanOrEqual(6);
  expect(margin('hr', 'margin-bottom')).toBeGreaterThanOrEqual(6);
});

it('icons, descriptions and overlapping avatars keep theirs', async () => {
  await show(`<bb-button><i slot="start">a</i>Save<i slot="end">b</i></bb-button>
    <bb-checkbox>A<span slot="description">b</span></bb-checkbox>
    <bb-avatar-group><bb-avatar name="A"></bb-avatar><bb-avatar id="b" name="B"></bb-avatar></bb-avatar-group>`);
  expect(margin('[slot="start"]', 'margin-right')).toBeGreaterThan(4);
  expect(margin('[slot="end"]', 'margin-left')).toBeGreaterThan(4);
  expect(margin('[slot="description"]', 'margin-top')).toBeGreaterThan(2);
  expect(margin('#b', 'margin-left')).toBeLessThan(-4);
});
