/** Checks the size of the package without Lit and bonbon-ui; needs `pnpm build` first. */
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

import { build } from 'vite';

const KB = 1024;
const LIMITS = { 'index.js': 11, 'form-view/index.js': 4, 'schema.js': 2 };

for (const [file, limit] of Object.entries(LIMITS)) {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    publicDir: false,
    build: {
      write: false,
      minify: true,
      target: 'es2023',
      lib: {
        entry: fileURLToPath(new URL(`../dist/${file}`, import.meta.url)),
        formats: ['es'],
        fileName: () => 'entry.js',
      },
      rollupOptions: { external: [/^lit($|\/)/, /^bonbon-ui($|\/)/] },
    },
  });
  const chunk = (Array.isArray(result) ? result : [result])
    .flatMap((one) => ('output' in one ? one.output : []))
    .find((one) => one.type === 'chunk' && one.isEntry);
  if (!chunk || chunk.type !== 'chunk') throw new Error(`no entry chunk for ${file}`);
  const size = gzipSync(chunk.code).length / KB;
  const ok = size <= limit;
  console.log(
    `${ok ? 'ok  ' : 'OVER'} @bonbon-ui/form-builder ${file} ${size.toFixed(1)} KB (limit ${limit} KB)`,
  );
  if (!ok) process.exitCode = 1;
}
