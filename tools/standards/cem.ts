/**
 * Custom Elements Manifest checks (PLAN addendum 18.3): JSON schema (ajv), the toolkit
 * validator, and the keyboard + a11y contract of every element.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { validateCem } from '@wc-toolkit/cem-validator';
import { Ajv } from 'ajv';

import type { Cem, CemDeclaration } from './cem-to-html-validate.ts';

const require = createRequire(import.meta.url);

/** JSON-schema errors of a manifest, as readable lines. */
export function schemaErrors(manifest: unknown): string[] {
  const schema = require('custom-elements-manifest/schema.json') as object;
  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  if (validate(manifest)) return [];
  return (validate.errors ?? []).map((e) => `schema: ${e.instancePath || '/'} ${e.message ?? ''}`);
}

export interface A11yContract {
  keys?: readonly unknown[];
  /** Older spelling of `keys`. */
  keyboard?: readonly unknown[];
  roles?: readonly string[];
  /** Single-role spelling of `roles`. */
  role?: string;
  pattern?: string;
}

/** Looks up the `<name>.a11y` contract of a tag. */
export type A11yLookup = (tag: string, modulePath?: string) => Promise<A11yContract | undefined>;

/** Reads `dist/components/<name>/<name>.a11y.js` below `coreDist`. */
export function distA11yLookup(coreDist: string): A11yLookup {
  return async (tag, modulePath) => {
    const name = tag.replace(/^bb-/, '');
    let file = resolve(coreDist, `components/${name}/${name}.a11y.js`);
    if (!existsSync(file)) {
      // Child elements (accordion-item, radio-group) share the contract of their component folder.
      const dir = /components\/([^/]+)\//.exec(modulePath ?? '')?.[1];
      if (!dir) return undefined;
      file = resolve(coreDist, `components/${dir}/${dir}.a11y.js`);
      if (!existsSync(file)) return undefined;
    }
    const mod = (await import(pathToFileURL(file).href)) as { a11y?: A11yContract };
    return mod.a11y;
  };
}

/** Every element has a keyboard map and ARIA roles, either in the manifest or as `<name>.a11y`. */
export async function contractErrors(manifest: Cem, lookup: A11yLookup): Promise<string[]> {
  const errors: string[] = [];
  for (const mod of manifest.modules ?? []) {
    for (const decl of mod.declarations ?? ([] as CemDeclaration[])) {
      if (decl.kind !== 'class' || !decl.tagName) continue;
      const inManifest = (decl as { bonbon?: { keyboard?: unknown; a11y?: unknown } }).bonbon;
      if (inManifest?.keyboard && inManifest.a11y) continue;
      const contract = await lookup(decl.tagName, mod.path);
      if (!contract) errors.push(`<${decl.tagName}>: no keyboard/a11y contract (<name>.a11y)`);
      else {
        if (!(contract.keys ?? contract.keyboard))
          errors.push(`<${decl.tagName}>: a11y contract has no keyboard map`);
        if (!(contract.roles?.length || contract.role))
          errors.push(`<${decl.tagName}>: a11y contract has no roles`);
      }
    }
  }
  return errors;
}

/** Toolkit validation (package.json wiring, descriptions). Returns messages instead of throwing. */
export function toolkitErrors(manifest: Cem, cemFile: string): string[] {
  const packageJsonPath = resolve(dirname(cemFile), '..', 'package.json');
  try {
    validateCem(
      manifest as never,
      {
        packageJsonPath,
        cemFileName: cemFile,
        logErrors: false,
        exclude: ['BonbonElement'],
        rules: { packageJson: { exports: 'off' } },
      } as never,
    );
    return [];
  } catch (error) {
    return [`cem-validator: ${error instanceof Error ? error.message : String(error)}`];
  }
}

export async function checkCemFile(cemFile: string, lookup: A11yLookup): Promise<string[]> {
  const manifest = JSON.parse(readFileSync(cemFile, 'utf8')) as Cem;
  return [
    ...schemaErrors(manifest),
    ...toolkitErrors(manifest, cemFile),
    ...(await contractErrors(manifest, lookup)),
  ];
}
