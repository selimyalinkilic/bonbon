/** Accessibility contract of bb-code; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Named group that scrolls, with a button',
  keys: [
    { key: 'Tab', expect: 'moves to the code, then to the copy button' },
    { key: 'ArrowRight', expect: 'scrolls long lines' },
  ],
  roles: ['group', 'button'],
  aria: ['named by `label`', 'line numbers are not read and not copied'],
} as const;
