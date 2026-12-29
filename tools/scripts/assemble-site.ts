/**
 * Puts the built docs and playground into one static folder (`_site`), the way
 * bonbonui.dev serves them:
 *
 *   /             docs (Astro)
 *   /themes/      the theme builder (a docs page)
 *   /fixtures/    the plain test pages of apps/playground
 *
 *   pnpm build:site   (builds only the packages the site needs)
 *
 * The fixture pages are built for the site root (`/assets`, `/pages`, which its tests rely on), so
 * their paths are rewritten to `/fixtures/...` here instead of changing its config. The docs are built
 * for `http://localhost:4321` unless DOCS_SITE_URL was set; that is replaced by SITE_URL.
 * Any address but the public one (the development site) is kept out of search engines.
 */
import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', '..');
const out = join(root, '_site');
const publicUrl = 'https://bonbonui.dev';
const siteUrl = (process.env.SITE_URL || publicUrl).replace(/\/$/, '');

const parts = [
  { from: 'apps/docs/dist', to: '' },
  { from: 'apps/playground/dist', to: 'fixtures' },
] as const;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const file = join(dir, name);
    return statSync(file).isDirectory() ? walk(file) : [file];
  });
}

function rewrite(dir: string, change: (text: string) => string, extensions: string[]): number {
  let changed = 0;
  for (const file of walk(dir)) {
    if (!extensions.some((e) => file.endsWith(e))) continue;
    const before = readFileSync(file, 'utf8');
    const after = change(before);
    if (after !== before) {
      writeFileSync(file, after);
      changed++;
    }
  }
  return changed;
}

for (const { from } of parts) {
  if (!existsSync(join(root, from, 'index.html'))) {
    console.error(`site: ${from} is missing or has no index.html. Run \`pnpm build\` first.`);
    process.exit(1);
  }
}

rmSync(out, { recursive: true, force: true });
// Docs first (they own the root), then the folders that sit beside its pages.
for (const { from, to } of parts) cpSync(join(root, from), join(out, to), { recursive: true });

const docs = rewrite(out, (text) => text.replaceAll('http://localhost:4321', siteUrl), [
  '.html',
  '.xml',
  '.txt',
  '.json',
]);
const fixtures = rewrite(
  join(out, 'fixtures'),
  (text) => text.replace(/(["'(=])\/(assets|pages|src)\//g, '$1/fixtures/$2/'),
  ['.html', '.js', '.css'],
);

// The frames of the docs are pages of their own, but nobody should land on them from a search.
rewrite(out, (text) => text.replace(/<url><loc>[^<]*\/preview\/[^<]*<\/loc>.*?<\/url>/g, ''), [
  '.xml',
]);
// Test pages are never indexed; the development site not at all.
rewrite(
  siteUrl === publicUrl ? join(out, 'fixtures') : out,
  (text) => text.replace('<head>', '<head><meta name="robots" content="noindex">'),
  ['.html'],
);

console.log(
  `site: ${out} (docs ${docs} files set to ${siteUrl}, fixtures ${fixtures} files rewritten)`,
);
