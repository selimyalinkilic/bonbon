# SvelteKit example

bonbonUI in a SvelteKit 3 app with the typed `@bonbon-ui/svelte` wrappers. The settings page uses 15
elements with a toast and dialog flow, `bind:value` and `bind:checked`, and a cookie theme.

```bash
pnpm --filter @bonbon-ui/example-sveltekit dev      # development
pnpm --filter @bonbon-ui/example-sveltekit test     # vite build, then the server HTML + browser smoke test
```

**SvelteKit is tier B, not full SSR.** The server sends the elements as plain `bb-*` tags in the light
DOM (no Declarative Shadow DOM) and they upgrade in the browser once the client loads.
`undefined.css` (`:not(:defined)` size placeholders, imported in `+layout.svelte`) reserves their size
until then, so nothing shifts. Full DSD server rendering is available in the Next example and with
`bonbon-ui/ssr` on Node and Astro.

What to look at:

- `src/hooks.server.ts`: reads the `bb-theme` cookie that `bb-theme-toggle` writes and renders
  `<html data-theme>` on the server (a placeholder in `app.html`), so the first paint is already right
  with no script. A value that is not `light`, `dark` or `system` is ignored.
- `src/routes/+page.svelte`: the wrappers, `bind:`, `toast()` and a controlled dialog.
- `vite.config.ts`: SvelteKit 3 takes its configuration (the adapter) from the plugin; a
  `svelte.config.js` is no longer supported.

Notes: `svelte-check` supports TypeScript 5 and 6 only, so this package pins `typescript` to `~6.0.3`
while the rest of the repository uses 7.
