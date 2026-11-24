/**
 * `pnpm standards [--tag <name>] [--only <steps>] [--self-test]`: runs every standards gate
 * (PLAN addendum 18.3) and exits non-zero when one fails.
 *
 * Steps: eslint, css, html, cem, browser. Also works as `tsx tools/standards/run.ts`.
 * Needs `packages/core` built (`pnpm build`) and, for `browser`, the Playwright engines selected
 * by BONBON_BROWSERS (default chromium).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, globSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { checkCemFile, distA11yLookup } from './cem.ts';
import { loadCem, type Cem } from './cem-to-html-validate.ts';
import { lintCssFiles } from './css.ts';
import { renderTagPages, validateHtml } from './html.ts';
import { lintFiles } from './lint.ts';
import { tagsOf } from './pages.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const CORE_DIST = join(ROOT, 'packages/core/dist');
const CEM_FILE = join(CORE_DIST, 'custom-elements.json');

const STEPS = ['eslint', 'css', 'html', 'cem', 'browser'] as const;
type Step = (typeof STEPS)[number];

interface Outcome {
  step: string;
  ok: boolean;
  lines: string[];
}

function parseArgs(argv: string[]): { tags: string[]; only: Step[]; selfTest: boolean } {
  const tags: string[] = [];
  let only: Step[] = [...STEPS];
  let selfTest = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '--tag') tags.push(argv[++i] ?? '');
    else if (arg.startsWith('--tag=')) tags.push(arg.slice(6));
    else if (arg === '--only') only = (argv[++i] ?? '').split(',') as Step[];
    else if (arg === '--self-test') selfTest = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  for (const step of only) if (!STEPS.includes(step)) throw new Error(`unknown step: ${step}`);
  return { tags: tags.map((t) => (t.startsWith('bb-') ? t : `bb-${t}`)), only, selfTest };
}

/** Production sources of the selected tags (or of all packages and apps). */
function sourceFiles(tags: string[]): string[] {
  const patterns = tags.length
    ? tags.map((t) => `packages/core/src/components/${t.replace(/^bb-/, '')}/**/*.ts`)
    : ['packages/*/src/**/*.ts', 'apps/*/src/**/*.ts'];
  const skip = /\.(test|stories|d)\.ts$|\/__tests__\//;
  return patterns
    .flatMap((p) => globSync(p, { cwd: ROOT }))
    .filter((f) => !skip.test(f))
    .map((f) => join(ROOT, f));
}

const rel = (file: string): string => relative(ROOT, file);

async function main(): Promise<number> {
  const { tags, only, selfTest } = parseArgs(process.argv.slice(2));
  process.chdir(ROOT);
  if (!existsSync(CEM_FILE)) {
    console.error(`missing ${rel(CEM_FILE)}: run \`pnpm build\` first`);
    return 2;
  }
  const cem: Cem = loadCem(CEM_FILE);
  const known = tagsOf(cem);
  for (const t of tags)
    if (!known.includes(t)) throw new Error(`unknown tag ${t} (known: ${known.join(', ')})`);
  const selected = tags.length ? tags : known;
  const files = sourceFiles(tags);
  const outcomes: Outcome[] = [];

  if (only.includes('eslint')) {
    const found = await lintFiles(files);
    outcomes.push({
      step: `eslint (${files.length} files)`,
      ok: found.length === 0,
      lines: found.map((f) => `${rel(f.file)}:${f.line} ${f.rule} ${f.message}`),
    });
  }
  if (only.includes('css')) {
    const found = await lintCssFiles(files);
    outcomes.push({
      step: 'css (@eslint/css)',
      ok: found.length === 0,
      lines: found.map((f) => `${rel(f.file)}:${f.line} ${f.rule} ${f.message}`),
    });
  }
  if (only.includes('html')) {
    const lines: string[] = [];
    let pages = 0;
    for (const tag of selected) {
      for (const page of await renderTagPages(CORE_DIST, cem, tag)) {
        pages++;
        for (const f of await validateHtml(page.html, cem, `${tag} ${page.label}`))
          lines.push(`${f.source}:${f.line} ${f.rule} ${f.message}`);
      }
    }
    outcomes.push({ step: `html-validate (${pages} SSR pages)`, ok: lines.length === 0, lines });
  }
  if (only.includes('cem')) {
    const errors = await checkCemFile(CEM_FILE, distA11yLookup(CORE_DIST));
    outcomes.push({
      step: 'cem (schema, validator, contract)',
      ok: errors.length === 0,
      lines: errors,
    });
  }
  if (only.includes('browser')) {
    const require = createRequire(import.meta.url);
    const cli = require.resolve('@playwright/test/cli');
    const requested = (process.env['BONBON_BROWSERS'] ?? 'chromium')
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);
    const projects = [
      ...requested,
      ...(requested.includes('chromium')
        ? ['forced-colors', 'rtl', 'reflow', 'contrast-more']
        : []),
      ...(selfTest && requested.includes('chromium') ? ['selftest'] : []),
    ];
    const args = [
      cli,
      'test',
      '-c',
      join(HERE, 'playwright.standards.config.ts'),
      ...projects.map((p) => `--project=${p}`),
      '--reporter=line',
    ];
    const run = spawnSync(process.execPath, args, {
      cwd: ROOT,
      encoding: 'utf8',
      env: {
        ...process.env,
        BONBON_STANDARDS_TAG: tags.length === 1 ? tags[0]! : '',
        FORCE_COLOR: '0',
      },
    });
    const text = `${run.stdout}${run.stderr}`;
    // Failure headers and their first error lines, not the whole progress log.
    const lines = text.split('\n');
    const tail = lines.flatMap((l, i) =>
      /^\s*\d+\) \[/.test(l)
        ? [
            l.trim(),
            ...lines
              .slice(i + 1, i + 12)
              .map((x) => `  ${x.trim()}`)
              .filter((x) => x.trim() !== '' && !x.includes('Error Context')),
          ]
        : [],
    );
    if (run.status !== 0 && tail.length === 0)
      tail.push(...lines.filter((l) => l.trim() !== '').slice(-15));
    outcomes.push({
      step: `playwright gates (${projects.join(', ')})`,
      ok: run.status === 0,
      lines: run.status === 0 ? [] : tail,
    });
  }

  console.log(`\nstandards${tags.length ? ` --tag ${tags.join(',')}` : ''}`);
  let failed = 0;
  for (const o of outcomes) {
    console.log(`${o.ok ? 'PASS' : 'FAIL'}  ${o.step}`);
    if (!o.ok) {
      failed++;
      for (const line of o.lines.slice(0, 25)) console.log(`      ${line}`);
      if (o.lines.length > 25) console.log(`      ... ${o.lines.length - 25} more`);
    }
  }
  console.log(failed === 0 ? '\nall gates passed' : `\n${failed} gate(s) failed`);
  return failed === 0 ? 0 : 1;
}

const code = await main();
process.exit(code);
