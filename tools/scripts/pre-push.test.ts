import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, it } from 'node:test';

import { checkUpdates } from './pre-push.ts';

const here = resolve(import.meta.dirname);
const PRE_PUSH = join(here, 'pre-push.ts');

function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

/** Temp repo with a bare origin, `main` pushed, and `origin/main` tracked. */
function makeRepo(): { dir: string; origin: string } {
  const root = mkdtempSync(join(tmpdir(), 'pre-push-'));
  const origin = join(root, 'origin.git');
  const dir = join(root, 'work');
  git(root, 'init', '--bare', '-b', 'main', origin);
  git(root, 'init', '-b', 'main', dir);
  git(dir, 'config', 'user.name', 'Test');
  git(dir, 'config', 'user.email', `test@${'example'}.invalid`);
  git(dir, 'config', 'commit.gpgsign', 'false');
  git(dir, 'remote', 'add', 'origin', origin);
  writeFileSync(join(dir, 'README.md'), 'x\n');
  git(dir, 'add', '.');
  git(dir, 'commit', '-m', 'chore: init');
  git(dir, 'push', 'origin', 'main');
  git(dir, 'checkout', '-b', 'wp-99-demo');
  return { dir, origin };
}

function commit(dir: string, file: string, message: string): void {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), `${file}\n`);
  git(dir, 'add', '-f', file);
  git(dir, 'commit', '-m', message);
}

function cleanEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env['BONBON_GUARD_PATTERNS'];
  delete env['BONBON_OWNERSHIP_FILE'];
  delete env['BONBON_ALLOW_FORCE'];
  return env;
}

describe('pre-push', () => {
  const ZERO = '0'.repeat(40);

  it('checkUpdates blocks main, non-fast-forward and deletion', () => {
    const upd = (remoteRef: string, localSha: string, remoteSha: string) => ({
      localRef: 'refs/heads/x',
      localSha,
      remoteRef,
      remoteSha,
    });
    const never = () => false;
    const always = () => true;
    assert.equal(checkUpdates([upd('refs/heads/main', 'a1', ZERO)], false, always).length, 1);
    assert.equal(checkUpdates([upd('refs/heads/main', 'a1', ZERO)], true, always).length, 1);
    assert.equal(checkUpdates([upd('refs/heads/wp-1-x', 'a1', 'b2')], false, never).length, 1);
    assert.equal(checkUpdates([upd('refs/heads/wp-1-x', 'a1', 'b2')], true, never).length, 0);
    assert.equal(checkUpdates([upd('refs/heads/wp-1-x', 'a1', 'b2')], false, always).length, 0);
    assert.equal(checkUpdates([upd('refs/heads/wp-1-x', 'a1', ZERO)], false, never).length, 0);
    assert.equal(checkUpdates([upd('refs/heads/wp-1-x', ZERO, 'b2')], false, never).length, 1);
  });

  function install(dir: string): void {
    const hook = join(dir, '.git', 'hooks', 'pre-push');
    writeFileSync(hook, `#!/bin/sh\nexec "${process.execPath}" "${PRE_PUSH}" "$@"\n`);
    chmodSync(hook, 0o755);
  }

  function push(dir: string, ...refspec: string[]) {
    return spawnSync('git', ['push', 'origin', ...refspec], {
      cwd: dir,
      encoding: 'utf8',
      env: cleanEnv(),
    });
  }

  it('rejects `git push origin main` in a temp repo', () => {
    const { dir, origin } = makeRepo();
    git(dir, 'checkout', 'main');
    commit(dir, 'a.txt', 'chore: a');
    install(dir);
    const r = push(dir, 'main');
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /pushing to main is not allowed/);
    assert.equal(git(origin, 'rev-list', '--count', 'main').trim(), '1');
  });

  it('allows a fast-forward branch push and rejects a rewritten one', () => {
    const { dir } = makeRepo();
    commit(dir, 'a.txt', 'chore: a');
    install(dir);
    const ok = push(dir, 'wp-99-demo');
    assert.equal(ok.status, 0, ok.stderr);
    git(dir, 'commit', '--amend', '-m', 'chore: a2');
    const bad = push(dir, '--force', 'wp-99-demo');
    assert.notEqual(bad.status, 0);
    assert.match(bad.stderr, /non-fast-forward/);
  });
});
