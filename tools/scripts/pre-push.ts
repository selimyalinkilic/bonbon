/**
 * pre-push hook script (simple-git-hooks: `node tools/scripts/pre-push.ts`).
 *
 * Reads the ref updates git sends on stdin and
 *   1. blocks any push to `refs/heads/main`,
 *   2. blocks non-fast-forward updates and branch deletions unless BONBON_ALLOW_FORCE=1,
 *   3. when BONBON_OWNERSHIP_FILE is set, runs the ownership check against origin/main,
 *   4. runs the privacy guard.
 * Exit code 0 allows the push, anything else blocks it. Never contacts a remote.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { main as checkOwnership } from './check-ownership.ts';
import { main as guardPrivacy } from './privacy-guard.ts';

const ZERO = /^0+$/;

export interface RefUpdate {
  localRef: string;
  localSha: string;
  remoteRef: string;
  remoteSha: string;
}

export function parseUpdates(input: string): RefUpdate[] {
  return input
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((l) => {
      const [localRef = '', localSha = '', remoteRef = '', remoteSha = ''] = l.trim().split(/\s+/);
      return { localRef, localSha, remoteRef, remoteSha };
    });
}

function isAncestor(a: string, b: string): boolean {
  return spawnSync('git', ['merge-base', '--is-ancestor', a, b], { stdio: 'ignore' }).status === 0;
}

/** Problems for the ref updates alone (no checks run). */
export function checkUpdates(
  updates: readonly RefUpdate[],
  allowForce: boolean,
  ancestor: (a: string, b: string) => boolean = isAncestor,
): string[] {
  const problems: string[] = [];
  for (const u of updates) {
    if (u.remoteRef === 'refs/heads/main') {
      problems.push('pre-push: pushing to main is not allowed; open a pull request');
      continue;
    }
    if (allowForce) continue;
    if (ZERO.test(u.localSha)) {
      problems.push(`pre-push: deleting ${u.remoteRef} needs BONBON_ALLOW_FORCE=1`);
    } else if (!ZERO.test(u.remoteSha) && !ancestor(u.remoteSha, u.localSha)) {
      problems.push(
        `pre-push: non-fast-forward update of ${u.remoteRef} needs BONBON_ALLOW_FORCE=1`,
      );
    }
  }
  return problems;
}

export function main(stdin: string): number {
  const updates = parseUpdates(stdin);
  const problems = checkUpdates(updates, process.env['BONBON_ALLOW_FORCE'] === '1');
  if (problems.length > 0) {
    for (const p of problems) console.error(p);
    return 1;
  }
  if (updates.every((u) => ZERO.test(u.localSha))) return 0;
  if (process.env['BONBON_OWNERSHIP_FILE']) {
    if (checkOwnership(['--base', 'origin/main']) !== 0) return 1;
  } else {
    console.log('pre-push: notice: BONBON_OWNERSHIP_FILE not set, ownership check skipped.');
  }
  return guardPrivacy([]) === 0 ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let input = '';
  try {
    input = readFileSync(0, 'utf8');
  } catch {
    // no stdin: nothing to check
  }
  process.exit(main(input));
}
