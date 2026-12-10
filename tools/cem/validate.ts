/**
 * Validates a Custom Elements Manifest: schema and package.json wiring through
 * `@wc-toolkit/cem-validator`, plus the Bonbon rules (PLAN section 11.5 item 2).
 * Usage (from packages/core): tsx ../../tools/cem/validate.ts dist/custom-elements.json
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateCem } from '@wc-toolkit/cem-validator';

import { isNoState, STATE_DICTIONARY } from './state-dictionary.ts';

interface Described {
  name?: string;
  description?: string;
  type?: { text?: string };
}
interface Declaration {
  kind: string;
  name: string;
  tagName?: string;
  description?: string;
  attributes?: Described[];
  events?: Described[];
  cssParts?: Described[];
  slots?: Described[];
  cssProperties?: Described[];
  bonbon?: { states?: string[]; testidParts?: string[] };
}
interface Manifest {
  modules?: { declarations?: Declaration[] }[];
}

export function bonbonRules(manifest: Manifest): string[] {
  const errors: string[] = [];
  for (const mod of manifest.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      if (decl.kind !== 'class' || !decl.tagName) continue;
      const where = `<${decl.tagName}>`;
      if (!/^bb-[a-z0-9]+(-[a-z0-9]+)*$/.test(decl.tagName))
        errors.push(`${where}: tag must be bb-<kebab-name>`);
      if (!decl.description?.trim()) errors.push(`${where}: missing description`);
      if (!decl.bonbon?.states?.length) errors.push(`${where}: missing @state`);
      for (const state of decl.bonbon?.states ?? []) {
        if (!isNoState(state) && !(state in STATE_DICTIONARY))
          errors.push(
            `${where}: @state "${state}" is not in the data-state dictionary (tools/cem/state-dictionary.ts)`,
          );
      }
      if (!decl.bonbon?.testidParts?.length) errors.push(`${where}: missing @testid-part`);
      for (const a of decl.attributes ?? []) {
        if (!a.type?.text) errors.push(`${where}: attribute "${a.name}" has no type`);
      }
      for (const e of decl.events ?? []) {
        if (!e.type?.text) errors.push(`${where}: event "${e.name}" has no type`);
        if (!e.description?.trim()) errors.push(`${where}: event "${e.name}" has no description`);
      }
      for (const p of decl.cssParts ?? []) {
        if (!p.description?.trim()) errors.push(`${where}: part "${p.name}" has no description`);
      }
      for (const s of decl.slots ?? []) {
        if (!s.description?.trim())
          errors.push(`${where}: slot "${s.name || '(default)'}" has no description`);
      }
      for (const c of decl.cssProperties ?? []) {
        if (!c.name?.startsWith('--bb-'))
          errors.push(`${where}: css property "${c.name}" must start with --bb-`);
      }
      const parts = new Set((decl.cssParts ?? []).map((p) => p.name));
      for (const id of decl.bonbon?.testidParts ?? []) {
        if (!parts.has(id))
          errors.push(`${where}: @testid-part "${id}" is not a documented @csspart`);
      }
    }
  }
  return errors;
}

export function validateManifestFile(file: string): string[] {
  const manifest = JSON.parse(readFileSync(file, 'utf8')) as Manifest;
  const errors = bonbonRules(manifest);
  try {
    validateCem(
      manifest as never,
      {
        packageJsonPath: './package.json',
        cemFileName: file,
        logErrors: false,
        exclude: ['BonbonElement'],
        rules: { packageJson: { exports: 'off' } },
      } as never,
    );
  } catch (error) {
    errors.push(`cem-validator: ${error instanceof Error ? error.message : String(error)}`);
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2] ?? 'dist/custom-elements.json';
  const errors = validateManifestFile(file);
  if (errors.length > 0) {
    console.error(`CEM validation failed (${errors.length}):\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`CEM ok: ${file}`);
}
