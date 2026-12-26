/** Accessibility contract of bb-toolbar; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Toolbar (APG): one tab stop, arrows move between the controls',
  keys: [
    { key: 'Tab', expect: 'enters at the control used last, and leaves the toolbar' },
    { key: 'ArrowRight', expect: 'next control (previous in RTL), around the end' },
    { key: 'ArrowLeft', expect: 'previous control (next in RTL), around the start' },
    { key: 'Home', expect: 'first control' },
    { key: 'End', expect: 'last control' },
  ],
  roles: ['toolbar', 'group', 'button'],
  aria: ['aria-pressed on the buttons of a toggle group', 'aria-orientation when it is vertical'],
} as const;
