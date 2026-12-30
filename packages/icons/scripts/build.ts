/**
 * Icons build (PLAN section 7.4). Reads design/icons (read-only), optimizes with SVGO 4 and the
 * `bonbon-guard` plugin and writes dist/: svg/, sprite.svg, icons/<name>.{js,d.ts}, index.{js,d.ts},
 * icons.json and types.d.ts. Usage: `tsx scripts/build.ts [--src <dir>] [--out <dir>]`.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { optimize } from 'svgo';

import svgoConfig from '../svgo.config.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, '..');

export const REQUIRED = [
  'check',
  'minus',
  'plus',
  'close',
  'chevron-down',
  'chevron-right',
  'info',
  'success',
  'warning',
  'error',
  'eye',
  'eye-off',
  'search',
  'sun',
  'moon',
  'loader',
  'bell',
  'sparkle',
];
export const MODULE_BUDGET_BYTES = 600;
const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

interface SourceEntry {
  name: string;
  category?: string;
  tags?: string[];
}
export interface BuiltIcon {
  name: string;
  /** Name of the drawn icon this one aliases, if any. */
  alias?: string;
  tags: string[];
  categories: string[];
  svg: string;
  body: string;
  viewBox: string;
}

export const camel = (name: string): string =>
  'icon' +
  name
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

/** Optimize one source SVG; throws (with the file name) when the guard rejects it. */
export function optimizeIcon(
  name: string,
  source: string,
): { svg: string; body: string; viewBox: string } {
  let svg: string;
  try {
    svg = optimize(source, { ...svgoConfig, path: `${name}.svg` }).data;
  } catch (error) {
    throw new Error(`${name}.svg: ${(error as Error).message}`, { cause: error });
  }
  const match = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(svg.trim());
  const viewBox = /viewBox="([^"]+)"/.exec(match?.[1] ?? '')?.[1];
  if (!match || !viewBox) throw new Error(`${name}.svg: optimized output has no <svg>/viewBox`);
  return { svg, body: match[2] ?? '', viewBox };
}

export function build(srcDir: string, outDir: string): { icons: BuiltIcon[]; spriteBytes: number } {
  const manifest = readJson<{ icons: SourceEntry[] }>(join(srcDir, 'icons.json'));
  const aliases = readJson<Record<string, string>>(join(pkgRoot, 'meta/aliases.json'));
  const extraTags = readJson<Record<string, string[]>>(join(pkgRoot, 'meta/tags.json'));
  delete (aliases as Record<string, unknown>)['$comment'];
  delete (extraTags as Record<string, unknown>)['$comment'];

  // 1. icons.json and svg/ must match one to one.
  const names = manifest.icons.map((i) => i.name);
  for (const n of names)
    if (!KEBAB.test(n)) throw new Error(`icons.json: "${n}" is not kebab-case`);
  const files = readdirSync(join(srcDir, 'svg'))
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.slice(0, -4));
  for (const n of names)
    if (!files.includes(n)) throw new Error(`icons.json lists "${n}" but svg/${n}.svg is missing`);
  for (const f of files)
    if (!names.includes(f)) throw new Error(`svg/${f}.svg is not listed in icons.json`);
  if (new Set(names).size !== names.length) throw new Error('icons.json has duplicate names');

  // Required set (Tier 1): a drawn icon, or a declared alias to one. Fail fast.
  const missing = REQUIRED.filter(
    (n) => !names.includes(n) && !(aliases[n] && names.includes(aliases[n])),
  );
  if (missing.length)
    throw new Error(`required icons missing from design/icons: ${missing.join(', ')}`);
  for (const [alias, target] of Object.entries(aliases)) {
    if (names.includes(alias))
      throw new Error(`alias "${alias}" shadows a drawn icon; remove it from meta/aliases.json`);
    if (!names.includes(target))
      throw new Error(`alias "${alias}" points to unknown icon "${target}"`);
  }

  // 2. Optimize through SVGO + guard.
  const built: BuiltIcon[] = manifest.icons.map((entry) => {
    const { svg, body, viewBox } = optimizeIcon(
      entry.name,
      readFileSync(join(srcDir, 'svg', `${entry.name}.svg`), 'utf8'),
    );
    return {
      name: entry.name,
      tags: [...new Set([...(entry.tags ?? []), ...(extraTags[entry.name] ?? [])])],
      categories: entry.category ? [entry.category] : [],
      svg,
      body,
      viewBox,
    };
  });
  const byName = new Map(built.map((i) => [i.name, i]));
  const aliasIcons: BuiltIcon[] = Object.entries(aliases).map(([name, target]) => {
    const t = byName.get(target)!;
    return {
      ...t,
      name,
      alias: target,
      tags: [...new Set([...(extraTags[name] ?? []), ...t.tags])],
    };
  });
  const all = [...built, ...aliasIcons].sort((a, b) => a.name.localeCompare(b.name));

  // 3. Outputs.
  rmSync(outDir, { recursive: true, force: true });
  for (const d of ['svg', 'icons']) mkdirSync(join(outDir, d), { recursive: true });

  const sizes = new Map<string, number>();
  for (const icon of all) {
    if (!icon.alias) writeFileSync(join(outDir, 'svg', `${icon.name}.svg`), `${icon.svg}\n`);
    const js = `export default { name: ${JSON.stringify(icon.name)}, body: ${JSON.stringify(icon.body)} };\n`;
    const bytes = Buffer.byteLength(js);
    if (bytes > MODULE_BUDGET_BYTES)
      throw new Error(`icons/${icon.name}.js is ${bytes} B (budget ${MODULE_BUDGET_BYTES} B)`);
    sizes.set(icon.name, bytes);
    writeFileSync(join(outDir, 'icons', `${icon.name}.js`), js);
    writeFileSync(
      join(outDir, 'icons', `${icon.name}.d.ts`),
      `declare const icon: { readonly name: ${JSON.stringify(icon.name)}; readonly body: string };\nexport default icon;\n`,
    );
  }

  // Sprite: one symbol per drawn icon, rebuilt from the optimized bodies (aliases resolve in <bb-icon>).
  const symbols = built
    .map(
      (i) =>
        `<symbol id="bb-${i.name}" viewBox="${i.viewBox}"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${i.body}</g></symbol>`,
    )
    .join('\n');
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols}\n</svg>\n`;
  writeFileSync(join(outDir, 'sprite.svg'), sprite);

  const exportsJs = all
    .map((i) => `export { default as ${camel(i.name)} } from './icons/${i.name}.js';`)
    .join('\n');
  const typeName = `export type IconName =\n${all.map((i) => `  | ${JSON.stringify(i.name)}`).join('\n')};\n`;
  writeFileSync(join(outDir, 'index.js'), `${exportsJs}\n`);
  writeFileSync(
    join(outDir, 'index.d.ts'),
    `${exportsJs}\nexport type { IconName } from './types.js';\n`,
  );
  writeFileSync(join(outDir, 'types.d.ts'), typeName);
  // Loader map with literal specifiers: bundlers can statically split one chunk per icon.
  const loaders = built
    .map((i) => `  ${JSON.stringify(i.name)}: () => import('./icons/${i.name}.js'),`)
    .join('\n');
  writeFileSync(join(outDir, 'loaders.js'), `export const loaders = {\n${loaders}\n};\n`);
  writeFileSync(
    join(outDir, 'loaders.d.ts'),
    `export declare const loaders: Record<string, () => Promise<{ default: { readonly name: string; readonly body: string } }>>;\n`,
  );
  const entry = (i: BuiltIcon) => ({
    name: i.name,
    tags: i.tags,
    categories: i.categories,
    bytes: sizes.get(i.name),
  });
  writeFileSync(
    join(outDir, 'icons.json'),
    `${JSON.stringify(
      {
        count: built.length,
        icons: built.map(entry),
        aliases: aliasIcons.map((i) => ({ ...entry(i), of: i.alias })),
      },
      null,
      2,
    )}\n`,
  );
  return { icons: all, spriteBytes: Buffer.byteLength(sprite) };
}

function main(argv: string[]): void {
  const arg = (flag: string, fallback: string): string => {
    const i = argv.indexOf(flag);
    return i >= 0 && argv[i + 1] ? resolve(argv[i + 1]!) : fallback;
  };
  const srcDir = arg('--src', resolve(pkgRoot, '../../design/icons'));
  const outDir = arg('--out', join(pkgRoot, 'dist'));
  try {
    const { icons, spriteBytes } = build(srcDir, outDir);
    const max = Math.max(
      ...icons.map((i) => readFileSync(join(outDir, 'icons', `${i.name}.js`)).length),
    );
    console.log(
      `icons: ${icons.length} modules (largest ${max} B, budget ${MODULE_BUDGET_BYTES} B), sprite ${spriteBytes} B`,
    );
  } catch (error) {
    console.error(`icons build failed: ${(error as Error).message}`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main(process.argv.slice(2));
