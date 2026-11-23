import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/contrast.ts', import.meta.url));

describe('contrast script CLI', () => {
  const run = spawnSync(process.execPath, ['--import', 'tsx', script], { encoding: 'utf8' });

  it('exits 0 for the shipped tokens', () => {
    assert.equal(run.status, 0, run.stderr);
  });

  it('prints a table covering both themes', () => {
    const lines = run.stdout.split('\n');
    const header = lines.find((l) => /^theme\s+foreground\s+background/.test(l));
    assert.ok(header, 'table header missing');
    assert.ok(
      lines.some((l) => /^light\s+ink\s+bg\s/.test(l)),
      'light row missing',
    );
    assert.ok(
      lines.some((l) => /^dark\s+ink\s+bg\s/.test(l)),
      'dark row missing',
    );
    assert.match(run.stdout, /pairings pass, \d+ advisory warning\(s\), 0 failure\(s\)/);
  });
});
