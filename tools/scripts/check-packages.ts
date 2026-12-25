/**
 * Checks what npm users would get (run `pnpm build` first): every target of `exports`, `bin`,
 * `main` and `types` is a file in the packed package, a README and a LICENSE are included, and the
 * package metadata is filled in. Nothing is published.
 *
 *   pnpm build && pnpm check:packages
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export interface Manifest {
  name: string;
  private?: boolean;
  [field: string]: unknown;
}

const REQUIRED = ['description', 'license', 'repository', 'homepage', 'types', 'files'] as const;

/** Every path string inside a manifest value, however deep the conditions are nested. */
export function targets(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(targets);
  return [];
}

/** Problems of one package, given its manifest and the paths inside its tarball. */
export function problemsOf(manifest: Manifest, packed: readonly string[]): string[] {
  const files = packed.map((file) => `./${file.replace(/^\.\//, '')}`);
  const problems: string[] = [];
  if (manifest.private) problems.push('is marked private');
  for (const field of REQUIRED) if (!manifest[field]) problems.push(`has no "${field}"`);
  if (!('sideEffects' in manifest)) problems.push('has no "sideEffects"');
  for (const name of ['README.md', 'LICENSE'])
    if (!files.includes(`./${name}`)) problems.push(`does not include ${name}`);
  const all = ['exports', 'bin', 'main', 'types'].flatMap((field) => targets(manifest[field]));
  for (const target of new Set(all)) {
    const [before, after] = target.split('*');
    const found =
      after === undefined
        ? files.includes(target)
        : files.some((file) => file.startsWith(before!) && file.endsWith(after));
    if (!found) problems.push(`points to ${target}, which is not in the package`);
  }
  return problems;
}

function main(): void {
  const root = resolve(import.meta.dirname, '..', '..', 'packages');
  let failed = 0;
  for (const dir of readdirSync(root).sort()) {
    const cwd = join(root, dir);
    const manifest = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')) as Manifest;
    const out = execFileSync('pnpm', ['pack', '--dry-run', '--json'], { cwd, encoding: 'utf8' });
    const { files } = JSON.parse(out) as { files: { path: string }[] };
    const problems = problemsOf(
      manifest,
      files.map((file) => file.path),
    );
    failed += problems.length;
    console.log(`${problems.length ? 'FAIL' : 'ok  '}  ${manifest.name} (${files.length} files)`);
    for (const problem of problems) console.log(`      ${problem}`);
  }
  if (failed > 0) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
