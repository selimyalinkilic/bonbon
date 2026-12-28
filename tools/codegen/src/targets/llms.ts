import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { ElementModel } from '../model.ts';

/**
 * Produces the three files of the consumer skill (PLAN section 10.2): llms.txt (index),
 * llms-full.txt (usage, do/don't list, tokens and one section per element) and api.json (the
 * normalised model). Everything is derived from the CEM model plus the hand-written content in
 * tools/codegen/content, so the files cannot drift from the code.
 */

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..', '..');
const contentDir = resolve(here, '..', '..', 'content');

/** Per-element data that the model does not carry (read from the raw manifest). */
export interface ElementExtras {
  testidParts: string[];
  motion: string[];
}

export interface LlmsOptions {
  guidelines?: string;
  usage?: string;
  tokens?: string;
  extras?: ReadonlyMap<string, ElementExtras>;
}

function readIfExists(path: string): string {
  return existsSync(path) ? readFileSync(path, 'utf8').trim() : '';
}

/** Reads `bonbon.testidParts` and `bonbon.motion` of every element from a CEM file. */
export function loadExtras(cemPath: string): Map<string, ElementExtras> {
  const extras = new Map<string, ElementExtras>();
  if (!existsSync(cemPath)) return extras;
  const cem = JSON.parse(readFileSync(cemPath, 'utf8')) as {
    modules?: {
      declarations?: {
        tagName?: string;
        bonbon?: { testidParts?: string[]; motion?: string[] };
      }[];
    }[];
  };
  for (const m of cem.modules ?? [])
    for (const d of m.declarations ?? [])
      if (d.tagName)
        extras.set(d.tagName, {
          testidParts: d.bonbon?.testidParts ?? [],
          motion: d.bonbon?.motion ?? [],
        });
  return extras;
}

/** The first line of a description. */
export function firstLine(text: string): string {
  return text.split('\n')[0]?.trim() ?? '';
}

/** States that name a value; entries such as "none (...)" only explain a missing state. */
export function realStates(el: ElementModel): string[] {
  return el.states.filter((s) => /^[a-z]+$/.test(s));
}

const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim();

function elementSection(el: ElementModel, extras: ElementExtras | undefined): string {
  const lines = [
    `## ${el.tag}`,
    '',
    `Import: \`import '${el.module}';\``,
    '',
    firstLine(el.description),
  ];
  if (el.summary) lines.push('', el.summary);
  if (el.props.length)
    lines.push(
      '',
      'Attributes and properties:',
      ...el.props.map(
        (p) =>
          `- ${p.attr ?? p.name} (${oneLine(p.type)}${p.default !== undefined ? `, default ${p.default}` : ''}): ${oneLine(p.description)}`,
      ),
    );
  if (el.events.length)
    lines.push(
      '',
      'Events:',
      ...el.events.map(
        (e) => `- ${e.name}${e.detail ? ` (${oneLine(e.detail)})` : ''}: ${oneLine(e.description)}`,
      ),
    );
  if (el.slots.length)
    lines.push(
      '',
      'Slots:',
      ...el.slots.map(
        (s) => `- ${s.name === '' ? '(default)' : s.name}: ${oneLine(s.description)}`,
      ),
    );
  if (el.parts.length)
    lines.push('', 'CSS parts:', ...el.parts.map((p) => `- ${p.name}: ${oneLine(p.description)}`));
  if (el.cssProperties.length)
    lines.push(
      '',
      'CSS custom properties:',
      ...el.cssProperties.map((p) => `- ${p.name}: ${oneLine(p.description)}`),
    );
  if (el.model) lines.push('', `Two-way model: ${el.model.prop} via ${el.model.event}.`);
  const states = realStates(el);
  if (states.length) lines.push('', `data-state values: ${states.join(', ')}.`);
  if (extras?.testidParts.length)
    lines.push(
      '',
      `Test ids: host data-testid, parts ${extras.testidParts.map((p) => `\${testid}__${p}`).join(', ')}.`,
    );
  if (extras?.motion.length) lines.push('', `Motion: ${extras.motion.join('; ')}.`);
  return lines.join('\n');
}

export function emitLlms(elements: ElementModel[], options: LlmsOptions = {}): Map<string, string> {
  const guidelines = options.guidelines ?? readIfExists(join(contentDir, 'guidelines.md'));
  const usage = options.usage ?? readIfExists(join(contentDir, 'usage.md'));
  const tokens = options.tokens ?? readIfExists(join(repoRoot, 'packages/tokens/dist/tokens.md'));
  const extras =
    options.extras ??
    new Map(
      [
        'core',
        'editor',
        'lightbox',
        'video',
        'cropper',
        'annotate',
        'hotspots',
        'form-builder',
        'charts',
      ].flatMap((name) => [
        ...loadExtras(join(repoRoot, 'packages', name, 'dist/custom-elements.json')),
      ]),
    );

  const files = new Map<string, string>();
  files.set(
    'llms.txt',
    `# bonbonUI\n\n> Pastel Web Components library (package bonbon-ui, elements bb-*; the rich text editor is in @bonbon-ui/editor, the lightbox in @bonbon-ui/lightbox, the video player in @bonbon-ui/video, the picture cropper in @bonbon-ui/cropper, arrows, notes and hidden parts on a picture in @bonbon-ui/annotate, points on a picture that open a box in @bonbon-ui/hotspots, a form builder in @bonbon-ui/form-builder, bar, line, donut and spark charts in @bonbon-ui/charts). Complete API in llms-full.txt.\n\n## Elements\n\n${elements
      .map((el) => `- ${el.tag}: ${el.summary || firstLine(el.description)}`)
      .join(
        '\n',
      )}\n\n## Docs\n\n- llms-full.txt: usage, theming, test contract, do and don't list, tokens and the full API of every element\n- api.json: the same API as machine-readable JSON\n`,
  );

  const parts = [
    '# bonbonUI API',
    '',
    'bonbonUI is a framework-agnostic Web Components library. Package: bonbon-ui. Tag prefix: bb-. The rich text editor and viewer are in a package of their own, @bonbon-ui/editor; its text is JSON, and a server checks it with parseContent() from @bonbon-ui/editor/schema. The lightbox for pictures and videos is in @bonbon-ui/lightbox, the cropper that cuts out a part of a picture in @bonbon-ui/cropper, the one that draws arrows and notes on it in @bonbon-ui/annotate, points on a picture that open a box in @bonbon-ui/hotspots, the form builder in @bonbon-ui/form-builder (show its JSON with bb-form-view, check answers on a server with checkAnswers() from @bonbon-ui/form-builder/schema), the video player around your own video element in @bonbon-ui/video, bar, line, donut and spark charts in @bonbon-ui/charts.',
  ];
  if (usage) parts.push('', usage);
  if (guidelines) parts.push('', guidelines);
  if (tokens)
    parts.push('', tokens.replace(/^# /gm, '## ').replace(/^## (?!Bonbon tokens)/gm, '### '));
  parts.push(
    '',
    '# Elements',
    '',
    ...elements.map((el) => `${elementSection(el, extras.get(el.tag))}\n`),
  );
  files.set(
    'llms-full.txt',
    `${parts
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd()}\n`,
  );
  const api = elements.map((el) => ({ ...el, description: firstLine(el.description) }));
  files.set('api.json', `${JSON.stringify({ elements: api }, null, 2)}\n`);
  return files;
}

/** Markers that delimit generated sections inside the consumer skill. */
export const SKILL_MARKERS = {
  components: ['<!-- bonbon:generated:components -->', '<!-- /bonbon:generated:components -->'],
  states: ['<!-- bonbon:generated:states -->', '<!-- /bonbon:generated:states -->'],
} as const;

/** Generated skill sections: the element list and the data-state table. */
export function skillSections(elements: ElementModel[]): Record<'components' | 'states', string> {
  const components = elements
    .map((el) => `- \`${el.tag}\` (\`${el.module}\`): ${el.summary || firstLine(el.description)}`)
    .join('\n');
  const states = [
    '| Element | data-state values |',
    '| --- | --- |',
    ...elements.map((el) => {
      const s = realStates(el);
      return `| \`${el.tag}\` | ${s.length ? s.map((v) => `\`${v}\``).join(', ') : 'none'} |`;
    }),
  ].join('\n');
  return { components, states };
}

/** Replaces the content between a marker pair; returns the text unchanged when markers are absent. */
export function replaceBetween(
  text: string,
  [open, close]: readonly [string, string],
  body: string,
): string {
  const a = text.indexOf(open);
  const b = text.indexOf(close);
  if (a < 0 || b < a) return text;
  return `${text.slice(0, a + open.length)}\n${body}\n${text.slice(b)}`;
}
