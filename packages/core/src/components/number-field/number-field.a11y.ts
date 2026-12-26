/** Accessibility contract of bb-number-field; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'WAI-ARIA spinbutton',
  keys: [
    { key: 'ArrowUp', expect: 'one step up' },
    { key: 'ArrowDown', expect: 'one step down' },
    { key: 'PageUp', expect: 'ten steps up' },
    { key: 'PageDown', expect: 'ten steps down' },
    { key: 'Enter', expect: 'submits the form (native input behavior)' },
    { key: 'Tab', expect: 'moves on to the next control; the two buttons are not tab stops' },
  ],
  roles: ['spinbutton'],
  aria: [
    'aria-valuenow, aria-valuemin and aria-valuemax follow the value and the limits',
    'aria-invalid and aria-errormessage while an error is shown',
  ],
} as const;
