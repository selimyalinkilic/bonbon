import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lintEmail } from './lint.js';
import { renderEmail } from './render.js';
import { templates } from './templates/index.js';
import type { Template } from './template.js';
import type { Locale } from './tokens.js';

export const LOCALES: readonly Locale[] = ['tr', 'en'];

export interface BuildEntry {
  name: string;
  locale: Locale;
  htmlFile: string;
  textFile: string;
  bytes: number;
  warnings: string[];
  lint: { htmlValidate: string[]; caniemail: string[] };
}

/** Renders every template for every locale into `<out>/templates` and writes `<out>/manifest.json`. */
export async function build(opts: { out: string; filter?: string }): Promise<BuildEntry[]> {
  const dir = join(opts.out, 'templates');
  mkdirSync(dir, { recursive: true });
  const entries: BuildEntry[] = [];
  for (const entry of templates) {
    const template = entry as Template<unknown>;
    if (opts.filter && !template.name.includes(opts.filter)) continue;
    for (const locale of LOCALES) {
      const props = template.sample(locale);
      const result = renderEmail(template, props, { locale });
      const base = `${template.name}.${locale}`;
      writeFileSync(join(dir, `${base}.html`), result.html);
      writeFileSync(join(dir, `${base}.txt`), result.text);
      const lint = await lintEmail(result.html);
      entries.push({
        name: template.name,
        locale,
        htmlFile: `templates/${base}.html`,
        textFile: `templates/${base}.txt`,
        bytes: Buffer.byteLength(result.html),
        warnings: result.warnings,
        lint,
      });
    }
  }
  writeFileSync(join(opts.out, 'manifest.json'), `${JSON.stringify(entries, null, 2)}\n`);
  return entries;
}

/** Problems that must fail the build. */
export function failures(entries: readonly BuildEntry[]): string[] {
  return entries.flatMap((e) => [
    ...e.warnings.map((w) => `${e.name}.${e.locale}: ${w}`),
    ...e.lint.htmlValidate.map((w) => `${e.name}.${e.locale}: html-validate ${w}`),
    ...e.lint.caniemail.map((w) => `${e.name}.${e.locale}: caniemail ${w}`),
  ]);
}
