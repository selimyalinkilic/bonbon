/** Accessibility contract of bb-download-button; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Button with a status region',
  keys: [
    { key: 'Enter', expect: 'starts the download' },
    { key: 'Space', expect: 'starts the download' },
    { key: 'Tab', expect: 'moves to the button' },
  ],
  roles: ['button', 'status'],
  aria: ['the button is busy while the file comes in', 'the status region says how it went'],
} as const;
