/** Accessibility contract of bb-textarea; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native multi-line text field',
  keys: [
    { key: 'Enter', expect: 'starts a new line, the form is not submitted' },
    { key: 'Tab', expect: 'moves on to the next control' },
  ],
  roles: ['textbox'],
  aria: [
    'aria-describedby points to the description, the counter and the error',
    'aria-invalid and aria-errormessage while an error is shown',
  ],
} as const;
