/** Accessibility contract of bb-masked-input; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native text input',
  keys: [
    { key: 'Printable characters', expect: 'are written in the format; others are left out' },
    { key: 'Backspace', expect: 'deletes the character before the caret, across the spaces' },
    { key: 'Enter', expect: 'submits the form (native input behavior)' },
  ],
  roles: ['textbox'],
  aria: ['the network of a card is written as text, not only drawn'],
} as const;
