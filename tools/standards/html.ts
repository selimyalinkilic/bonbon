/**
 * html-validate configuration and runner (PLAN addendum 18.3): presets recommended + a11y, with
 * element metadata generated from the CEM.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { HtmlValidate, type ConfigData } from 'html-validate';

import { buildMetadata, DSD_METADATA, loadCem, type Cem } from './cem-to-html-validate.ts';

export interface HtmlFinding {
  source: string;
  line: number;
  rule: string;
  message: string;
}

export function htmlValidateConfig(cem: Cem): ConfigData {
  return {
    root: true,
    extends: ['html-validate:recommended', 'html-validate:a11y'],
    elements: ['html5', { ...buildMetadata(cem), ...DSD_METADATA } as never],
    rules: {
      // Lit marker comments and generated attribute values are not authored markup.
      'no-inline-style': 'off',
      'doctype-style': 'off',
      'void-style': 'off',
      'attr-quotes': 'off',
      'attribute-boolean-style': 'off',
      'attribute-empty-style': 'off',
      'no-trailing-whitespace': 'off',
      'element-permitted-content': 'off',
      'prefer-native-element': 'error',
    },
  };
}

export async function validateHtml(
  markup: string,
  cem: Cem,
  source = 'inline.html',
): Promise<HtmlFinding[]> {
  const validator = new HtmlValidate(htmlValidateConfig(cem));
  const report = await validator.validateString(markup, source);
  return report.results.flatMap((r) =>
    r.messages.map((m) => ({ source, line: m.line, rule: m.ruleId, message: m.message })),
  );
}

export interface RenderedTag {
  label: string;
  html: string;
}

/**
 * Server-render a tag with its default and one render per enum value, as a full page.
 * Needs `packages/core` to be built (dist).
 */
export async function renderTagPages(
  coreDist: string,
  cem: Cem,
  tag: string,
): Promise<RenderedTag[]> {
  const ssr = (await import(pathToFileURL(resolve(coreDist, 'ssr/index.js')).href)) as {
    renderToString(input: string): Promise<string>;
  };
  const name = tag.replace(/^bb-/, '');
  // Child elements (accordion-item, radio-group) are built inside their parent component folder.
  const modPath = cem.modules?.find((m) =>
    m.declarations?.some((d) => (d as { tagName?: string }).tagName === tag),
  )?.path;
  const folder = /components\/([^/]+)\//.exec(modPath ?? '')?.[1] ?? name;
  const entry = resolve(coreDist, `components/${folder}/index.js`);
  if (!existsSync(entry)) throw new Error(`no built component for <${tag}> at ${entry}`);
  await import(pathToFileURL(entry).href);

  const meta = buildMetadata(cem)[tag];
  if (!meta) throw new Error(`<${tag}> is not in the manifest`);
  const variants: { label: string; attrs: string }[] = [{ label: 'default', attrs: '' }];
  for (const [attr, spec] of Object.entries(meta.attributes)) {
    for (const value of spec.enum ?? []) {
      if (typeof value === 'string' && value !== '' && value !== attr && value !== 'true')
        variants.push({ label: `${attr}=${value}`, attrs: ` ${attr}="${value}"` });
    }
    if (spec.boolean) variants.push({ label: attr, attrs: ` ${attr}` });
    if (spec.enum?.includes('true'))
      variants.push({ label: `${attr}=true`, attrs: ` ${attr}="true"` });
  }
  const pages: RenderedTag[] = [];
  for (const v of variants) {
    // Lit hydration markers (`<?lit$..$>`, which HTML parses as bogus comments) are not authored
    // markup. Empty slots get fallback text so the validator sees the content that is projected.
    const body = (await ssr.renderToString(`<${tag}${v.attrs}>Label</${tag}>`))
      .replace(/<\?[^>]*>/g, '')
      .replace(/<slot([^>]*)><\/slot>/g, '<slot$1>slotted</slot>');
    pages.push({
      label: v.label,
      html: `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${tag}</title>\n</head>\n<body>\n${body}\n</body>\n</html>\n`,
    });
  }
  return pages;
}

export { loadCem };
