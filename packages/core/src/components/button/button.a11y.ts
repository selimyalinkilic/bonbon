/** Accessibility contract of bb-button; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Button',
  keys: [
    { key: 'Enter', expect: 'activates (click)' },
    { key: 'Space', expect: 'activates on keyup (click)' },
  ],
  roles: ['button', 'link'],
} as const;
