/** Accessibility contract of bb-dialog; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Modal dialog (native dialog element)',
  keys: [
    {
      key: 'Escape',
      expect: 'asks to close (bb-request-close, reason escape) unless non-dismissible',
    },
    { key: 'Tab', expect: 'cycles focus inside the dialog while it is modal (focus trap)' },
    { key: 'Shift+Tab', expect: 'cycles focus backwards inside the dialog while it is modal' },
    { key: 'Enter', expect: 'activates the focused close button or footer control' },
    { key: 'Space', expect: 'activates the focused close button or footer control' },
  ],
  roles: ['dialog'],
  aria: [
    'aria-labelledby on the dialog points to the heading slot wrapper (or aria-label from `label`)',
    'aria-modal is implied by showModal()',
    'focus is restored to the invoker after close',
  ],
} as const;
