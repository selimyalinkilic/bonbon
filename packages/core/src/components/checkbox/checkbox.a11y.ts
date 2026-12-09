/** Accessibility contract of bb-checkbox; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Checkbox',
  keys: [{ key: 'Space', expect: 'toggles checked (on keyup)' }],
  roles: ['checkbox'],
} as const;
