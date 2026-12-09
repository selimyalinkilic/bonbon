/** Accessibility contract of bb-theme-toggle; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Button (toggle)',
  keys: [
    { key: 'Enter', expect: 'switches to the next theme mode' },
    { key: 'Space', expect: 'switches to the next theme mode (on keyup)' },
  ],
  roles: ['button'],
} as const;
