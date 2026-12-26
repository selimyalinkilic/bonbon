/** Accessibility contract of bb-file-drop; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Native file input with a drop area and a list of files',
  keys: [
    { key: 'Enter', expect: 'opens the file picker; removes the file on a remove button' },
    { key: 'Space', expect: 'opens the file picker; removes the file on a remove button' },
    { key: 'Tab', expect: 'moves from the drop area to the remove button of each file' },
  ],
  roles: ['list', 'listitem', 'button'],
  aria: [
    'the input is named by the label and the prompt',
    'each remove button names its file',
    'a status region reads how many files there are',
    'refused files and errors are read from a live region',
  ],
} as const;
