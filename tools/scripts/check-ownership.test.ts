import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  checkFiles,
  expandBraces,
  matchesAny,
  packageIdForBranch,
  type OwnershipMap,
} from './check-ownership.ts';

const map: OwnershipMap = {
  branchPattern: '^(wp|t)-(\\d+)(?:-|$)',
  shared: ['pnpm-lock.yaml', '.changeset/*.md'],
  packages: {
    'WP-01': { title: 'Tokens', owns: ['packages/tokens/**', 'design/tokens.json'] },
    'WP-04': {
      title: 'Button',
      owns: ['packages/core/src/components/button/**'],
      except: ['packages/core/src/components/button/__tests__/**'],
    },
    'T-01': { title: 'Token tests', owns: ['packages/tokens/test/**'] },
    'T-04': {
      title: 'Button tests',
      owns: ['packages/core/src/components/button/__tests__/**'],
    },
  },
};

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
    assert.ok(matchesAny('.changeset/x.md', ['.changeset/*.md']));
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
});
