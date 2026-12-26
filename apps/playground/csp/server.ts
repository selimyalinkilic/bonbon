/**
 * Strict-CSP fixture server (WP-52). Two pages list every element in the custom elements
 * manifest:
 *
 *   /csp/client.html  client-rendered, CDN bundle, the standards client policy
 *   /csp/ssr.html     server-rendered (Declarative Shadow DOM) and hydrated; `style-src` lists
 *                     `styleHashes(html)`, `script-src` lists `themeInitScriptHash` (inlined
 *                     theme-init) and the import map hash
 *
 * Both policies are built with `contentSecurityPolicy()` from `bonbon-ui` (dist/ssr/csp.js); the
 * SSR page uses the *committed* `themeInitScriptHash`, so a changed `theme-init` fails the page
 * until `packages/core/scripts/csp-hashes.ts` regenerates the hash.
 *
 * Run after `pnpm build`: `node apps/playground/csp/server.ts` (port: BONBON_CSP_PORT, 4185; 4190 is a Fetch "bad port").
 */
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { buildImportMap, fsUrl } from './import-map.ts';

const HERE = fileURLToPath(new URL('.', import.meta.url));
export const REPO_ROOT = resolve(HERE, '..', '..', '..');
const CORE_DIST = join(REPO_ROOT, 'packages/core/dist');
const TOKENS_DIST = join(REPO_ROOT, 'packages/tokens/dist');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

interface CspModule {
  cspHash(text: string): string;
  styleHashes(html: string): string[];
  contentSecurityPolicy(options?: {
    styleHashes?: readonly string[];
    scriptHashes?: readonly string[];
  }): string;
  themeInitScriptHash: string;
}

interface Cem {
  modules?: { path?: string; declarations?: { tagName?: string }[] }[];
}

const load = async <T>(file: string): Promise<T> =>
  (await import(pathToFileURL(join(CORE_DIST, file)).href)) as T;

/** Every element tag in the manifest with its module directory name. */
/** `src/components/accordion/class.ts` holds `bb-accordion-item` too. */
const folderOf = (path = ''): string => /components\/([^/]+)\//.exec(path)?.[1] ?? '';

export function elementsOf(cem: Cem): { tag: string; dir: string }[] {
  const out: { tag: string; dir: string }[] = [];
  for (const mod of cem.modules ?? []) {
    for (const decl of mod.declarations ?? []) {
      if (decl.tagName) out.push({ tag: decl.tagName, dir: folderOf(mod.path) });
    }
  }
  return out.sort((a, b) => a.tag.localeCompare(b.tag));
}

/** Sample markup per tag; elements without a sample get a text label. */
const SAMPLES: Record<string, string> = {
  'bb-icon': '<bb-icon name="check" label="Tamam"></bb-icon>',
  'bb-loading-dots': '<bb-loading-dots label="Yükleniyor"></bb-loading-dots>',
};

function sampleFor(tag: string): string {
  return SAMPLES[tag] ?? `<${tag} data-testid="${tag}">Kaydet</${tag}>`;
}

function body(tags: string[]): string {
  return tags.map((t) => `<p class="cell" data-tag="${t}">${sampleFor(t)}</p>`).join('\n');
}

const HEAD_LINKS = `<link rel="stylesheet" href="/tokens/tokens.css" />
<link rel="stylesheet" href="/tokens/themes.css" />
<link rel="stylesheet" href="/dist/styles/motion.css" />
<link rel="stylesheet" href="/csp/page.css" />`;

const PAGE_CSS = `body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; background: var(--bb-surface, Canvas); color: var(--bb-ink, CanvasText); }
.cell { margin: 0 0 12px; }
`;

function clientPage(tags: string[]): string {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>CSP client page</title>
${HEAD_LINKS}
<script type="module" src="/dist/theme/theme-init.js"></script>
<script type="module" src="/csp/client-entry.js"></script>
</head>
<body>
<main>
${body(tags)}
</main>
</body>
</html>
`;
}

export interface SsrPage {
  html: string;
  policy: string;
}

/** Options: `mutateThemeInit` flips one byte of the inlined script (gate self-test). */
async function ssrPage(
  elements: { tag: string; dir: string }[],
  options: { mutateThemeInit?: boolean } = {},
): Promise<SsrPage> {
  const csp = await load<CspModule>('ssr/csp.js');
  const ssr = await load<{ renderToString(input: string): Promise<string> }>('ssr/index.js');
  const { themeInitScript } = await load<{ themeInitScript: string }>('theme/theme-init.js');
  const icons = await load<{ registerIcons(icons: Record<string, unknown>): void }>(
    'internal/icon.js',
  );
  const iconCheck = ((await import(pathToFileURL(ICON_MODULE).href)) as { default: unknown })
    .default;
  icons.registerIcons({ iconCheck });
  for (const { dir } of elements) await load(`components/${dir}/index.js`);

  const rendered = await ssr.renderToString(body(elements.map((e) => e.tag)));
  const importMap = JSON.stringify(
    buildImportMap(REPO_ROOT, [
      join(CORE_DIST, 'ssr/hydrate-support.js'),
      ...elements.map((e) => join(CORE_DIST, `components/${e.dir}/index.js`)),
    ]),
  );
  const inlineTheme = options.mutateThemeInit
    ? themeInitScript.replace('bb-theme', 'bb-themf')
    : themeInitScript;
  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>CSP SSR page</title>
<script>${inlineTheme}</script>
<script type="importmap">${importMap}</script>
${HEAD_LINKS}
<script type="module" src="/csp/ssr-entry.js"></script>
</head>
<body>
<main>
${rendered}
</main>
</body>
</html>
`;
  const policy = csp.contentSecurityPolicy({
    styleHashes: csp.styleHashes(html),
    scriptHashes: [csp.themeInitScriptHash, csp.cspHash(importMap)],
  });
  return { html, policy };
}

const ICON_MODULE = join(REPO_ROOT, 'packages/icons/dist/icons/check.js');

/** CDN bundle plus the one icon the samples use. */
function clientEntry(): string {
  return `import { registerIcons } from '/dist/cdn/bonbon.js';
import iconCheck from '${fsUrl(REPO_ROOT, realpathSync(ICON_MODULE))}';
registerIcons({ iconCheck });
`;
}

/** Hydration support first, then the icon registry and every element module. */
function ssrEntry(elements: { dir: string }[]): string {
  return [
    "import '/dist/ssr/hydrate-support.js';",
    "import { registerIcons } from '/dist/internal/icon.js';",
    `import iconCheck from '${fsUrl(REPO_ROOT, realpathSync(ICON_MODULE))}';`,
    ...elements.map((e) => `import '/dist/components/${e.dir}/index.js';`),
    'registerIcons({ iconCheck });',
    '',
  ].join('\n');
}

/** Files under `/fs/` are limited to installed packages and workspace build output. */
function allowedFsFile(file: string): boolean {
  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) return false;
  const real = realpathSync(file);
  const rel = real
    .slice(REPO_ROOT.length + 1)
    .split(sep)
    .join('/');
  return (
    real.startsWith(REPO_ROOT + sep) &&
    (rel.startsWith('node_modules/') || /^packages\/[^/]+\/dist\//.test(rel))
  );
}

export async function startCspServer(
  port = 0,
): Promise<{ server: Server; url: string; close(): Promise<void> }> {
  const cem = (): Cem =>
    JSON.parse(readFileSync(join(CORE_DIST, 'custom-elements.json'), 'utf8')) as Cem;
  const mounts: [string, string][] = [
    ['/dist/', CORE_DIST],
    ['/tokens/', TOKENS_DIST],
    ['/fs/', REPO_ROOT],
  ];

  const server = createServer((req, res) => {
    void (async () => {
      try {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const path = decodeURIComponent(url.pathname);
        const send = (
          status: number,
          type: string,
          data: string | Buffer,
          policy?: string,
        ): void => {
          res.writeHead(status, {
            'Cache-Control': 'no-store',
            'Content-Type': type,
            ...(policy ? { 'Content-Security-Policy': policy } : {}),
          });
          res.end(data);
        };
        const csp = await load<CspModule>('ssr/csp.js');
        const clientPolicy = csp.contentSecurityPolicy();
        const elements = elementsOf(cem());

        if (path === '/csp/client.html')
          return send(200, TYPES['.html']!, clientPage(elements.map((e) => e.tag)), clientPolicy);
        if (path === '/csp/ssr.html') {
          const page = await ssrPage(elements, {
            mutateThemeInit: url.searchParams.get('mutate') === 'theme-init',
          });
          return send(200, TYPES['.html']!, page.html, page.policy);
        }
        if (path === '/csp/client-entry.js')
          return send(200, TYPES['.js']!, clientEntry(), clientPolicy);
        if (path === '/csp/ssr-entry.js')
          return send(200, TYPES['.js']!, ssrEntry(elements), clientPolicy);
        if (path === '/csp/page.css') return send(200, TYPES['.css']!, PAGE_CSS, clientPolicy);

        for (const [prefix, root] of mounts) {
          if (!path.startsWith(prefix)) continue;
          const file = normalize(join(root, path.slice(prefix.length)));
          if (!file.startsWith(root + sep)) break;
          if (
            prefix === '/fs/'
              ? !allowedFsFile(file)
              : !statSync(file, { throwIfNoEntry: false })?.isFile()
          )
            break;
          return send(
            200,
            TYPES[extname(file)] ?? 'application/octet-stream',
            readFileSync(file),
            clientPolicy,
          );
        }
        send(404, 'text/plain', 'not found');
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(String(error));
      }
    })();
  });

  await new Promise<void>((done) => server.listen(port, '127.0.0.1', done));
  const address = server.address();
  const actual = typeof address === 'object' && address ? address.port : 0;
  return {
    server,
    url: `http://127.0.0.1:${actual}`,
    close: () => new Promise((done) => server.close(() => done())),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { url } = await startCspServer(Number(process.env['BONBON_CSP_PORT'] ?? 4185));
  console.log(`CSP fixture server on ${url}/csp/client.html and ${url}/csp/ssr.html`);
}
