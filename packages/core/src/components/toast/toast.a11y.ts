/** Accessibility contract of bb-toast-region and bb-toast; consumed by the standards tooling. */
export const a11y = {
  pattern: 'Status messages (live regions) in a labelled region',
  keys: [
    { key: 'Escape', expect: 'dismisses the toast that holds focus' },
    { key: 'Tab', expect: 'moves through the action and close buttons of a toast' },
    { key: 'Enter', expect: 'activates the focused action or close button' },
    { key: 'Space', expect: 'activates the focused action or close button' },
  ],
  roles: ['region', 'status', 'alert'],
  aria: [
    'the region is a labelled section in the top layer (popover manual)',
    'each toast is an output element (status, polite); error toasts use role alert (assertive)',
    'the timer pauses while the pointer is over a toast or focus is inside it',
    'the timer bar and icon are decorative (aria-hidden); the variant is also spoken as text',
  ],
} as const;
