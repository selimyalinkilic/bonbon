import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { build } from '../scripts/build.ts';
import { DEFAULT_TOKENS_PATH, loadTokens } from '../scripts/model.ts';

const HEX = /^#[0-9a-f]{6}$/;

describe('every color token is a light-dark() pair', () => {
  const tokens = loadTokens(DEFAULT_TOKENS_PATH);
  const out = `${mkdtempSync(join(tmpdir(), 'bb-ld-'))}/`;
  build(undefined, out);
  const css = readFileSync(`${out}tokens.css`, 'utf8');

  it('has a light and a dark hex value for each color in the source', () => {
    assert.ok(tokens.color.tokens.length > 0);
    for (const c of tokens.color.tokens) {
      assert.match(c.value.light, HEX, `${c.name} light`);
      assert.match(c.value.dark, HEX, `${c.name} dark`);
    }
  });

  it('emits each color as --bb-<name>: light-dark(light, dark)', () => {
    for (const c of tokens.color.tokens) {
      const decl = `--bb-${c.name}: light-dark(${c.value.light}, ${c.value.dark});`;
      assert.equal(css.split(decl).length - 1, 1, `expected exactly one declaration: ${decl}`);
    }
  });

  it('emits no color declaration without light-dark()', () => {
    const names = tokens.color.tokens.map((c) => c.name);
    for (const line of css.split('\n')) {
      const m = /^\s*--bb-([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8}|rgb)/.exec(line);
      if (m) assert.fail(`raw color without light-dark(): ${m[1]}`);
    }
    assert.ok(names.every((n) => css.includes(`--bb-${n}:`)));
  });
});
