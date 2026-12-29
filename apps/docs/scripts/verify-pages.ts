/**
 * Post-build proof: every element in the Custom Elements Manifest has a built page, the llms
 * files are in the output, and the consumer skill has valid front matter and mentions every
 * element and every data-state value, and no page or llms file holds Turkish text. Exits non-zero on the first problem list.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadElements, type DocElement } from './cem.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const skillFile = resolve(root, '../../packages/core/skills/bonbonui/SKILL.md');

export function skillFrontMatter(
  text: string,
): { name?: string; description?: string } | undefined {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!m?.[1]) return undefined;
  const out: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([a-z-]+):\s*(.+)$/.exec(line);
    if (kv?.[1] && kv[2]) out[kv[1]] = kv[2].trim();
  }
  return out;
}

/** Problems in the consumer skill: front matter, missing tags, missing data-state values. */
export function skillProblems(text: string, elements: DocElement[]): string[] {
  const problems: string[] = [];
  const fm = skillFrontMatter(text);
  if (!fm?.name || !/^[a-z0-9-]+$/.test(fm.name)) problems.push('skill front matter: invalid name');
  if (!fm?.description || fm.description.length < 20)
    problems.push('skill front matter: missing description');
  for (const el of elements) {
    if (!text.includes(`\`${el.tag}\``)) problems.push(`skill does not mention ${el.tag}`);
    for (const s of el.states)
      if (!text.includes(`\`${s}\``))
        problems.push(`skill does not list data-state ${s} (${el.tag})`);
  }
  return problems;
}

export function pageProblems(elements: DocElement[], exists: (path: string) => boolean): string[] {
  const problems: string[] = [];
  for (const el of elements)
    if (!exists(join('components', el.slug, 'index.html'))) problems.push(`no page for ${el.tag}`);
  for (const f of [
    'llms.txt',
    'llms-full.txt',
    'api.json',
    'testing/test-contract/index.html',
    'components/index.html',
  ])
    if (!exists(f)) problems.push(`missing ${f}`);
  return problems;
}

/** The name on the privacy page keeps its spelling. */
const NAMES = /Selim Yalınkılıç/g;

/** The site is in English; no other language may leak in. */
export function turkishText(page: string): string[] {
  const text = page.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').split(/<[^>]+>/);
  return text.map((t) => t.trim()).filter((t) => /[ğışĞİŞ]/.test(t.replace(NAMES, '')));
}

/** Every page of the docs has one heading and a preview picture that exists. */
export function headProblems(html: string, exists: (path: string) => boolean): string[] {
  const problems: string[] = [];
  // The code to copy sits in attributes; its headings are not on the page.
  const headings = html.replace(/="[^"]*"/g, '=""').match(/<h1[\s>]/g)?.length ?? 0;
  if (headings !== 1) problems.push(`${headings} h1 elements`);
  const image = /property="og:image" content="[^"]*?(share\/[^"]+)"/.exec(html)?.[1];
  if (!image) problems.push('no og:image');
  else if (!exists(image)) problems.push(`missing ${image}`);
  return problems;
}

function allHeadProblems(): string[] {
  return readdirSync(dist, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('index.html') && !/(^|\/)(preview|demo)\//.test(file))
    .map((file) => [file, readFileSync(join(dist, file), 'utf8')] as const)
    .filter(([, html]) => !html.includes('http-equiv="refresh"'))
    .flatMap(([file, html]) =>
      headProblems(html, (p) => existsSync(join(dist, p))).map((p) => `${file}: ${p}`),
    );
}

function languageProblems(): string[] {
  return readdirSync(dist, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.html$|^llms.*\.txt$|^api\.json$/.test(file))
    .flatMap((file) =>
      turkishText(readFileSync(join(dist, file), 'utf8')).map((t) => `Turkish in ${file}: ${t}`),
    );
}

function main(): void {
  const elements = loadElements();
  const problems = [
    ...pageProblems(elements, (p) => existsSync(join(dist, p))),
    ...skillProblems(readFileSync(skillFile, 'utf8'), elements),
    ...languageProblems(),
    ...allHeadProblems(),
  ];
  if (problems.length) {
    console.error(`docs verify failed:\n- ${problems.join('\n- ')}`);
    process.exitCode = 1;
    return;
  }
  console.log(`docs verify: ${elements.length} component pages, llms files, skill OK`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
