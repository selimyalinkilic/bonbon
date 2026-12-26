/** Accessibility contract of bb-phone-input; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native text input with a country picker (dialog-free combobox)',
  keys: [
    { key: 'Printable characters', expect: 'write the number, or filter the countries' },
    { key: 'Space', expect: 'opens the countries from their button' },
    { key: 'ArrowDown', expect: 'opens the countries from their button, then moves to the next' },
    { key: 'ArrowUp', expect: 'moves to the previous country' },
    { key: 'Enter', expect: 'chooses the active country, or submits the form from the number' },
    { key: 'Escape', expect: 'closes the countries and returns to their button' },
  ],
  roles: ['textbox', 'button', 'combobox', 'listbox', 'option'],
  aria: ['the button is named "Country code" with the chosen country', 'flags are hidden'],
} as const;
