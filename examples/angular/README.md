# Angular example

bonbonUI in an Angular 22 app with the typed `@bonbon-ui/angular` wrappers. The settings page uses 15
elements with a toast and dialog flow, `[(ngModel)]` on the form elements, signal inputs, and a cookie
theme. It is rendered on the server per request and hydrated in the browser.

```bash
pnpm --filter @bonbon-ui/example-angular dev      # development (ng serve)
pnpm --filter @bonbon-ui/example-angular test     # ng build, then the server HTML + browser smoke test
node examples/angular/dist/server/server.mjs      # run the built server (PORT, HOST)
```

**Angular SSR is tier B, not full SSR.** The server sends the elements as plain `bb-*` tags in the
light DOM (no Declarative Shadow DOM) and they upgrade in the browser once the client loads.
`undefined.css` (`:not(:defined)` size placeholders, imported in `src/styles.css`) reserves their size
until then, so nothing shifts. Full DSD server rendering is available in the Next example and with
`bonbon-ui/ssr` on Node and Astro.

What to look at:

- `src/app/app.ts`: the wrappers as standalone components, `[(ngModel)]` through the generated
  `Bb*ValueAccessor` directives (import the accessor next to the component), and `(bbClose)`.
- `src/app/app.config.server.ts`: reads the `bb-theme` cookie that `bb-theme-toggle` writes and sets
  `<html data-theme>` while rendering, so the first paint is already right with no script. A value that
  is not `light`, `dark` or `system` is ignored.
- `src/app/app.routes.server.ts`: `RenderMode.Server`, because the theme depends on the request and
  the page cannot be prerendered.
- `angular.json`: `security.allowedHosts`. Angular 22 refuses requests whose `Host` header is not
  listed; add your own host name before deploying.

Notes: the Angular compiler supports TypeScript `>=6.0 <6.1` only, so this package pins `typescript`
to `~6.0.3` while the rest of the repository uses 7.
