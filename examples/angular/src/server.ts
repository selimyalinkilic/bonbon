import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

import { AngularNodeAppEngine, writeResponseToNodeResponse } from '@angular/ssr/node';

const browserDist = join(fileURLToPath(new URL('.', import.meta.url)), '../browser');
const engine = new AngularNodeAppEngine();

const TYPES: Record<string, string> = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
};

/** The built file for a request path, or null (also for anything that climbs out of the folder). */
function staticFile(pathname: string): string | null {
  const file = normalize(join(browserDist, pathname));
  if (!file.startsWith(browserDist) || !existsSync(file) || !statSync(file).isFile()) return null;
  return file;
}

const server = createServer((req, res) => {
  const file = staticFile(new URL(req.url ?? '/', 'http://localhost').pathname);
  if (file) {
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
    return;
  }
  engine
    .handle(req)
    .then((response) => {
      if (response) return writeResponseToNodeResponse(response, res);
      res.statusCode = 404;
      res.end('Not found');
    })
    .catch((error: unknown) => {
      console.error(error);
      res.statusCode = 500;
      res.end('Server error');
    });
});

const port = Number(process.env['PORT'] ?? 4000);
server.listen(port, process.env['HOST'] ?? '127.0.0.1', () => {
  console.log(`Angular example listening on ${port}`);
});

/** Required by the Angular CLI for the dev server and build-time route extraction. */
export const reqHandler = (req: IncomingMessage) => engine.handle(req);
