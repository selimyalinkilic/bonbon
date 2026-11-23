/**
 * CEM to html-validate element metadata (PLAN addendum 18.3): permitted attributes, enum values,
 * booleans and void-ness of every custom element in a Custom Elements Manifest.
 *
 * Usage: tsx tools/standards/cem-to-html-validate.ts <custom-elements.json> [out.json]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export interface CemAttribute {
  name: string;
  type?: { text?: string };
}
export interface CemDeclaration {
  kind: string;
  name: string;
  tagName?: string;
  attributes?: CemAttribute[];
  slots?: { name: string }[];
}
export interface Cem {
  modules?: { path?: string; declarations?: CemDeclaration[] }[];
}

type AttributeMeta = { boolean?: true; enum?: (string | RegExp)[]; omit?: true };
export interface ElementMeta {
  flow: true;
  phrasing: true;
  interactive?: true;
  void?: true;
  permittedContent?: string[];
  attributes: Record<string, AttributeMeta>;
}

/** Split a TypeScript union type text into its members (top level only). */
function unionMembers(text: string): string[] {
  const members: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of text) {
    if ('({[<'.includes(ch)) depth++;
    else if (')}]>'.includes(ch)) depth--;
    if (ch === '|' && depth === 0) {
      members.push(current.trim());
      current = '';
    } else current += ch;
  }
  members.push(current.trim());
  return members.filter(Boolean);
}

const QUOTED = /^(['"])(.*)\1$/;

/** Attribute metadata from a CEM type text; `{}` means "any value". */
export function attributeMeta(typeText: string | undefined, name = ''): AttributeMeta {
  if (!typeText) return {};
  const all = unionMembers(typeText);
  const members = all.filter((m) => m !== 'null' && m !== 'undefined');
  if (members.length > 0 && members.every((m) => m === 'boolean')) {
    // `boolean | null` is a tri-state: absent, bare/`true`, or `false`.
    return all.includes('null') ? { enum: ['', 'true', 'false', name] } : { boolean: true };
  }
  if (members.length > 0 && members.every((m) => QUOTED.test(m))) {
    return { enum: members.map((m) => QUOTED.exec(m)![2]!) };
  }
  if (members.length > 0 && members.every((m) => m === 'number'))
    return { enum: [/^-?\d+(\.\d+)?$/] };
  return {};
}

export function buildMetadata(cem: Cem): Record<string, ElementMeta> {
  const table: Record<string, ElementMeta> = {};
  for (const mod of cem.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      if (decl.kind !== 'class' || !decl.tagName) continue;
      const attributes: Record<string, AttributeMeta> = {};
      for (const attr of decl.attributes ?? [])
        attributes[attr.name] = attributeMeta(attr.type?.text, attr.name);
      table[decl.tagName] = { flow: true, phrasing: true, permittedContent: ['@flow'], attributes };
    }
  }
  return table;
}

/** Declarative Shadow DOM attributes on `<template>`, present in SSR output. */
export const DSD_METADATA = {
  template: {
    attributes: {
      shadowrootmode: { enum: ['open', 'closed'] },
      shadowroot: { enum: ['open', 'closed'] },
      shadowrootdelegatesfocus: { boolean: true },
      shadowrootclonable: { boolean: true },
      shadowrootserializable: { boolean: true },
    },
  },
} as const;

export function loadCem(path: string): Cem {
  return JSON.parse(readFileSync(path, 'utf8')) as Cem;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [input, output] = process.argv.slice(2);
  if (!input) throw new Error('usage: cem-to-html-validate.ts <custom-elements.json> [out.json]');
  const json = JSON.stringify(buildMetadata(loadCem(input)), null, 2);
  if (output) writeFileSync(output, json + '\n');
  else process.stdout.write(json + '\n');
}
