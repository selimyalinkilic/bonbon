import { defineConfig } from 'vite';

// The fixture compiles templates in the browser, so it needs the full Vue build.
export default defineConfig({
  root: import.meta.dirname,
  resolve: { alias: { vue: 'vue/dist/vue.esm-bundler.js' } },
  server: { port: 4192, strictPort: true },
});
