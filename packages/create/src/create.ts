import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { CreateError, type Choice, type Io } from './io.js';
import { managerOf } from './manager.js';
import { projectFiles } from './project.js';
import { frameworks, loadRegistry, type Framework } from './registry.js';

export const accents = ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'];

const labels: Record<Framework, string> = {
  html: 'No framework',
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  angular: 'Angular',
  solid: 'Solid',
};

/** A name npm takes. */
export const packageName = (text: string): string =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^a-z\d]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'my-app';

export function write(folder: string, files: Record<string, string>): void {
  for (const [file, text] of Object.entries(files)) {
    const path = join(folder, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
}

export async function create(args: string[], io: Io): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      framework: { type: 'string', short: 'f' },
      template: { type: 'string', short: 't' },
      accent: { type: 'string', short: 'a' },
      yes: { type: 'boolean', short: 'y', default: false },
      'no-install': { type: 'boolean', default: false },
    },
  });
  if (positionals.length > 1)
    throw new CreateError(`One folder at a time, not ${positionals.join(' and ')}.`);
  const registry = loadRegistry();
  const ask = values.yes ? undefined : io.ask;

  /** From the flag, else from the person, else the first one. */
  const pick = async (flag: string, given: string | undefined, question: string, all: Choice[]) => {
    if (given === undefined) return ask ? ask.choose(question, all) : all[0]!.value;
    if (all.some(({ value }) => value === given)) return given;
    throw new CreateError(
      `--${flag} cannot be "${given}". It can be: ${all.map(({ value }) => value).join(', ')}.`,
    );
  };

  const target =
    positionals[0] ?? (ask ? await ask.text('Name of the project', 'my-app') : 'my-app');
  const folder = resolve(io.cwd, target);
  // Before the other questions: nobody should answer them for nothing.
  if (existsSync(folder) && readdirSync(folder).some((file) => file !== '.git'))
    throw new CreateError(`${target} is not empty. Choose another name; nothing was written.`);

  // With a template from the command line, only the frameworks it is there for are offered.
  const given = values.template ? registry.templates[values.template] : undefined;
  const open = frameworks.filter(
    (one) => values.framework || !given || one === 'html' || given.code[one],
  );
  const framework = (await pick(
    'framework',
    values.framework,
    'Framework',
    open.map((value) => ({ value, label: labels[value] })),
  )) as Framework;
  const known = Object.entries(registry.templates);
  if (values.template && framework !== 'html') {
    const wanted = registry.templates[values.template];
    if (wanted && !wanted.code[framework])
      throw new CreateError(
        `The template "${values.template}" is not there for ${labels[framework]} yet. Take ${known
          .filter(([, one]) => one.code[framework])
          .map(([slug]) => slug)
          .join(' or ')}, or --framework html.`,
      );
  }
  const template = await pick(
    'template',
    values.template,
    'Template',
    known
      .filter(([, one]) => framework === 'html' || one.code[framework])
      .map(([value, { title, what }]) => ({ value, label: title, hint: what })),
  );
  const accent = await pick(
    'accent',
    values.accent,
    'Accent color',
    accents.map((value) => ({ value, label: value[0]!.toUpperCase() + value.slice(1) })),
  );
  const manager = managerOf(undefined, folder, io.env);
  const install =
    !values['no-install'] &&
    (!ask ||
      (await ask.choose(`Install the packages with ${manager}?`, [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No, later' },
      ])) === 'yes');

  // A package cannot have the name of one it needs.
  const plain = packageName(basename(folder));
  const name = Object.hasOwn(registry.versions, plain) ? `${plain}-app` : plain;
  write(folder, projectFiles(registry, { name, framework, template, accent, manager }));
  const near = relative(io.cwd, folder);
  const way = near.startsWith('..') ? folder : near;
  io.stdout(`\nMade ${way || 'the project'}.\n`);

  let installed = false;
  if (install) {
    installed = io.exec(manager, ['install'], folder) === 0;
    if (!installed)
      io.stderr('The packages could not be installed; the project itself is there.\n');
  }
  const steps = [
    ...(way ? [`cd ${/\s/.test(way) ? `"${way}"` : way}`] : []),
    ...(installed ? [] : [`${manager} install`]),
    manager === 'npm' ? 'npm run dev' : `${manager} dev`,
  ];
  io.stdout(`\nNext:\n${steps.map((step) => `  ${step}\n`).join('')}`);
  return install && !installed ? 1 : 0;
}
