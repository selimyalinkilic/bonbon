# Next.js example

bonbonUI in a Next.js 15 App Router app: elements are server-rendered with Declarative Shadow DOM
(`@lit-labs/nextjs` + `@lit-labs/ssr-react`), the theme comes from the `bb-theme` cookie, and the
settings page uses 12 elements with a toast and dialog flow.

```bash
pnpm --filter @bonbon-ui/example-next dev      # development
pnpm --filter @bonbon-ui/example-next test     # next build, then the SSR + browser smoke test
```

What to look at:

- `app/layout.tsx` (server): reads the `bb-theme` cookie and renders `<html data-theme="...">`, so the
  first paint is already right with no script. `bb-theme-toggle` writes that cookie and `localStorage`.
- `middleware.ts`: drops a cookie value that is not `light`, `dark` or `system`.
- `app/settings.tsx` (client): the typed `@bonbon-ui/react` wrappers, `toast()` and a controlled dialog.
- `next.config.mjs`: `withLitSSR()`.

Why Next 15 and webpack: `@lit-labs/nextjs` 0.2.x supports Next 13 to 15 and is a webpack plugin, so
this example does not move to Next 16 (Turbopack by default) until the plugin does. Next 15 also needs
TypeScript 6 for its type check, so this package pins `typescript` to `~6.0.3` while the rest of the
repository uses 7.
