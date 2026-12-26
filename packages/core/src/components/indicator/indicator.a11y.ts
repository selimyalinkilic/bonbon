/** Accessibility contract of bb-indicator; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Plain text beside the control',
  keys: [],
  roles: ['none'],
  aria: ['the label is read instead of the number'],
} as const;
