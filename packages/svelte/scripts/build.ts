/**
 * Svelte package build: validates that every generated .svelte file compiles, emits the
 * TypeScript parts with tsc, then copies the .svelte sources next to them (Svelte packages ship
 * components as source for the consumer's compiler).
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { compile } from 'svelte/compiler';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');

const folders = [
  'generated',
  'editor',
  'lightbox',
  'video',
  'cropper',
  'annotate',
  'hotspots',
  'form-builder',
  'charts',
].map((name) => {
  const from = join(root, 'src', name);
  const components = readdirSync(from).filter((f) => f.endsWith('.svelte'));
  if (components.length === 0) throw new Error(`No .svelte files in ${name}; run codegen first.`);
  for (const file of components)
    for (const generate of ['client', 'server'] as const)
      compile(readFileSync(join(from, file), 'utf8'), { filename: file, generate });
  return { from, to: join(dist, name), components };
});

rmSync(dist, { recursive: true, force: true });
execFileSync('pnpm', ['exec', 'tsc', '-p', 'tsconfig.build.json'], { cwd: root, stdio: 'inherit' });
for (const { from, to, components } of folders) {
  mkdirSync(to, { recursive: true });
  for (const file of [...components, 'index.js', 'index.d.ts'])
    cpSync(join(from, file), join(to, file));
  console.log(`svelte: ${components.length} components built`);
}
writeFileSync(join(dist, 'index.js'), "export * from './generated/index.js';\n");
writeFileSync(join(dist, 'index.d.ts'), "export * from './generated/index.js';\n");
