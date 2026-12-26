import { applyMask, maskLength, readMask } from '../../internal/mask.js';

export interface Format {
  autocomplete?: string;
  inputmode?: string;
  /** The characters that count in `text`. */
  clean(text: string): string;
  show(raw: string): string;
  /** What the component gives as its value. */
  value(raw: string): string;
  /** Key of the message for a value that is not good. */
  check(raw: string): 'incomplete' | 'number' | 'expired' | undefined;
}

interface Brand {
  name: string;
  test: RegExp;
  lengths: readonly number[];
}

const BRANDS: readonly Brand[] = [
  { name: 'Visa', test: /^4/, lengths: [13, 16, 19] },
  { name: 'Mastercard', test: /^(5[1-5]|2(22[1-9]|2[3-9]|[3-6]|7[01]|720))/, lengths: [16] },
  { name: 'Amex', test: /^3[47]/, lengths: [15] },
  { name: 'Troy', test: /^(9792|65)/, lengths: [16] },
  { name: 'Discover', test: /^(6011|64[4-9])/, lengths: [16, 19] },
  { name: 'JCB', test: /^35/, lengths: [16] },
  { name: 'Diners', test: /^3(0[0-5]|[689])/, lengths: [14, 16] },
  { name: 'UnionPay', test: /^62/, lengths: [16, 17, 18, 19] },
];
const digits = (text: string): string => text.replace(/\D/g, '');
const brand = (raw: string): Brand | undefined => BRANDS.find(({ test }) => test.test(raw));

/** Name of the card network, as far as the first digits tell. */
export const cardBrand = (raw: string): string => brand(digits(raw))?.name ?? '';

/** The check digit that every card number ends with. */
function luhn(raw: string): boolean {
  let sum = 0;
  for (let i = 0; i < raw.length; i++) {
    const digit = Number(raw[raw.length - 1 - i]);
    sum += i % 2 === 0 ? digit : digit > 4 ? digit * 2 - 9 : digit * 2;
  }
  return sum % 10 === 0;
}

/** ISO 7064: the number that an IBAN stands for leaves 1 when divided by 97. */
function mod97(iban: string): number {
  let rest = 0;
  for (const char of iban.slice(4) + iban.slice(0, 4)) {
    const code = Number.parseInt(char, 36);
    rest = (rest * (code > 9 ? 100 : 10) + code) % 97;
  }
  return rest;
}

const same = (raw: string): string => raw;
const FOURS = '**** **** **** **** **** **** **** **** **';

export const FORMATS: Readonly<Record<string, Format>> = {
  card: {
    autocomplete: 'cc-number',
    inputmode: 'numeric',
    clean: (text) => {
      const raw = digits(text);
      return raw.slice(0, Math.max(...(brand(raw)?.lengths ?? [19])));
    },
    show: (raw) =>
      applyMask(
        raw,
        /^3(4|7|0[0-5]|[689])/.test(raw) && raw.length < 16
          ? '#### ###### #####'
          : '#### #### #### #### ###',
      ),
    value: same,
    check: (raw) => {
      const lengths = brand(raw)?.lengths ?? [12, 13, 14, 15, 16, 17, 18, 19];
      if (!lengths.includes(raw.length)) return 'incomplete';
      return luhn(raw) ? undefined : 'number';
    },
  },
  expiry: {
    autocomplete: 'cc-exp',
    inputmode: 'numeric',
    clean: (text) => {
      // Browsers fill in 04/2027 as well as 04/27, and a month above 1 has no second digit.
      const short = text.replace(/^(\s*\d{1,2}\s*[/-]\s*)20(?=\d\d)/, '$1');
      const raw = digits(short.replace(/^\s*(\d)\s*[/-]/, '0$1/'));
      return (/^[2-9]/.test(raw) ? `0${raw}` : raw).slice(0, 4);
    },
    show: (raw) => applyMask(raw, '## / ##'),
    value: (raw) => applyMask(raw, '##/##'),
    check: (raw) => {
      if (raw.length < 4) return 'incomplete';
      const month = Number(raw.slice(0, 2));
      if (month < 1 || month > 12) return 'number';
      // Good to the end of its month.
      return new Date(2000 + Number(raw.slice(2)), month, 1) > new Date() ? undefined : 'expired';
    },
  },
  cvc: {
    autocomplete: 'cc-csc',
    inputmode: 'numeric',
    clean: (text) => digits(text).slice(0, 4),
    show: same,
    value: same,
    check: (raw) => (raw.length < 3 ? 'incomplete' : undefined),
  },
  iban: {
    autocomplete: 'off',
    clean: (text) =>
      text
        .replace(/[^a-z\d]/gi, '')
        .toUpperCase()
        .slice(0, 34),
    show: (raw) => applyMask(raw, FOURS),
    value: same,
    check: (raw) => {
      if (raw.length < 15) return 'incomplete';
      return /^[A-Z]{2}\d{2}/.test(raw) && mod97(raw) === 1 ? undefined : 'number';
    },
  },
};

/** A format from a mask such as `##.##.####`. */
export function maskFormat(mask: string): Format {
  return {
    ...(/[A*]/.test(mask) ? {} : { inputmode: 'numeric' }),
    clean: (text) => readMask(text, mask),
    show: (raw) => applyMask(raw, mask),
    value: same,
    check: (raw) => (raw.length < maskLength(mask) ? 'incomplete' : undefined),
  };
}
