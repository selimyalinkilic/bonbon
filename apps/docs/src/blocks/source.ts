/**
 * The code of a block or a template. A template names the blocks it is made of with
 * `<!-- block: hero -->`; their HTML, CSS and JavaScript are put in, so that nothing is written twice.
 */
import { blockGroups, type Block } from './index.ts';
import { templates } from '../templates/index.ts';

export type Kind = 'blocks' | 'templates';

const files = import.meta.glob<string>(['./*.{html,css,js}', '../templates/*.{html,css,js}'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const read = (kind: Kind, slug: string, type: string): string =>
  files[`${kind === 'blocks' ? '.' : '../templates'}/${slug}.${type}`] ?? '';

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

export const itemsOf = (kind: Kind): Block[] =>
  kind === 'blocks' ? blockGroups.flatMap(({ items }) => items) : templates;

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
  const all = (type: string) => [
    ...parts.map((name) => read('blocks', name, type)),
    read(kind, slug, type),
  ];
  return { ...item, html, css: all('css').filter(Boolean).join('\n'), js: join(all('js')), parts };
}
