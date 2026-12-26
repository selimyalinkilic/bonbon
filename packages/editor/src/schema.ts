/**
 * What a text may hold. It is the whole defense against foreign markup: the editor, the clipboard,
 * the viewer and `parseContent()` on a server all go through it. No DOM, no Lit.
 */
import { Schema, type Node } from 'prosemirror-model';

/** The JSON of a text, as `bb-editor` gives it and `bb-rich-text` shows it. */
export interface Content {
  type: 'doc';
  content?: unknown[];
}

/** Web, mail and phone addresses, and places on the same site. `javascript:` and `data:` are none. */
export function isSafeHref(href: unknown): href is string {
  // Browsers drop line breaks and tabs inside an address, so `java\nscript:` would be one.
  return (
    typeof href === 'string' &&
    !/[\s\p{Cc}]/u.test(href) &&
    /^(?:https?:\/\/|mailto:|tel:|\/(?![/\\])|#)/i.test(href)
  );
}

const check = (ok: (value: unknown) => boolean) => (value: unknown) => {
  if (!ok(value)) throw new RangeError(`Not allowed: ${String(value)}`);
};

/** Google Docs wraps everything in a `b` that is not bold. */
const isBold = (el: HTMLElement) =>
  /font-weight:\s*(?:normal|[1-5]00)/.test(el.getAttribute('style') ?? '') ? false : null;

export const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: {
      content: 'inline*',
      group: 'block',
      parseDOM: [{ tag: 'p' }],
      toDOM: () => ['p', 0],
    },
    heading: {
      attrs: { level: { default: 2, validate: check((level) => level === 2 || level === 3) } },
      content: 'inline*',
      group: 'block',
      defining: true,
      // The page has the only h1.
      parseDOM: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((tag, i) => ({
        tag,
        attrs: { level: i < 2 ? 2 : 3 },
      })),
      toDOM: (node) => [node.attrs['level'] === 3 ? 'h3' : 'h2', 0],
    },
    blockquote: {
      content: 'block+',
      group: 'block',
      defining: true,
      parseDOM: [{ tag: 'blockquote' }],
      toDOM: () => ['blockquote', 0],
    },
    code_block: {
      content: 'text*',
      marks: '',
      group: 'block',
      code: true,
      defining: true,
      parseDOM: [{ tag: 'pre', preserveWhitespace: 'full' }],
      toDOM: () => ['pre', ['code', 0]],
    },
    horizontal_rule: { group: 'block', parseDOM: [{ tag: 'hr' }], toDOM: () => ['hr'] },
    bullet_list: {
      content: 'list_item+',
      group: 'block',
      parseDOM: [{ tag: 'ul' }],
      toDOM: () => ['ul', 0],
    },
    ordered_list: {
      content: 'list_item+',
      group: 'block',
      parseDOM: [{ tag: 'ol' }],
      toDOM: () => ['ol', 0],
    },
    list_item: {
      content: 'paragraph block*',
      defining: true,
      parseDOM: [{ tag: 'li' }],
      toDOM: () => ['li', 0],
    },
    text: { group: 'inline' },
    hard_break: {
      inline: true,
      group: 'inline',
      selectable: false,
      parseDOM: [{ tag: 'br' }],
      toDOM: () => ['br'],
    },
  },
  marks: {
    link: {
      attrs: { href: { validate: check(isSafeHref) } },
      inclusive: false,
      parseDOM: [
        {
          tag: 'a[href]',
          getAttrs: (el) => {
            const href = el.getAttribute('href');
            return isSafeHref(href) ? { href } : false;
          },
        },
      ],
      toDOM: (mark) => ['a', { href: mark.attrs['href'] as string, rel: 'noopener nofollow' }, 0],
    },
    strong: {
      parseDOM: [{ tag: 'strong' }, { tag: 'b', getAttrs: isBold }],
      toDOM: () => ['strong', 0],
    },
    em: { parseDOM: [{ tag: 'em' }, { tag: 'i' }], toDOM: () => ['em', 0] },
    underline: { parseDOM: [{ tag: 'u' }], toDOM: () => ['u', 0] },
    strike: { parseDOM: [{ tag: 's' }, { tag: 'del' }], toDOM: () => ['s', 0] },
    code: { parseDOM: [{ tag: 'code' }], toDOM: () => ['code', 0] },
  },
});

/** The document in a value, or `undefined` when it is none or holds something that is not allowed. */
export function read(value: unknown): Node | undefined {
  try {
    const doc = schema.nodeFromJSON(typeof value === 'string' ? JSON.parse(value) : value);
    doc.check();
    return doc.type === schema.nodes['doc'] ? doc : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Checks a text that came from outside, for example in a request, and gives back only what the
 * schema knows; `undefined` when something in it is not allowed.
 */
export function parseContent(value: unknown): Content | undefined {
  return read(value)?.toJSON() as Content | undefined;
}

/** No text and nothing that shows without text. */
export function isEmpty(doc: Node): boolean {
  const only = doc.childCount === 1 ? doc.firstChild : null;
  return !!only && only.type === schema.nodes['paragraph'] && only.content.size === 0;
}
