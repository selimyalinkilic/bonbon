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
  ['bb-button', '<bb-button aria-label="Delete">x</bb-button>', 'button', 'Delete'],
  [
    'bb-button as a link',
    '<bb-button href="#a" aria-label="Delete">x</bb-button>',
    'link',
    'Delete',
  ],
  ['bb-input', '<bb-input aria-label="Search"></bb-input>', 'textbox', 'Search'],
  [
    'bb-select, with its value',
    '<bb-select aria-label="Role" value="a"><bb-option value="a">Editor</bb-option></bb-select>',
    'combobox',
    'Role Editor',
  ],
  ['bb-dialog', '<bb-dialog open aria-label="Settings">x</bb-dialog>', 'dialog', 'Settings'],
  ['bb-theme-toggle', '<bb-theme-toggle aria-label="View"></bb-theme-toggle>', 'button', 'View'],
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
    document.body.innerHTML = '<bb-button aria-label="Delete">Text</bb-button>';
    const button = document.querySelector('bb-button')!;
    const named = (name: string) =>
      expect.element(page.getByRole('button', { name, exact: true })).toBeInTheDocument();
    button.setAttribute('aria-label', 'Remove');
    await named('Remove');
    button.removeAttribute('aria-label');
    await named('Text');
  });
});
