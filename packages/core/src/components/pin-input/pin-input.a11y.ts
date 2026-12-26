/** Accessibility contract of bb-pin-input; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native text input',
  keys: [
    { key: 'Printable characters', expect: 'fill the boxes one after the other' },
    { key: 'Backspace', expect: 'empties the last filled box' },
    { key: 'Enter', expect: 'submits the form (native input behavior)' },
  ],
  roles: ['textbox'],
  aria: ['one input with one name; the boxes are only drawn, so pasting and codes from SMS work'],
} as const;
