/** Accessibility contract of bb-tour; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Modal dialog (native dialog element) that moves from one part of the page to the next',
  keys: [
    { key: 'Enter', expect: 'activates the focused button; the tour opens on Next' },
    { key: 'Space', expect: 'activates the focused button' },
    { key: 'ArrowRight', expect: 'goes to the next step (ArrowLeft in right-to-left text)' },
    { key: 'ArrowLeft', expect: 'goes back one step (ArrowRight in right-to-left text)' },
    { key: 'Escape', expect: 'ends the tour and returns focus to where it was' },
    { key: 'Tab', expect: 'cycles focus inside the card (focus trap)' },
    { key: 'Shift+Tab', expect: 'cycles focus backwards inside the card' },
  ],
  roles: ['dialog'],
  aria: [
    'aria-label on the dialog: `label`, or the heading of the step',
    'aria-describedby on the dialog points to the content of the step',
    'the content is a polite live region, so the next step is read without moving the focus',
    'the page behind is inert, the marked part of it too',
  ],
} as const;
