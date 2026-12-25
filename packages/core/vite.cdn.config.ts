import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite';

// CDN bundle: every registered element plus Lit in one minified ES module (dist/cdn/bonbon.js).
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist/cdn',
    emptyOutDir: true,
    target: 'es2023',
    sourcemap: true,
    minify: true,
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'bonbon.js',
    },
    // Vite keeps the whitespace of ES library builds (for tree shaking); nobody bundles this file again.
    rolldownOptions: { output: { minify: true } },
  },
});
