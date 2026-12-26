/** Pure renderers for the generated documentation pages (MDX text). */
import { groups, nameOf, parts } from '../src/component-groups.ts';

import type { DocElement, Entry } from './cem.ts';

export interface A11y {
  pattern: string;
  keys?: readonly { key: string; expect: string }[];
  roles?: readonly string[];
  aria?: readonly string[];
}

/** Escapes text for MDX: braces and angle brackets are only safe inside code spans. */
export function mdx(text: string): string {
  return text
    .split('`')
    .map((chunk, i) =>
      i % 2 === 1
        ? chunk
        : chunk.replace(/[{}<>]/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\|/g, '\\|'),
    )
    .join('`');
}

const code = (text: string): string => `\`${text.replace(/\|/g, '\\|')}\``;
const quote = (text: string): string => yamlString(text);
export function yamlString(text: string): string {
  return JSON.stringify(text);
}

function table(headers: string[], rows: string[][]): string {
  const head = `| ${headers.join(' | ')} |\n| ${headers.map(() => '---').join(' | ')} |`;
  return `${head}\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}`;
}

/** A page section, or null when there is nothing to show. */
function section(title: string, body: string | undefined): string | null {
  return body ? `## ${title}\n\n${body}\n` : null;
}

const attrRows = (list: Entry[]): string[][] =>
  list.map((a) => [
    code(a.name),
    a.type ? code(a.type) : '',
    a.default !== undefined ? code(a.default) : '',
    mdx(a.description),
  ]);

export function firstLine(text: string): string {
  return text.split('\n')[0]?.trim() ?? '';
}

const EVENT_NOTE =
  'Open and close events (`bb-open`, `bb-close` and the like) stay on the element, like the native `toggle`. All others bubble and are composed.';

export function renderComponentPage(el: DocElement, a11y: A11y | undefined): string {
  const lead = firstLine(el.description);
  const title = nameOf(el.slug);
  const part = parts[el.slug];
  const out: (string | null)[] = [
    '---',
    `title: ${quote(title)}`,
    `description: ${quote(el.summary || lead)}`,
    '---',
    '',
    ...(part ? [] : [`import Demo from '../../../components/Demo.astro';`, '']),
    `${code(`<${el.tag}>`)}${part ? `, a part of ${link(part.of)}. ${mdx(part.what)}` : ''}`,
    '',
    `${mdx(lead)}${el.summary ? ` ${mdx(el.summary)}` : ''}`,
    '',
  ];
  out.push(
    '## Usage',
    '',
    '```js',
    `import 'bonbon-ui/${el.dir}'; // registers <${el.tag}>`,
    '```',
    '',
  );
  if (part) {
    out.push(`See the [live demo of ${nameOf(part.of)}](/components/${part.of}/#live-demo).`, '');
  } else {
    out.push('## Live demo', '', `<Demo tag=${quote(el.tag)} />`, '');
    const own = partsOf(el.slug);
    if (own.length)
      out.push(
        section(
          'Parts',
          table(
            ['Tag', 'What it is', 'API'],
            [
              [code(el.tag), 'The component itself. It holds the parts below.', 'This page'],
              ...own.map((slug) => [code(`bb-${slug}`), mdx(parts[slug]!.what), link(slug)]),
            ],
          ),
        ),
      );
  }
  if (el.attributes.length)
    out.push(
      section(
        'Attributes and properties',
        table(['Name', 'Type', 'Default', 'Description'], attrRows(el.attributes)),
      ),
    );
  if (el.model)
    out.push(
      section(
        'Two-way binding',
        `Property ${code(el.model.property)}, updated on the ${code(el.model.event)} event. Framework wrappers expose it as a two-way model.`,
      ),
    );
  if (el.events.length)
    out.push(
      section(
        'Events',
        `${EVENT_NOTE}\n\n${table(
          ['Event', 'Detail', 'Description'],
          el.events.map((e) => [
            code(e.name),
            e.type && /^CustomEvent</.test(e.type)
              ? code(e.type.replace(/^CustomEvent<(.*)>$/, '$1'))
              : '',
            mdx(e.description),
          ]),
        )}`,
      ),
    );
  if (el.slots.length)
    out.push(
      section(
        'Slots',
        table(
          ['Slot', 'Description'],
          el.slots.map((s) => [s.name === '' ? '(default)' : code(s.name), mdx(s.description)]),
        ),
      ),
    );
  if (el.parts.length)
    out.push(
      section(
        'CSS parts',
        `Style internals with ${code(`${el.tag}::part(name)`)}. Part names are stable API.\n\n${table(
          ['Part', 'Description'],
          el.parts.map((p) => [code(p.name), mdx(p.description)]),
        )}`,
      ),
    );
  if (el.cssProperties.length)
    out.push(
      section(
        'CSS custom properties',
        table(
          ['Property', 'Description'],
          el.cssProperties.map((p) => [code(p.name), mdx(p.description)]),
        ),
      ),
    );
  out.push(section('Test contract', testContractBody(el)));
  out.push(section('Accessibility', a11yBody(el, a11y)));
  if (el.motion.length)
    out.push(
      section(
        'Motion',
        `${el.motion.map((m) => `- ${mdx(m)}`).join('\n')}\n\nSee [Motion](/theming/motion-modes/) for the motion characters and reduced motion.`,
      ),
    );
  if (el.since) out.push(`_Since ${el.since}._\n`);
  return `${out.filter((x): x is string => x !== null).join('\n')}\n`;
}

function testContractBody(el: DocElement): string {
  const lines = [
    `The host carries ${code('data-testid')}; internal parts use ${code('${testid}__<part>')}.`,
    '',
  ];
  if (el.testidParts.length)
    lines.push(
      table(
        ['Test id part', 'Selector'],
        el.testidParts.map((p) => [code(p), code(`[data-testid="<id>__${p}"]`)]),
      ),
      '',
    );
  if (el.states.length)
    lines.push(`${code('data-state')} values: ${el.states.map(code).join(', ')}.`);
  else lines.push('This element sets no `data-state` on the host.');
  for (const n of el.stateNotes) lines.push('', mdx(`Note: ${n}.`));
  return lines.join('\n');
}

function a11yBody(el: DocElement, a11y: A11y | undefined): string {
  if (!a11y) return 'Native semantics; see the keyboard notes of the parent component.';
  const lines = [
    `Pattern: ${a11y.pattern} (WAI-ARIA Authoring Practices).${a11y.roles?.length ? ` Roles: ${a11y.roles.map(code).join(', ')}.` : ''}`,
  ];
  if (a11y.keys?.length)
    lines.push(
      '',
      table(
        ['Key', 'Behavior'],
        a11y.keys.map((k) => [code(k.key), mdx(k.expect)]),
      ),
    );
  if (a11y.aria?.length) lines.push('', ...a11y.aria.map((a) => `- ${mdx(a)}`));
  if (el.tag !== `bb-${el.dir}`) lines.push('', `Shared with the ${code(`bb-${el.dir}`)} family.`);
  return lines.join('\n');
}

const link = (slug: string): string => `[${nameOf(slug)}](/components/${slug}/)`;

/** The parts of a component, in the order of `component-groups.ts`. */
const partsOf = (slug: string): string[] =>
  Object.keys(parts).filter((part) => parts[part]?.of === slug);

/** The components of every group, in its order. Every element is in one group or a part of one. */
export function grouped(elements: DocElement[]): { label: string; elements: DocElement[] }[] {
  const rest = new Map(elements.map((el) => [el.slug, el]));
  const take = (slug: string): DocElement => {
    const el = rest.get(slug);
    if (!el) throw new Error(`component-groups.ts: no element, or a second entry, for ${slug}`);
    rest.delete(slug);
    return el;
  };
  const out = groups.map(({ label, items }) => ({ label, elements: items.map(take) }));
  const top = new Set(out.flatMap((group) => group.elements.map((el) => el.slug)));
  for (const [slug, { of }] of Object.entries(parts)) {
    take(slug);
    if (!top.has(of)) throw new Error(`component-groups.ts: ${slug} is a part of unknown ${of}`);
  }
  if (rest.size)
    throw new Error(`component-groups.ts has no group for: ${[...rest.keys()].join(', ')}`);
  return out;
}

export function renderIndexPage(elements: DocElement[]): string {
  const sections = grouped(elements).map(({ label, elements }) => {
    const rows = elements.map((el) => [
      link(el.slug),
      code(el.tag),
      mdx(el.summary || firstLine(el.description)),
    ]);
    return `## ${label}\n\n${table(['Component', 'Tag', 'Summary'], rows)}\n`;
  });
  return `---\ntitle: "Components"\ndescription: "Every bb-* element with its API, test contract and accessibility notes."\n---\n\nEach page below is generated from the Custom Elements Manifest, so the API tables always match the code.\n\n${sections.join('\n')}`;
}

export function renderTestContractPage(elements: DocElement[]): string {
  const rows = elements.map((el) => [
    code(el.tag),
    el.testidParts.length ? el.testidParts.map(code).join(', ') : 'none',
    el.states.length ? el.states.map(code).join(', ') : 'none',
  ]);
  return `---
title: "Test contract"
description: "data-testid parts and data-state values of every element."
---

Every bb element is testable without reaching into its shadow DOM or relying on CSS classes.

- The host carries your ${code('data-testid')}. Internals are exposed as ${code('${testid}__<part>')}, and every test id part is also a documented CSS part.
- ${code('data-state')} on the host holds a value from a fixed vocabulary, so tests read state instead of guessing from styles.
- While an element animates it carries ${code('data-animating')}; wait for it to go away before asserting.

## Playwright

\`\`\`ts
import { bb, waitForMotionIdle, setTheme, setMotion } from '@bonbon-ui/testing';

await setMotion(page, 'reduced');
await setTheme(page, 'dark');

const dialog = bb(page).by('confirm');
await dialog.open();
await waitForMotionIdle(dialog.locator);
await expect(page.getByTestId('confirm')).toHaveAttribute('data-state', 'open');
await page.getByTestId('confirm__close').click();
\`\`\`

Framework wrapper packages ship typed state maps, for example ${code("StateOf<'bb-switch'>")} is ${code("'on' | 'off'")}.

## Reference

This table is generated from the Custom Elements Manifest.

${table(['Element', 'Test id parts', 'data-state values'], rows)}
`;
}
