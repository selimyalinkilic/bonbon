/** A field with little room stays inside it: long texts are cut, the box does not grow over its host. */
import { expect, test } from '@playwright/test';

const FIELDS = {
  select: 'bb-select',
  combobox: 'bb-combobox',
  input: 'bb-input',
  textarea: 'bb-textarea',
  'number-field': 'bb-number-field',
  'password-input': 'bb-password-input',
  'masked-input': 'bb-masked-input',
  'date-picker': 'bb-date-picker',
  'time-picker': 'bb-time-picker',
  'color-picker': 'bb-color-picker',
  'country-select': 'bb-country-select',
  'tag-input': 'bb-tag-input',
  'file-drop': 'bb-file-drop',
};

for (const [page_, tag] of Object.entries(FIELDS)) {
  test(`${tag} stays inside a width of 8rem`, async ({ page }) => {
    await page.goto(`/pages/${page_}.html`);
    const over = await page.evaluate(async (name) => {
      const el = document.querySelector(name) as HTMLElement & { updateComplete: Promise<unknown> };
      el.style.inlineSize = '8rem';
      el.setAttribute('placeholder', 'A placeholder that is longer than the field');
      await el.updateComplete;
      const edge = el.getBoundingClientRect().right;
      return [...el.shadowRoot!.querySelectorAll<HTMLElement>('[part]')]
        .filter((part) => part.getBoundingClientRect().right > edge + 1)
        .map((part) => part.getAttribute('part'));
    }, tag);
    expect(over).toEqual([]);
  });
}
