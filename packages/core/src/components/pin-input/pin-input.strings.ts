import { strings as input } from '../input/input.strings.js';

export const strings = {
  tr: { ...input.tr, incomplete: 'Kodun tamamını gir' },
  en: { ...input.en, incomplete: 'Enter the whole code' },
} as const;
