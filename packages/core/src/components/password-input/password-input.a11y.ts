/** Accessibility contract of bb-password-input; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native password input',
  keys: [
    { key: 'Enter', expect: 'submits the form (native input behavior)' },
    { key: 'Tab', expect: 'moves from the input to the show button' },
    { key: 'Space', expect: 'shows or hides the password from its button' },
  ],
  roles: ['textbox', 'button', 'status', 'list'],
  aria: [
    'the strength is written as a word and announced when it changes',
    'each rule says whether it is done, not only by its color',
  ],
} as const;
