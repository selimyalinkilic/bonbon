/** Accessibility contract of bb-date-picker; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Text field with a dialog that holds a calendar (APG date picker dialog)',
  keys: [
    { key: 'Tab', expect: 'moves from the text to the calendar button' },
    { key: 'ArrowDown', expect: 'opens the calendar, with Alt from the text' },
    { key: 'Enter', expect: 'opens the calendar from its button; in the text it submits the form' },
    { key: 'Escape', expect: 'closes the calendar, focus returns to the button' },
  ],
  roles: ['textbox', 'button', 'dialog', 'grid'],
  aria: [
    'aria-expanded on the button',
    'the format is the placeholder and part of the description',
  ],
} as const;
