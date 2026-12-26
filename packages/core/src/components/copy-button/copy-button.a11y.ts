/** Accessibility contract of bb-copy-button; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Button with a status region',
  keys: [
    { key: 'Enter', expect: 'copies the text' },
    { key: 'Space', expect: 'copies the text' },
    { key: 'Tab', expect: 'moves to the button' },
  ],
  roles: ['button', 'status'],
  aria: ['the name stays the same', 'the status region says Copied or Could not copy'],
} as const;
