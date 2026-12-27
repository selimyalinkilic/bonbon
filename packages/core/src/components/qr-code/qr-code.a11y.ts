/** Accessibility contract of bb-qr-code; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Image; no controls',
  keys: [],
  roles: ['img'],
  aria: [
    'named by `label`, or by what the code holds',
    'dark on light in every theme, or a camera would not read it',
  ],
} as const;
