import { strings as input } from '../input/input.strings.js';

export const strings = {
  en: { ...input.en, added: '{tag} added', removed: '{tag} removed', tags: 'Added' },
} as const;
