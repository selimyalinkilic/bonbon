import juice from 'juice';
import type { Template } from './template.js';
import type { Locale } from './tokens.js';

export interface RenderOptions {
  locale: Locale;
  /** Only `auto` exists: light inline values plus embedded dark rules. */
  theme?: 'auto';
}

export interface RenderResult {
  html: string;
  text: string;
  warnings: string[];
}

/** Soft budget per template (plan 11.8). The hard limit is 102 KB. */
export const SIZE_BUDGET = 60 * 1024;
export const SIZE_HARD_LIMIT = 102 * 1024;

function inline(source: string): string {
  return juice(source, {
    removeStyleTags: true,
    preserveMediaQueries: true,
    preserveImportant: true,
    preserveFontFaces: true,
    applyWidthAttributes: true,
    applyAttributesTableElements: true,
    insertPreservedExtraCss: false,
  });
}

/** Conservative whitespace pass: trims indentation and blank lines only. Attribute quotes stay. */
function minify(source: string): string {
  return `${source
    .replace(/(<\/(?:table|tr|td)>)/g, '$1\n')
    .replace(/" style="/g, '"\nstyle="')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n')}\n`;
}

function collectWarnings(out: string): string[] {
  const warnings: string[] = [];
  const bytes = Buffer.byteLength(out);
  if (bytes > SIZE_HARD_LIMIT) warnings.push(`size ${bytes} B is over the 102 KB hard limit`);
  else if (bytes > SIZE_BUDGET) warnings.push(`size ${bytes} B is over the 60 KB budget`);
  for (const m of out.matchAll(/<a\b[^>]*>/g))
    if (!/\bhref="[^"]+"/.test(m[0])) warnings.push(`link without href: ${m[0].slice(0, 60)}`);
  for (const m of out.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(m[0])) warnings.push(`image without alt: ${m[0].slice(0, 60)}`);
    if (!/\bwidth="/.test(m[0])) warnings.push(`image without width: ${m[0].slice(0, 60)}`);
  }
  for (const m of out.matchAll(/<a\b[^>]*href="#"/g))
    warnings.push(`unsafe or empty link target: ${m[0].slice(0, 60)}`);
  if (out.split('\n').some((l) => l.length > 998))
    warnings.push('a line is longer than 998 characters');
  return warnings;
}

const NAMED_ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&middot;': '·',
};

/** Plain-text alternative generated from the same final markup. */
export function htmlToText(source: string): string {
  let s = source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<head>[\s\S]*?<\/head>/g, '')
    .replace(/<div style="display:none[\s\S]*?<\/div>/g, '')
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_m, href: string, label: string) => {
      const l = label.replace(/<[^>]+>/g, '').trim();
      return l === href ? l : `${l} (${href})`;
    })
    .replace(
      /<h1[^>]*>([\s\S]*?)<\/h1>/g,
      (_m, h: string) => `\n\n${h.replace(/<[^>]+>/g, '').toUpperCase()}\n\n`,
    )
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_m, h: string) => `\n${h.replace(/<[^>]+>/g, '')}\n`)
    .replace(/<\/(p|tr|table|div)>/g, '\n')
    .replace(/<\/td>/g, '  ')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '');
  s = s.replace(/&#847;|&zwnj;|‌|͏/g, '').replace(/&[#\w]+;/g, (e) => NAMED_ENTITIES[e] ?? e);
  return `${s
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()}\n`;
}

export function renderEmail<P>(
  template: Template<P>,
  props: P,
  options: RenderOptions,
): RenderResult {
  const source = template.render(props, { locale: options.locale }).toString();
  const inlined = inline(source);
  const out = minify(inlined);
  return { html: out, text: htmlToText(inlined), warnings: collectWarnings(out) };
}
