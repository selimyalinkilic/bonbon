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
const generated = join(root, 'src/generated');
const dist = join(root, 'dist');

const components = readdirSync(generated).filter((f) => f.endsWith('.svelte'));
if (components.length === 0) throw new Error('No generated .svelte files; run codegen first.');
for (const file of components) {
  compile(readFileSync(join(generated, file), 'utf8'), { filename: file, generate: 'client' });
  compile(readFileSync(join(generated, file), 'utf8'), { filename: file, generate: 'server' });
}

rmSync(dist, { recursive: true, force: true });
execFileSync('pnpm', ['exec', 'tsc', '-p', 'tsconfig.build.json'], { cwd: root, stdio: 'inherit' });
mkdirSync(join(dist, 'generated'), { recursive: true });
for (const file of [...components, 'index.js', 'index.d.ts']) {
  cpSync(join(generated, file), join(dist, 'generated', file));
}
writeFileSync(join(dist, 'index.js'), "export * from './generated/index.js';\n");
writeFileSync(join(dist, 'index.d.ts'), "export * from './generated/index.js';\n");
console.log(`svelte: ${components.length} components built`);
