/**
 * The React and Vue code of the blocks, as the docs show it, for `pages/blocks.html`. Code that is
 * made from the HTML has no file: its path is answered here.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

import { compileScript, parse } from 'vue/compiler-sfc';
import type { Plugin } from 'vite';

import { toReact, toVue } from '../docs/src/blocks/frameworks.ts';

const VIRTUAL = 'virtual:bb-blocks';
const RESOLVED = `\0${VIRTUAL}`;

export function blocksPlugin(folder: string): Plugin {
  const kinds = { react: 'tsx', vue: 'vue' } as const;
  const slugs = readdirSync(folder)
    .filter((file) => file.endsWith('.html'))
    .map((file) => file.slice(0, -5));
  const code = async (file: string): Promise<string> => {
    if (existsSync(file)) return readFileSync(file, 'utf8');
    const slug = basename(file).replace(/\.\w+$/, '');
    const html = readFileSync(join(folder, `${slug}.html`), 'utf8');
    return file.endsWith('.vue') ? toVue(html) : toReact(slug, html);
  };
  const ours = (id: string): boolean =>
    dirname(dirname(id)) === folder && /\/(?:react|vue)\/[\w-]+\.(?:tsx|vue)$/.test(id);
  return {
    name: 'bb-playground-blocks',
    enforce: 'pre',
    resolveId: (id) => (id === VIRTUAL ? RESOLVED : ours(id) ? id : undefined),
    async load(id) {
      if (id === RESOLVED) {
        const lists = Object.entries(kinds).map(([kind, type]) => {
          const lines = slugs.map((slug) => {
            const file = JSON.stringify(join(folder, kind, `${slug}.${type}`));
            return `${JSON.stringify(slug)}: () => import(${file})`;
          });
          return `export const ${kind} = { ${lines.join(',\n')} };`;
        });
        return lists.join('\n');
      }
      if (!ours(id)) return undefined;
      const text = await code(id);
      if (!id.endsWith('.vue')) return { code: text, moduleType: 'tsx' };
      const { descriptor, errors } = parse(text, { filename: id });
      if (errors.length > 0) throw errors[0]!;
      if (!descriptor.scriptSetup)
        descriptor.scriptSetup = parse('<script setup lang="ts"></script>').descriptor.scriptSetup;
      const { content } = compileScript(descriptor, { id: basename(id), inlineTemplate: true });
      return { code: content, moduleType: 'ts' };
    },
  };
}
