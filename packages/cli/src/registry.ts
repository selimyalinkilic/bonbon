import { existsSync, readFileSync } from 'node:fs';

import { CliError } from './errors.js';

export interface ComponentEntry {
  tags: string[];
  files: string[];
  deps: string[];
  packages: string[];
  icons: string[];
}

export interface Registry {
  core: string;
  themeInit: string;
  theme: {
    accents: string[];
    motions: string[];
    depths: Record<string, string>;
    radii: Record<string, string>;
  };
  components: Record<string, ComponentEntry>;
  files: Record<string, string>;
  icons: Record<string, string>;
}

let cached: Registry | undefined;

/** Loads `registry.json`, built by `scripts/build-registry.ts` (next to the compiled files). */
export function loadRegistry(): Registry {
  if (cached) return cached;
  const candidates = [
    process.env['BONBON_REGISTRY_FILE'],
    new URL('./registry.json', import.meta.url).pathname,
    new URL('../dist/registry.json', import.meta.url).pathname,
  ];
  for (const file of candidates) {
    if (file && existsSync(file)) {
      cached = JSON.parse(readFileSync(file, 'utf8')) as Registry;
      return cached;
    }
  }
  throw new CliError(
    'The component registry is missing. Run "pnpm -F @bonbon-ui/cli build" to generate dist/registry.json.',
  );
}
