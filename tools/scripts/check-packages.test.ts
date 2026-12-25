import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type Manifest, problemsOf } from './check-packages.ts';

const good: Manifest = {
  name: 'x',
  description: 'x',
  license: 'MIT',
  repository: { url: 'x' },
  homepage: 'x',
  types: './dist/index.d.ts',
  files: ['dist'],
  sideEffects: false,
  exports: { '.': { types: './dist/index.d.ts', default: './dist/index.js' }, './*': './ide/*' },
};
const packed = ['README.md', 'LICENSE', 'dist/index.js', 'dist/index.d.ts', 'ide/a.json'];

test('a complete package has no problems', () => {
  assert.deepEqual(problemsOf(good, packed), []);
});

test('export and bin targets missing from the tarball are reported', () => {
  const broken = { ...good, bin: { x: './dist/cli.js' } };
  assert.deepEqual(
    problemsOf(
      broken,
      packed.filter((file) => !file.startsWith('ide/')),
    ),
    [
      'points to ./ide/*, which is not in the package',
      'points to ./dist/cli.js, which is not in the package',
    ],
  );
});

test('private packages and missing metadata are reported', () => {
  const rest = { ...good };
  delete rest['homepage'];
  assert.deepEqual(problemsOf({ ...rest, name: 'x', private: true }, packed), [
    'is marked private',
    'has no "homepage"',
  ]);
});
