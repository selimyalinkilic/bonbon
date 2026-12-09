/**
 * Snapshots what `bonbon add --eject` and `bonbon theme` need into `dist/registry.json`:
 * the source of every component (with the shared files its class imports), the icon modules it
 * imports, the theme-init snippet and the valid theme values. Read-only on the other packages.
 *
 *   tsx scripts/build-registry.ts [--core <dir>]
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, '..');
const packagesRoot = resolve(pkgRoot, '..');

const argCore = process.argv.indexOf('--core');
const coreSrc = resolve(
  argCore > 0 ? (process.argv[argCore + 1] ?? '') : join(packagesRoot, 'core', 'src'),
);
const iconsDist = join(packagesRoot, 'icons', 'dist', 'icons');

interface ComponentEntry {
  tags: string[];
  /** Files relative to the core src root, `index.ts` included. */
  files: string[];
  /** Other components whose class or index is imported. */
  deps: string[];
  /** Bare package names the files import (for example `lit`). */
  packages: string[];
  /** Icon names imported as `@bonbon-ui/icons/icons/<name>.js`. */
  icons: string[];
}

const SKIP_FILE = /(\.stories\.ts|\.a11y\.ts|\.test\.ts|\.spec\.ts|\.mdx|\.md)$/;
const SPEC = /(\bfrom|\bimport)\s*\(?\s*(['"])([^'"]+)\2/g;

const files = new Map<string, string>();
const read = (rel: string): string => {
  let text = files.get(rel);
  if (text === undefined) {
    text = readFileSync(join(coreSrc, rel), 'utf8');
    files.set(rel, text);
  }
  return text;
};

function resolveRelative(fromRel: string, spec: string): string {
  const joined = posix.normalize(posix.join(posix.dirname(fromRel), spec));
  return joined.replace(/\.js$/, '.ts');
}

function packageName(spec: string): string {
  const parts = spec.split('/');
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : (parts[0] ?? spec);
}

const names = readdirSync(join(coreSrc, 'components'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(coreSrc, 'components', d.name, 'class.ts')))
  .map((d) => d.name)
  .sort();

const components: Record<string, ComponentEntry> = {};

for (const name of names) {
  const seen = new Set<string>();
  const deps = new Set<string>();
  const packages = new Set<string>();
  const icons = new Set<string>();
  const queue = [`components/${name}/index.ts`, `components/${name}/class.ts`];
  while (queue.length > 0) {
    const rel = queue.pop() as string;
    if (seen.has(rel)) continue;
    seen.add(rel);
    const text = read(rel);
    for (const m of text.matchAll(SPEC)) {
      const spec = m[3] as string;
      if (spec.startsWith('.')) {
        const target = resolveRelative(rel, spec);
        const comp = /^components\/([^/]+)\//.exec(target)?.[1];
        if (comp !== undefined && comp !== name) {
          deps.add(comp);
          continue; // a dependency is ejected as its own component
        }
        if (!SKIP_FILE.test(target)) queue.push(target);
      } else if (!spec.startsWith('node:')) {
        const icon = /^@bonbon-ui\/icons\/icons\/(.+)\.js$/.exec(spec)?.[1];
        if (icon !== undefined) icons.add(icon);
        else packages.add(packageName(spec));
      }
    }
  }
  const tags = [...read(`components/${name}/index.ts`).matchAll(/define\(\s*'([^']+)'/g)].map(
    (m) => m[1] as string,
  );
  components[name] = {
    tags,
    files: [...seen]
      .filter((f) => !f.startsWith('components/') || f.startsWith(`components/${name}/`))
      .sort(),
    deps: [...deps].sort(),
    packages: [...packages].sort(),
    icons: [...icons].sort(),
  };
}

// A dependency's own files are listed under that component; the shared files it needs are merged
// at eject time. Collect every file's text once.
const contents: Record<string, string> = {};
for (const entry of Object.values(components)) for (const f of entry.files) contents[f] = read(f);

const iconModules: Record<string, string> = {};
for (const entry of Object.values(components)) {
  for (const icon of entry.icons) {
    const file = join(iconsDist, `${icon}.js`);
    if (existsSync(file)) iconModules[icon] = readFileSync(file, 'utf8');
  }
}

const themeInit = /themeInitScript\s*=\s*\n?\s*"((?:[^"\\]|\\.)*)"/.exec(
  readFileSync(join(coreSrc, 'theme', 'theme-init.ts'), 'utf8'),
);
if (!themeInit) throw new Error('Could not read themeInitScript from core/src/theme/theme-init.ts');

const modelUrl = pathToFileURL(join(packagesRoot, 'tokens', 'scripts', 'model.ts')).href;
const model = (await import(modelUrl)) as {
  ACCENTS: readonly string[];
  MOTION_CHARACTERS: readonly string[];
  DEPTHS: Record<string, string>;
  RADII: Record<string, string>;
};

const corePkg = JSON.parse(readFileSync(join(coreSrc, '..', 'package.json'), 'utf8')) as {
  name: string;
};

const registry = {
  core: corePkg.name,
  themeInit: JSON.parse(`"${themeInit[1]}"`) as string,
  theme: {
    accents: [...model.ACCENTS],
    motions: [...model.MOTION_CHARACTERS],
    depths: model.DEPTHS,
    radii: model.RADII,
  },
  components,
  files: contents,
  icons: iconModules,
};

const out = join(pkgRoot, 'dist');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'registry.json'), `${JSON.stringify(registry)}\n`);
console.log(`registry: ${names.length} components, ${Object.keys(contents).length} files`);
