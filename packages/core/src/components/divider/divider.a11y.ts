/** Accessibility contract of bb-divider; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Separator',
  keys: [],
  roles: ['separator'],
  aria: ['aria-orientation when vertical', 'named by its label'],
} as const;
