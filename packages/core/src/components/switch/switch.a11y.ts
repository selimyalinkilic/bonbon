/** Accessibility contract of bb-switch; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Switch',
  keys: [
    { key: 'Space', expect: 'toggles on/off (on keyup)' },
    { key: 'Enter', expect: 'toggles on/off' },
  ],
  roles: ['switch'],
} as const;
