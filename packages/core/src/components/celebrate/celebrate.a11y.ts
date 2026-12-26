/** Accessibility contract of bb-celebrate; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Decoration',
  keys: [],
  roles: ['none (the pieces are aria-hidden)'],
  aria: ['say what happened in words as well, for example with a toast'],
} as const;
