import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs } from 'node:util';

import { blockFiles, packagesOf, pascal } from './code.js';
import { write } from './create.js';
import { CreateError, type Io } from './io.js';
import { managerOf } from './manager.js';
import { frameworks, loadRegistry, type Framework } from './registry.js';

interface Manifest {
  packageManager?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

const MARKS: [string, Framework][] = [
  ['react', 'react'],
  ['vue', 'vue'],
  ['svelte', 'svelte'],
  ['@angular/core', 'angular'],
  ['solid-js', 'solid'],
];

/** Where a project of this kind keeps its components. */
function place(cwd: string, has: (name: string) => boolean): string {
  if (has('@sveltejs/kit')) return 'src/lib/blocks';
  if (has('nuxt')) return 'app/components/blocks';
  if (existsSync(join(cwd, 'src/app')) && has('@angular/core')) return 'src/app/blocks';
  return existsSync(join(cwd, 'src')) ? 'src/blocks' : 'blocks';
}

export function add(args: string[], io: Io): number {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      framework: { type: 'string', short: 'f' },
      dir: { type: 'string' },
      force: { type: 'boolean', default: false },
      'no-install': { type: 'boolean', default: false },
    },
  });
  const { blocks, images } = loadRegistry();
  if (!positionals.length) throw new CreateError('Which block? "list" shows them all.');
  for (const slug of positionals)
    if (!Object.hasOwn(blocks, slug)) {
      const near = Object.keys(blocks).filter(
        (name) => name.includes(slug) || slug.includes(name) || name.startsWith(slug.slice(0, 3)),
      );
      throw new CreateError(
        `There is no block "${slug}". ${near.length ? `Did you mean ${near.join(' or ')}?` : '"list" shows them all.'}`,
      );
    }
  const file = join(io.cwd, 'package.json');
  if (!existsSync(file))
    throw new CreateError('There is no package.json here. Go to the folder of your project first.');
  let manifest: Manifest;
  try {
    manifest = JSON.parse(readFileSync(file, 'utf8')) as Manifest;
  } catch {
    throw new CreateError('The package.json here cannot be read.');
  }
  const deps = { ...manifest.devDependencies, ...manifest.dependencies };
  const has = (name: string): boolean => Object.hasOwn(deps, name);
  if (values.framework && !(frameworks as readonly string[]).includes(values.framework))
    throw new CreateError(
      `--framework cannot be "${values.framework}". It can be: ${frameworks.join(', ')}.`,
    );
  const kind =
    (values.framework as Framework | undefined) ?? MARKS.find(([name]) => has(name))?.[1] ?? 'html';
  const dir = values.dir ?? place(io.cwd, has);

  const files: Record<string, string> = {};
  for (const slug of positionals)
    for (const [name, text] of Object.entries(blockFiles(kind, slug, blocks[slug]!)))
      files[join(dir, name)] =
        // Next.js runs components on the server unless they say otherwise.
        kind === 'react' && has('next') && name.endsWith('.tsx')
          ? `'use client';\n\n${text}`
          : text;
  const there = Object.keys(files).filter((name) => existsSync(join(io.cwd, name)));
  if (there.length && !values.force)
    throw new CreateError(
      `${there.join(' and ')} ${there.length > 1 ? 'are' : 'is'} there already; nothing was written. --force writes over it.`,
    );
  const publicDir = has('@sveltejs/kit') ? 'static' : 'public';
  const pictures = positionals
    .flatMap((slug) => blocks[slug]!.images)
    .map((name) => [join(publicDir, 'demo', name), images[name]!] as const)
    .filter(([name]) => !existsSync(join(io.cwd, name)));
  write(io.cwd, { ...files, ...Object.fromEntries(pictures) });
  for (const name of [...Object.keys(files), ...pictures.map(([name]) => name)])
    io.stdout(`Wrote ${name}\n`);

  const wanted = ['bonbon-ui', '@bonbon-ui/tokens', ...packagesOf(Object.values(files).join('\n'))];
  const missing = [...new Set(wanted)].filter((name) => !has(name));
  const manager = managerOf(manifest.packageManager, io.cwd, io.env);
  let failed = false;
  if (missing.length) {
    const command = [manager === 'npm' ? 'install' : 'add', ...missing];
    if (values['no-install']) io.stdout(`\nStill to do: ${manager} ${command.join(' ')}\n`);
    else failed = io.exec(manager, command, io.cwd) !== 0;
    if (failed) io.stderr(`"${manager} ${command.join(' ')}" did not work; the files are there.\n`);
  }

  io.stdout('\nUse it:\n');
  const from = relative('src', dir).startsWith('..') ? `./${dir}` : `./${relative('src', dir)}`;
  for (const slug of positionals) {
    const Name = pascal(slug);
    if (kind === 'html')
      io.stdout(`  put ${dir}/${slug}.html into your page, then: import '${from}/${slug}.js';\n`);
    else if (kind === 'vue' || kind === 'svelte')
      io.stdout(`  import ${Name} from '${from}/${slug}.${kind}';\n`);
    else io.stdout(`  import { ${Name} } from '${from}/${slug}';\n`);
  }
  if (kind !== 'html' && positionals.some((slug) => blocks[slug]!.icons))
    io.stdout(`  import 'bonbon-ui/icon/lazy'; once in your app, for the icons\n`);
  if (!has('@bonbon-ui/tokens'))
    io.stdout('\nThe stylesheets are new here: https://bonbon.sylab.dev/getting-started/\n');
  return failed ? 1 : 0;
}
