import type { SafeHtml } from './html.js';
import type { Locale } from './tokens.js';

export interface TemplateContext {
  locale: Locale;
}

export interface Template<P> {
  name: string;
  /** Neutral sample props (per locale) used by the build and by Storybook. */
  sample: (locale: Locale) => P;
  render(props: P, ctx: TemplateContext): SafeHtml;
}

export function defineTemplate<P>(template: Template<P>): Template<P> {
  return template;
}
