/** Accessibility contract of bb-select and bb-option; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Select-only combobox (APG)',
  keys: [
    { key: 'ArrowDown', expect: 'opens the list; when open, moves to the next option' },
    { key: 'ArrowUp', expect: 'opens the list; when open, moves to the previous option' },
    { key: 'Home', expect: 'when open, moves to the first option' },
    { key: 'End', expect: 'when open, moves to the last option' },
    {
      key: 'Enter',
      expect:
        'opens the list; when open, selects the active option and closes; with multiple it adds or removes the option and stays open',
    },
    { key: 'Space', expect: 'opens the list; when open, selects the active option and closes' },
    { key: 'Escape', expect: 'closes the list without changing the value' },
    {
      key: 'Tab',
      expect:
        'selects the active option, closes the list and moves on; with multiple it only closes',
    },
    {
      key: 'Printable characters',
      expect: 'typeahead: moves to the option starting with the typed text',
    },
  ],
  roles: ['combobox', 'listbox', 'option'],
  aria: [
    'aria-expanded on the trigger',
    'aria-controls on the trigger points to the listbox',
    'aria-activedescendant on the trigger points to the active option',
    'aria-selected on each option',
    'aria-disabled on disabled options',
    'aria-multiselectable on the listbox with multiple',
  ],
} as const;
