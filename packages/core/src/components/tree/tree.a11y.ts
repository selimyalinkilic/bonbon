/** Accessibility contract of bb-tree; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Tree view with one choice (APG)',
  keys: [
    { key: 'Tab', expect: 'enters at the chosen entry, or the first one, and leaves the tree' },
    { key: 'ArrowDown', expect: 'next visible entry' },
    { key: 'ArrowUp', expect: 'previous visible entry' },
    { key: 'ArrowRight', expect: 'opens the entry, or moves to its first child' },
    { key: 'ArrowLeft', expect: 'closes the entry, or moves to its parent' },
    { key: 'Home', expect: 'first entry' },
    { key: 'End', expect: 'last visible entry' },
    { key: 'Enter', expect: 'chooses the entry' },
    { key: 'Space', expect: 'chooses the entry' },
    { key: 'Printable characters', expect: 'move to the next entry that starts with them' },
  ],
  roles: ['tree', 'treeitem', 'group'],
  aria: [
    'aria-expanded on entries with children',
    'aria-selected on the chosen entry',
    'aria-level',
  ],
} as const;
