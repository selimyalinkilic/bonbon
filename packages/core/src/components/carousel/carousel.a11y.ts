/** Accessibility contract of bb-carousel; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Carousel without automatic rotation (APG)',
  keys: [
    { key: 'Tab', expect: 'moves through the slides, the arrows and the dots' },
    { key: 'ArrowRight', expect: 'next slide while the row has the focus (previous in RTL)' },
    { key: 'ArrowLeft', expect: 'previous slide while the row has the focus (next in RTL)' },
    { key: 'Enter', expect: 'presses the focused arrow or dot' },
  ],
  roles: ['region', 'group', 'button'],
  aria: ['each slide is a group named "2 / 5"', 'aria-current on the dot of the slide shown'],
} as const;
