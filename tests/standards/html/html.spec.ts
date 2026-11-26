/** Package-wide: server-rendered output of every tag (default and enum variants) validates. */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import type { Cem } from '../../../tools/standards/cem-to-html-validate.ts';
import { renderTagPages, validateHtml } from '../../../tools/standards/html.ts';
import { tagsOf } from '../../../tools/standards/pages.ts';

const coreDist = resolve(import.meta.dirname, '..', '..', '..', 'packages/core/dist');
const cem = JSON.parse(readFileSync(join(coreDist, 'custom-elements.json'), 'utf8')) as Cem;

for (const tag of tagsOf(cem)) {
  test(`${tag}: SSR output has 0 html-validate errors`, async () => {
    const pages = await renderTagPages(coreDist, cem, tag);
    const findings = (
      await Promise.all(pages.map((p) => validateHtml(p.html, cem, `${tag} ${p.label}`)))
    ).flat();
    expect(findings.map((f) => `${f.source}:${f.line} ${f.rule} ${f.message}`)).toEqual([]);
  });
}
