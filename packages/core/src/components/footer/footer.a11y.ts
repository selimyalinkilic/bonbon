/** Accessibility contract of bb-footer; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Footer with groups of links',
  keys: [{ key: 'Tab', expect: 'moves through the links' }],
  roles: ['contentinfo', 'group', 'link'],
  aria: ['every group is named by its heading'],
} as const;
