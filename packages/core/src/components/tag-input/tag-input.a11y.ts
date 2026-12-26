/** Accessibility contract of bb-tag-input; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native text input with a list of removable entries',
  keys: [
    { key: 'Enter', expect: 'adds the text as a tag; submits the form when there is no text' },
    { key: 'Printable characters', expect: 'write a tag; a comma ends it' },
    { key: 'Backspace', expect: 'removes the last tag when there is no text' },
    { key: 'Delete', expect: 'removes the tag whose remove button has the focus' },
  ],
  roles: ['textbox', 'group', 'button', 'status'],
  aria: ['adding and removing are announced'],
} as const;
