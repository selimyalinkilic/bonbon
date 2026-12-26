/** Accessibility contract of bb-combobox; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Editable combobox with list autocomplete (APG)',
  keys: [
    { key: 'Printable characters', expect: 'opens the list and filters it by the typed text' },
    { key: 'ArrowDown', expect: 'opens the list; when open, moves to the next option' },
    { key: 'ArrowUp', expect: 'opens the list; when open, moves to the previous option' },
    { key: 'PageDown', expect: 'when open, moves ten options down' },
    { key: 'PageUp', expect: 'when open, moves ten options up' },
    {
      key: 'Enter',
      expect:
        'when open, selects the active option and closes (with multiple it adds or removes the option and stays open); when closed, submits the form',
    },
    { key: 'Escape', expect: 'closes the list and brings the chosen label back' },
    {
      key: 'Tab',
      expect:
        'selects the active option, closes the list and moves on; with multiple it only closes',
    },
    { key: 'Backspace', expect: 'with multiple and no text, removes the last chosen option' },
  ],
  roles: ['combobox', 'listbox', 'option', 'group'],
  aria: [
    'aria-expanded, aria-controls and aria-autocomplete on the input',
    'aria-activedescendant on the input points to the active option',
    'aria-selected on each option',
    'a status region reads how many options are left',
    'aria-multiselectable on the listbox with multiple; adding and removing are announced',
    'aria-invalid and aria-errormessage while an error is shown',
  ],
} as const;
