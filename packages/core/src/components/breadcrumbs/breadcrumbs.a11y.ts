/** Accessibility contract of bb-breadcrumbs; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Breadcrumb navigation landmark',
  keys: [
    { key: 'Tab', expect: 'moves through the links' },
    { key: 'Enter', expect: 'follows a link, or shows the pages between from their button' },
  ],
  roles: ['navigation', 'button'],
  aria: ['aria-current="page" on the last entry', 'the signs between are only drawn'],
} as const;
