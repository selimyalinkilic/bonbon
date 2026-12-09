/** Accessibility contract of bb-tabs, bb-tab and bb-tab-panel; consumed by the standards tooling. */
export const a11y = {
  pattern: 'Tabs (auto + manual activation)',
  keys: [
    {
      key: 'ArrowRight',
      expect: 'moves to the next tab (wraps; reversed in RTL); selects it when activation is auto',
    },
    {
      key: 'ArrowLeft',
      expect:
        'moves to the previous tab (wraps; reversed in RTL); selects it when activation is auto',
    },
    { key: 'Home', expect: 'moves to the first tab; selects it when activation is auto' },
    { key: 'End', expect: 'moves to the last tab; selects it when activation is auto' },
    { key: 'Enter', expect: 'selects the focused tab (manual activation)' },
    { key: 'Space', expect: 'selects the focused tab (manual activation)' },
    {
      key: 'Tab',
      expect: 'enters the tablist on the selected tab, then moves to the selected panel',
    },
  ],
  roles: ['tablist', 'tab', 'tabpanel'],
  aria: [
    'aria-orientation on the tablist',
    'aria-selected on each tab',
    'aria-controls on each tab',
    'aria-labelledby on each panel',
    'aria-disabled on disabled tabs',
  ],
} as const;
