import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { bonbon, fakeVite } from './helpers.js';

describe('bonbon theme', () => {
  it('writes the override file for valid values', () => {
    const p = fakeVite();
    try {
      const r = bonbon(
        p.dir,
        'theme',
        '--accent',
        'mint',
        '--motion',
        'calm',
        '--radius',
        'round',
        '--depth',
        'deep',
      );
      assert.equal(r.code, 0, r.err);
      const css = readFileSync(join(p.dir, 'src/bonbon.theme.css'), 'utf8');
      assert.match(css, /^\s+--bb-accent: var\(--bb-mint\);$/m);
      assert.match(css, /^\s+--bb-dur: var\(--bb-dur-calm\);$/m);
      assert.match(css, /^\s+--bb-radius-scale: 1\.5;$/m);
      assert.match(css, /^\s+--bb-depth: 6px;$/m);
      assert.match(css, /bonbon:theme accent=mint motion=calm radius=round depth=deep/);
    } finally {
      p.cleanup();
    }
  });

  for (const [flag, value, valid] of [
    ['accent', 'mnt', 'lilac, mint'],
    ['motion', 'fast', 'mechanical, soft, calm'],
    ['radius', 'huge', 'square, soft, round'],
    ['depth', 'abyss', 'flat, low, base, deep'],
  ] as const) {
    it(`rejects an invalid --${flag} and writes nothing`, () => {
      const p = fakeVite();
      try {
        const r = bonbon(p.dir, 'theme', '--accent', 'mint', `--${flag}`, value);
        assert.equal(r.code, 1);
        assert.match(r.err, new RegExp(`Invalid --${flag} value "${value}"`));
        assert.ok(r.err.includes(valid), r.err);
        assert.equal(existsSync(join(p.dir, 'src/bonbon.theme.css')), false);
      } finally {
        p.cleanup();
      }
    });
  }

  it('keeps earlier choices when only one flag is passed', () => {
    const p = fakeVite();
    try {
      bonbon(p.dir, 'theme', '--accent', 'peach');
      bonbon(p.dir, 'theme', '--depth', 'low');
      const css = readFileSync(join(p.dir, 'src/bonbon.theme.css'), 'utf8');
      assert.match(css, /--bb-accent: var\(--bb-peach\);/);
      assert.match(css, /^\s+--bb-depth: 2px;$/m);
    } finally {
      p.cleanup();
    }
  });

  it('asks for at least one option and rejects unknown flags', () => {
    const p = fakeVite();
    try {
      assert.match(bonbon(p.dir, 'theme').err, /Nothing to change/);
      const r = bonbon(p.dir, 'theme', '--color', 'red');
      assert.equal(r.code, 1);
      assert.match(r.err, /--color/);
    } finally {
      p.cleanup();
    }
  });
});
