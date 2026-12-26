import { strings as input } from '../input/input.strings.js';

export const strings = {
  en: {
    ...input.en,
    wrong: 'There is no such time',
    early: 'Not before {time}',
    late: 'Not after {time}',
    open: 'Choose a time',
    dialog: 'Time',
    hours: 'Hours',
    minutes: 'Minutes',
    halves: 'AM or PM',
  },
} as const;
