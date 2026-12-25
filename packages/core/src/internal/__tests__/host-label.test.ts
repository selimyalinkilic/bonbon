/**
 * `aria-label` on the host has to name the element that takes the focus, which is inside the
 * shadow root. `getByRole` reads the accessible name the way a browser computes it.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import '../../components/button/index.js';
import '../../components/dialog/index.js';
import '../../components/input/index.js';
import '../../components/select/index.js';
import '../../components/theme-toggle/index.js';

afterEach(() => document.body.replaceChildren());

type Role = Parameters<typeof page.getByRole>[0];
const cases: [name: string, markup: string, role: Role, accessibleName: string][] = [
  ['bb-button', '<bb-button aria-label="Sil">x</bb-button>', 'button', 'Sil'],
  ['bb-button as a link', '<bb-button href="#a" aria-label="Sil">x</bb-button>', 'link', 'Sil'],
  ['bb-input', '<bb-input aria-label="Ara"></bb-input>', 'textbox', 'Ara'],
  [
    'bb-select, with its value',
    '<bb-select aria-label="Rol" value="a"><bb-option value="a">Editör</bb-option></bb-select>',
    'combobox',
    'Rol Editör',
  ],
  ['bb-dialog', '<bb-dialog open aria-label="Ayarlar">x</bb-dialog>', 'dialog', 'Ayarlar'],
  [
    'bb-theme-toggle',
    '<bb-theme-toggle aria-label="Görünüm"></bb-theme-toggle>',
    'button',
    'Görünüm',
  ],
];

describe('aria-label on the host names the inner control', () => {
  for (const [name, markup, role, accessibleName] of cases) {
    it(name, async () => {
      document.body.innerHTML = markup;
      await expect
        .element(page.getByRole(role, { name: accessibleName, exact: true }))
        .toBeInTheDocument();
    });
  }

  it('follows later changes and falls back to the content', async () => {
    document.body.innerHTML = '<bb-button aria-label="Sil">Metin</bb-button>';
    const button = document.querySelector('bb-button')!;
    const named = (name: string) =>
      expect.element(page.getByRole('button', { name, exact: true })).toBeInTheDocument();
    button.setAttribute('aria-label', 'Kaldır');
    await named('Kaldır');
    button.removeAttribute('aria-label');
    await named('Metin');
  });
});
