import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

import {
  checkFiles,
  expandBraces,
  matchesAny,
  packageIdForBranch,
  type OwnershipMap,
} from './check-ownership.ts';

const map = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '../../docs/ownership.json'), 'utf8'),
) as OwnershipMap;

describe('glob matching', () => {
  it('expands braces', () => {
    assert.deepEqual(expandBraces('a/{b,c}/d.{ts,js}').sort(), [
      'a/b/d.js',
      'a/b/d.ts',
      'a/c/d.js',
      'a/c/d.ts',
    ]);
  });

  it('handles **, * and ?', () => {
    assert.ok(matchesAny('packages/tokens/src/a/b.ts', ['packages/tokens/**']));
    assert.ok(matchesAny('packages/tokens/x', ['packages/*/x']));
    assert.ok(!matchesAny('packages/a/b/x', ['packages/*/x']));
    assert.ok(matchesAny('docs/adr/0002-x.md', ['docs/adr/*.md']));
    assert.ok(matchesAny('tests/e2e/switch.spec.ts', ['tests/{e2e,visual}/switch.*']));
    assert.ok(!matchesAny('tests/e2e/other.spec.ts', ['tests/{e2e,visual}/switch.*']));
  });
});

describe('ownership map', () => {
  it('maps branch names to work package ids', () => {
    assert.equal(packageIdForBranch('wp-04-button', map), 'WP-04');
    assert.equal(packageIdForBranch('t-01-tokens-tests', map), 'T-01');
    assert.equal(packageIdForBranch('main', map), undefined);
  });

  it('accepts files inside the globs', () => {
    assert.deepEqual(
      checkFiles(
        ['packages/tokens/src/index.ts', 'design/tokens.json', 'pnpm-lock.yaml'],
        'WP-01',
        map,
      ),
      [],
    );
  });

  it('rejects files outside the globs', () => {
    const v = checkFiles(['packages/tokens/a.ts', 'packages/core/src/index.ts'], 'WP-01', map);
    assert.equal(v.length, 1);
    assert.equal(v[0]?.file, 'packages/core/src/index.ts');
  });

  it('honours except lists', () => {
    assert.deepEqual(
      checkFiles(['packages/core/src/components/button/class.ts'], 'WP-04', map),
      [],
    );
    const v = checkFiles(
      ['packages/core/src/components/button/__tests__/button.test.ts'],
      'WP-04',
      map,
    );
    assert.equal(v.length, 1);
    assert.deepEqual(
      checkFiles(['packages/core/src/components/button/__tests__/button.test.ts'], 'T-04', map),
      [],
    );
  });

  it('has an entry for every work package in section 13', () => {
    const expected = [
      'WP-00',
      'WP-01',
      'WP-02',
      'WP-03',
      'WP-04',
      'WP-05',
      'WP-06',
      'WP-07',
      'T-01',
      'T-04',
      'T-06',
      'T-07',
      'WP-10',
      'WP-11',
      'WP-12',
      'WP-13',
      'WP-14',
      'WP-15',
      'WP-16',
      'WP-18',
      'WP-19',
      'T-10',
      'T-11',
      'T-12',
      'T-13',
      'T-14',
      'T-15',
      'T-16',
      'T-18',
      'T-19',
      'WP-30',
      'WP-31',
      'WP-32',
      'WP-33',
      'T-30',
      'T-31',
      'T-32',
      'T-33',
      'T-34',
    ];
    for (const id of expected) assert.ok(map.packages[id], `missing ${id}`);
    assert.equal(Object.keys(map.packages).length, expected.length);
  });
});
