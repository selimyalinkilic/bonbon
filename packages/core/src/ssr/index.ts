import { AsyncLocalStorage } from 'node:async_hooks';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { setServerLang } from '../internal/i18n.js';
import { resetIds } from '../internal/id.js';

export interface RenderOptions {
  /** Language of the page (`<html lang>`), for the built-in texts. Default: `tr`. */
  lang?: string;
}

const page = new AsyncLocalStorage<string | undefined>();
setServerLang(() => page.getStore());

/**
 * Render a Lit template, or a trusted HTML string containing `bb-*` elements, to a string with
 * Declarative Shadow DOM. Import the component modules (registers elements) before calling.
 */
export async function renderToString(
  input: TemplateResult | string,
  { lang }: RenderOptions = {},
): Promise<string> {
  resetIds();
  const template = typeof input === 'string' ? html`${unsafeHTML(input)}` : input;
  return page.run(lang, () => collectResult(render(template)));
}

/** Matches the Declarative Shadow DOM marker of a server-rendered element. */
export const DSD_MARKER = 'shadowrootmode="open"';
