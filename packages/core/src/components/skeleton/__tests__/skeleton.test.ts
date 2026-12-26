/** Unit tests for bb-skeleton. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbSkeleton } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbSkeleton> {
  document.body.innerHTML = markup;
  const el = document.querySelector('bb-skeleton')!;
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-skeleton', () => {
  it('draws at least one line, and one shape for the others', async () => {
    const count = async (attributes: string) =>
      (await fixture(`<bb-skeleton ${attributes}></bb-skeleton>`)).shadowRoot!.querySelectorAll(
        '.bone',
      ).length;
    expect(await count('lines="3"')).toBe(3);
    expect(await count('lines="-2"')).toBe(1);
    expect(await count('lines="abc"')).toBe(1);
    expect(await count('shape="circle" lines="3"')).toBe(1);
  });
});
