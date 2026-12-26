/** Accessibility contract of bb-compare; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Slider (native range input)',
  keys: [
    { key: 'ArrowRight', expect: 'moves the divider to the right' },
    { key: 'ArrowLeft', expect: 'moves the divider to the left' },
    { key: 'Home', expect: 'shows only the right picture' },
    { key: 'End', expect: 'shows only the left picture' },
  ],
  roles: ['slider'],
  aria: ['the value is read in percent', 'the divider is hidden'],
} as const;
