/** Turns the code of the registry into files of a project. */
import type { Framework, Item, Kit } from './registry.js';

export const extension: Record<Kit, string> = {
  react: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
  angular: 'ts',
  solid: 'tsx',
};

/** `sign-in` as `SignIn`. */
export const pascal = (name: string): string =>
  name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());

/** Where the code after the imports begins. */
function afterImports(code: string): number {
  let at = 0;
  for (const match of code.matchAll(/^ *import\s(?:[^;']*from\s)?'[^']+';\n/gm))
    at = match.index + match[0].length;
  return at;
}

/** The component with its stylesheet, which lies beside it. */
export function withCss(kind: Kit, slug: string, code: string): string {
  const css = `./${slug}.css`;
  if (kind === 'vue') return `${code.trimEnd()}\n\n<style src="${css}"></style>\n`;
  if (kind === 'angular')
    return code
      .replace(
        /import \{([^}]*)\} from '@angular\/core';/,
        (_, names: string) =>
          `import { ${[...names.split(',').map((name) => name.trim()), 'ViewEncapsulation'].filter(Boolean).join(', ')} } from '@angular/core';`,
      )
      .replace(
        /^( *)(selector: '[^']+',)\n/m,
        `$1$2\n$1styleUrl: '${css}',\n$1// The classes are for the elements in it as well.\n$1encapsulation: ViewEncapsulation.None,\n`,
      );
  // After the other imports: what the page says wins over what its blocks say.
  if (kind === 'svelte' && !code.startsWith('<script'))
    return `<script lang="ts">\n  import '${css}';\n</script>\n\n${code}`;
  const at = afterImports(code);
  const line = `${kind === 'svelte' ? '  ' : ''}import '${css}';\n`;
  return at ? `${code.slice(0, at)}${line}${code.slice(at)}` : `${line}\n${code}`;
}

/** The imports for a page without a framework: the elements it uses and nothing else. */
export function elementImports(item: Item): string {
  return [
    ...item.elements.map((name) => `import 'bonbon-ui/${name}';\n`),
    ...(item.icons ? [`import 'bonbon-ui/icon/lazy';\n`] : []),
  ].join('');
}

/** `toast` from its own path: the whole library would come with it otherwise. */
export const ownPaths = (js: string): string =>
  js.replace(/import \{ toast \} from 'bonbon-ui';/, `import { toast } from 'bonbon-ui/toast';`);

const wrapper = /^@bonbon-ui\/(?:react|vue|svelte|angular|solid)$/;

/** The packages code imports from. */
export function packagesOf(code: string): string[] {
  const found = new Set<string>();
  for (const [, path] of code.matchAll(
    /(?:^import\s|\sfrom\s|@import\s)['"]([^'"./][^'"]*)['"]/gm,
  )) {
    const parts = path!.split('/');
    const name = parts.slice(0, path!.startsWith('@') ? 2 : 1).join('/');
    found.add(name);
    // `@bonbon-ui/react/charts` is a cover for `@bonbon-ui/charts`.
    if (wrapper.test(name) && parts[2]) found.add(`@bonbon-ui/${parts[2]}`);
  }
  return [...found].sort();
}

/** The files of a block, by their names. */
export function blockFiles(kind: Framework, slug: string, item: Item): Record<string, string> {
  if (kind === 'html')
    return {
      [`${slug}.html`]: item.html,
      [`${slug}.css`]: item.css,
      [`${slug}.js`]: `import './${slug}.css';\n${elementImports(item)}${item.js ? `\n${ownPaths(item.js).trim()}\n` : ''}`,
    };
  return {
    [`${slug}.${extension[kind]}`]: withCss(kind, slug, item.code[kind]!),
    [`${slug}.css`]: item.css,
  };
}
