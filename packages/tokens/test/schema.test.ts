import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { build } from '../scripts/build.ts';
import { DEFAULT_TOKENS_PATH, TokenError } from '../scripts/model.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = Record<string, any>;

function tokensFile(mutate: (t: Raw) => void): string {
  const t: Raw = JSON.parse(readFileSync(DEFAULT_TOKENS_PATH, 'utf8'));
  mutate(t);
  const dir = mkdtempSync(join(tmpdir(), 'bb-schema-'));
  const file = join(dir, 'tokens.json');
  writeFileSync(file, JSON.stringify(t));
  return file;
}

describe('build fails with a clear message on schema errors', () => {
  it('names the missing key', () => {
    const file = tokensFile((t) => delete t.motion);
    const out = `${mkdtempSync(join(tmpdir(), 'bb-out-'))}/`;
    assert.throws(
      () => build(file, out),
      (e: Error) => e instanceof TokenError && /missing required key "motion"/.test(e.message),
    );
    assert.equal(existsSync(`${out}tokens.css`), false, 'no output may be written on failure');
  });

  it('names an unknown key', () => {
    const file = tokensFile((t) => (t['surprise'] = 1));
    assert.throws(
      () => build(file, `${mkdtempSync(join(tmpdir(), 'bb-out-'))}/`),
      (e: Error) => e instanceof TokenError && /unknown key "surprise"/.test(e.message),
    );
  });

  it('names a color token that is missing', () => {
    const file = tokensFile(
      (t) => (t.color.tokens = t.color.tokens.filter((c: { name: string }) => c.name !== 'ink')),
    );
    assert.throws(
      () => build(file, `${mkdtempSync(join(tmpdir(), 'bb-out-'))}/`),
      (e: Error) => e instanceof TokenError && /required token "ink" is missing/.test(e.message),
    );
  });

  it('reports a file that cannot be read as a TokenError', () => {
    assert.throws(
      () => build(join(tmpdir(), 'bb-does-not-exist', 'tokens.json')),
      (e: Error) => e instanceof TokenError && /Cannot read tokens file/.test(e.message),
    );
  });
});
