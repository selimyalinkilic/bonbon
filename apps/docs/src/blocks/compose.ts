/**
 * Puts a page together. A template names the blocks it is made of with `<!-- block: hero -->`; their
 * HTML, CSS and JavaScript are put in, so that nothing is written twice. The docs use it, and the
 * setup tool in `packages/create`.
 */
export type Kind = 'blocks' | 'templates' | 'themes';
/** The text of a file, or nothing when there is none. */
export type Read = (kind: Kind, slug: string, type: string) => string;

export interface Composed {
  html: string;
  css: string;
  js: string;
  /** The blocks inside, in their order. */
  parts: string[];
}

export const mark = /^( *)<!-- block: ([\w-]+) -->$/gm;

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

export function compose(read: Read, kind: Kind, slug: string): Composed {
  const own = read(kind, slug, 'html');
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
  return { html, css: code('css').filter(Boolean).join('\n'), js: join(code('js')), parts };
}
