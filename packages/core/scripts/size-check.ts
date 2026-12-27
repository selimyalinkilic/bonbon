/**
 * Checks the bundle size budgets of plan section 11.8 against the built packages.
 *
 *   tsx scripts/size-check.ts          report every budget, exit 1 when one is over its limit
 *
 * Needs `pnpm build` first (turbo runs it before the `size` task). Uses the Vite that the package
 * already has to bundle each entry the way a consumer's bundler would, then gzips the first-load
 * chunk. No size-limit dependency.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

import { build } from 'vite';

import {
  type Budget,
  componentBudgets,
  formatLine,
  KB,
  lintBudgets,
  type Measured,
  verdict,
} from './size-budgets.js';

const root = (pkg: Budget['pkg']): string =>
  fileURLToPath(new URL(pkg === 'core' ? '../' : '../../icons/', import.meta.url));

const gz = (code: string | Uint8Array): number => gzipSync(code).length;

/** gzip bytes of the first-load chunk of `entry`, bundled with its dependencies. */
async function bundled(entry: string, external: Budget['external']): Promise<number> {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    publicDir: false,
    build: {
      write: false,
      minify: true,
      target: 'es2023',
      lib: { entry, formats: ['es'], fileName: () => 'entry.js' },
      rollupOptions: { external: external ? [...external] : [] },
    },
  });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) =>
    'output' in r ? r.output : [],
  );
  const chunk = outputs.find((o) => o.type === 'chunk' && o.isEntry);
  if (!chunk || chunk.type !== 'chunk') throw new Error(`no entry chunk for ${entry}`);
  return gz(chunk.code);
}

async function measure(budget: Budget): Promise<Measured> {
  const file = `${root(budget.pkg)}${budget.entry}`;
  const bytes = budget.asIs ? gz(readFileSync(file)) : await bundled(file, budget.external);
  return { budget, bytes };
}

/** The largest icon module: the budget is per module, so the biggest one decides. */
function iconBudget(): Budget {
  const dir = `${root('icons')}dist/icons/`;
  let largest = { file: '', bytes: 0 };
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const bytes = gz(readFileSync(`${dir}${file}`));
    if (bytes > largest.bytes) largest = { file, bytes };
  }
  return {
    name: `icon modules, largest (${largest.file})`,
    entry: `dist/icons/${largest.file}`,
    pkg: 'icons',
    asIs: true,
    target: 600,
    limit: 600,
  };
}

const LITE = ['lit', /^lit\//, /^@lit\//, /^@lit-labs\//] as const;

export const budgets = (): Budget[] => [
  {
    name: 'bonbon-ui: all elements + Lit (CDN bundle)',
    entry: 'dist/cdn/bonbon.js',
    pkg: 'core',
    asIs: true,
    // 45 KB held for the first 19 components, 50 KB for 22; it grows with the list, the budget per component does not.
    target: 150 * KB,
    limit: 150 * KB,
  },
  {
    name: 'bonbon-ui/button + Lit',
    entry: 'dist/components/button/index.js',
    pkg: 'core',
    target: 10 * KB,
    // Debt: 10.8 KB when measured (December 2026), Lit itself is about 5.8 KB of it. Lower it as button
    // and loading-dots shrink.
    // 11.1 KB since every element can take the texts of the app (`setStrings()`).
    limit: 11.25 * KB,
  },
  {
    name: 'bonbon-ui/motion',
    entry: 'dist/motion/index.js',
    pkg: 'core',
    external: LITE,
    target: 3 * KB,
    limit: 3 * KB,
  },
  {
    name: 'bonbon-ui/theme-init',
    entry: 'dist/theme/theme-init.js',
    pkg: 'core',
    target: 400,
    limit: 400,
  },
  iconBudget(),
  // Debt: bb-range-slider is 6.2 KB, it draws two thumbs and takes the pointer itself.
  // Debt: bb-accordion is over its 6 KB target: 6.3 KB with the texts of the app in the base class.
  ...componentBudgets({ accordion: 6.5 * KB, 'range-slider': 6.5 * KB }),
];

async function main(): Promise<void> {
  const list = budgets();
  const problems = lintBudgets(list);
  if (problems.length > 0) {
    for (const p of problems) process.stderr.write(`size: ${p}\n`);
    process.exit(1);
  }
  const results: Measured[] = [];
  for (const b of list) results.push(await measure(b));
  for (const r of results) process.stdout.write(`${formatLine(r)}\n`);
  const failed = results.filter((r) => verdict(r) === 'fail');
  const debt = results.filter((r) => verdict(r) === 'debt');
  process.stdout.write(
    `\nsize: ${results.length} budgets, ${failed.length} over the limit, ${debt.length} over target within the limit\n`,
  );
  if (failed.length > 0) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
