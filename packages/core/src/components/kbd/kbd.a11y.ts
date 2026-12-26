/** Accessibility contract of bb-kbd; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Keyboard input text',
  keys: [],
  roles: ['generic (native kbd)'],
  aria: ['a symbol such as ⌘ is read as the name of its key'],
} as const;
