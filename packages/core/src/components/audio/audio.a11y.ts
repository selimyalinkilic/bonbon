/** Accessibility contract of bb-audio; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Group of buttons and sliders around a native audio element',
  keys: [
    { key: 'Tab', expect: 'moves through the controls' },
    { key: 'Enter', expect: 'on a button, presses it' },
    { key: 'Space', expect: 'on a button, presses it; on the position, plays or pauses' },
    { key: 'ArrowRight', expect: 'on the position, goes forward 5 seconds' },
    { key: 'ArrowLeft', expect: 'on the position, goes back 5 seconds' },
    { key: 'Home', expect: 'on the position, goes to the beginning' },
    { key: 'End', expect: 'on the position, goes to the end' },
  ],
  roles: ['group', 'slider', 'button'],
  aria: [
    'the group is named by `label`, or by the heading',
    'aria-valuetext on the position says the time in words',
    'the waveform is a drawing and hidden',
  ],
} as const;
