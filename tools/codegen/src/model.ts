/**
 * Normalises the Custom Elements Manifest into one flat, sorted model that every target reads.
 * Nothing in here is element specific: new elements in the manifest flow through unchanged.
 */
import { camel, pascal } from './util.ts';

export type PropKind = 'boolean' | 'string' | 'number' | 'other';

export interface PropModel {
  /** Property name (camelCase). */
  name: string;
  /** Attribute name (kebab-case), absent for property-only members. */
  attr?: string;
  /** TypeScript type text, sanitised so it compiles without imports. */
  type: string;
  kind: PropKind;
  description: string;
  default?: string;
}

export interface EventModel {
  /** DOM event name, for example `bb-open` or `change`. */
  name: string;
  /** PascalCase suffix for handler names: `Open` -> `onOpen`. */
  suffix: string;
  /** Detail type text, `undefined` when the event is a plain Event. */
  detail?: string;
  description: string;
}

export interface SlotModel {
  /** Slot name, empty string for the default slot. */
  name: string;
  /** camelCase identifier for snippet / prop names (`default` for the default slot). */
  ident: string;
  description: string;
}

export interface ElementModel {
  tag: string;
  className: string;
  /** `bb-radio-group` -> `RadioGroup`. */
  pascal: string;
  /** Package subpath of the core module that defines the element, for example `bonbon-ui/switch`. */
  module: string;
  summary: string;
  description: string;
  props: PropModel[];
  events: EventModel[];
  slots: SlotModel[];
  parts: { name: string; description: string }[];
  cssProperties: { name: string; description: string }[];
  states: string[];
  model?: { prop: string; event: string };
}

interface CemDeclaration {
  kind?: string;
  name?: string;
  tagName?: string;
  description?: string;
  summary?: string;
  members?: CemMember[];
  attributes?: CemAttribute[];
  events?: { name: string; type?: { text: string }; description?: string }[];
  slots?: { name: string; description?: string }[];
  cssParts?: { name: string; description?: string }[];
  cssProperties?: { name: string; description?: string }[];
  bonbon?: { states?: string[]; model?: { property: string; event: string } };
}
interface CemMember {
  kind: string;
  name: string;
  static?: boolean;
  readonly?: boolean;
  privacy?: string;
  type?: { text: string };
  description?: string;
  default?: string;
  attribute?: string;
}
interface CemAttribute {
  name: string;
  fieldName?: string;
  type?: { text: string };
  description?: string;
  default?: string;
}
export interface Cem {
  modules?: { path: string; declarations?: CemDeclaration[] }[];
}

const PRIMITIVES = new Set([
  'string',
  'number',
  'boolean',
  'null',
  'undefined',
  'unknown',
  'object',
  'never',
  'any',
  'void',
]);

/** Browser types a wrapper can name without an import. */
const DOM_TYPES = new Set(['CustomEvent', 'Event', 'File', 'Promise']);

/** Collapse whitespace and drop a leading pipe from multi-line unions. */
function tidyType(text: string | undefined): string {
  const t = (text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\|\s*/, '');
  return t === '' ? 'unknown' : t;
}

/**
 * Wrappers compile without importing core types, so a type that names an unknown identifier
 * (for example `IconName | (string & {})`) is widened: `string` when it mentions string, else unknown.
 */
export function sanitizeType(text: string | undefined): string {
  const t = tidyType(text);
  const stripped = t.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, '');
  // A parameter name in a function type is not a type.
  const types = stripped.includes('=>') ? stripped.replace(/[\w$]+\??\s*:/g, '') : stripped;
  const idents = types.match(/[A-Za-z_$][\w$]*/g) ?? [];
  const external = idents.filter((i) => !PRIMITIVES.has(i) && !DOM_TYPES.has(i));
  const objectKeys = /\{[^}]*:/.test(stripped);
  if (external.length > 0 && !objectKeys) return /\bstring\b/.test(t) ? 'string' : 'unknown';
  return t;
}

function kindOf(type: string): PropKind {
  const parts = type
    .split('|')
    .map((p) => p.trim())
    .filter((p) => p !== 'null' && p !== 'undefined');
  if (parts.length === 0) return 'other';
  if (type.includes('null')) return 'other';
  if (parts.every((p) => p === 'boolean')) return 'boolean';
  if (parts.every((p) => p === 'string' || /^'.*'$/.test(p) || /^".*"$/.test(p))) return 'string';
  if (parts.every((p) => p === 'number' || /^-?\d+(\.\d+)?$/.test(p))) return 'number';
  return 'other';
}

function eventDetail(typeText: string | undefined): string | undefined {
  const m = /^CustomEvent<([\s\S]*)>$/.exec((typeText ?? '').trim());
  if (!m || m[1] === undefined) return undefined;
  const d = tidyType(m[1]);
  return d === 'undefined' ? undefined : d;
}

/** The analyzer plugin may leave punctuation on the event name (`(input,`): keep the first token. */
export function cleanModelEvent(raw: string): string {
  return (
    raw
      .replace(/[^\w-]+/g, ' ')
      .trim()
      .split(' ')[0] ?? ''
  );
}

/** Elements that are a package of their own: the folder of the class and what to import. */
const PACKAGES: Record<string, string> = {
  editor: '@bonbon-ui/editor',
  'rich-text': '@bonbon-ui/editor/rich-text',
  lightbox: '@bonbon-ui/lightbox',
  video: '@bonbon-ui/video',
  cropper: '@bonbon-ui/cropper',
  annotate: '@bonbon-ui/annotate',
  hotspots: '@bonbon-ui/hotspots',
  hotspot: '@bonbon-ui/hotspots',
  'form-builder': '@bonbon-ui/form-builder',
  'form-view': '@bonbon-ui/form-builder/form-view',
  'bar-chart': '@bonbon-ui/charts/bar-chart',
  'line-chart': '@bonbon-ui/charts/line-chart',
  'donut-chart': '@bonbon-ui/charts/donut-chart',
  sparkline: '@bonbon-ui/charts/sparkline',
};

/** `dist/components/switch/class.js` of the core, `dist/rich-text/class.js` of another package. */
function moduleOf(path: string): string {
  const core = /components\/([^/]+)\//.exec(path)?.[1];
  if (core) return `bonbon-ui/${core}`;
  const own = /^dist\/([^/]+)\/class\.js$/.exec(path)?.[1];
  if (!own) return 'bonbon-ui';
  const name = PACKAGES[own];
  if (!name) throw new Error(`${path}: add its package to PACKAGES in tools/codegen/src/model.ts`);
  return name;
}

const isPublicName = (n: string): boolean =>
  !n.startsWith('_') && !n.startsWith('#') && !n.startsWith('data-');

function buildProps(d: CemDeclaration): PropModel[] {
  const byName = new Map<string, PropModel>();
  const memberByName = new Map((d.members ?? []).map((m) => [m.name, m]));
  for (const a of d.attributes ?? []) {
    const name = a.fieldName ?? camel(a.name);
    if (!isPublicName(a.name) || !isPublicName(name)) continue;
    const member = memberByName.get(name);
    const type = sanitizeType(a.type?.text ?? member?.type?.text);
    byName.set(name, {
      name,
      attr: a.name,
      type,
      kind: kindOf(type),
      description: a.description ?? member?.description ?? '',
      ...((a.default ?? member?.default) !== undefined
        ? { default: a.default ?? member?.default }
        : {}),
    });
  }
  for (const m of d.members ?? []) {
    if (m.kind !== 'field' || m.static || m.readonly) continue;
    if (m.privacy === 'private' || m.privacy === 'protected') continue;
    if (!isPublicName(m.name) || byName.has(m.name)) continue;
    if (m.type === undefined) continue;
    const type = sanitizeType(m.type.text);
    byName.set(m.name, {
      name: m.name,
      type,
      kind: kindOf(type),
      description: m.description ?? '',
      ...(m.default !== undefined ? { default: m.default } : {}),
    });
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function buildEvents(d: CemDeclaration): EventModel[] {
  const events = [...(d.events ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  const out: EventModel[] = events.map((e) => ({
    name: e.name,
    suffix: pascal(e.name.replace(/^bb-/, '')),
    description: e.description ?? '',
    ...(eventDetail(e.type?.text) !== undefined
      ? { detail: eventDetail(e.type?.text) as string }
      : {}),
  }));
  // Keep handler names unique inside one element.
  const seen = new Set<string>();
  for (const e of out) {
    if (seen.has(e.suffix)) e.suffix = pascal(e.name);
    seen.add(e.suffix);
  }
  return out;
}

export function buildModel(cem: Cem): ElementModel[] {
  const elements: ElementModel[] = [];
  for (const mod of cem.modules ?? []) {
    for (const d of mod.declarations ?? []) {
      if (!d.tagName || !d.name) continue;
      const rawModel = d.bonbon?.model;
      const model = rawModel
        ? { prop: rawModel.property, event: cleanModelEvent(rawModel.event) }
        : undefined;
      elements.push({
        tag: d.tagName,
        className: d.name,
        pascal: pascal(d.tagName.replace(/^bb-/, '')),
        module: moduleOf(mod.path),
        summary: d.summary ?? '',
        description: d.description ?? '',
        props: buildProps(d),
        events: buildEvents(d),
        slots: [...(d.slots ?? [])]
          .map((s) => ({
            name: s.name,
            ident: s.name === '' ? 'default' : camel(s.name),
            description: s.description ?? '',
          }))
          .sort((a, b) => a.name.localeCompare(b.name)),
        parts: [...(d.cssParts ?? [])]
          .map((p) => ({ name: p.name, description: p.description ?? '' }))
          .sort((a, b) => a.name.localeCompare(b.name)),
        cssProperties: [...(d.cssProperties ?? [])]
          .map((p) => ({ name: p.name, description: p.description ?? '' }))
          .sort((a, b) => a.name.localeCompare(b.name)),
        states: d.bonbon?.states ?? [],
        ...(model && model.event && model.prop ? { model } : {}),
      });
    }
  }
  return elements.sort((a, b) => a.tag.localeCompare(b.tag));
}

/** The model property of an element, when it exists among its props. */
export function modelProp(el: ElementModel): PropModel | undefined {
  return el.model ? el.props.find((p) => p.name === el.model?.prop) : undefined;
}
