/** Accessibility contract of bb-chat-bubble; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Plain text; the page owns the log',
  keys: [],
  roles: ['none'],
  aria: ['the dots of `typing` have a text'],
} as const;
