/** Accessibility contract of bb-command; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Modal dialog with a combobox and a list that is always open (APG)',
  keys: [
    { key: 'Control+K', expect: 'opens and closes it, Command+K on a Mac' },
    { key: 'ArrowDown', expect: 'next command, around the end' },
    { key: 'ArrowUp', expect: 'previous command, around the start' },
    { key: 'Enter', expect: 'runs the marked command and closes' },
    { key: 'Escape', expect: 'closes, focus returns to where it was' },
  ],
  roles: ['dialog', 'combobox', 'listbox', 'group', 'option'],
  aria: ['aria-activedescendant on the text field', 'the number of results is announced'],
} as const;
