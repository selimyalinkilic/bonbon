/**
 * Builds an import map for the unbundled `bonbon-ui` dist modules so a strict-CSP page can load
 * them (and the hydration support) without a bundler. Files are exposed under `/fs/<path from the
 * repository root>`, so relative imports inside packages keep working.
 */
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const CONDITIONS = ['browser', 'import', 'module', 'default'];

type Exports = string | null | { [key: string]: Exports } | Exports[];

function pickTarget(value: Exports, wildcard?: string): string | undefined {
  if (typeof value === 'string')
    return wildcard === undefined ? value : value.replaceAll('*', wildcard);
  if (value === null) return undefined;
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = pickTarget(item, wildcard);
      if (hit) return hit;
    }
    return undefined;
  }
  for (const [key, inner] of Object.entries(value)) {
    if (!CONDITIONS.includes(key)) continue;
    const hit = pickTarget(inner, wildcard);
    if (hit) return hit;
  }
  return undefined;
}

function resolveExports(exports: Exports, subpath: string): string | undefined {
  const map =
    typeof exports === 'object' && exports && !Array.isArray(exports) && '.' in exports
      ? exports
      : { '.': exports };
  const direct = map[subpath];
  if (direct !== undefined) return pickTarget(direct);
  for (const [key, value] of Object.entries(map)) {
    const star = key.indexOf('*');
    if (star < 0) continue;
    const [head, tail] = [key.slice(0, star), key.slice(star + 1)];
    if (subpath.startsWith(head) && subpath.endsWith(tail) && subpath.length >= key.length - 1) {
      return pickTarget(value, subpath.slice(head.length, subpath.length - tail.length));
    }
  }
  return undefined;
}

function findPackageDir(fromDir: string, name: string): string | undefined {
  let dir = fromDir;
  for (;;) {
    const candidate = join(dir, 'node_modules', name);
    if (existsSync(join(candidate, 'package.json'))) return realpathSync(candidate);
    const parent = dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

function resolveBare(specifier: string, fromFile: string): string | undefined {
  const parts = specifier.split('/');
  const name = specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]!;
  const rest = specifier.slice(name.length);
  const pkgDir = findPackageDir(dirname(fromFile), name);
  if (!pkgDir) return undefined;
  const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')) as {
    exports?: Exports;
    module?: string;
    main?: string;
  };
  const target =
    pkg.exports !== undefined
      ? resolveExports(pkg.exports, `.${rest}`)
      : rest
        ? `.${rest}`
        : (pkg.module ?? pkg.main ?? './index.js');
  return target ? join(pkgDir, target) : undefined;
}

const IMPORT_RE =
  /(?:^|[\s;}])(?:import|export)\s*(?:[\w*{}\s,$]*?\s*from\s*)?["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/g;

export function specifiersOf(code: string): string[] {
  return [...code.matchAll(IMPORT_RE)].map((m) => (m[1] ?? m[2])!);
}

/** URL path under which `/fs/` serves `file`. */
export function fsUrl(repoRoot: string, file: string): string {
  return `/fs/${relative(repoRoot, file).split(sep).join('/')}`;
}

/**
 * Crawls `entries` (absolute files) and returns `{ imports }` mapping every bare specifier
 * reached to its `/fs/` URL.
 */
export function buildImportMap(
  repoRoot: string,
  entries: string[],
): { imports: Record<string, string> } {
  const imports: Record<string, string> = {};
  const seen = new Set<string>();
  const queue = entries.map((e) => realpathSync(e));
  while (queue.length) {
    const file = queue.pop()!;
    if (seen.has(file) || !statSync(file, { throwIfNoEntry: false })?.isFile()) continue;
    seen.add(file);
    for (const spec of specifiersOf(readFileSync(file, 'utf8'))) {
      if (/^(?:[a-z]+:|\/)/.test(spec)) continue;
      if (spec.startsWith('.')) {
        queue.push(resolve(dirname(file), spec));
        continue;
      }
      const target = resolveBare(spec, file);
      if (!target || !existsSync(target)) continue;
      const real = realpathSync(target);
      imports[spec] ??= fsUrl(repoRoot, real);
      queue.push(real);
    }
  }
  return {
    imports: Object.fromEntries(Object.entries(imports).sort(([a], [b]) => a.localeCompare(b))),
  };
}
