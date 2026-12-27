/**
 * The code of a block for React, Vue, Svelte, Angular and Solid. A block without a script is the same markup in another
 * notation, so it is made here from the HTML; one with a script is written by hand in the
 * folder of each framework, in its own way. `tests/e2e/blocks-frameworks.spec.ts` runs all of them.
 */
import { format, type Plugin } from 'prettier';
import * as svelte from 'prettier-plugin-svelte';

import core from 'bonbon-ui/custom-elements.json' with { type: 'json' };

interface Attribute {
  name: string;
  fieldName?: string;
  type?: { text: string };
}
interface Element {
  tag: string;
  attributes: [string, string | undefined][];
  children: (Element | string)[];
}

/** How the code of a framework is named: the folder and the type of its files. */
export const kinds = {
  react: 'tsx',
  vue: 'vue',
  svelte: 'svelte',
  angular: 'ts',
  solid: 'tsx',
} as const;
export type Framework = keyof typeof kinds;

/** A template finds its blocks in the folder beside it, as the setup tool writes them. */
export const beside = (code: string): string =>
  code.replace(/(['"])\.\.\/\.\.\/blocks\/\w+\//g, '$1./blocks/');

const known = new Map<string, Map<string, Attribute>>();
/** Where an element is imported from: `bonbon-ui/list` for a `bb-list-item`. */
const home = new Map<string, string>();
for (const { path, declarations = [] } of core.modules as unknown as {
  path: string;
  declarations?: { tagName?: string; attributes?: Attribute[] }[];
}[])
  for (const { tagName, attributes = [] } of declarations)
    if (tagName) {
      known.set(tagName, new Map(attributes.map((one) => [one.name, one])));
      home.set(tagName, `bonbon-ui/${path.split('/').at(-2)}`);
    }

const alone = new Set(['img', 'input', 'br', 'hr']);

/** Reads our own files: well formed, without comments and without text that looks like a tag. */
export function parse(html: string): (Element | string)[] {
  const root: Element = { tag: '', attributes: [], children: [] };
  const open = [root];
  const token =
    /<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[\w-]+(?:=(?:"[^"]*"|'[^']*'))?)*)\s*\/?>|([^<]+)/g;
  for (const [all, end, start, rest = '', text] of html.trim().matchAll(token)) {
    const parent = open.at(-1)!;
    if (text !== undefined)
      parent.children.push(text.replace(/\s+/g, ' ') + (/^\s*\n\s*$/.test(text) ? '\n' : ''));
    else if (end !== undefined) {
      if (open.pop()?.tag !== end) throw new Error(`</${end}> closes nothing`);
    } else {
      const attributes = [...rest.matchAll(/([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'))?/g)].map(
        ([, name, a, b]): [string, string | undefined] => [name!, a ?? b],
      );
      const element: Element = { tag: start!, attributes, children: [] };
      parent.children.push(element);
      if (!alone.has(start!) && !all.endsWith('/>')) open.push(element);
    }
  }
  if (open.length > 1) throw new Error(`<${open.at(-1)!.tag}> stays open`);
  return tidy(root.children);
}

/** Line breaks between tags mean nothing; beside a text they are a space. */
function tidy(children: (Element | string)[]): (Element | string)[] {
  const words = children.some((one) => typeof one === 'string' && one.trim());
  return children.flatMap((one, i) => {
    if (typeof one !== 'string') return { ...one, children: tidy(one.children) };
    if (one.trim()) {
      let text = one;
      if (i === 0) text = text.trimStart();
      if (i === children.length - 1) text = text.trimEnd();
      return text;
    }
    return one.endsWith('\n') && !words ? [] : i === 0 || i === children.length - 1 ? [] : ' ';
  });
}

const camel = (name: string): string =>
  name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
const pascal = (name: string): string =>
  name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());

const native: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  autocomplete: 'autoComplete',
};

/** Every element on a line of its own, for the formatter of Svelte. */
const lines = (parts: string[]): string =>
  parts.reduce(
    (all, part) => all + (/>$/.test(all) && part.startsWith('<') ? '\n' : '') + part,
    '',
  );

function write(kind: Framework, used: Set<string>) {
  const jsx = kind === 'react' || kind === 'solid';
  const nameOf = (tag: string): string => {
    if (!known.has(tag)) return tag;
    if (kind === 'vue') return pascal(tag);
    return kind === 'react' || kind === 'svelte' ? pascal(tag.slice(3)) : tag;
  };
  const attribute = (tag: string, key: string, value: string | undefined): string => {
    const own = known.get(tag);
    const property = own?.get(key);
    const field = property ? (property.fieldName ?? camel(key)) : key;
    // Without the words a property can be: 'number' is one of the types of an input.
    const type = (property?.type?.text ?? '').replace(/'[^']*'/g, '');
    const number = /\bnumber\b/.test(type) && !/string/.test(type) && value !== '';
    if (kind === 'angular' && property && (value === undefined || number))
      return `[${field}]="${value ?? true}"`;
    if (value === undefined) return key;
    if (kind === 'vue') return number ? `:${key}="${value}"` : `${key}="${value}"`;
    if (jsx && !own && (key === 'tabindex' || key === 'colspan')) {
      const name = key === 'tabindex' ? 'tabIndex' : 'colSpan';
      return `${kind === 'react' ? name : key}={${value}}`;
    }
    const prop =
      kind === 'solid' ? key : property ? field : kind === 'react' ? (native[key] ?? key) : key;
    return number ? `${prop}={${value}}` : `${prop}="${value}"`;
  };
  const text = (words: string): string => {
    if (jsx) return words === ' ' ? "{' '}" : words;
    if (kind !== 'angular') return words;
    // Angular reads an @ as the start of its own words, and drops a space between two elements.
    return words === ' ' ? '&ngsp;' : words.replaceAll('@', '&#64;');
  };
  const one = (node: Element | string): string => {
    if (typeof node === 'string') return text(node);
    const own = known.has(node.tag);
    const name = nameOf(node.tag);
    if (node.tag.startsWith('bb-') && !own) throw new Error(`<${node.tag}> is not known`);
    if (own) used.add(kind === 'angular' ? pascal(node.tag) : kind === 'solid' ? node.tag : name);
    const attributes = node.attributes.map(([key, value]) => attribute(node.tag, key, value));
    const head = [name, ...attributes].join(' ');
    const parts = node.children.map(one);
    let inner = kind === 'svelte' ? lines(parts) : parts.join('');
    // Svelte takes an element with a slot out of the content of a component, but not out of a
    // snippet: there it arrives where it belongs, as in HTML.
    const slotted = node.children.some(
      (child) => typeof child !== 'string' && child.attributes.some(([key]) => key === 'slot'),
    );
    if (kind === 'svelte' && own && slotted)
      inner = `\n{#snippet children()}\n${inner}\n{/snippet}\n`;
    // Something that scrolls has to take the focus; Svelte warns about that.
    const scrolls = kind === 'svelte' && attributes.includes('tabindex="0"');
    const before = scrolls ? '<!-- svelte-ignore a11y_no_noninteractive_tabindex -->\n' : '';
    if (inner) return `${before}<${head}>${inner}</${name}>`;
    return (kind === 'angular' || kind === 'svelte') && !own && !alone.has(node.tag)
      ? `<${head}></${name}>`
      : `<${head} />`;
  };
  return one;
}

const style = { singleQuote: true, printWidth: 100 } as const;

export async function toReact(slug: string, html: string): Promise<string> {
  const used = new Set<string>();
  const nodes = parse(html).map(write('react', used));
  const markup = nodes.length > 1 ? `<>${nodes.join('')}</>` : nodes[0];
  const imports = used.size
    ? `import { ${[...used].sort().join(', ')} } from '@bonbon-ui/react';\n\n`
    : '';
  return format(`${imports}export function ${pascal(slug)}() {\n  return (${markup});\n}`, {
    ...style,
    parser: 'babel-ts',
  });
}

export async function toVue(html: string): Promise<string> {
  const used = new Set<string>();
  const markup = parse(html).map(write('vue', used)).join('');
  const script = used.size
    ? `<script setup lang="ts">\nimport { ${[...used].sort().join(', ')} } from '@bonbon-ui/vue';\n</script>\n\n`
    : '';
  return format(`${script}<template>${markup}</template>\n`, {
    ...style,
    parser: 'vue',
    htmlWhitespaceSensitivity: 'ignore',
  });
}

export async function toSvelte(html: string): Promise<string> {
  const used = new Set<string>();
  const markup = lines(parse(html).map(write('svelte', used)));
  const script = used.size
    ? `<script lang="ts">\nimport { ${[...used].sort().join(', ')} } from '@bonbon-ui/svelte';\n</script>\n\n`
    : '';
  return format(`${script}${markup}\n`, {
    ...style,
    parser: 'svelte',
    plugins: [svelte as Plugin],
    htmlWhitespaceSensitivity: 'ignore',
  });
}

export async function toAngular(slug: string, html: string): Promise<string> {
  const used = new Set<string>();
  const markup = parse(html).map(write('angular', used)).join('');
  const names = [...used].sort().join(', ');
  const imports = names ? `import { ${names} } from '@bonbon-ui/angular';\n` : '';
  return format(
    `import { Component } from '@angular/core';\n${imports}
@Component({
  selector: 'app-${slug}',
  ${names && `imports: [${names}],`}
  template: \`${markup}\`,
})
export class ${pascal(slug)} {}
`,
    { ...style, parser: 'typescript', htmlWhitespaceSensitivity: 'ignore' },
  );
}

export async function toSolid(slug: string, html: string): Promise<string> {
  const used = new Set<string>();
  const nodes = parse(html).map(write('solid', used));
  const markup = nodes.length > 1 ? `<>${nodes.join('')}</>` : nodes[0];
  const modules = [...new Set([...used].map((tag) => home.get(tag)!))].sort();
  const imports = ['@bonbon-ui/solid', ...modules].map((from) => `import '${from}';\n`).join('');
  return format(
    `${used.size ? `${imports}\n` : ''}export function ${pascal(slug)}() {\n  return (${markup});\n}`,
    { ...style, parser: 'babel-ts' },
  );
}

/** The code of a block without a script. */
export const make: Record<Framework, (slug: string, html: string) => Promise<string>> = {
  react: toReact,
  vue: (_, html) => toVue(html),
  svelte: (_, html) => toSvelte(html),
  angular: toAngular,
  solid: toSolid,
};
