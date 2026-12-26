/** Accessibility contract of bb-context-menu; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Menu (APG), opened by the contextmenu event',
  keys: [
    { key: 'Shift+F10', expect: 'opens the menu at the focused element, as the menu key does' },
    { key: 'ArrowDown', expect: 'moves to the next item' },
    { key: 'ArrowUp', expect: 'moves to the previous item' },
    { key: 'Enter', expect: 'chooses the item and closes the menu' },
    { key: 'Escape', expect: 'closes the menu, the focus returns to where it was' },
  ],
  roles: ['menu', 'menuitem', 'menuitemcheckbox'],
  aria: ['the menu has a name', 'every action has to be reachable in another way too'],
} as const;
