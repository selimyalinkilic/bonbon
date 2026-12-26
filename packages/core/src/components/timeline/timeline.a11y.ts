/** Accessibility contract of bb-timeline; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'List of events; no controls',
  keys: [],
  roles: ['list', 'listitem'],
  aria: ['the marker and the line are hidden', 'now and not yet are read as words'],
} as const;
