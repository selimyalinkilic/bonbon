/**
 * The code of a block for React and Vue. A block without a script is the same markup in another
 * notation, so it is made here from the HTML; one with a script is written by hand in `react/` and
 * `vue/`, in the way of that framework. `tests/e2e/blocks-frameworks.spec.ts` runs all of them.
 */
import { format } from 'prettier';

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

const known = new Map<string, Map<string, Attribute>>();
for (const { declarations = [] } of core.modules as unknown as {
  declarations?: { tagName?: string; attributes?: Attribute[] }[];
}[])
  for (const { tagName, attributes = [] } of declarations)
    if (tagName) known.set(tagName, new Map(attributes.map((one) => [one.name, one])));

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

const pascal = (name: string): string =>
  name.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());

const native: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  autocomplete: 'autoComplete',
};

function write(kind: 'react' | 'vue', used: Set<string>) {
  const one = (node: Element | string): string => {
    if (typeof node === 'string') return kind === 'react' && node === ' ' ? "{' '}" : node;
    const own = known.get(node.tag);
    const name = own ? (kind === 'react' ? pascal(node.tag.slice(3)) : pascal(node.tag)) : node.tag;
    if (node.tag.startsWith('bb-') && !own) throw new Error(`<${node.tag}> is not known`);
    if (own) used.add(name);
    const attributes = node.attributes.map(([key, value]) => {
      const property = own?.get(key);
      // Without the words a property can be: 'number' is one of the types of an input.
      const type = (property?.type?.text ?? '').replace(/'[^']*'/g, '');
      if (value === undefined) return key;
      const number = /\bnumber\b/.test(type) && !/string/.test(type) && value !== '';
      if (kind === 'vue') return number ? `:${key}="${value}"` : `${key}="${value}"`;
      if (!own && (key === 'tabindex' || key === 'colspan'))
        return `${key === 'tabindex' ? 'tabIndex' : 'colSpan'}={${value}}`;
      const prop = property ? (property.fieldName ?? key) : (native[key] ?? key);
      return number ? `${prop}={${value}}` : `${prop}="${value}"`;
    });
    const head = [name, ...attributes].join(' ');
    const inner = node.children.map(one).join('');
    return inner ? `<${head}>${inner}</${name}>` : `<${head} />`;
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
