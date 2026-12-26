/** Accessibility contract of bb-alert; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Alert message',
  keys: [
    { key: 'Enter', expect: 'closes the message from its close button' },
    { key: 'Space', expect: 'closes the message from its close button' },
  ],
  roles: ['alert (live error)', 'status (live)', 'button'],
  aria: ['the icon is named by the kind of message, so it is not told by color alone'],
} as const;
