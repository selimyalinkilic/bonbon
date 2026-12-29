/** Accessibility contract of bb-board; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Lists side by side with a handle on every card (WCAG 2.5.7: dragging has another way)',
  keys: [
    { key: 'Tab', expect: 'moves through the handles and what the cards hold' },
    { key: 'Space', expect: 'picks the card up, and drops it' },
    { key: 'Enter', expect: 'picks the card up, and drops it' },
    { key: 'ArrowDown', expect: 'moves the card that is picked up one place down' },
    { key: 'ArrowUp', expect: 'moves the card that is picked up one place up' },
    { key: 'ArrowRight', expect: 'moves it to the next column (ArrowLeft in right-to-left text)' },
    {
      key: 'ArrowLeft',
      expect: 'moves it to the column before (ArrowRight in right-to-left text)',
    },
    { key: 'Escape', expect: 'puts it back' },
  ],
  roles: ['group', 'list', 'listitem', 'button'],
  /** Without dragging: a click on the handle picks the card up, a click on another card or column puts it there. */
  aria: [
    'every step is announced in a live region with the column and the place',
    'aria-pressed on the handle while its card is picked up',
    'a column over its limit says so in words',
  ],
} as const;
