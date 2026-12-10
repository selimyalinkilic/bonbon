# Nuxt example

bonbonUI in a Nuxt 4 app with the typed `@bonbon-ui/vue` wrappers. The settings page uses 15 elements
with a toast and dialog flow, `v-model` on the input, select, switch and checkbox, and a cookie theme.

```bash
pnpm --filter @bonbon-ui/example-nuxt dev      # development
pnpm --filter @bonbon-ui/example-nuxt test     # nuxt build, then the server HTML + browser smoke test
```

**Nuxt is tier B, not full SSR.** The server sends the elements as plain `bb-*` tags in the light DOM
(no Declarative Shadow DOM) and they upgrade in the browser once the client loads. `undefined.css`
(`:not(:defined)` size placeholders, loaded in `nuxt.config.ts`) reserves their size until then, so
nothing shifts. Full DSD server rendering is available in the Next example and with `bonbon-ui/ssr`
on Node and Astro.

What to look at:

- `app/plugins/theme.ts`: reads the `bb-theme` cookie that `bb-theme-toggle` writes and renders
  `<html data-theme>` on the server, so the first paint is already right with no script. A value that
  is not `light`, `dark` or `system` is ignored.
- `app/app.vue`: the wrappers, `v-model`, `toast()` and a controlled dialog.
- `nuxt.config.ts`: the three token stylesheets and the size placeholders.
