/** Unit tests for bb-download-button. */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbDownloadButton } from '../class.js';
import { fileName, readAll } from '../read.js';
import '../index.js';

async function fixture(markup: string): Promise<BbDownloadButton> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-download-button')!;
  await el.updateComplete;
  return el;
}
const at = (url: string, headers: Record<string, string> = {}): Response =>
  Object.defineProperty(new Response('', { headers }), 'url', { value: url });
const saved: string[] = [];
const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
  this: HTMLAnchorElement,
) {
  saved.push(this.download);
});

afterEach(() => {
  document.body.replaceChildren();
  saved.length = 0;
});

describe('bb-download-button', () => {
  it('saves the file under the given name and says so', async () => {
    const el = await fixture('<bb-download-button filename="a.txt"></bb-download-button>');
    el.source = () => Promise.resolve(new Blob(['hello']));
    const told = vi.fn();
    el.addEventListener('bb-download', (event) => told((event as CustomEvent).detail));
    await el.download();
    await el.updateComplete;
    expect(told).toHaveBeenCalledWith({ name: 'a.txt', size: 5 });
    expect(saved).toEqual(['a.txt']);
    expect(click).toHaveBeenCalled();
    expect(el.dataset['state']).toBe('complete');
    expect(el.shadowRoot!.querySelector('[role="status"]')!.textContent).toBe('Downloaded');
  });

  it('shows an error and works at the next try', async () => {
    const el = await fixture('<bb-download-button></bb-download-button>');
    const error = vi.fn();
    el.addEventListener('bb-error', error);
    el.source = () => Promise.resolve(new Response('', { status: 404 }));
    await el.download();
    await el.updateComplete;
    expect([error.mock.calls.length, el.dataset['state'], saved.length]).toEqual([1, 'invalid', 0]);
    el.source = () => Promise.resolve(new Blob(['x']));
    await el.download();
    await el.updateComplete;
    expect(el.dataset['state']).toBe('complete');
  });

  it('can be stopped, and starts only once', async () => {
    const el = await fixture('<bb-download-button></bb-download-button>');
    let started = 0;
    el.source = (signal) => {
      started++;
      return new Promise((_, reject) =>
        signal.addEventListener('abort', () => reject(new Error('stopped'))),
      );
    };
    const done = el.download();
    void el.download();
    await el.updateComplete;
    expect(el.dataset['state']).toBe('loading');
    el.cancel();
    await done;
    await el.updateComplete;
    expect([started, el.dataset['state'], saved.length]).toEqual([1, 'idle', 0]);
  });

  it('finds the name of the file', () => {
    const url = 'https://x.test/files/my%20plan.pdf?v=2';
    expect(fileName(at(url))).toBe('my plan.pdf');
    expect(fileName(at(url, { 'content-disposition': 'attachment; filename="b.pdf"' }))).toBe(
      'b.pdf',
    );
    const long = "attachment; filename=b.pdf; filename*=UTF-8''%C3%A7ay.pdf";
    expect(fileName(at(url, { 'content-disposition': long }))).toBe('çay.pdf');
    expect(fileName(at('https://x.test/'))).toBe('');
  });

  it('tells how far it is when the size is known', async () => {
    const parts: number[] = [];
    const response = new Response('12345678', { headers: { 'content-length': '8' } });
    const file = await readAll(response, (part) => parts.push(part));
    expect([file.size, parts.at(-1)]).toEqual([8, 1]);
  });
});
