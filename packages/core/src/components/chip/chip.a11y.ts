/** Accessibility contract of bb-chip; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Text with a remove button',
  keys: [
    { key: 'Enter', expect: 'removes the chip from its remove button' },
    { key: 'Space', expect: 'removes the chip from its remove button' },
    { key: 'Delete', expect: 'removes the chip from its remove button' },
  ],
  roles: ['button'],
  aria: ['the remove button is named by its action and the text of the chip'],
} as const;
