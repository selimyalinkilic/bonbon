/** Accessibility contract of bb-hover-card; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Extra content on hover or focus (WCAG 1.4.13: can be hovered, stays, can be dismissed)',
  keys: [
    { key: 'Tab', expect: 'on the trigger shows the card; the next Tab goes into it' },
    { key: 'Escape', expect: 'hides the card, the focus goes back to the trigger' },
    {
      key: 'Enter',
      expect: 'on the trigger does what the trigger does, for example follow the link',
    },
  ],
  roles: ['group'],
  aria: [
    'the card is a group named by `label`, or by the text of the trigger',
    'with a finger there is no card: what it says has to be behind the trigger too',
  ],
} as const;
