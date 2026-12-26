/** Accessibility contract of bb-field-group; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Group with a name and a description',
  keys: [],
  roles: ['group'],
  aria: [
    'named by its label',
    'described by the helper text and the error',
    'the error is read when it appears',
  ],
} as const;
