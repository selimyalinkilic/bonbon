/**
 * Conventional Commits lint for every commit in `<base>..HEAD`.
 *
 * Usage: tsx tools/scripts/commit-lint.ts [--base origin/main]
 * Exit codes: 0 ok, 1 violations, 2 setup error. Never contacts a remote.
 */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const COMMIT_TYPES = [
  'feat',
  'fix',
  'docs',
  'style',
  'refactor',
  'perf',
  'test',
  'build',
  'ci',
  'chore',
  'revert',
] as const;

const SUBJECT = new RegExp(`^(${COMMIT_TYPES.join('|')})(\\([a-z0-9][a-z0-9._/-]*\\))?!?: \\S.*$`);
const MAX_SUBJECT = 100;

/** Lint one commit message; returns a list of problems (empty when valid). */
export function lintMessage(message: string): string[] {
  const problems: string[] = [];
  const lines = message.replace(/\r\n/g, '\n').split('\n');
  const subject = lines[0] ?? '';
  if (/^(fixup|squash)! /.test(subject) || /^Merge /.test(subject)) {
    problems.push('fixup, squash and merge commits are not allowed');
    return problems;
  }
  if (!SUBJECT.test(subject)) {
    problems.push('subject must follow Conventional Commits: type(scope)?: description');
  }
  if (subject.length > MAX_SUBJECT) problems.push(`subject longer than ${MAX_SUBJECT} characters`);
  if (subject.endsWith('.')) problems.push('subject must not end with a period');
  if (lines.length > 1 && (lines[1] ?? '') !== '')
    problems.push('blank line required after subject');
  return problems;
}

export interface CommitInfo {
  sha: string;
  message: string;
}

export function listCommits(base: string, cwd?: string): CommitInfo[] {
  const out = execFileSync('git', ['log', '--reverse', '--format=%H%x00%B%x01', `${base}..HEAD`], {
    encoding: 'utf8',
    cwd,
  });
  return out
    .split('\x01')
    .map((e) => e.replace(/^\n/, ''))
    .filter((e) => e.trim() !== '')
    .map((e) => {
      const i = e.indexOf('\0');
      return { sha: e.slice(0, i), message: e.slice(i + 1).trimEnd() };
    });
}

export function lintCommits(commits: readonly CommitInfo[]): string[] {
  return commits.flatMap((c) => lintMessage(c.message).map((p) => `${c.sha.slice(0, 8)}: ${p}`));
}

export function main(argv: string[]): number {
  const i = argv.indexOf('--base');
  const base = i >= 0 ? (argv[i + 1] ?? '') : 'origin/main';
  if (!base) {
    console.error('commit-lint: --base needs a ref');
    return 2;
  }
  let commits: CommitInfo[];
  try {
    commits = listCommits(base);
  } catch {
    console.error(`commit-lint: cannot list commits for ${base}..HEAD`);
    return 2;
  }
  const problems = lintCommits(commits);
  for (const p of problems) console.error(p);
  console.log(`commit-lint: commits=${commits.length}, problems=${problems.length}`);
  return problems.length > 0 ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
