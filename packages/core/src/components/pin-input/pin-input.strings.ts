import { strings as input } from '../input/input.strings.js';

export const strings = {
  en: { ...input.en, incomplete: 'Enter the whole code' },
} as const;
