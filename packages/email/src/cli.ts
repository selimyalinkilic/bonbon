#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build, failures } from './build.js';

const [command = 'build', ...rest] = process.argv.slice(2);
const flag = (name: string) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] : undefined;
};
const out = resolve(flag('--out') ?? 'dist');

if (command === 'build') {
  const filter = rest.find((a) => !a.startsWith('--') && a !== flag('--out'));
  const entries = await build({ out, ...(filter ? { filter } : {}) });
  const problems = failures(entries);
  console.log(
    `bonbon-email: wrote ${entries.length} html + ${entries.length} txt to ${out}/templates`,
  );
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exitCode = 1;
  }
} else if (command === 'preview') {
  const entries = await build({ out });
  const port = Number(flag('--port') ?? 4545);
  const page = `<!doctype html><meta charset="utf-8"><title>Bonbon email preview</title><h1>Templates</h1><ul>${entries
    .map((e) => `<li><a href="/${e.htmlFile}">${e.name} (${e.locale})</a> - ${e.bytes} B</li>`)
    .join('')}</ul>`;
  createServer((req, res) => {
    const url = (req.url ?? '/').split('?')[0] ?? '/';
    if (url === '/') {
      res.setHeader('content-type', 'text/html; charset=utf-8').end(page);
      return;
    }
    try {
      const file = join(out, url.replace(/\.\.+/g, ''));
      res
        .setHeader(
          'content-type',
          url.endsWith('.txt') ? 'text/plain; charset=utf-8' : 'text/html; charset=utf-8',
        )
        .end(readFileSync(file));
    } catch {
      res.statusCode = 404;
      res.end('not found');
    }
  }).listen(port, () => console.log(`bonbon-email preview on http://localhost:${port}`));
} else {
  console.error('usage: bonbon-email build [name] [--out dir] | preview [--port n]');
  process.exitCode = 1;
}
