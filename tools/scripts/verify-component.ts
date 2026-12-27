/**
 * Definition-of-done check for one component (PLAN section 11.5), as far as it can run without a
 * browser:  pnpm -F bonbon-ui verify:component <name>   (run after `pnpm -F bonbon-ui build`)
 *
 * Checks: file set, token-only styles, ESLint with zero warnings, CEM entry and rules, SSR
 * smoke (Declarative Shadow DOM), gzip size budget, privacy guard. Stories/axe and unit tests
 * are run by their own jobs; the test directory is reported but not required.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { gzipBytes } from '../cem/size.ts';
import { bonbonRules } from '../cem/validate.ts';
import { assertDsd, renderComponent } from '../../tests/ssr/harness.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
/** Gzip budget in KB of the components that may be larger than 6 KB. */
const BIG: Readonly<Record<string, number>> = {
  tour: 12,
  board: 9,
  audio: 8,
  signature: 7,
  'time-picker': 12,
  sidebar: 12,
  'context-menu': 11,
  sortable: 7,
  table: 8,
  command: 13,
  carousel: 7,
  'color-picker': 12,
  'date-picker': 17,
  calendar: 9,
  'tag-input': 12,
  'country-select': 16,
  'phone-input': 14,
  'pin-input': 9,
  'password-input': 10,
  'masked-input': 10,
  combobox: 12,
  dialog: 9,
  drawer: 9,
  'file-drop': 9,
  input: 7,
  menu: 9,
  select: 9,
  toast: 9,
};

interface Check {
  name: string;
  ok: boolean;
  detail: string;
}

export function requiredFiles(name: string): string[] {
  return [
    'index.ts',
    'class.ts',
    `${name}.styles.ts`,
    `${name}.strings.ts`,
    `${name}.a11y.ts`,
    `bb-${name}.stories.ts`,
    `bb-${name}.mdx`,
    'README.md',
  ];
}

/** Styles must use tokens only: no hex colors and no literal durations outside the allow-list. */
export function styleViolations(css: string): string[] {
  const found: string[] = [];
  if (/#[0-9a-fA-F]{3,8}\b/.test(css)) found.push('hex color');
  if (/(?<![\w.-])(?!0s\b|120ms\b|200ms\b)\d*\.?\d+m?s\b/.test(css)) found.push('literal duration');
  if (/\b(?:margin|padding)-(?:left|right)\b|(?<![\w-])(?:left|right)\s*:/.test(css))
    found.push('physical property (use logical)');
  return found;
}

function run(cmd: string, args: string[]): { ok: boolean; out: string } {
  const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8' });
  return {
    ok: r.status === 0,
    out: `${r.stdout}${r.stderr}`.trim().split('\n').slice(-4).join(' | '),
  };
}

export async function verify(name: string): Promise<Check[]> {
  const checks: Check[] = [];
  const add = (n: string, ok: boolean, detail = ''): void =>
    void checks.push({ name: n, ok, detail });
  const dir = join(root, 'packages/core/src/components', name);

  const missing = requiredFiles(name).filter((f) => !existsSync(join(dir, f)));
  add(
    'file set',
    missing.length === 0,
    missing.length ? `missing: ${missing.join(', ')}` : 'complete',
  );
  add(
    'tests dir (Haiku)',
    true,
    existsSync(join(dir, '__tests__')) ? 'present' : 'absent (written by the test WP)',
  );
  if (missing.includes('index.ts') || missing.includes('class.ts')) return checks;

  const stylesFile = join(dir, `${name}.styles.ts`);
  const violations = existsSync(stylesFile)
    ? styleViolations(readFileSync(stylesFile, 'utf8'))
    : [];
  add('tokens-only styles', violations.length === 0, violations.join(', ') || 'ok');

  const lint = run('pnpm', ['exec', 'eslint', '--max-warnings', '0', dir]);
  add('eslint', lint.ok, lint.ok ? 'zero warnings' : lint.out);

  const cemPath = join(root, 'packages/core/dist/custom-elements.json');
  if (!existsSync(cemPath)) {
    add('cem entry', false, 'custom-elements.json missing: run the build first');
  } else {
    const cem = JSON.parse(readFileSync(cemPath, 'utf8')) as {
      modules: { declarations?: { tagName?: string }[] }[];
    };
    const mine = cem.modules
      .flatMap((m) => m.declarations ?? [])
      .filter((d) => d.tagName === `bb-${name}`);
    const errors = mine.length
      ? bonbonRules({ modules: [{ declarations: mine as never }] })
      : [`bb-${name} not in manifest`];
    add('cem entry', errors.length === 0, errors.join('; ') || 'validated');
  }

  try {
    assertDsd(await renderComponent(name));
    add('ssr smoke', true, 'declarative shadow DOM rendered');
  } catch (error) {
    add('ssr smoke', false, error instanceof Error ? error.message : String(error));
  }

  const budget = (BIG[name] ?? 6) * 1024;
  try {
    const size = await gzipBytes(join(dir, 'index.ts'));
    add('size', size <= budget, `${size} B gzip (budget ${budget} B)`);
  } catch (error) {
    add('size', false, error instanceof Error ? error.message : String(error));
  }

  const guard = run('pnpm', ['--silent', 'guard:privacy']);
  add('privacy guard', guard.ok, guard.ok ? 'clean' : guard.out);
  return checks;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const name = process.argv[2];
  if (!name) {
    console.error('Usage: verify-component <name>');
    process.exit(1);
  }
  const checks = await verify(name);
  for (const c of checks)
    console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `: ${c.detail}` : ''}`);
  process.exit(checks.every((c) => c.ok) ? 0 : 1);
}
