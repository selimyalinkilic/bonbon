// Nuxt renders the Vue wrappers on the server as plain `bb-*` tags in the light DOM (tier B in the
// plan): no Declarative Shadow DOM, the elements upgrade after the client loads. `undefined.css`
// reserves their size meanwhile so nothing shifts.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  telemetry: false,
  css: [
    '@bonbonui/tokens/tokens.css',
    '@bonbonui/tokens/themes.css',
    '@bonbonui/tokens/undefined.css',
    '~/assets/main.css',
  ],
});
