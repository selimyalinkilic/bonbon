/** Accessibility contract of bb-time-picker; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Text field with a dialog that holds a listbox for every part of the time',
  keys: [
    { key: 'Tab', expect: 'moves from the text to the button; in the columns to the next one' },
    {
      key: 'ArrowDown',
      expect: 'opens the columns, with Alt from the text; in a column the next entry',
    },
    { key: 'ArrowUp', expect: 'the entry before' },
    { key: 'ArrowRight', expect: 'the next column' },
    { key: 'ArrowLeft', expect: 'the column before' },
    { key: 'Enter', expect: 'takes the time and closes; in the text it submits the form' },
    { key: 'Escape', expect: 'closes the columns, focus returns to the button' },
  ],
  roles: ['textbox', 'button', 'dialog', 'listbox', 'option'],
  aria: ['aria-expanded on the button', 'every column has a name', 'the format is the placeholder'],
} as const;
