import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build.ts';
import { checkContrast, contrast } from '../scripts/contrast.ts';
import { DEFAULT_TOKENS_PATH, TokenError, loadTokens } from '../scripts/model.ts';

const scratch = () => mkdtempSync(join(tmpdir(), 'bb-tokens-'));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const withTokens = (mutate: (t: Record<string, any>) => void) => {
  const t = JSON.parse(readFileSync(DEFAULT_TOKENS_PATH, 'utf8'));
  mutate(t);
  const file = join(scratch(), 'tokens.json');
  writeFileSync(file, JSON.stringify(t));
  return file;
};

describe('token build', () => {
  it('writes every output listed in the plan', () => {
    const out = `${scratch()}/dist/`;
    const files = build(undefined, out);
    for (const f of [
      'tokens.css',
      'themes.css',
      'presets.css',
      'presets/ocean.css',
      'undefined.css',
      'index.js',
      'index.d.ts',
      'email.json',
      'tailwind.css',
      'fonts.css',
      'tokens.md',
    ]) {
      assert.ok(files.includes(f) && existsSync(out + f), f);
    }
    const css = readFileSync(`${out}tokens.css`, 'utf8');
    assert.match(css, /--bb-bg: light-dark\(#f7f1fb, #1b1730\)/);
    assert.match(css, /--bb-dur-base: 0\.42s/);
    assert.match(
      readFileSync(`${out}themes.css`, 'utf8'),
      /--bb-shadow-rest: var\(--bb-depth\) var\(--bb-depth\) var\(--bb-shadow-blur\) var\(--bb-shadow-color, var\(--bb-line\)\)/,
    );
  });

  it('fails with a clear message when a required key is removed', () => {
    const file = withTokens((t) => delete t.motion);
    assert.throws(
      () => loadTokens(file),
      (e: Error) => e instanceof TokenError && /missing required key "motion"/.test(e.message),
    );
  });

  it('fails on unknown keys and on a missing color token', () => {
    assert.throws(() => loadTokens(withTokens((t) => (t.surprise = 1))), /unknown key "surprise"/);
    assert.throws(
      () =>
        loadTokens(
          withTokens(
            (t) =>
              (t.color.tokens = t.color.tokens.filter((c: { name: string }) => c.name !== 'ink')),
          ),
        ),
      /required token "ink" is missing/,
    );
  });

  it('fails when a shadow color drifts from the line color', () => {
    const file = withTokens((t) => (t.shadow.tokens[0].value.light = '4px 4px 0 #000000'));
    assert.throws(() => loadTokens(file), /must equal the "line" color/);
  });
});

describe('contrast', () => {
  it('computes known WCAG ratios', () => {
    assert.equal(contrast('#000000', '#ffffff').toFixed(1), '21.0');
  });
  it('has no blocking failures in either theme', () => {
    const rows = checkContrast();
    assert.ok(rows.some((r) => r.theme === 'light') && rows.some((r) => r.theme === 'dark'));
    assert.deepEqual(
      rows.filter((r) => !r.pass && !r.advisory),
      [],
    );
  });
});

describe('typings', () => {
  it('lets consumers import tokens and Accent', () => {
    const dir = scratch();
    build(undefined, `${dir}/dist/`);
    writeFileSync(
      `${dir}/check.ts`,
      `import { tokens, cssVar, type Accent } from './dist/index.js';
const a: Accent = 'mint';
const v: 'var(--bb-ink)' = cssVar('ink');
const hex: '#2b2640' = tokens.color.ink.light;
// @ts-expect-error not an accent
const bad: Accent = 'green';
export { a, v, hex, bad };
`,
    );
    const tsc = fileURLToPath(new URL('../../../node_modules/.bin/tsc', import.meta.url));
    writeFileSync(
      `${dir}/tsconfig.json`,
      JSON.stringify({
        compilerOptions: {
          noEmit: true,
          strict: true,
          module: 'nodenext',
          target: 'es2023',
          allowJs: true,
          skipLibCheck: true,
        },
        include: ['check.ts'],
      }),
    );
    execFileSync(tsc, ['-p', dir]);
  });
});
