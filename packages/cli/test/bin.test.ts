import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { cliRoot, fakeVite } from './helpers.js';

describe('bonbon binary', () => {
  it('runs as a process and sets the exit code', () => {
    const p = fakeVite();
    try {
      const bin = join(cliRoot, 'src/bin.ts');
      const run = (...args: string[]) =>
        spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), bin, ...args], {
          cwd: p.dir,
          encoding: 'utf8',
        });
      const ok = run('add', 'switch');
      assert.equal(ok.status, 0, ok.stderr);
      assert.equal(ok.stdout, "import 'bonbon-ui/switch';\n");

      const bad = run('theme', '--accent', 'nope');
      assert.equal(bad.status, 1);
      assert.match(bad.stderr, /Invalid --accent value "nope"/);

      const unknown = run('frobnicate');
      assert.equal(unknown.status, 1);
      assert.match(unknown.stderr, /Unknown command "frobnicate"/);
      assert.match(run('--help').stdout, /Usage: bonbon <command>/);
    } finally {
      p.cleanup();
    }
  });
});
