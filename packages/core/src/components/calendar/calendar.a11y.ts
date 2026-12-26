/** Accessibility contract of bb-calendar; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Grid of days with one tab stop (APG date picker)',
  keys: [
    { key: 'Tab', expect: 'moves through the header and to the day that is current' },
    { key: 'ArrowRight', expect: 'next day (previous in RTL)' },
    { key: 'ArrowLeft', expect: 'previous day (next in RTL)' },
    { key: 'ArrowDown', expect: 'same day of the next week' },
    { key: 'ArrowUp', expect: 'same day of the week before' },
    { key: 'Home', expect: 'first day of the week' },
    { key: 'End', expect: 'last day of the week' },
    { key: 'PageDown', expect: 'next month, with Shift next year' },
    { key: 'PageUp', expect: 'previous month, with Shift previous year' },
    { key: 'Enter', expect: 'chooses the day' },
    { key: 'Space', expect: 'chooses the day' },
  ],
  roles: ['group', 'grid', 'row', 'columnheader', 'gridcell', 'button'],
  aria: [
    'aria-selected on the chosen days',
    'aria-current="date" on today',
    'each day is read in full',
  ],
} as const;
