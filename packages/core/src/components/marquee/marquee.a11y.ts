/** Accessibility contract of bb-marquee; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Moving content that can be stopped (WCAG 2.2.2)',
  keys: [
    {
      key: 'Tab',
      expect: 'moves to the pause button and to links inside; the movement stops meanwhile',
    },
    { key: 'Enter', expect: 'stops or starts the movement' },
    { key: 'Space', expect: 'stops or starts the movement' },
  ],
  roles: ['button'],
  aria: ['every entry is there once, nothing is copied for the loop'],
} as const;
