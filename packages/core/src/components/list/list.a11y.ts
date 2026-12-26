/** Accessibility contract of bb-list; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'List with links and buttons',
  keys: [
    {
      key: 'Tab',
      expect: 'moves through the rows that are links or buttons and the controls at their end',
    },
    { key: 'Enter', expect: 'opens the row' },
  ],
  roles: ['list', 'listitem', 'link', 'button'],
  aria: ['aria-current="true" on the open row'],
} as const;
