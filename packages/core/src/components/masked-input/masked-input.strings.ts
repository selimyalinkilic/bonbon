import { strings as input } from '../input/input.strings.js';

export const strings = {
  en: {
    ...input.en,
    incomplete: 'This value is not complete',
    number: 'This number is not valid, please check it',
    expired: 'This date has passed',
  },
} as const;
