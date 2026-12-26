/** Accessibility contract of bb-scrollspy; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Navigation landmark with links',
  keys: [
    { key: 'Tab', expect: 'moves through the links' },
    { key: 'Enter', expect: 'goes to the section' },
  ],
  roles: ['navigation', 'link'],
  aria: ['aria-current="location" on the link of the section'],
} as const;
