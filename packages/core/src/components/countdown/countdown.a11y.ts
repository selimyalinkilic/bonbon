/** Accessibility contract of bb-countdown; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Timer; no controls',
  keys: [],
  roles: ['timer'],
  aria: [
    'the time is said in words by the label of the timer, and only when somebody goes there',
    'the end is announced once',
  ],
} as const;
