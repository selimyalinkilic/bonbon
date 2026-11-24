/**
 * Static server with headers for the standards gates.
 *
 *   /fixtures/**           tools/standards/fixtures (no CSP)
 *   /dist/**               packages/core/dist
 *   /tokens/**             packages/tokens/dist
 *   /__page/<tag>.html     generated gate page (query: dir, theme, repeat)
 *   /csp-client/<path>     any of the above under the client policy
 *   /csp-ssr/__ssr/<tag>.html  server-rendered tag under the policy with style hashes
 *
 * Run directly (`node tools/standards/server.ts`) or import `startServer`.
 */
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import type { Cem } from './cem-to-html-validate.ts';
import { GATE_CSS, renderGatePage } from './pages.ts';

const HERE = fileURLToPath(new URL('.', import.meta.url));
export const REPO_ROOT = resolve(HERE, '..', '..');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/** Client page policy (PLAN addendum 18.3). */
export const CLIENT_POLICY =
  "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; require-trusted-types-for 'script'; trusted-types lit-html";

export function sha256(text: string): string {
  return `'sha256-${createHash('sha256').update(text).digest('base64')}'`;
}

/** Policy for server-rendered pages: `style-src 'self'` plus the hash of every inline style. */
export function ssrPolicy(html: string): string {
  const hashes = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) =>
    sha256(m[1] ?? ''),
  );
  return CLIENT_POLICY.replace(
    "style-src 'self'",
    `style-src 'self' ${[...new Set(hashes)].join(' ')}`.trim(),
  );
}

export interface ServerOptions {
  port?: number;
  coreDist?: string;
  tokensDist?: string;
  fixtures?: string;
  cemFile?: string;
}

export async function startServer(
  options: ServerOptions = {},
): Promise<{ server: Server; url: string; close(): Promise<void> }> {
  const coreDist = options.coreDist ?? join(REPO_ROOT, 'packages/core/dist');
  const tokensDist = options.tokensDist ?? join(REPO_ROOT, 'packages/tokens/dist');
  const fixtures = options.fixtures ?? join(HERE, 'fixtures');
  const cemFile = options.cemFile ?? join(coreDist, 'custom-elements.json');
  const mounts: [string, string][] = [
    ['/fixtures/', fixtures],
    ['/dist/', coreDist],
    ['/tokens/', tokensDist],
  ];

  const loadCem = (): Cem => JSON.parse(readFileSync(cemFile, 'utf8')) as Cem;

  async function ssrPage(tag: string): Promise<string> {
    const ssr = (await import(pathToFileURL(join(coreDist, 'ssr/index.js')).href)) as {
      renderToString(input: string): Promise<string>;
    };
    await import(
      pathToFileURL(join(coreDist, `components/${tag.replace(/^bb-/, '')}/index.js`)).href
    );
    const body = await ssr.renderToString(`<${tag}>Label</${tag}>`);
    return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>${tag}</title></head><body>${body}</body></html>\n`;
  }

  const server = createServer((req, res) => {
    void (async () => {
      try {
        const url = new URL(req.url ?? '/', 'http://localhost');
        let path = decodeURIComponent(url.pathname);
        let policy: string | undefined;
        if (path.startsWith('/csp-client/')) {
          policy = CLIENT_POLICY;
          path = path.slice('/csp-client'.length);
        }
        const headers: Record<string, string> = { 'Cache-Control': 'no-store' };
        const send = (status: number, type: string, body: string | Buffer): void => {
          if (policy) headers['Content-Security-Policy'] = policy;
          res.writeHead(status, { ...headers, 'Content-Type': type });
          res.end(body);
        };

        if (path === '/gate.css') return send(200, TYPES['.css']!, GATE_CSS);
        const page = /^\/__page\/([a-z0-9-]+)\.html$/.exec(path);
        if (page) {
          const q = url.searchParams;
          return send(
            200,
            TYPES['.html']!,
            renderGatePage(loadCem(), {
              tag: page[1]!,
              dir: q.get('dir') === 'rtl' ? 'rtl' : 'ltr',
              theme: q.get('theme') === 'dark' ? 'dark' : 'light',
              repeat: Number(q.get('repeat') ?? 0),
            }),
          );
        }
        const ssrMatch = /^\/csp-ssr\/__ssr\/([a-z0-9-]+)\.html$/.exec(path);
        if (ssrMatch) {
          const html = await ssrPage(ssrMatch[1]!);
          policy = ssrPolicy(html);
          return send(200, TYPES['.html']!, html);
        }

        for (const [prefix, root] of mounts) {
          if (!path.startsWith(prefix)) continue;
          const file = normalize(join(root, path.slice(prefix.length)));
          if (!file.startsWith(root + '/') || !statSync(file, { throwIfNoEntry: false })?.isFile())
            break;
          return send(200, TYPES[extname(file)] ?? 'application/octet-stream', readFileSync(file));
        }
        send(404, 'text/plain', 'not found');
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(String(error));
      }
    })();
  });

  await new Promise<void>((done) => server.listen(options.port ?? 0, '127.0.0.1', done));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  return {
    server,
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((done) => server.close(() => done())),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env['BONBON_STANDARDS_PORT'] ?? 4180);
  const { url } = await startServer({ port });
  console.log(`standards server on ${url}`);
}
