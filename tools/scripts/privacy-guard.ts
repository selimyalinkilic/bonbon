/**
 * Privacy guard (docs/PLAN.md section 17.1), exposed as `pnpm guard:privacy`.
 *
 * Scans tracked files (or the staged set, or the whole history) for
 *   1. generic rules: absolute home paths, internal hostnames, private IPs, stray e-mail
 *      addresses and token shapes (committed, identifier-free), and
 *   2. private patterns: regexes from the untracked `.guard-patterns` file and/or the
 *      BONBON_GUARD_PATTERNS environment variable (newline separated).
 *
 * Output names file and line, never the matched text. A matched private pattern is reported only
 * as "private pattern #n". Lines carrying the marker `guard:allow` are skipped and counted.
 *
 * Usage:
 *   pnpm guard:privacy                 tracked files (git ls-files)
 *   pnpm guard:privacy --staged        staged files (pre-commit hook)
 *   pnpm guard:privacy --history       every commit: file contents and commit messages
 *   pnpm guard:privacy --message FILE  a commit message file (commit-msg hook)
 *
 * Exit codes: 0 clean, 1 findings, 2 setup error. Never contacts a remote.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ALLOW_MARKER = 'guard:allow';
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export interface Rule {
  id: string;
  description: string;
  pattern: RegExp;
  /** Files (exact repo-relative paths) this rule does not apply to. */
  skipFiles?: readonly string[];
  /** Optional extra check on a candidate match. */
  accept?: (match: RegExpExecArray) => boolean;
}

const PLACEHOLDER_MAIL_DOMAINS = ['example.com', 'example.org', 'example.net'];
const IDENTIFIER_HOST_PREFIXES = new Set([
  'this',
  'self',
  'window',
  'document',
  'globalthis',
  'process',
  'config',
  'options',
  'opts',
  'props',
  'state',
  'ctx',
  'args',
  'env',
  'os',
  'path',
  'node',
  'item',
  'entry',
  'meta',
  'data',
]);

function entropy(s: string): number {
  const counts = new Map<string, number>();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  let h = 0;
  for (const n of counts.values()) {
    const p = n / s.length;
    h -= p * Math.log2(p);
  }
  return h;
}

export const BUILTIN_RULES: readonly Rule[] = [
  {
    id: 'home-path',
    description: 'absolute home or user directory path',
    pattern: /(?:\/home\/|\/Users\/|[A-Za-z]:\\Users\\)[A-Za-z0-9._-]+/,
  },
  {
    id: 'internal-host',
    description: 'internal or private-network hostname',
    pattern:
      /(?<![\w.$-])(?:[a-z0-9][a-z0-9-]*\.)+(?:local|home|internal|lan|corp|intranet)(?::\d+)?(?![\w.(-])|[a-z0-9-]+\.(?:ts\.net|tailscale\.net)\b/i,
    accept: (m) => {
      const first = m[0].split('.')[0]?.toLowerCase() ?? '';
      return !IDENTIFIER_HOST_PREFIXES.has(first);
    },
  },
  {
    id: 'private-ip',
    description: 'RFC 1918 or link-local IP address',
    pattern:
      /(?<![\d.])(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|169\.254\.\d{1,3}\.\d{1,3})(?![\d.]*\d)/,
    skipFiles: ['pnpm-lock.yaml'],
  },
  {
    id: 'email',
    description: 'e-mail address outside the allow-list',
    pattern: /[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})/,
    skipFiles: ['pnpm-lock.yaml'],
    accept: (m) => {
      const local = m[0].slice(0, m[0].indexOf('@')).toLowerCase();
      const domain = (m[1] ?? '').toLowerCase();
      if (local === 'noreply' || local === 'no-reply') return false;
      return !PLACEHOLDER_MAIL_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`));
    },
  },
  {
    id: 'token-npm',
    description: 'npm token',
    pattern: /\bnpm_[A-Za-z0-9]{36}\b/,
  },
  {
    id: 'token-github',
    description: 'GitHub token',
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/,
  },
  {
    id: 'token-cloud',
    description: 'cloud or chat provider key',
    pattern: /\b(?:AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})\b/,
  },
  {
    id: 'private-key',
    description: 'private key block',
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  },
  {
    id: 'secret-assignment',
    description: 'high-entropy KEY=value style assignment',
    pattern:
      /\b[A-Za-z0-9_]*(?:KEY|TOKEN|SECRET|PASSWORD|PASSWD)\b["']?\s*[:=]\s*["']?([A-Za-z0-9+/_=-]{20,})["']?/i,
    skipFiles: ['pnpm-lock.yaml'],
    accept: (m) => entropy(m[1] ?? '') >= 3.5,
  },
];

export interface Finding {
  file: string;
  line: number;
  what: string;
}

export interface ScanResult {
  findings: Finding[];
  allowed: number;
}

/** Parse private patterns: one regex per line, blank lines and `#` comments skipped. */
export function parsePatterns(text: string | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l !== '' && !l.startsWith('#'));
}

export function compilePrivatePatterns(sources: readonly string[]): RegExp[] {
  return sources.map((src, i) => {
    try {
      return new RegExp(src, 'i');
    } catch {
      // Never echo the pattern itself.
      throw new Error(`private pattern #${i + 1} is not a valid regular expression`);
    }
  });
}

export function scanText(
  file: string,
  text: string,
  privatePatterns: readonly RegExp[],
  result: ScanResult = { findings: [], allowed: 0 },
): ScanResult {
  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (line.includes(ALLOW_MARKER)) {
      result.allowed++;
      return;
    }
    for (const rule of BUILTIN_RULES) {
      if (rule.skipFiles?.includes(file)) continue;
      const re = new RegExp(rule.pattern.source, rule.pattern.flags.replace('g', '') + 'g');
      let m: RegExpExecArray | null;
      while ((m = re.exec(line)) !== null) {
        if (!rule.accept || rule.accept(m)) {
          result.findings.push({ file, line: idx + 1, what: `${rule.id}: ${rule.description}` });
          break;
        }
        if (m[0] === '') re.lastIndex++;
      }
    }
    privatePatterns.forEach((re, i) => {
      if (re.test(line)) {
        result.findings.push({ file, line: idx + 1, what: `private pattern #${i + 1}` });
      }
    });
  });
  return result;
}

function scanPath(file: string, privatePatterns: readonly RegExp[], result: ScanResult): void {
  privatePatterns.forEach((re, i) => {
    if (re.test(file))
      result.findings.push({ file, line: 0, what: `private pattern #${i + 1} (in file name)` });
  });
}

function isBinary(buf: Buffer): boolean {
  return buf.subarray(0, 8000).includes(0);
}

function git(args: string[], input?: string): Buffer {
  return execFileSync('git', args, {
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe'],
    input,
  });
}

function loadPrivatePatterns(): { patterns: RegExp[]; count: number } {
  const sources: string[] = [];
  const file = resolve('.guard-patterns');
  if (existsSync(file)) sources.push(...parsePatterns(readFileSync(file, 'utf8')));
  sources.push(...parsePatterns(process.env['BONBON_GUARD_PATTERNS']));
  return { patterns: compilePrivatePatterns(sources), count: sources.length };
}

function scanBuffer(file: string, buf: Buffer, pats: RegExp[], result: ScanResult): void {
  if (buf.length > MAX_FILE_BYTES || isBinary(buf)) return;
  scanText(file, buf.toString('utf8'), pats, result);
}

export function main(argv: string[]): number {
  let pats: RegExp[];
  let patternCount: number;
  try {
    const loaded = loadPrivatePatterns();
    pats = loaded.patterns;
    patternCount = loaded.count;
  } catch (err) {
    console.error(`guard:privacy: ${(err as Error).message}`);
    return 2;
  }

  const result: ScanResult = { findings: [], allowed: 0 };
  let scope = 'tracked files';
  try {
    if (argv.includes('--message')) {
      const file = argv[argv.indexOf('--message') + 1];
      if (!file) throw new Error('--message needs a file path');
      scope = 'commit message';
      scanText('COMMIT_MESSAGE', readFileSync(file, 'utf8'), pats, result);
    } else if (argv.includes('--history')) {
      scope = 'full history';
      const commits = git(['rev-list', '--all']).toString('utf8').split('\n').filter(Boolean);
      const seen = new Set<string>();
      for (const c of commits) {
        const msg = git(['log', '-1', '--format=%B', c]).toString('utf8');
        scanText(`commit ${c.slice(0, 8)} message`, msg, pats, result);
        const tree = git(['ls-tree', '-r', '-z', c]).toString('utf8').split('\0').filter(Boolean);
        for (const entry of tree) {
          const tab = entry.indexOf('\t');
          const sha = entry.split(/\s+/)[2] ?? '';
          const path = entry.slice(tab + 1);
          if (seen.has(sha)) continue;
          seen.add(sha);
          scanPath(path, pats, result);
          scanBuffer(path, git(['cat-file', 'blob', sha]), pats, result);
        }
      }
    } else if (argv.includes('--staged')) {
      scope = 'staged files';
      const files = git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'])
        .toString('utf8')
        .split('\0')
        .filter(Boolean);
      for (const f of files) {
        scanPath(f, pats, result);
        scanBuffer(f, git(['show', `:${f}`]), pats, result);
      }
    } else {
      const files = git(['ls-files', '-z']).toString('utf8').split('\0').filter(Boolean);
      if (files.includes('.guard-patterns')) {
        result.findings.push({
          file: '.guard-patterns',
          line: 0,
          what: 'private pattern file is tracked by git',
        });
      }
      for (const f of files) {
        if (!existsSync(f)) continue; // deleted in the working tree
        scanPath(f, pats, result);
        scanBuffer(f, readFileSync(f), pats, result);
      }
    }
  } catch (err) {
    console.error(`guard:privacy: ${(err as Error).message}`);
    return 2;
  }

  if (patternCount === 0) {
    console.log(
      'guard:privacy: notice: no private patterns configured (.guard-patterns or BONBON_GUARD_PATTERNS); only generic rules ran.',
    );
  }
  for (const f of result.findings) {
    console.error(`${f.file}${f.line ? `:${f.line}` : ''}  ${f.what}`);
  }
  console.log(
    `guard:privacy: scope=${scope}, private patterns=${patternCount}, findings=${result.findings.length}, lines allowed by ${ALLOW_MARKER}=${result.allowed}`,
  );
  return result.findings.length > 0 ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
