/** Unit tests for bb-avatar. */
import { afterEach, describe, expect, it } from 'vitest';

import type { BbAvatar } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbAvatar> {
  document.body.innerHTML = markup;
  const el = document.querySelector('bb-avatar')!;
  await el.updateComplete;
  return el;
}

afterEach(() => document.body.replaceChildren());

describe('bb-avatar', () => {
  it('takes initials from the first and last word, in the language of the page', async () => {
    const cases: [string, string, string][] = [
      ['Ada Lovelace', 'en', 'AL'],
      ['ipek  nur ışık', 'tr', 'İI'],
      ['ipek', 'en', 'I'],
      [' Ada ', 'en', 'A'],
      ['😀 Smile', 'en', '😀S'],
    ];
    for (const [name, lang, text] of cases) {
      const el = await fixture(`<div lang="${lang}"><bb-avatar name="${name}"></bb-avatar></div>`);
      expect(el.shadowRoot!.querySelector('[part="base"]')!.textContent, name).toBe(text);
    }
  });

  it('gives a name one color, and names more than one', async () => {
    const tintOf = async (name: string) =>
      (await fixture(`<bb-avatar name="${name}"></bb-avatar>`)).dataset['tint'];
    expect(await tintOf('Ada')).toBe(await tintOf('Ada'));
    const names = ['Ada', 'Grace', 'Alan', 'Katherine', 'Edsger', 'Barbara', 'Donald', 'Radia'];
    const tints = await names.reduce<Promise<string[]>>(
      async (all, name) => [...(await all), (await tintOf(name))!],
      Promise.resolve([]),
    );
    expect(new Set(tints).size).toBeGreaterThan(3);
  });

  it('is square on its own or through the group', async () => {
    const el = await fixture(
      '<bb-avatar-group shape="square"><bb-avatar name="A"></bb-avatar></bb-avatar-group>',
    );
    await document.querySelector('bb-avatar-group')!.updateComplete;
    await el.updateComplete;
    expect(el.shape).toBe('square');
    const circle = el.shadowRoot!.querySelector('.circle')!;
    expect(getComputedStyle(circle).borderTopLeftRadius).toBe('11px');
  });
});
