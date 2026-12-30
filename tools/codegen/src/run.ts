/**
 * Wrapper codegen driver.
 *
 *   tsx tools/codegen/src/run.ts <react|vue|svelte|angular|solid|ide|states|llms|all> [--out <dir>] [--cem <file>]
 *
 * Framework targets write `<out>/src/generated/` (plus `<out>/ide/` data files); `--out` defaults
 * to the current directory. The wrappers of a package in EXTRAS go to `<out>/src/<name>/`, behind a
 * subpath of their own, so that nobody loads the editor or the lightbox by accident. The manifest defaults to packages/core/dist/custom-elements.json.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildModel, type Cem, type ElementModel } from './model.ts';
import { emitAngular } from './targets/angular.ts';
import { emitHtmlData, emitWebTypes } from './targets/ide.ts';
import { emitLlms } from './targets/llms.ts';
import { emitReact, type Files } from './targets/react.ts';
import { emitSolid } from './targets/solid.ts';
import { emitStates } from './targets/states.ts';
import { emitSvelte } from './targets/svelte.ts';
import { emitVue } from './targets/vue.ts';
import { pascal } from './util.ts';

export type Target = 'react' | 'vue' | 'svelte' | 'angular' | 'solid';
export const TARGETS: Target[] = ['react', 'vue', 'svelte', 'angular', 'solid'];

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');

/** Packages beside the core, each with elements of its own. */
export const EXTRAS = [
  'editor',
  'lightbox',
  'video',
  'cropper',
  'annotate',
  'hotspots',
  'form-builder',
  'charts',
] as const;
export type Extra = (typeof EXTRAS)[number];

export function emitTarget(target: Target, elements: ElementModel[], extra?: Extra): Files {
  const title = extra && pascal(extra);
  const files =
    target === 'react'
      ? emitReact(elements)
      : target === 'vue'
        ? emitVue(elements, title && `Bonbon${title}Vue`)
        : target === 'svelte'
          ? emitSvelte(elements)
          : target === 'angular'
            ? emitAngular(elements, extra && `BONBON_${extra.toUpperCase().replaceAll('-', '_')}`)
            : emitSolid(elements);
  // Every framework package ships the data-state types for @bonbonui/testing users.
  files.set('states.ts', emitStates(elements));
  return files;
}

type Formatter = (source: string, path: string) => Promise<string>;

/** Formats with the repository prettier config so a local build never leaves format:check failures. */
async function prettierFormatter(): Promise<Formatter | undefined> {
  try {
    const prettier = await import('prettier');
    return async (source, path) => {
      const options = (await prettier.resolveConfig(path)) ?? {};
      const parser = path.endsWith('.json')
        ? 'json'
        : path.endsWith('.ts')
          ? 'typescript'
          : undefined;
      if (!parser) return source;
      // Long type arguments settle only on the second pass, and format:check would report the first.
      const once = await prettier.format(source, { ...options, parser });
      return prettier.format(once, { ...options, parser });
    };
  } catch {
    return undefined;
  }
}

export async function writeFiles(
  dir: string,
  files: Files,
  clean = true,
  format?: Formatter,
): Promise<void> {
  if (clean) rmSync(dir, { recursive: true, force: true });
  for (const [name, content] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
    const path = join(dir, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, format ? await format(content, path) : content);
  }
}

export function loadModel(cemPath: string): ElementModel[] {
  if (!existsSync(cemPath)) {
    throw new Error(`Custom Elements Manifest not found at ${cemPath}. Run "pnpm build" first.`);
  }
  return buildModel(JSON.parse(readFileSync(cemPath, 'utf8')) as Cem);
}

function ideFiles(elements: ElementModel[], version: string): Files {
  return new Map([
    ['html-data.json', emitHtmlData(elements)],
    ['web-types.json', emitWebTypes(elements, version)],
  ]);
}

function coreVersion(): string {
  const pkg = JSON.parse(readFileSync(join(repoRoot, 'packages/core/package.json'), 'utf8')) as {
    version: string;
  };
  return pkg.version;
}

async function main(argv: string[]): Promise<void> {
  const format = await prettierFormatter();
  const args = argv.slice(2);
  const target = args[0];
  const opt = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const out = resolve(opt('--out') ?? process.cwd());
  const cem = resolve(opt('--cem') ?? join(repoRoot, 'packages/core/dist/custom-elements.json'));
  const elements = loadModel(cem);
  const extras = EXTRAS.map((name) => ({
    name,
    elements: loadModel(join(repoRoot, 'packages', name, 'dist/custom-elements.json')),
  }));
  const everything = [...elements, ...extras.flatMap((extra) => extra.elements)];
  const writeWrappers = async (dir: string, name: Target): Promise<void> => {
    await writeFiles(join(dir, 'src/generated'), emitTarget(name, elements), true, format);
    for (const extra of extras)
      await writeFiles(
        join(dir, 'src', extra.name),
        emitTarget(name, extra.elements, extra.name),
        true,
        format,
      );
    await writeFiles(join(dir, 'ide'), ideFiles(everything, coreVersion()), true, format);
  };
  if (!target)
    throw new Error(
      'Usage: run.ts <react|vue|svelte|angular|solid|ide|states|llms|all> [--out dir] [--cem file]',
    );

  if ((TARGETS as string[]).includes(target)) {
    await writeWrappers(out, target as Target);
  } else if (target === 'ide') {
    await writeFiles(out, ideFiles(everything, coreVersion()), false, format);
  } else if (target === 'states') {
    await writeFiles(out, new Map([['states.ts', emitStates(everything)]]), false, format);
  } else if (target === 'llms') {
    await writeFiles(out, emitLlms(everything), false, format);
  } else if (target === 'all') {
    for (const t of TARGETS) await writeWrappers(join(repoRoot, 'packages', t), t);
  } else {
    throw new Error(`Unknown target "${target}"`);
  }
  console.log(`codegen: ${target} (${elements.length} elements)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
