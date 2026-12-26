/** Accessibility contract of bb-table; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native table with sort buttons in the header (APG sortable table)',
  keys: [
    { key: 'Tab', expect: 'moves through the scrolling box, the sort buttons and the checkboxes' },
    { key: 'Enter', expect: 'sorts by the focused column, then the other way, then not' },
    { key: 'Space', expect: 'selects the focused row, or sorts from a header' },
  ],
  roles: ['table', 'row', 'columnheader', 'cell', 'button', 'checkbox'],
  aria: [
    'aria-sort on the sorted column',
    'aria-selected on chosen rows',
    'the caption names the table',
  ],
} as const;
