/** Unit tests for bb-file-drop: which files it takes, what the form gets, and removing. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbFileDrop } from '../class.js';
import '../index.js';

const file = (name: string, size = 10, type = '') =>
  new File(['x'.repeat(size)], name, { type, lastModified: 1 });

async function fixture(attributes = ''): Promise<BbFileDrop> {
  document.body.innerHTML = `<form lang="en"><bb-file-drop name="docs" label="Papers" ${attributes}></bb-file-drop></form>`;
  const el = document.querySelector('bb-file-drop')!;
  await el.updateComplete;
  return el;
}
const part = (el: BbFileDrop, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!;
async function drop(el: BbFileDrop, ...files: File[]): Promise<void> {
  const dataTransfer = new DataTransfer();
  for (const f of files) dataTransfer.items.add(f);
  part(el, 'field').dispatchEvent(
    new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true }),
  );
  await el.updateComplete;
}
const names = (el: BbFileDrop) => el.files.map((f) => f.name);
const error = (el: BbFileDrop) => part(el, 'error').textContent?.trim();

afterEach(() => document.body.replaceChildren());

describe('bb-file-drop', () => {
  it('takes the types in accept, by extension, type and group', async () => {
    const cases: [string, File, boolean][] = [
      ['', file('a.xyz'), true],
      ['.pdf', file('A.PDF'), true],
      ['.pdf', file('a.pdf.exe'), false],
      ['image/*', file('a.png', 1, 'image/png'), true],
      ['image/*, .pdf', file('b.pdf', 1, 'application/pdf'), true],
      ['image/png', file('a.jpg', 1, 'image/jpeg'), false],
    ];
    for (const [accept, one, ok] of cases) {
      const el = await fixture(`accept="${accept}"`);
      await drop(el, one);
      expect(names(el), `${accept} ${one.name}`).toEqual(ok ? [one.name] : []);
    }
  });

  it('one file replaces the last; with multiple they add up, without doubles', async () => {
    const one = await fixture();
    await drop(one, file('a'));
    await drop(one, file('b'));
    expect(names(one)).toEqual(['b']);
    const many = await fixture('multiple');
    await drop(many, file('a'), file('b'));
    await drop(many, file('b'), file('c'));
    expect(names(many)).toEqual(['a', 'b', 'c']);
  });

  it('says why it refuses files, keeps the good ones and stays valid', async () => {
    const el = await fixture('multiple max-size="1500" max-files="2"');
    const refused: string[] = [];
    el.addEventListener('bb-reject', (event) =>
      refused.push(...(event as CustomEvent<{ files: File[] }>).detail.files.map((f) => f.name)),
    );
    await drop(el, file('big$&.txt', 1501), file('a'));
    expect(names(el)).toEqual(['a']);
    expect(error(el)).toBe('big$&.txt is too large (at most 1.5 kB)');
    await drop(el, file('b'), file('c'), file('d'));
    expect(names(el)).toEqual(['a', 'b']);
    expect(error(el)).toBe('You can add at most 2 files (+1)');
    expect(refused).toEqual(['big$&.txt', 'c', 'd']);
    expect(el.validity?.valid).toBe(true);
  });

  it('gives the form its files before the handlers run, and none after a reset', async () => {
    const el = await fixture('multiple required');
    const sent = () => new FormData(el.form!).getAll('docs').map((f) => (f as File).name);
    const seen: unknown[] = [];
    for (const type of ['input', 'change'])
      el.addEventListener(type, () => seen.push(type, sent()));
    expect(el.validity?.valueMissing).toBe(true);
    await drop(el, file('a'), file('b'));
    expect(seen).toEqual(['input', ['a', 'b'], 'change', ['a', 'b']]);
    expect(el.validity?.valid).toBe(true);
    el.form!.reset();
    await el.updateComplete;
    expect(sent()).toEqual([]);
    expect(part(el, 'list')).toBeNull();
  });

  it('removes a file and moves the focus on', async () => {
    const el = await fixture('multiple');
    await drop(el, file('a'), file('b'));
    const focused = () => el.shadowRoot!.activeElement?.getAttribute('aria-label') ?? 'area';
    part(el, 'remove').click();
    await expect.poll(focused).toBe('Remove b');
    expect(names(el)).toEqual(['b']);
    part(el, 'remove').click();
    await expect.poll(() => el.shadowRoot!.activeElement?.localName).toBe('input');
    expect(names(el)).toEqual([]);
  });

  it('takes nothing while disabled, but keeps the browser on the page', async () => {
    const el = await fixture('disabled');
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file('a'));
    const event = new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true });
    part(el, 'field').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(names(el)).toEqual([]);
  });
});
