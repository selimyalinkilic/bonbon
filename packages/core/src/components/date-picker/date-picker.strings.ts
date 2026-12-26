import { strings as input } from '../input/input.strings.js';

export const strings = {
  en: {
    ...input.en,
    open: 'Open the calendar',
    dialog: 'Choose a date',
    day: 'dd',
    month: 'mm',
    year: 'yyyy',
    wrong: 'There is no such date, please check it',
    early: 'The earliest is {day}',
    late: 'The latest is {day}',
    off: 'This day cannot be chosen',
  },
} as const;
