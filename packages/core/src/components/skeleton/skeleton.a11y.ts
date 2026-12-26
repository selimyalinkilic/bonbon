/** Accessibility contract of bb-skeleton; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Decoration',
  keys: [],
  roles: ['none (aria-hidden)'],
  aria: ['hidden from assistive technology; set `aria-busy` on the region that loads'],
} as const;
