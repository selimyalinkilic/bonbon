/** Accessibility contract of bb-icon; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  role: 'img',
  decorativeByDefault: true,
  decorative: { 'aria-hidden': 'true' },
  labelled: { role: 'img', 'aria-label': 'value of the label attribute' },
  keyboard: [],
} as const;
