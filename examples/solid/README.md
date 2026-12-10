# Solid example

bonbonUI in a Solid 2 app with the JSX types of `@bonbon-ui/solid`. The settings page uses 15
elements with a toast and dialog flow, controlled values through `prop:` and camelCase handlers, and a
cookie theme. It is rendered on the server per request and hydrated in the browser.

```bash
pnpm --filter @bonbon-ui/example-solid dev      # Vite dev server (client rendering only)
pnpm --filter @bonbon-ui/example-solid test     # vite build, then the server HTML + browser smoke test
pnpm --filter @bonbon-ui/example-solid start    # run the built server (PORT, HOST)
```

**Solid SSR with these elements is tier B, not full SSR.** The server sends the elements as plain
`bb-*` tags in the light DOM (no Declarative Shadow DOM) and they upgrade in the browser once the client
loads. `undefined.css` (`:not(:defined)` size placeholders, imported in `src/styles.css`) reserves their
size until then, so nothing shifts. Full DSD server rendering is available in the Next example and with
`bonbon-ui/ssr` on Node and Astro.

What to look at:

- `src/App.tsx`: `prop:value` / `prop:checked` with `onInput` / `onChange`, `onClick` on buttons, and a
  `ref` callback for `bb-close`. Solid 2 removed the `on:` namespace, and an event with a dash in its
  name has no handler attribute.
- `src/server.ts`: reads the `bb-theme` cookie that `bb-theme-toggle` writes and sets `<html
data-theme>` while rendering, so the first paint is already right with no script. A value that is
  not `light`, `dark` or `system` is ignored.
- `src/entry-server.tsx`: `renderToString` from `@solidjs/web` plus the hydration script.
- `tsconfig.json`: `"jsxImportSource": "@solidjs/web"`, which is where the `bb-*` tags are declared.

Why not SolidStart: its current release (2.2) still requires `solid-js` 1.9, while this repository uses
Solid 2. This example is a small Vite SSR setup instead, with no router.
