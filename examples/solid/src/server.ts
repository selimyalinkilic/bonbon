import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const client = join(root, 'dist/client');
const template = readFileSync(join(client, 'index.html'), 'utf8');
const { render } = (await import(
  pathToFileURL(join(root, 'dist/server/entry-server.js')).href
)) as {
  render: () => { html: string; head: string };
};

const TYPES: Record<string, string> = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.map': 'application/json',
};
const THEMES = ['light', 'dark', 'system'];

/** The theme in the `bb-theme` cookie that `bb-theme-toggle` writes; anything else is `system`. */
function themeFromCookie(header: string | undefined): string {
  const value = header
    ?.split(';')
    .map((part) => part.trim().split('='))
    .find(([name]) => name === 'bb-theme')?.[1];
  return value && THEMES.includes(value) ? value : 'system';
}

/** The built file for a request path, or null (also for anything that climbs out of the folder). */
function staticFile(pathname: string): string | null {
  if (pathname === '/') return null;
  const file = normalize(join(client, pathname));
  if (!file.startsWith(client) || !existsSync(file) || !statSync(file).isFile()) return null;
  return file;
}

const server = createServer((req, res) => {
  const file = staticFile(new URL(req.url ?? '/', 'http://localhost').pathname);
  if (file) {
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
    return;
  }
  try {
    const { html, head } = render();
    const page = template
      .replace('<!--app-theme-->', themeFromCookie(req.headers.cookie))
      .replace('<!--app-head-->', () => head)
      .replace('<!--app-html-->', () => html);
    res.setHeader('content-type', 'text/html');
    res.end(page);
  } catch (error) {
    console.error(error);
    res.statusCode = 500;
    res.end('Server error');
  }
});

const port = Number(process.env['PORT'] ?? 4000);
server.listen(port, process.env['HOST'] ?? '127.0.0.1', () => {
  console.log(`Solid example listening on ${port}`);
});
