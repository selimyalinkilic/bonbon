/** Accessibility contract of bb-tooltip; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Tooltip (non-modal, hover and focus)',
  keys: [
    { key: 'Escape', expect: 'hides the tooltip without moving focus' },
    {
      key: 'Tab',
      expect: 'moves on as usual; the tooltip is never a focus stop and never traps focus',
    },
  ],
  roles: ['tooltip'],
  aria: [
    'aria-describedby on the trigger points to the tooltip text',
    'the tooltip stays open while the pointer is over it (WCAG 1.4.13)',
  ],
} as const;
