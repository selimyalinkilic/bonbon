/** Accessibility contract of bb-signature; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Group with an image, two buttons and a text field',
  keys: [
    { key: 'Tab', expect: 'moves through undo, clear and the field for the name' },
    { key: 'Enter', expect: 'presses the focused button' },
    { key: 'Space', expect: 'presses the focused button' },
  ],
  roles: ['group', 'img', 'button', 'textbox'],
  aria: [
    'who cannot draw types the name, which counts the same',
    'the image says whether it is signed, and that is announced when it changes',
    'buttons with nothing to do have aria-disabled, so they keep the focus',
  ],
} as const;
