const KINDS = {
  lower: /\p{Ll}/u,
  upper: /\p{Lu}/u,
  number: /\d/,
  symbol: /[^\p{L}\d\s]/u,
} as const;

export interface Rule {
  key: 'length' | keyof typeof KINDS;
  /** For `length`: how many characters. */
  n: number;
  met: boolean;
}

/** Read `8 upper number`: a number is the shortest length, the words are kinds of characters. */
export function readRules(rules: string, value: string): Rule[] {
  return rules
    .split(/[\s,]+/)
    .filter((word) => /^\d+$/.test(word) || word in KINDS)
    .map((word) => {
      const n = Number(word);
      return n > 0
        ? { key: 'length' as const, n, met: [...value].length >= n }
        : {
            key: word as keyof typeof KINDS,
            n: 0,
            met: KINDS[word as keyof typeof KINDS].test(value),
          };
    });
}

/**
 * 0 for nothing, then 1 (weak) to 4 (strong). A hint for people, from the length and the variety:
 * repeats and runs such as `aaaa` or `1234` count as one character. It knows no leaked passwords.
 */
export function strength(value: string): 0 | 1 | 2 | 3 | 4 {
  if (value === '') return 0;
  const codes = [...value].map((char) => char.toLowerCase().codePointAt(0)!);
  const steps = codes.map((code, i) => (i === 0 ? Number.NaN : code - codes[i - 1]!));
  const useful = steps.filter((step, i) => !(Math.abs(step) <= 1 && step === steps[i - 1])).length;
  const kinds = Object.values(KINDS).filter((kind) => kind.test(value)).length;
  const score = Math.min(useful, new Set(codes).size * 2) * (0.7 + kinds * 0.15);
  if (score < 8) return 1;
  if (score < 11) return 2;
  return score < 15 ? 3 : 4;
}
