/** Generated gate pages: a tag rendered with its enum variants, with tokens and the CDN bundle. */
import type { Cem } from './cem-to-html-validate.ts';

export interface PageOptions {
  tag: string;
  dir?: 'ltr' | 'rtl';
  theme?: 'light' | 'dark';
  /** Number of repeated instances stacked in a long form (focus-not-obscured). */
  repeat?: number;
}

export interface Variant {
  label: string;
  attrs: string;
}

/** Quoted string members of a union type text. */
function enumValues(typeText: string | undefined): string[] {
  if (!typeText) return [];
  const members = typeText.split('|').map((m) => m.trim());
  if (members.some((m) => !/^['"].*['"]$|^null$|^undefined$/.test(m))) return [];
  return members.filter((m) => /^['"]/.test(m)).map((m) => m.slice(1, -1));
}

/** Default plus one variant per enum value (first enum attribute that has values per tag). */
export function variantsFor(cem: Cem, tag: string): Variant[] {
  const variants: Variant[] = [{ label: 'default', attrs: '' }];
  for (const mod of cem.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      if (decl.tagName !== tag) continue;
      for (const attr of decl.attributes ?? []) {
        for (const value of enumValues(attr.type?.text)) {
          variants.push({ label: `${attr.name}=${value}`, attrs: ` ${attr.name}="${value}"` });
        }
      }
    }
  }
  return variants;
}

export function tagsOf(cem: Cem): string[] {
  const tags: string[] = [];
  for (const mod of cem.modules ?? []) {
    for (const decl of mod.declarations ?? []) if (decl.tagName) tags.push(decl.tagName);
  }
  return tags;
}

export function renderGatePage(cem: Cem, options: PageOptions): string {
  const { tag, dir = 'ltr', theme = 'light', repeat = 0 } = options;
  const variants = variantsFor(cem, tag);
  const cells = variants
    .map((v) => `<p class="cell"><${tag}${v.attrs}>Label</${tag}></p>`)
    .join('\n      ');
  const long = Array.from(
    { length: repeat },
    (_, i) => `<p class="cell"><${tag}>Item ${i + 1}</${tag}></p>`,
  ).join('\n      ');
  return `<!doctype html>
<html lang="en" dir="${dir}" data-theme="${theme}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${tag} standards page</title>
    <link rel="stylesheet" href="/tokens/tokens.css" />
    <link rel="stylesheet" href="/tokens/themes.css" />
    <link rel="stylesheet" href="/dist/styles/motion.css" />
    <link rel="stylesheet" href="/gate.css" />
    <script type="module" src="/dist/cdn/bonbon.js"></script>
  </head>
  <body>
    <main>
      ${cells}
      ${long}
    </main>
  </body>
</html>
`;
}

export const GATE_CSS = `body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; background: var(--bb-surface, Canvas); color: var(--bb-ink, CanvasText); }
.cell { margin: 0 0 12px; }
`;
