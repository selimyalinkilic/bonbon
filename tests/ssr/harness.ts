/**
 * Server-render harness shared by the SSR smoke tests and `verify:component`.
 * Imports the core source through relative paths so it needs no package of its own.
 */
import { pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { DSD_MARKER, renderToString } from '../../packages/core/src/ssr/index.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export interface SsrResult {
  tag: string;
  html: string;
  hasDeclarativeShadowDom: boolean;
}

function attrString(attrs: Record<string, string | boolean>): string {
  return Object.entries(attrs)
    .filter(([, v]) => v !== false)
    .map(([k, v]) => (v === true ? k : `${k}="${String(v).replaceAll('"', '&quot;')}"`))
    .join(' ');
}

/** Render `<bb-name ...>content</bb-name>` on the server; registers the element first. */
export async function renderComponent(
  name: string,
  options: { attrs?: Record<string, string | boolean>; content?: string } = {},
): Promise<SsrResult> {
  const entry = join(root, 'packages/core/src/components', name, 'index.ts');
  await import(pathToFileURL(entry).href);
  const tag = `bb-${name}`;
  const attrs = attrString(options.attrs ?? {});
  const markup = `<${tag}${attrs ? ` ${attrs}` : ''}>${options.content ?? 'Example'}</${tag}>`;
  const html = await renderToString(markup);
  return { tag, html, hasDeclarativeShadowDom: html.includes(DSD_MARKER) };
}

/** Throws unless the server output contains Declarative Shadow DOM and no error text. */
export function assertDsd(result: SsrResult): void {
  if (!result.hasDeclarativeShadowDom)
    throw new Error(`<${result.tag}>: no Declarative Shadow DOM in SSR output`);
  if (/\[object Object\]|undefined</.test(result.html))
    throw new Error(`<${result.tag}>: suspicious SSR output`);
}
