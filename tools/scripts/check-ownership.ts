/**
 * Ownership check.
 *
 * Reads the ownership map (file named by BONBON_OWNERSHIP_FILE or --ownership) and fails when a branch named `wp-XX-*` (or `t-XX-*`) changes files
 * outside the globs owned by that work package.
 *
 * Usage:
 *   pnpm check-ownership                      # current branch against main
 *   pnpm check-ownership --base origin/main   # explicit base ref
 *   pnpm check-ownership --branch wp-04-button --files a.ts b.ts   # no git needed
 *
 * Exit codes: 0 ok or not applicable, 1 violations, 2 usage or setup error.
 * Never contacts a remote.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface OwnershipEntry {
  title: string;
  owns: string[];
  except?: string[];
}

export interface OwnershipMap {
  branchPattern: string;
  shared?: string[];
  packages: Record<string, OwnershipEntry>;
}

/** Expand `{a,b}` alternatives (nestable) into a list of plain globs. */
export function expandBraces(glob: string): string[] {
  let depth = 0;
  let start = -1;
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}' && depth > 0) {
      depth--;
      if (depth === 0) {
        const inner = glob.slice(start + 1, i);
        const parts: string[] = [];
        let level = 0;
        let last = 0;
        for (let j = 0; j < inner.length; j++) {
          const c = inner[j];
          if (c === '{') level++;
          else if (c === '}') level--;
          else if (c === ',' && level === 0) {
            parts.push(inner.slice(last, j));
            last = j + 1;
          }
        }
        parts.push(inner.slice(last));
        const head = glob.slice(0, start);
        const tail = glob.slice(i + 1);
        return parts.flatMap((p) => expandBraces(head + p + tail));
      }
    }
  }
  return [glob];
}

function singleGlobToRegExp(glob: string): RegExp {
  let out = '';
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i] as string;
    if (ch === '*') {
      if (glob[i + 1] === '*') {
        if (glob[i + 2] === '/') {
          out += '(?:.*/)?';
          i += 2;
        } else {
          out += '.*';
          i += 1;
        }
      } else {
        out += '[^/]*';
      }
    } else if (ch === '?') {
      out += '[^/]';
    } else {
      out += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(`^${out}$`);
}

export function globToRegExps(glob: string): RegExp[] {
  return expandBraces(glob).map(singleGlobToRegExp);
}

export function matchesAny(path: string, globs: readonly string[]): boolean {
  return globs.some((g) => globToRegExps(g).some((re) => re.test(path)));
}

/** Work package id for a branch name, or undefined when the branch is not a work package branch. */
export function packageIdForBranch(branch: string, map: OwnershipMap): string | undefined {
  const m = new RegExp(map.branchPattern, 'i').exec(branch);
  if (!m) return undefined;
  const prefix = (m[1] ?? '').toUpperCase();
  const num = m[2] ?? '';
  return `${prefix}-${num.padStart(2, '0')}`;
}

export interface Violation {
  file: string;
  reason: string;
}

export function checkFiles(files: readonly string[], id: string, map: OwnershipMap): Violation[] {
  const entry = map.packages[id];
  if (!entry) return [{ file: '*', reason: `no ownership entry for ${id}` }];
  const violations: Violation[] = [];
  for (const file of files) {
    if (matchesAny(file, map.shared ?? [])) continue;
    if (matchesAny(file, entry.except ?? [])) {
      violations.push({ file, reason: `explicitly excluded from ${id}` });
    } else if (!matchesAny(file, entry.owns)) {
      violations.push({ file, reason: `outside the paths owned by ${id}` });
    }
  }
  return violations;
}

function git(args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function tryGit(args: string[]): string | undefined {
  try {
    return git(args);
  } catch {
    return undefined;
  }
}

function parseArgs(argv: string[]) {
  const opts: {
    branch?: string;
    base?: string;
    head: string;
    ownership: string;
    files?: string[];
  } = { head: 'HEAD', ownership: process.env['BONBON_OWNERSHIP_FILE'] ?? '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--branch') opts.branch = argv[++i];
    else if (a === '--base') opts.base = argv[++i];
    else if (a === '--head') opts.head = argv[++i] ?? 'HEAD';
    else if (a === '--ownership') opts.ownership = argv[++i] ?? opts.ownership;
    else if (a === '--files') {
      opts.files = [];
      while (argv[i + 1] !== undefined && !argv[i + 1]?.startsWith('--')) {
        opts.files.push(argv[++i] as string);
      }
    } else throw new Error(`unknown argument: ${a}`);
  }
  return opts;
}

export function main(argv: string[]): number {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    console.error(`check-ownership: ${(err as Error).message}`);
    return 2;
  }
  if (!opts.ownership || !existsSync(resolve(opts.ownership))) {
    console.log(
      'check-ownership: no ownership map configured (set BONBON_OWNERSHIP_FILE or pass --ownership), nothing to check.',
    );
    return 0;
  }
  const map = JSON.parse(readFileSync(resolve(opts.ownership), 'utf8')) as OwnershipMap;
  const branch =
    opts.branch ?? process.env['GITHUB_HEAD_REF'] ?? tryGit(['branch', '--show-current']) ?? '';
  const id = packageIdForBranch(branch, map);
  if (!id) {
    console.log(
      `check-ownership: branch "${branch}" is not a work package branch, nothing to check.`,
    );
    return 0;
  }

  let files = opts.files;
  if (!files) {
    const baseCandidates = [
      opts.base,
      process.env['BONBON_BASE_REF'],
      process.env['GITHUB_BASE_REF'] ? `origin/${process.env['GITHUB_BASE_REF']}` : undefined,
      'main',
      'origin/main',
      'master',
    ].filter((x): x is string => Boolean(x));
    const base = baseCandidates.find((c) => tryGit(['rev-parse', '--verify', '--quiet', c]));
    if (!base) {
      console.error(
        'check-ownership: cannot find a base ref (tried: ' + baseCandidates.join(', ') + ').',
      );
      return 2;
    }
    const mergeBase = tryGit(['merge-base', base, opts.head]);
    if (!mergeBase) {
      console.error(`check-ownership: no merge base between ${base} and ${opts.head}.`);
      return 2;
    }
    files = git(['diff', '--name-only', '--no-renames', mergeBase, opts.head])
      .split('\n')
      .filter(Boolean);
  }

  const violations = checkFiles(files, id, map);
  if (violations.length > 0) {
    console.error(`check-ownership: ${id} touched ${violations.length} path(s) it does not own:`);
    for (const v of violations) console.error(`  ${v.file}  (${v.reason})`);
    return 1;
  }
  console.log(`check-ownership: ${id} OK (${files.length} changed file(s) inside its globs).`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
