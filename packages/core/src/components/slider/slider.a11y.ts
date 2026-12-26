/** Accessibility contract of bb-slider; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native range input',
  keys: [
    { key: 'ArrowRight', expect: 'one step up (one step down in right-to-left text)' },
    { key: 'ArrowLeft', expect: 'one step down (one step up in right-to-left text)' },
    { key: 'ArrowUp', expect: 'one step up' },
    { key: 'ArrowDown', expect: 'one step down' },
    { key: 'PageUp', expect: 'a larger step up' },
    { key: 'PageDown', expect: 'a larger step down' },
    { key: 'Home', expect: 'the lowest value' },
    { key: 'End', expect: 'the highest value' },
    { key: 'Tab', expect: 'moves on to the next control' },
  ],
  roles: ['slider'],
  aria: [
    'aria-valuetext holds the formatted value when there is a unit or a formatValue function',
    'aria-describedby points to the description',
  ],
} as const;
