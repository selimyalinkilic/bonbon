import { applyMask, maskLength } from '../../internal/mask.js';

/** How people write a number at home. `!` marks countries where every number is that long. */
const MASKS: Readonly<Record<string, string>> = {
  AE: '## ### ####',
  AT: '### #######',
  AU: '### ### ###!',
  AZ: '## ### ## ##!',
  BE: '### ## ## ##',
  BR: '## #####-####',
  CA: '(###) ###-####!',
  CH: '## ### ## ##!',
  CN: '### #### ####',
  DE: '### ########',
  ES: '### ### ###!',
  FR: '# ## ## ## ##!',
  GB: '#### ######',
  GR: '### ### ####!',
  IN: '##### #####!',
  IT: '### ### #####',
  JP: '##-####-####',
  KZ: '### ###-##-##!',
  NL: '# ########!',
  PL: '### ### ###!',
  PT: '### ### ###!',
  RU: '### ###-##-##!',
  SA: '## ### ####',
  SE: '##-### ## ##',
  TR: '### ### ## ##!',
  UA: '## ### ## ##!',
  US: '(###) ###-####!',
};
/** Here the 0 in front belongs to the number. */
const KEEPS_ZERO = new Set(['IT', 'SM', 'VA', 'CI', 'GA', 'CG']);

const maskOf = (country: string): string => MASKS[country] ?? '### ### ### ###';

/** Digits of a national number: without the 0 for calls inside the country, not too many. */
export function cleanNational(text: string, country: string): string {
  const digits = text.replace(/\D/g, '');
  const raw = KEEPS_ZERO.has(country) ? digits : digits.replace(/^0+/, '');
  return raw.slice(0, maskLength(maskOf(country)));
}

export const showNational = (raw: string, country: string): string =>
  applyMask(raw, maskOf(country).replace('!', ''));

/** Long enough: exactly for countries where it is known, else at least five digits. */
export const isComplete = (raw: string, country: string): boolean => {
  const mask = maskOf(country);
  return raw.length >= (mask.endsWith('!') ? maskLength(mask) : 5);
};
