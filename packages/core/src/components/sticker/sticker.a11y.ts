/** Accessibility contract of bb-sticker; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Decorative shape around plain text',
  keys: [],
  roles: ['none'],
  aria: ['the shape is hidden, its text is read as normal text'],
} as const;
