import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { planEject, unknownComponentMessage } from '../eject.js';
import { CliError } from '../errors.js';
import type { Io } from '../io.js';
import { allDeps, readPackageJson } from '../project.js';
import { loadRegistry } from '../registry.js';

export const ADD_HELP = `Usage: bonbon add <component...> [options]

Prints the import line for each component. With --eject it copies the source into your project.

Options:
  --eject          Copy class.ts, styles, strings and the icons it uses into <dir>/<component>/
  --prefix <name>  With --eject: register the tag as <name>-<component> (for example my-switch)
  --dir <path>     With --eject: target directory (default: src/bonbon)
  --force          With --eject: overwrite files that already exist
`;

export function runAdd(args: string[], io: Io): number {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      eject: { type: 'boolean', default: false },
      prefix: { type: 'string' },
      dir: { type: 'string', default: 'src/bonbon' },
      force: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) {
    io.stdout(ADD_HELP);
    return 0;
  }
  if (positionals.length === 0) {
    throw new CliError('Missing component name. Usage: bonbon add <component...> [--eject]');
  }
  if (values.prefix !== undefined && !values.eject) {
    throw new CliError('--prefix only applies together with --eject.');
  }
  const reg = loadRegistry();
  for (const name of positionals) {
    if (!reg.components[name]) throw new CliError(unknownComponentMessage(reg, name));
  }

  if (!values.eject) {
    for (const name of positionals) io.stdout(`import '${reg.core}/${name}';\n`);
    return 0;
  }

  const plan = planEject(reg, positionals, values.prefix);
  const root = resolve(io.cwd, values.dir);
  if (!existsSync(join(io.cwd, 'package.json'))) {
    throw new CliError(
      `No package.json found in ${io.cwd}. Run bonbon from the root of your project (or pass --cwd <dir>).`,
    );
  }

  const conflicts = plan.files.filter(
    (f) => f.kind === 'component' && existsSync(join(root, f.dest)),
  );
  if (conflicts.length > 0 && !values.force) {
    const list = conflicts.map((f) => `  ${relative(io.cwd, join(root, f.dest))}`).join('\n');
    throw new CliError(`These files already exist (use --force to overwrite):\n${list}`);
  }

  const written: string[] = [];
  const skipped: string[] = [];
  for (const file of plan.files) {
    const target = join(root, file.dest);
    const exists = existsSync(target);
    if (exists && file.kind !== 'component') {
      skipped.push(file.dest);
      continue;
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.content);
    written.push(file.dest);
  }

  const shown = (p: string): string => relative(io.cwd, join(root, p)).split('\\').join('/');
  io.stdout(`Ejected ${plan.components.join(', ')} into ${relative(io.cwd, root) || '.'}/\n`);
  for (const dest of written) io.stdout(`  wrote ${shown(dest)}\n`);
  if (skipped.length > 0) {
    io.stdout(`  kept ${skipped.length} shared or dependency file(s) that already exist\n`);
  }
  for (const warning of plan.warnings) io.stdout(`  warning: ${warning}\n`);

  const deps = allDeps(readPackageJson(io.cwd));
  const missing = plan.packages.filter((p) => deps[p] === undefined);
  if (missing.length > 0) {
    io.stdout(`\nInstall the packages the copied code imports: ${missing.join(' ')}\n`);
  }
  io.stdout(`\nRegistered tags: ${plan.tags.join(', ')}\nImport it once, for example:\n`);
  for (const name of positionals) {
    const entry = join(root, name, 'index.js');
    const rel = relative(join(io.cwd, 'src'), entry).split('\\').join('/');
    const spec = rel.startsWith('..')
      ? `./${relative(io.cwd, entry).split('\\').join('/')}`
      : `./${rel}`;
    io.stdout(`  import '${spec}';\n`);
  }
  return 0;
}
