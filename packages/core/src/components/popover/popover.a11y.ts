/** Accessibility contract of bb-popover; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Non-modal dialog opened by a button (Popover API)',
  keys: [
    { key: 'Enter', expect: 'on the trigger, opens or closes the popover' },
    { key: 'Space', expect: 'on the trigger, opens or closes the popover' },
    { key: 'Escape', expect: 'closes the popover and returns focus to the trigger' },
    {
      key: 'Tab',
      expect: 'moves through the content; leaving it closes the popover and moves on',
    },
    { key: 'Shift+Tab', expect: 'moves back to the trigger, the popover stays open' },
  ],
  roles: ['dialog'],
  aria: [
    'aria-haspopup and aria-expanded on the trigger (inside bb-button on its native button)',
    'aria-label on the popover: `label`, or the text of the trigger',
    'focus goes to the popover, or to the element with autofocus',
  ],
} as const;
