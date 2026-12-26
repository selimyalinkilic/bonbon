/** Accessibility contract of bb-navbar; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Navigation landmark with links and a disclosure button',
  keys: [
    { key: 'Tab', expect: 'moves through the logo, the menu button and the links' },
    { key: 'Enter', expect: 'shows or hides the folded links on the button; follows a link' },
    { key: 'Space', expect: 'shows or hides the folded links on the button' },
    { key: 'Escape', expect: 'hides the folded links; the focus goes to the button' },
  ],
  roles: ['navigation', 'link', 'button'],
  aria: ['aria-expanded on the button', 'aria-current="page" on the open page'],
} as const;
