/**
 * The code of a block or a template. A template names the blocks it is made of with
 * `<!-- block: hero -->`; their HTML, CSS and JavaScript are put in, so that nothing is written twice.
 */
import { kinds, make, type Framework } from './frameworks.ts';
import { blockGroups, type Block } from './index.ts';
import { templates } from '../templates/index.ts';

export type Kind = 'blocks' | 'templates' | 'themes';

const files = import.meta.glob<string>(
  ['./*.{html,css,js}', '../{templates,themes}/*.{html,css,js}'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);
const read = (kind: Kind, slug: string, type: string): string =>
  files[`${kind === 'blocks' ? '.' : `../${kind}`}/${slug}.${type}`] ?? '';

const mark = /^( *)<!-- block: ([\w-]+) -->$/gm;

/** One script: the imports stand at the top, each of them once. */
const join = (scripts: string[]): string => {
  const imports = new Set<string>();
  const rest = scripts.filter(Boolean).map((script) =>
    script
      .replace(/^import .*;\n/gm, (line) => {
        imports.add(line);
        return '';
      })
      .trim(),
  );
  return [[...imports].join('').trim(), ...rest].filter(Boolean).join('\n\n');
};

const all: Record<Kind, Block[]> = {
  blocks: blockGroups.flatMap(({ items }) => items),
  templates,
  // Shown by the theme builder only.
  themes: [{ slug: 'elements', title: 'Elements', what: 'A bit of everything.' }],
};
export const itemsOf = (kind: Kind): Block[] => all[kind];

export interface Source extends Block {
  html: string;
  css: string;
  js: string;
  /** The blocks inside, in their order. */
  parts: string[];
}

export function source(kind: Kind, slug: string): Source {
  const item = itemsOf(kind).find((one) => one.slug === slug);
  const own = read(kind, slug, 'html');
  if (!item || !own) throw new Error(`Nothing called "${slug}" in src/${kind}.`);
  const parts = [...own.matchAll(mark)].map(([, , name]) => name ?? '');
  const html = own.replace(mark, (_, space: string, name: string) => {
    const inner = read('blocks', name, 'html');
    if (!inner) throw new Error(`${slug}: no block "${name}".`);
    return inner.trimEnd().replace(/^(?=.)/gm, space);
  });
  const code = (type: string) => [
    ...parts.map((name) => read('blocks', name, type)),
    read(kind, slug, type),
  ];
  return {
    ...item,
    html,
    css: code('css').filter(Boolean).join('\n'),
    js: join(code('js')),
    parts,
  };
}

const written = import.meta.glob<string>(
  './{react,vue,svelte,angular,solid}/*.{ts,tsx,vue,svelte}',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);

/** The same block for every framework: written by hand where it has a script, else made from the HTML. */
export async function frameworks(slug: string): Promise<Record<Framework, string>> {
  const { html, js } = source('blocks', slug);
  const code = Object.entries(kinds).map(async ([kind, type]) => {
    const own = written[`./${kind}/${slug}.${type}`];
    if (js && !own) throw new Error(`${slug} has a script, but no ${kind} version.`);
    return [kind, own ?? (await make[kind as Framework](slug, html))];
  });
  return Object.fromEntries(await Promise.all(code)) as Record<Framework, string>;
}
