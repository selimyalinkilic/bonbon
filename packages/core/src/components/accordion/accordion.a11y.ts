/** Accessibility contract of bb-accordion; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Accordion (native details)',
  keys: [
    { key: 'Enter', expect: 'toggles the focused summary' },
    { key: 'Space', expect: 'toggles the focused summary' },
    { key: 'Tab', expect: 'natural order, one stop per summary' },
  ],
  roles: ['heading'],
  aria: ['aria-level on the heading wrapper', 'native summary expanded state'],
} as const;
