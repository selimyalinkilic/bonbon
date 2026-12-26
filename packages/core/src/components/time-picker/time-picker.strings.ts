import { strings as input } from '../input/input.strings.js';

export const strings = {
  tr: {
    ...input.tr,
    wrong: 'Böyle bir saat yok',
    early: 'En erken {time}',
    late: 'En geç {time}',
    open: 'Saat seç',
    dialog: 'Saat',
    hours: 'Saat',
    minutes: 'Dakika',
    halves: 'Öğleden önce veya sonra',
  },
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
