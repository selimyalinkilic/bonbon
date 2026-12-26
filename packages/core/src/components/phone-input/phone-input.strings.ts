import { strings as input } from '../input/input.strings.js';

export const strings = {
  tr: {
    ...input.tr,
    incomplete: 'Telefon numarası eksik',
    country: 'Ülke kodu',
    search: 'Ülke ara',
    empty: 'Eşleşen ülke yok',
  },
  en: {
    ...input.en,
    incomplete: 'The phone number is not complete',
    country: 'Country code',
    search: 'Search countries',
    empty: 'No matching country',
  },
} as const;
