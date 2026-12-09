/** Accessibility contract of bb-segmented and bb-segment; consumed by the standards tooling. */
export const a11y = {
  pattern: 'Radio Group',
  keys: [
    { key: 'ArrowRight', expect: 'moves to and selects the next segment (wraps; reversed in RTL)' },
    {
      key: 'ArrowLeft',
      expect: 'moves to and selects the previous segment (wraps; reversed in RTL)',
    },
    { key: 'ArrowDown', expect: 'moves to and selects the next segment (wraps)' },
    { key: 'ArrowUp', expect: 'moves to and selects the previous segment (wraps)' },
    { key: 'Home', expect: 'moves to and selects the first segment' },
    { key: 'End', expect: 'moves to and selects the last segment' },
    { key: 'Space', expect: 'selects the focused segment' },
    {
      key: 'Tab',
      expect: 'enters the group on the selected (or first) segment, leaves in one stop',
    },
  ],
  roles: ['radiogroup', 'radio'],
  aria: [
    'aria-checked on each segment',
    'aria-disabled',
    'selection shown by the indicator and an inverted label, not by color alone',
  ],
} as const;
