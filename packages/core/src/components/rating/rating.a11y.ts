/** Accessibility contract of bb-rating; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Radio group of stars; only an image when it is read-only',
  keys: [
    { key: 'Tab', expect: 'moves to the chosen star, or the first one' },
    { key: 'ArrowRight', expect: 'one star more' },
    { key: 'ArrowLeft', expect: 'one star less' },
    { key: 'Space', expect: 'chooses the focused star' },
  ],
  roles: ['radiogroup', 'radio', 'img (read-only)'],
  aria: ['each star is named "3 stars"', 'read-only: the name says "4.5 out of 5"'],
} as const;
