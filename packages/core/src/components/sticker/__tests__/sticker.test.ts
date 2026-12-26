/** Unit tests for bb-sticker. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbSticker } from '../class.js';
import { SHAPES } from '../shapes.js';
import '../index.js';

async function fixture(markup: string): Promise<BbSticker> {
  document.body.innerHTML = `<div lang="en" data-motion="reduced">${markup}</div>`;
  const el = document.querySelector('bb-sticker')!;
  await settled(el);
  return el;
}
async function settled(el: BbSticker): Promise<void> {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('bb-sticker', () => {
  it('draws every shape inside its box', async () => {
    for (const [name, path] of Object.entries(SHAPES)) {
      const el = await fixture(`<bb-sticker shape="${name}"></bb-sticker>`);
      expect(el.shadowRoot!.querySelector('.shape path')!.getAttribute('d')).toBe(path);
      const box = el.shadowRoot!.querySelector<SVGGraphicsElement>('.shape path')!.getBBox();
      expect(Math.min(box.x, box.y), name).toBeGreaterThanOrEqual(-1);
      expect(Math.max(box.x + box.width, box.y + box.height), name).toBeLessThanOrEqual(101);
      expect(Math.max(box.width, box.height), name).toBeGreaterThan(80);
    }
  });
});
