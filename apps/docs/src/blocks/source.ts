/** The code of a block or a template, as the pages show it. */
import { compose, type Composed, type Kind } from './compose.ts';
import { kinds, make, type Framework } from './frameworks.ts';
import { blockGroups, type Block } from './index.ts';
import { templates } from '../templates/index.ts';

export type { Kind };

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

const all: Record<Kind, Block[]> = {
  blocks: blockGroups.flatMap(({ items }) => items),
  templates,
  // Shown by the theme builder only.
  themes: [{ slug: 'elements', title: 'Elements', what: 'A bit of everything.' }],
};
export const itemsOf = (kind: Kind): Block[] => all[kind];

export type Source = Block & Composed;

export function source(kind: Kind, slug: string): Source {
  const item = itemsOf(kind).find((one) => one.slug === slug);
  if (!item || !read(kind, slug, 'html'))
    throw new Error(`Nothing called "${slug}" in src/${kind}.`);
  return { ...item, ...compose(read, kind, slug) };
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
