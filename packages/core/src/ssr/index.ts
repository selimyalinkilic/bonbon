import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { resetIds } from '../internal/id.js';

/**
 * Render a Lit template, or a trusted HTML string containing `bb-*` elements, to a string with
 * Declarative Shadow DOM. Import the component modules (registers elements) before calling.
 */
export async function renderToString(input: TemplateResult | string): Promise<string> {
  resetIds();
  const template = typeof input === 'string' ? html`${unsafeHTML(input)}` : input;
  return collectResult(render(template));
}

/** Matches the Declarative Shadow DOM marker of a server-rendered element. */
export const DSD_MARKER = 'shadowrootmode="open"';
