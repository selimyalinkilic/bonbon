import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, it } from 'node:test';

import { lintMessage } from './commit-lint.ts';
import {
  checkPaths,
  checkTrailers,
  hasChangeset,
  missingHeadings,
  templateHeadings,
} from './pr-check.ts';
import { checkUpdates } from './pre-push.ts';

const here = resolve(import.meta.dirname);
const PR_CHECK = join(here, 'pr-check.ts');
const COMMIT_LINT = join(here, 'commit-lint.ts');
const PRE_PUSH = join(here, 'pre-push.ts');
const TEMPLATE = resolve(here, '../../.github/pull_request_template.md');
const CO_AUTHOR = `Co-Authored-By: Some Bot <bot@${'example'}.invalid>`;

function git(cwd: string, ...args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

/** Temp repo with a bare origin, `main` pushed, and `origin/main` tracked. */
function makeRepo(): { dir: string; origin: string } {
  const root = mkdtempSync(join(tmpdir(), 'pr-check-'));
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

function run(script: string, dir: string, args: string[]) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: dir,
    encoding: 'utf8',
    env: cleanEnv(),
  });
}

function cleanEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env['BONBON_GUARD_PATTERNS'];
  delete env['BONBON_OWNERSHIP_FILE'];
  delete env['BONBON_ALLOW_FORCE'];
  return env;
}

const fullBody = readFileSync(TEMPLATE, 'utf8');

describe('pr-check units', () => {
  it('flags co-author and generator trailers, not ordinary lines', () => {
    assert.deepEqual(checkTrailers(`feat(x): add y\n\nbody\n\n${CO_AUTHOR}`), ['Co-Authored-By']);
    assert.deepEqual(checkTrailers('fix: a\n\nGenerated-By: some tool'), ['Generated-By']);
    assert.deepEqual(checkTrailers('fix: a\n\nRefs: 12\nNote: fine'), []);
    assert.deepEqual(checkTrailers('fix: a'), []);
  });

  it('flags forbidden paths', () => {
    assert.deepEqual(
      checkPaths(['docs/PLAN.md', 'PLAN-ADDENDUM-1.md', '.guard-patterns', 'a/b.ts']),
      ['docs/PLAN.md', 'PLAN-ADDENDUM-1.md', '.guard-patterns'],
    );
    assert.deepEqual(checkPaths(['apps/docs/index.md', 'packages/core/src/a.ts']), []);
  });

  it('recognises a changeset but not the readme', () => {
    assert.equal(hasChangeset(['.changeset/wp-99-demo.md']), true);
    assert.equal(hasChangeset(['.changeset/README.md', '.changeset/config.json']), false);
  });

  it('reads template headings and reports missing ones', () => {
    const headings = templateHeadings(fullBody);
    assert.ok(headings.includes('Acceptance criteria'));
    assert.deepEqual(missingHeadings(fullBody, headings), []);
    assert.deepEqual(missingHeadings(fullBody.replace('## Acceptance criteria', ''), headings), [
      'Acceptance criteria',
    ]);
  });

  it('lints commit subjects', () => {
    assert.deepEqual(lintMessage('feat(switch): add form association'), []);
    assert.deepEqual(lintMessage('fix!: drop legacy api'), []);
    assert.notDeepEqual(lintMessage('Added a thing'), []);
    assert.notDeepEqual(lintMessage('feat: Ends with period.'), []);
    assert.notDeepEqual(lintMessage('feat: a\nno blank line'), []);
  });
});

describe('pr-check on temp repos', () => {
  const args = (extra: string[] = []) => [
    '--base',
    'origin/main',
    '--template',
    TEMPLATE,
    ...extra,
  ];

  it('passes a clean branch', () => {
    const { dir } = makeRepo();
    commit(dir, 'tools/a.ts', 'feat(tools): add a');
    commit(dir, '.changeset/wp-99-demo.md', 'chore: add changeset');
    const bodyFile = join(dir, '..', 'body.md');
    writeFileSync(bodyFile, fullBody);
    const r = run(PR_CHECK, dir, args(['--body-file', bodyFile]));
    assert.equal(r.status, 0, r.stderr + r.stdout);
    assert.equal(run(COMMIT_LINT, dir, ['--base', 'origin/main']).status, 0);
  });

  it('fails a commit with a co-author trailer', () => {
    const { dir } = makeRepo();
    commit(dir, '.changeset/wp-99-demo.md', `feat(tools): add a\n\nbody text\n\n${CO_AUTHOR}`);
    const r = run(PR_CHECK, dir, args());
    assert.equal(r.status, 1);
    assert.match(r.stderr, /forbidden trailer/);
  });

  it('fails a commit adding docs/PLAN.md', () => {
    const { dir } = makeRepo();
    commit(dir, 'docs/PLAN.md', 'docs: add plan');
    commit(dir, '.changeset/wp-99-demo.md', 'chore: add changeset');
    const r = run(PR_CHECK, dir, args());
    assert.equal(r.status, 1);
    assert.match(r.stderr, /forbidden path: docs\/PLAN\.md/);
  });

  it('fails when the PR body lacks "Acceptance criteria"', () => {
    const { dir } = makeRepo();
    commit(dir, '.changeset/wp-99-demo.md', 'chore: add changeset');
    const bodyFile = join(dir, '..', 'body.md');
    writeFileSync(bodyFile, fullBody.replace('## Acceptance criteria', '## Other'));
    const r = run(PR_CHECK, dir, args(['--body-file', bodyFile]));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Acceptance criteria/);
  });

  it('fails without a changeset', () => {
    const { dir } = makeRepo();
    commit(dir, 'tools/a.ts', 'feat(tools): add a');
    const r = run(PR_CHECK, dir, args());
    assert.equal(r.status, 1);
    assert.match(r.stderr, /no changeset/);
  });

  it('rejects a body matching a private pattern without echoing it', () => {
    const { dir } = makeRepo();
    commit(dir, '.changeset/wp-99-demo.md', 'chore: add changeset');
    const bodyFile = join(dir, '..', 'body.md');
    writeFileSync(bodyFile, `${fullBody}\nQQ-SYNTH-ORG\n`);
    const r = spawnSync(process.execPath, [PR_CHECK, ...args(['--body-file', bodyFile])], {
      cwd: dir,
      encoding: 'utf8',
      env: { ...cleanEnv(), BONBON_GUARD_PATTERNS: 'qq-synth-org' },
    });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /private pattern #1/);
    assert.doesNotMatch(r.stderr, /QQ-SYNTH/i);
  });

  it('commit-lint fails a non-conventional commit', () => {
    const { dir } = makeRepo();
    commit(dir, 'tools/a.ts', 'Add a thing');
    assert.equal(run(COMMIT_LINT, dir, ['--base', 'origin/main']).status, 1);
  });
});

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
