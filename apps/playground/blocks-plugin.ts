/**
 * The code of the blocks for the frameworks, as the docs show it, for `pages/blocks.html`. Code that
 * is made from the HTML has no file: its path is answered here. Svelte and Solid have Vite plugins
 * of their own; Vue and Angular are compiled here.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

import { compileScript, parse } from 'vue/compiler-sfc';
import type { Plugin } from 'vite';

import { kinds, make, type Framework } from '../docs/src/blocks/frameworks.ts';
import { compileAngular } from './blocks-angular.ts';

const VIRTUAL = 'virtual:bb-blocks';
const RESOLVED = `\0${VIRTUAL}`;

export function blocksPlugin(folder: string): Plugin {
  const slugs = readdirSync(folder)
    .filter((file) => file.endsWith('.html'))
    .map((file) => file.slice(0, -5));
  const fileOf = (kind: Framework, slug: string): string =>
    join(folder, kind, `${slug}.${kinds[kind]}`);
  const kindOf = (id: string): Framework | undefined => {
    const kind = basename(dirname(id)) as Framework;
    const ours = dirname(dirname(id)) === folder && id.endsWith(`.${kinds[kind]}`);
    return ours ? kind : undefined;
  };
  const code = async (kind: Framework, slug: string): Promise<string> => {
    const file = fileOf(kind, slug);
    if (existsSync(file)) return readFileSync(file, 'utf8');
    return make[kind](slug, readFileSync(join(folder, `${slug}.html`), 'utf8'));
  };
  // One program for all of them: Angular checks the types in the templates, which takes a while.
  let angular: Promise<Map<string, string>> | undefined;
  const readAngular = async (): Promise<Map<string, string>> => {
    const files = slugs.map(async (slug) => {
      const file = fileOf('angular', slug);
      return [file, await code('angular', slug)] as const;
    });
    return compileAngular(new Map(await Promise.all(files)));
  };
  return {
    name: 'bb-playground-blocks',
    enforce: 'pre',
    buildStart() {
      angular = undefined;
    },
    resolveId: (id) => (id === VIRTUAL ? RESOLVED : kindOf(id) ? id : undefined),
    async load(id) {
      if (id === RESOLVED) {
        const lists = (Object.keys(kinds) as Framework[]).map((kind) => {
          const lines = slugs.map(
            (slug) =>
              `${JSON.stringify(slug)}: () => import(${JSON.stringify(fileOf(kind, slug))})`,
          );
          return `export const ${kind} = { ${lines.join(',\n')} };`;
        });
        return lists.join('\n');
      }
      const kind = kindOf(id);
      if (!kind) return undefined;
      if (kind === 'angular') return (await (angular ??= readAngular())).get(id);
      const text = await code(kind, basename(id).replace(/\.\w+$/, ''));
      if (kind === 'react') return { code: text, moduleType: 'tsx' };
      if (kind !== 'vue') return text;
      const { descriptor, errors } = parse(text, { filename: id });
      if (errors.length > 0) throw errors[0]!;
      if (!descriptor.scriptSetup)
        descriptor.scriptSetup = parse('<script setup lang="ts"></script>').descriptor.scriptSetup;
      const { content } = compileScript(descriptor, { id: basename(id), inlineTemplate: true });
      return { code: content, moduleType: 'ts' };
    },
  };
}
