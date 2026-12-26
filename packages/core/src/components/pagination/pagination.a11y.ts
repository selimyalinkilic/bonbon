/** Accessibility contract of bb-pagination; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Navigation landmark with a list of links or buttons',
  keys: [
    { key: 'Tab', expect: 'moves through the pages' },
    { key: 'Enter', expect: 'goes to the focused page' },
    { key: 'Space', expect: 'goes to the focused page (buttons)' },
  ],
  roles: ['navigation', 'list', 'button', 'link'],
  aria: ['aria-current="page" on the current page', 'each number is named "Page 3"'],
} as const;
