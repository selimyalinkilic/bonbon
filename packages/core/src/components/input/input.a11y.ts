/** Accessibility contract of bb-input; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native text input',
  keys: [
    { key: 'Enter', expect: 'submits the form (native input behavior)' },
    { key: 'Tab', expect: 'moves from the input to the clear and reveal buttons' },
    { key: 'Space', expect: 'activates the focused clear or reveal button' },
    { key: 'Escape', expect: 'clears a search field that has text' },
  ],
  roles: ['textbox', 'searchbox', 'spinbutton'],
} as const;
