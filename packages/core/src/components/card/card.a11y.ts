/** Accessibility contract of bb-card; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Article; block link',
  keys: [
    { key: 'Tab', expect: 'one stop for the primary link; nested controls stay reachable' },
    { key: 'Enter', expect: 'follows the primary link' },
  ],
  roles: ['article', 'link'],
  name: 'primary link name is the heading text',
} as const;
