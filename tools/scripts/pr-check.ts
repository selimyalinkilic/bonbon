/**
 * PR hygiene check (`pr-hygiene` CI job, also usable locally before `gh pr create`).
 *
 * Checks, for the range `<base>..HEAD`:
 *   1. commit trailers: rejects any `Token: value` trailer that names a co-author or a generator
 *      (generic key shapes only; concrete tool and vendor names live in the private guard patterns),
 *   2. forbidden paths (plan, docs, agent instructions, guard patterns, notes),
 *   3. a changeset file added by the range,
 *   4. every heading of the PR template present in the PR body (`--body-file`),
 *   5. private guard patterns (`.guard-patterns` / BONBON_GUARD_PATTERNS) over messages and body.
 * Commit message style is checked by commit-lint.ts.
 *
 * Usage: tsx tools/scripts/pr-check.ts [--base origin/main] [--body-file FILE] [--template FILE]
 * Exit codes: 0 ok, 1 violations, 2 setup error. Never contacts a remote.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { listCommits, type CommitInfo } from './commit-lint.ts';
import { compilePrivatePatterns, parsePatterns } from './privacy-guard.ts';

const TRAILER = /^([A-Za-z][A-Za-z0-9_-]*):[ \t]*(\S.*)$/;
const BAD_KEY = [
  /co[-_ ]?author/i,
  /^(generated|created|authored|assisted|written|produced|made)[-_]?(by|with|using)$/i,
];

/** Return the offending trailer keys of a commit message. */
export function checkTrailers(message: string): string[] {
  const bad: string[] = [];
  for (const line of message.replace(/\r\n/g, '\n').split('\n').slice(1)) {
    const m = TRAILER.exec(line);
    if (m && BAD_KEY.some((re) => re.test(m[1] as string))) bad.push(m[1] as string);
  }
  return bad;
}

const FORBIDDEN: readonly RegExp[] = [
  /^PLAN[^/]*\.md$/i,
  /^docs\//,
  /^\.claude\//,
  /^\.guard-patterns$/,
  /^notes\//,
  /^(CLAUDE|AGENTS|GEMINI)\.md$/i,
  /(^|\/)\.?(prompts?|skills)\//i,
];

export function checkPaths(files: readonly string[]): string[] {
  return files.filter((f) => FORBIDDEN.some((re) => re.test(f)));
}

/** A changeset is an added `.changeset/*.md` file other than the README. */
export function hasChangeset(addedFiles: readonly string[]): boolean {
  return addedFiles.some((f) => /^\.changeset\/(?!README\.md$)[^/]+\.md$/.test(f));
}

export function templateHeadings(template: string): string[] {
  return template
    .split(/\r?\n/)
    .filter((l) => /^## \S/.test(l))
    .map((l) => l.slice(3).trim());
}

export function missingHeadings(body: string, headings: readonly string[]): string[] {
  const present = new Set(
    body
      .split(/\r?\n/)
      .filter((l) => /^## \S/.test(l))
      .map((l) => l.slice(3).trim().toLowerCase()),
  );
  return headings.filter((h) => !present.has(h.toLowerCase()));
}

export interface PrInput {
  commits: readonly CommitInfo[];
  changedFiles: readonly string[];
  addedFiles: readonly string[];
  body?: string;
  headings: readonly string[];
  privatePatterns?: readonly RegExp[];
}

export function checkPr(input: PrInput): string[] {
  const problems: string[] = [];
  for (const c of input.commits) {
    for (const key of checkTrailers(c.message)) {
      problems.push(`${c.sha.slice(0, 8)}: forbidden trailer "${key}"`);
    }
    input.privatePatterns?.forEach((re, i) => {
      if (re.test(c.message))
        problems.push(`${c.sha.slice(0, 8)}: matches private pattern #${i + 1}`);
    });
  }
  for (const f of checkPaths(input.changedFiles)) problems.push(`forbidden path: ${f}`);
  if (!hasChangeset(input.addedFiles)) {
    problems.push('no changeset added (.changeset/<wp-id>-<topic>.md, empty allowed)');
  }
  if (input.body !== undefined) {
    for (const h of missingHeadings(input.body, input.headings)) {
      problems.push(`PR body missing heading "## ${h}"`);
    }
    input.privatePatterns?.forEach((re, i) => {
      if (re.test(input.body as string)) problems.push(`PR body matches private pattern #${i + 1}`);
    });
  }
  return problems;
}

function git(args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function lines(out: string): string[] {
  return out.split('\n').filter(Boolean);
}

function loadPrivate(): RegExp[] {
  const sources: string[] = [];
  const file = resolve('.guard-patterns');
  if (existsSync(file)) sources.push(...parsePatterns(readFileSync(file, 'utf8')));
  sources.push(...parsePatterns(process.env['BONBON_GUARD_PATTERNS']));
  return compilePrivatePatterns(sources);
}

export function main(argv: string[]): number {
  const opt = (name: string, def: string): string => {
    const i = argv.indexOf(name);
    return i >= 0 ? (argv[i + 1] ?? '') : def;
  };
  const base = opt('--base', 'origin/main');
  const bodyFile = opt('--body-file', '');
  const templateFile = opt('--template', '.github/pull_request_template.md');
  try {
    const headings = templateHeadings(readFileSync(templateFile, 'utf8'));
    if (headings.length === 0) throw new Error('template has no headings');
    const body = bodyFile ? readFileSync(bodyFile, 'utf8') : undefined;
    const range = `${base}...HEAD`;
    const problems = checkPr({
      commits: listCommits(base),
      changedFiles: lines(git(['diff', '--name-only', range])),
      addedFiles: lines(git(['diff', '--name-only', '--diff-filter=A', range])),
      body,
      headings,
      privatePatterns: loadPrivate(),
    });
    for (const p of problems) console.error(p);
    console.log(
      `pr-check: base=${base}, body=${body === undefined ? 'skipped' : 'checked'}, problems=${problems.length}`,
    );
    return problems.length > 0 ? 1 : 0;
  } catch (err) {
    console.error(`pr-check: ${(err as Error).message}`);
    return 2;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
