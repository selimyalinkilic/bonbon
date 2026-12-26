/** Accessibility contract of bb-avatar and bb-avatar-group; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Image with a name; group of images',
  keys: [],
  roles: ['img', 'group'],
  aria: [
    'the image is named by `name` and the status',
    'an avatar without a name is hidden from assistive technology',
    'the group reads how many avatars it does not show',
  ],
} as const;
