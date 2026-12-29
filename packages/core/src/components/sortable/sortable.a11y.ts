/** Accessibility contract of bb-sortable; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'List with a handle on every entry (WCAG 2.5.7: dragging has another way)',
  keys: [
    { key: 'Tab', expect: 'moves through the handles and what the entries hold' },
    { key: 'Space', expect: 'picks the entry up, and drops it' },
    { key: 'Enter', expect: 'picks the entry up, and drops it' },
    { key: 'ArrowDown', expect: 'moves the entry that is picked up one place down' },
    { key: 'ArrowUp', expect: 'moves the entry that is picked up one place up' },
    { key: 'Escape', expect: 'puts it back' },
  ],
  roles: ['list', 'listitem', 'button'],
  /** Without dragging: a click on the handle picks the entry up, a click on another entry puts it there. */
  aria: [
    'every step is announced in a live region',
    'aria-pressed on the handle while its entry is picked up',
  ],
} as const;
