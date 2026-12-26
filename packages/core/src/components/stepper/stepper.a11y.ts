/** Accessibility contract of bb-stepper; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'List of steps; the ones that can be reached are buttons',
  keys: [
    { key: 'Tab', expect: 'moves through the steps that can be reached' },
    { key: 'Enter', expect: 'goes to the focused step' },
    { key: 'Space', expect: 'goes to the focused step' },
  ],
  roles: ['list', 'listitem', 'button'],
  aria: ['aria-current="step" on the current step', 'done and error are read as words'],
} as const;
