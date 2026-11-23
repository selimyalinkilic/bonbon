import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validate } from './validate.ts';

export const ACCENTS = ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'] as const;
export const MOTION_CHARACTERS = ['mechanical', 'soft', 'calm', 'reduced'] as const;
export const THEME_NAMES = ['light', 'dark', 'system'] as const;
export const DEPTHS = { flat: '0px', low: '2px', base: '4px', deep: '6px' } as const;
export const RADII = { square: '0', soft: '1', round: '1.5' } as const;

export type Themed = { light: string; dark: string };
export interface TextStyle {
  name: string;
  family: 'display' | 'sans' | 'mono';
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
  letterSpacing?: string;
  usage: string;
}
export interface Tokens {
  name: string;
  version: number;
  color: {
    themes: { id: string; name: string }[];
    tokens: { name: string; value: Themed; usage: string }[];
  };
  type: {
    families: Record<'display' | 'sans' | 'mono', string>;
    groups: { name: string; family: TextStyle['family']; styles: Omit<TextStyle, 'family'>[] }[];
  };
  spacing: { tokens: { name: string; value: string; usage: string }[] };
  radius: { tokens: { name: string; value: string; usage: string }[] };
  shadow: { tokens: { name: string; value: Themed; usage: string }[] };
  duration: { tokens: { name: string; value: string; usage: string }[] };
  easing: { tokens: { name: string; value: string; usage: string }[] };
  motion: { tokens: { name: string; value: string | number; usage: string }[] };
}

const here = fileURLToPath(new URL('.', import.meta.url));
export const DEFAULT_TOKENS_PATH = fileURLToPath(
  new URL('../../../design/tokens.json', import.meta.url),
);
const SCHEMA_PATH = `${here}../schema/tokens.schema.json`;

export class TokenError extends Error {}

const num = (v: string) => Number.parseFloat(v);

/** Reads, validates and cross-checks tokens.json. Throws TokenError with every problem listed. */
export function loadTokens(path: string = DEFAULT_TOKENS_PATH): Tokens {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new TokenError(`Cannot read tokens file: ${(error as Error).message}`);
  }
  const schema = JSON.parse(readFileSync(SCHEMA_PATH, 'utf8')) as Record<string, unknown>;
  const problems = validate(raw, schema);
  if (problems.length) {
    throw new TokenError(
      `tokens.json does not match the schema:\n${problems.map((p) => `  - ${p}`).join('\n')}`,
    );
  }
  const t = raw as Tokens;
  const errors: string[] = [];
  const names = (list: { name: string }[]) => list.map((x) => x.name);
  const need = (group: string, list: { name: string }[], required: readonly string[]) => {
    const have = names(list);
    for (const n of required)
      if (!have.includes(n)) errors.push(`${group}: required token "${n}" is missing`);
    const dupes = have.filter((n, i) => have.indexOf(n) !== i);
    for (const n of new Set(dupes)) errors.push(`${group}: token "${n}" is defined more than once`);
  };

  need('color', t.color.tokens, ['bg', 'surface', 'ink', 'ink-2', 'line', 'on-pastel', ...ACCENTS]);
  need('duration', t.duration.tokens, ['dur-base', 'dur-soft', 'dur-calm']);
  need('easing', t.easing.tokens, ['ease-mechanical', 'ease-soft', 'ease-calm']);
  need('radius', t.radius.tokens, ['radius-sm', 'radius-md', 'radius-lg', 'radius-pill']);
  need('shadow', t.shadow.tokens, [
    'shadow-rest',
    'shadow-hover',
    'shadow-pressed',
    'shadow-small',
  ]);
  need('motion', t.motion.tokens, [
    'stagger-base',
    'stagger-soft',
    'stagger-calm',
    'stagger-max',
    'distance-base',
    'distance-calm',
    'depth',
    'dur-fade-reduced',
  ]);
  need('spacing', t.spacing.tokens, ['space-1']);
  const styleNames = t.type.groups.flatMap((g) => g.styles);
  need('type', styleNames, ['display', 'title', 'body', 'label', 'eyebrow', 'code']);

  if (!errors.length) {
    // Shadows must stay in sync with `line` and with the depth token, because themes.css rebuilds them from both.
    const line = Object.fromEntries(t.color.tokens.map((c) => [c.name, c.value]))['line'] as Themed;
    const depth = num(String(t.motion.tokens.find((m) => m.name === 'depth')?.value));
    const expected: Record<string, number[]> = {
      'shadow-rest': [depth, depth],
      'shadow-hover': [depth + 1, depth + 1],
      'shadow-pressed': [0, 0],
      'shadow-small': [depth / 2, depth / 2],
    };
    for (const s of t.shadow.tokens) {
      for (const theme of ['light', 'dark'] as const) {
        const [x, y, , color] = s.value[theme].split(' ') as [string, string, string, string];
        if (color.toLowerCase() !== line[theme].toLowerCase()) {
          errors.push(
            `shadow: "${s.name}" ${theme} color ${color} must equal the "line" color ${line[theme]}`,
          );
        }
        const want = expected[s.name];
        if (want && (num(x) !== want[0] || num(y) !== want[1])) {
          errors.push(
            `shadow: "${s.name}" ${theme} offset ${x} ${y} does not match motion "depth" (${depth}px), expected ${want[0]}px`,
          );
        }
      }
    }
  }
  if (errors.length)
    throw new TokenError(
      `tokens.json is inconsistent:\n${errors.map((e) => `  - ${e}`).join('\n')}`,
    );
  return t;
}

export const hex = (v: string) => v.toLowerCase();
