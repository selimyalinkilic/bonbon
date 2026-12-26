/** Accessibility contract of bb-empty-state; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Plain text with buttons',
  keys: [],
  roles: ['none'],
  aria: [
    'the picture is hidden',
    'the heading is plain text; slot a heading element for the outline',
  ],
} as const;
