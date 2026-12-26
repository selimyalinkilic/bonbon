/**
 * Finds attributes in the HTML of the site that an element does not have, or that do not take the
 * value. The browser says nothing about them: a group stays without its name, for example.
 */
import { globSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const packages = join(import.meta.dirname, '../../../packages');
const native = new Set('class id slot hidden style tabindex role lang dir title inert'.split(' '));

interface Manifest {
  modules: {
    declarations?: {
      tagName?: string;
      attributes?: { name: string; type?: { text: string } }[];
    }[];
  }[];
}

export function unknownAttributes(src: string): string[] {
  const known = new Map<string, Map<string, string>>();
  for (const file of globSync(join(packages, '*/dist/custom-elements.json')))
    for (const { declarations = [] } of (JSON.parse(readFileSync(file, 'utf8')) as Manifest)
      .modules)
      for (const { tagName, attributes = [] } of declarations)
        if (tagName)
          known.set(tagName, new Map(attributes.map((one) => [one.name, one.type?.text ?? ''])));

  const files = globSync(
    [
      '{blocks,templates,themes}/*.html',
      'content/docs/**/*.mdx',
      'demos/*',
      'components/*.astro',
    ].map((one) => join(src, one)),
  );
  const wrong: string[] = [];
  for (const file of files) {
    const say = (text: string) => wrong.push(`${relative(src, file)}: ${text}`);
    const tags = readFileSync(file, 'utf8').matchAll(
      /<(bb-[\w-]+)((?:\s+[\w:@.-]+(?:="[^"]*"|='[^']*'|=\{[^}]*\})?)*)\s*\/?>/g,
    );
    for (const [, tag = '', rest = ''] of tags) {
      const attributes = known.get(tag);
      if (!attributes) {
        say(`<${tag}> is not known`);
        continue;
      }
      // Values in braces or single quotes are code or JSON.
      const plain = rest.replace(/='[^']*'|=\{[^}]*\}/g, '');
      for (const [, name = '', value = ''] of plain.matchAll(/([\w:@.-]+)(?:="([^"]*)")?/g)) {
        if (native.has(name) || /^(?:data-|aria-|on|set:|client:|[@.:])/.test(name)) continue;
        const type = attributes.get(name);
        if (type === undefined) say(`<${tag}> has no "${name}"`);
        else if (
          value &&
          /^\|?\s*(?:'[^']*'\s*\|?\s*)+$/.test(type) &&
          !type.includes(`'${value}'`)
        )
          say(`<${tag} ${name}="${value}"> is none of ${type}`);
      }
    }
  }
  return wrong;
}
