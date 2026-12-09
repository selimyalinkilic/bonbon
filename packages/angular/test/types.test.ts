import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

/**
 * Type-level usage: `tsc --noEmit` over test/types/. The files there hold correct usages and
 * deliberate `@ts-expect-error` lines (wrong prop types, unknown events); an unused directive fails too.
 */
const require = createRequire(import.meta.url);
const tsc = join(dirname(require.resolve('typescript/package.json')), 'bin', 'tsc');

test('type usage files compile with their @ts-expect-error contract', () => {
  const project = join(import.meta.dirname, 'types', 'tsconfig.json');
  const result = spawnSync(process.execPath, [tsc, '--noEmit', '-p', project], {
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
});
