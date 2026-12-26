import { numberFormat } from './intl.js';

/** Frameworks may set a property to a string, as a native input allows. */
export const toNumber = (value: unknown, fallback: number): number => {
  if (value === null || value === undefined || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

/** Digits after the point: 2 for 0.25, 7 for 1e-7. */
export const decimals = (value: number): number => {
  const [, digits = '', exponent = '0'] = /(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(value)) ?? [];
  return Math.min(100, Math.max(0, digits.length - Number(exponent)));
};

/**
 * Read a number the way people write it in `lang`: `1.234,5` in Turkish, `1,234.5` in English.
 * `null` for nothing, `NaN` for something that is not a number.
 */
export function parseNumber(text: string, lang: string): number | null {
  // Some languages group with a space or an apostrophe, and minus has a sign of its own.
  let t = text.replace(/[\s'\u2019]/g, '').replace(/\u2212/g, '-');
  if (t === '') return null;
  const comma = numberFormat(lang).format(1.5).includes(',');
  const [group, point] = comma ? ['.', ','] : [',', '.'];
  const grouped = new RegExp(`^[+-]?\\d{1,3}(\\${group}\\d{3})+(\\${point}\\d*)?$`);
  if (grouped.test(t)) t = t.replaceAll(group, '');
  // Anything else with one separator is a decimal, whichever key was nearer: 1.5 is not 15.
  t = t.replace(/[.,]/, '.');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : Number.NaN;
}

/** The nearest value a native range input accepts, so both always agree. A step of 0 allows any. */
export function fitStep(value: number, min: number, max: number, step: number): number {
  const inside = Math.min(max, Math.max(min, toNumber(value, min)));
  if (step === 0) return inside;
  // The small addition takes back what a division like 0.3 / 0.1 loses.
  const last = Math.floor((max - min) / step + 1e-9);
  const steps = Math.min(last, Math.round((inside - min) / step + 1e-9));
  // Rounding takes back what the sum loses; adding 0 turns -0 into 0.
  return Number((min + steps * step).toFixed(Math.max(decimals(min), decimals(step)))) + 0;
}
