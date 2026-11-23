/** Gzip size of a component entry bundled with Lit and the shared core left external. */
import { gzipSync } from 'node:zlib';

import { build } from 'vite';

export async function gzipBytes(entry: string): Promise<number> {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    publicDir: false,
    build: {
      write: false,
      minify: true,
      target: 'es2023',
      lib: { entry, formats: ['es'], fileName: 'out' },
      rollupOptions: {
        external: [/^lit(\/|$)/, /^@lit(-labs)?\//, /^@bonbon-ui\//, /internal\//, /motion\//],
      },
    },
  });
  const outputs = Array.isArray(result) ? result : [result];
  let total = 0;
  for (const out of outputs) {
    if (!('output' in out)) continue;
    for (const chunk of out.output) {
      if (chunk.type === 'chunk') total += gzipSync(chunk.code).length;
    }
  }
  return total;
}
