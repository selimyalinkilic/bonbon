/** Accessibility contract of bb-country-select; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Combobox with list autocomplete (bb-combobox)',
  keys: [
    { key: 'Printable characters', expect: 'filter the countries' },
    { key: 'ArrowDown', expect: 'opens the list, then moves to the next country' },
    { key: 'Enter', expect: 'chooses the active country' },
    { key: 'Escape', expect: 'closes the list and brings the chosen country back' },
  ],
  roles: ['combobox', 'listbox', 'option'],
  aria: ['the flag is hidden; the name of the country is the text'],
} as const;
