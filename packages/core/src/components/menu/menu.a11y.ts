/** Accessibility contract of bb-menu and bb-menu-item; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Menu button (APG)',
  keys: [
    { key: 'ArrowDown', expect: 'on the trigger, opens on the first item; in the menu, next item' },
    {
      key: 'ArrowUp',
      expect: 'on the trigger, opens on the last item; in the menu, previous item',
    },
    { key: 'Home', expect: 'moves to the first item' },
    { key: 'End', expect: 'moves to the last item' },
    { key: 'Enter', expect: 'opens the menu; on an item, activates it and closes' },
    {
      key: 'Space',
      expect: 'opens the menu; on an item, activates it and closes, a checkbox item stays open',
    },
    { key: 'Escape', expect: 'closes the menu and returns focus to the trigger' },
    { key: 'Tab', expect: 'closes the menu and moves on from the trigger' },
    {
      key: 'Printable characters',
      expect: 'typeahead: moves to the item starting with the typed text',
    },
  ],
  roles: ['menu', 'menuitem', 'menuitemcheckbox'],
  aria: [
    'aria-haspopup and aria-expanded on the trigger (inside bb-button on its native button)',
    'aria-label on the menu: `label`, or the text of the trigger',
    'aria-checked on checkbox items',
    'aria-disabled on disabled items, which the arrow keys skip',
  ],
} as const;
