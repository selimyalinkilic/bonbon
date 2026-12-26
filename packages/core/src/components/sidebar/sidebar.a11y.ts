/** Accessibility contract of bb-sidebar; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern:
    'Navigation landmark with links and a disclosure button; a modal dialog on small screens',
  keys: [
    { key: 'Tab', expect: 'moves through the entries and the button that folds the sidebar' },
    { key: 'Enter', expect: 'opens the page of the entry; folds or unfolds on the button' },
    { key: 'Space', expect: 'folds or unfolds on the button' },
    { key: 'Escape', expect: 'closes the drawer of a small screen' },
  ],
  roles: ['navigation', 'link', 'button', 'group'],
  aria: [
    'aria-current="page" on the open page',
    'aria-expanded on the button',
    'folded entries keep their name',
  ],
} as const;
