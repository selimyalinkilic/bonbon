/**
 * The tool with the packages as they are here, as long as they are not on npm:
 *
 *   pnpm build && pnpm --filter @bonbon-ui/create try <folder> [options of the tool]
 *
 * Packs them, makes the project and installs it from the packed files.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

import { terminal } from '../src/ask.js';
import { run } from '../src/cli.js';

const packages = resolve(import.meta.dirname, '../..');
const [folder, ...options] = process.argv.slice(2);
if (!folder || folder.startsWith('-')) throw new Error('Name the folder of the project first.');
const target = resolve(process.env['INIT_CWD'] ?? process.cwd(), folder.replace(/^~/, homedir()));

const people = process.stdin.isTTY && process.stdout.isTTY;
const code = await run([target, '--no-install', ...options], {
  cwd: process.cwd(),
  env: process.env,
  stdout: (text) => void (text.startsWith('\nNext') || process.stdout.write(text)),
  stderr: (text) => process.stderr.write(text),
  exec: () => 0,
  ...(people ? { ask: terminal(process.stdin, process.stdout) } : {}),
});
if (code) process.exit(code);

interface Manifest {
  dependencies: Record<string, string>;
  overrides?: Record<string, string>;
}
const file = join(target, 'package.json');
const manifest = JSON.parse(readFileSync(file, 'utf8')) as Manifest;
const packs = join(target, '.packs');
mkdirSync(packs, { recursive: true });
manifest.overrides = {};
for (const dir of readdirSync(packages)) {
  const { name } = JSON.parse(readFileSync(join(packages, dir, 'package.json'), 'utf8')) as {
    name: string;
  };
  // These come with the elements; the others only when the project names them.
  const always = name === '@bonbon-ui/icons';
  if (!always && !manifest.dependencies[name]) continue;
  const out = execFileSync('pnpm', ['pack', '--json', '--pack-destination', packs], {
    cwd: join(packages, dir),
    encoding: 'utf8',
  });
  const { filename } = JSON.parse(out) as { filename: string };
  const path = `file:./.packs/${filename.split(/[\\/]/).at(-1)}`;
  if (always) manifest.overrides[name] = path;
  else {
    manifest.dependencies[name] = path;
    manifest.overrides[name] = `$${name}`;
  }
}
writeFileSync(file, `${JSON.stringify(manifest, undefined, 2)}\n`);
execFileSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: target, stdio: 'inherit' });
console.log(`\nNext:\n  cd ${target}\n  npm run dev`);
