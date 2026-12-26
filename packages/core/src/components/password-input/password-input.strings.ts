import { strings as input } from '../input/input.strings.js';

export const strings = {
  en: {
    ...input.en,
    caps: 'Caps Lock is on',
    strength: 'Password strength',
    level1: 'Weak',
    level2: 'Fair',
    level3: 'Good',
    level4: 'Strong',
    length: 'At least {n} characters',
    upper: 'One capital letter',
    lower: 'One small letter',
    number: 'One digit',
    symbol: 'One symbol',
    met: 'done',
    open: 'missing',
    rules: 'The password does not follow all the rules',
  },
} as const;
