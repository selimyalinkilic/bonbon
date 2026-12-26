import { strings as input } from '../input/input.strings.js';

export const strings = {
  tr: { ...input.tr, added: '{tag} eklendi', removed: '{tag} kaldırıldı', tags: 'Eklenenler' },
  en: { ...input.en, added: '{tag} added', removed: '{tag} removed', tags: 'Added' },
} as const;
