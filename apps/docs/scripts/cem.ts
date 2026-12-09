/** Reads the Custom Elements Manifest into the shape the docs pages need. */
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

export interface Entry {
  name: string;
  type?: string;
  default?: string;
  description: string;
}

export interface DocElement {
  tag: string;
  /** Directory name of the component family, for example `switch`. */
  dir: string;
  /** Page slug: the tag without the `bb-` prefix. */
  slug: string;
  description: string;
  summary: string;
  attributes: Entry[];
  events: Entry[];
  slots: Entry[];
  parts: Entry[];
  cssProperties: Entry[];
  states: string[];
  stateNotes: string[];
  testidParts: string[];
  motion: string[];
  since: string;
  model?: { property: string; event: string };
}

interface RawEntry {
  name: string;
  description?: string;
  type?: { text: string };
  default?: string;
}
interface RawDeclaration {
  tagName?: string;
  description?: string;
  summary?: string;
  attributes?: RawEntry[];
  events?: RawEntry[];
  slots?: RawEntry[];
  cssParts?: RawEntry[];
  cssProperties?: RawEntry[];
  bonbon?: {
    states?: string[];
    testidParts?: string[];
    motion?: string[];
    since?: string;
    model?: { property: string; event: string };
  };
}
interface RawCem {
  modules?: { path: string; declarations?: RawDeclaration[] }[];
}

export function cemPath(): string {
  const require = createRequire(import.meta.url);
  const path = require.resolve('bonbon-ui/custom-elements.json');
  if (!existsSync(path))
    throw new Error('Custom Elements Manifest missing: build bonbon-ui first.');
  return path;
}

const entries = (list: RawEntry[] | undefined): Entry[] =>
  (list ?? []).map((e) => ({
    name: e.name,
    ...(e.type?.text
      ? {
          type: e.type.text
            .replace(/\s+/g, ' ')
            .replace(/^\|\s*/, '')
            .trim(),
        }
      : {}),
    ...(e.default !== undefined ? { default: e.default } : {}),
    description: (e.description ?? '').replace(/\s+/g, ' ').trim(),
  }));

/** The event name may carry analyzer punctuation such as "(input,": keep the first token. */
export function cleanEventName(raw: string): string {
  return (
    raw
      .replace(/[^\w-]+/g, ' ')
      .trim()
      .split(' ')[0] ?? ''
  );
}

export function loadElements(path = cemPath()): DocElement[] {
  const cem = JSON.parse(readFileSync(path, 'utf8')) as RawCem;
  const out: DocElement[] = [];
  for (const m of cem.modules ?? []) {
    const dir = /components\/([^/]+)\//.exec(m.path)?.[1];
    if (!dir) continue;
    for (const d of m.declarations ?? []) {
      if (!d.tagName) continue;
      const states = (d.bonbon?.states ?? []).filter((s) => /^[a-z]+$/.test(s));
      const model = d.bonbon?.model;
      out.push({
        tag: d.tagName,
        dir,
        slug: d.tagName.replace(/^bb-/, ''),
        description: d.description ?? '',
        summary: d.summary ?? '',
        attributes: entries(d.attributes).filter((a) => !a.name.startsWith('_')),
        events: entries(d.events),
        slots: entries(d.slots),
        parts: entries(d.cssParts),
        cssProperties: entries(d.cssProperties),
        states,
        stateNotes: (d.bonbon?.states ?? []).filter((s) => !/^[a-z]+$/.test(s)),
        testidParts: d.bonbon?.testidParts ?? [],
        motion: d.bonbon?.motion ?? [],
        since: d.bonbon?.since ?? '',
        ...(model
          ? { model: { property: model.property, event: cleanEventName(model.event) } }
          : {}),
      });
    }
  }
  return out.sort((a, b) => a.tag.localeCompare(b.tag));
}
