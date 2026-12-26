/** Accessibility contract of bb-radio-group and bb-radio; consumed by the standards tooling. */
export const a11y = {
  pattern: 'Radio Group',
  keys: [
    { key: 'ArrowDown', expect: 'moves to and selects the next radio (wraps)' },
    { key: 'ArrowRight', expect: 'moves to and selects the next radio (wraps; reversed in RTL)' },
    { key: 'ArrowUp', expect: 'moves to and selects the previous radio (wraps)' },
    {
      key: 'ArrowLeft',
      expect: 'moves to and selects the previous radio (wraps; reversed in RTL)',
    },
    { key: 'Home', expect: 'moves to and selects the first radio' },
    { key: 'End', expect: 'moves to and selects the last radio' },
    { key: 'Space', expect: 'selects the focused radio' },
    { key: 'Tab', expect: 'enters the group on the checked (or first) radio, leaves in one stop' },
  ],
  roles: ['radiogroup', 'radio'],
} as const;
