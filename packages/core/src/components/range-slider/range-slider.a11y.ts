/** Accessibility contract of bb-range-slider; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Group of two sliders (native range inputs)',
  keys: [
    { key: 'Tab', expect: 'moves from one thumb to the other' },
    { key: 'ArrowRight', expect: 'one step up' },
    { key: 'ArrowUp', expect: 'one step up' },
    { key: 'ArrowLeft', expect: 'one step down' },
    { key: 'ArrowDown', expect: 'one step down' },
    { key: 'Home', expect: 'lowest value the thumb can have' },
    { key: 'End', expect: 'highest value the thumb can have' },
  ],
  roles: ['group', 'slider'],
  aria: ['each thumb is limited by the other one', 'with a unit the value is read as text'],
} as const;
