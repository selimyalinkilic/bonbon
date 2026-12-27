/**
 * Collects what the tool writes into a project: the blocks and templates of the docs for every
 * framework, their pictures and the versions of the packages. One source for the docs and the tool.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { format } from 'prettier';
import { parse as parseYaml } from 'yaml';

import { compose, mark, type Read } from '../../../apps/docs/src/blocks/compose.ts';
import { beside, kinds, make, type Framework } from '../../../apps/docs/src/blocks/frameworks.ts';
import { blockGroups } from '../../../apps/docs/src/blocks/index.ts';
import { templates } from '../../../apps/docs/src/templates/index.ts';
import core from 'bonbon-ui/custom-elements.json' with { type: 'json' };
import { themeInitScript } from 'bonbon-ui/theme-init';
import type { Item, Registry, Template } from '../src/registry.ts';

const here = resolve(import.meta.dirname, '..');
const root = resolve(here, '../..');
const docs = join(root, 'apps/docs');
const all = Object.keys(kinds) as Framework[];

const text = (file: string): string => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const read: Read = (kind, slug, type) =>
  text(join(docs, 'src', kind, `${slug}.${type}`)) ||
  (kind === 'templates' ? text(join(here, 'starter', `${slug}.${type}`)) : '');

const pascal = (name: string): string =>
  name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());

/** Where an element is imported from: `list` for a `bb-list-item`. */
const home = new Map<string, string>();
for (const { path, declarations = [] } of core.modules as unknown as {
  path: string;
  declarations?: { tagName?: string }[];
}[])
  for (const { tagName } of declarations) if (tagName) home.set(tagName, path.split('/').at(-2)!);

const elementsOf = (code: string): string[] =>
  [
    ...new Set(
      [...code.matchAll(/\bbb-[a-z-]+/g)].map(([tag]) => home.get(tag)).filter((x) => !!x),
    ),
  ].sort() as string[];

const demo = join(docs, 'public/demo');
const pictures = readdirSync(demo).filter((file) => file.endsWith('.svg'));
/** `/demo/shop-` with the rest put together by a script means every picture that begins so. */
const imagesOf = (code: string): string[] => {
  const names = [...code.matchAll(/\/demo\/([\w-]+(?:\.svg)?)/g)].map(([, name]) => name!);
  const found = pictures.filter((file) => names.some((name) => file.startsWith(name)));
  for (const name of names)
    if (!found.some((file) => file.startsWith(name))) throw new Error(`No picture /demo/${name}.`);
  return found;
};

const style = { singleQuote: true, printWidth: 100 } as const;

/** A template without a script is its blocks and some markup, for each framework made from the HTML. */
async function page(kind: Framework, slug: string): Promise<string> {
  const names = [...read('templates', slug, 'html').matchAll(mark)].map(([, , name]) => name!);
  const markup = read('templates', slug, 'html').replace(mark, '$1<block-$2></block-$2>');
  let code = await make[kind](slug, markup);
  for (const name of names)
    code = code.replace(
      new RegExp(`<block-${name}(?: /|></block-${name})>`),
      kind === 'angular' ? `<app-${name} />` : `<${pascal(name)} />`,
    );
  if (!names.length) return code;
  const file = kind === 'vue' || kind === 'svelte' ? `.${kind}` : '';
  const imports = names
    .map((name) =>
      file
        ? `import ${pascal(name)} from './blocks/${name}${file}';\n`
        : `import { ${pascal(name)} } from './blocks/${name}';\n`,
    )
    .join('');
  // After the last import; a script without one does not come up.
  const last = [...code.matchAll(/^ *(?:import|\}) .*;\n/gm)]
    .filter(([line]) => line.includes("'"))
    .at(-1)!;
  const at = last.index + last[0].length;
  const inside = kind === 'svelte' ? imports.replace(/^(?=.)/gm, '  ') : imports;
  code = `${code.slice(0, at)}\n${inside}${code.slice(at)}`;
  if (kind !== 'angular') return code;
  code = code.replace('imports: [', `imports: [${names.map(pascal).join(', ')}, `);
  return format(code, { ...style, parser: 'typescript', htmlWhitespaceSensitivity: 'ignore' });
}

const blocks: Record<string, Item> = {};
for (const { slug, title, what } of blockGroups.flatMap(({ items }) => items)) {
  const { html, css, js } = compose(read, 'blocks', slug);
  const code = {} as Record<Framework, string>;
  for (const kind of all) {
    const own = text(join(docs, 'src/blocks', kind, `${slug}.${kinds[kind]}`));
    if (js && !own) throw new Error(`${slug} has a script, but no ${kind} version.`);
    code[kind] = own || (await make[kind](slug, html));
  }
  const every = html + js + Object.values(code).join('');
  blocks[slug] = {
    title,
    what,
    html,
    css,
    js,
    code,
    elements: elementsOf(html + js),
    images: imagesOf(every),
    icons: /<bb-icon\b|\bicon=/.test(html + js),
  };
}

const pages: Record<string, Template> = {};
const starter = { slug: 'blank', title: 'Blank', what: 'One card on an empty page.' };
for (const { slug, title, what } of [starter, ...templates]) {
  const { html, css, js, parts } = compose(read, 'templates', slug);
  const code: Template['code'] = {};
  for (const kind of all) {
    const own = text(join(docs, 'src/templates', kind, `${slug}.${kinds[kind]}`));
    if (own) code[kind] = beside(own);
    else if (!js || parts.length > 0) {
      // One with a script of its own waits for somebody to write it for the framework.
      if (!read('templates', slug, 'js')) code[kind] = await page(kind, slug);
    }
  }
  pages[slug] = {
    title,
    what,
    html,
    css,
    js,
    code,
    ownCss: read('templates', slug, 'css'),
    parts,
    elements: elementsOf(html + js),
    images: imagesOf(html + js),
    icons: true,
  };
}

interface Manifest {
  version: string;
  devDependencies: Record<string, string>;
}
const own = JSON.parse(text(join(here, 'package.json'))) as Manifest;
const { catalog } = parseYaml(text(join(root, 'pnpm-workspace.yaml'))) as {
  catalog: Record<string, string>;
};
const versions = Object.fromEntries(
  Object.entries(own.devDependencies).map(([name, range]) => [
    name,
    // All packages of bonbonUI have the same version.
    range === 'workspace:*' ? `^${own.version}` : range === 'catalog:' ? catalog[name]! : range,
  ]),
);

const used = new Set([...Object.values(blocks), ...Object.values(pages)].flatMap((x) => x.images));
const registry: Registry = {
  versions,
  themeInit: themeInitScript,
  blocks,
  templates: pages,
  images: Object.fromEntries([...used].sort().map((name) => [name, text(join(demo, name))])),
};
mkdirSync(join(here, 'dist'), { recursive: true });
writeFileSync(join(here, 'dist/registry.json'), `${JSON.stringify(registry)}\n`);
console.log(
  `registry: ${Object.keys(blocks).length} blocks, ${Object.keys(pages).length} templates, ${used.size} pictures`,
);
