# CSP and Trusted Types pages

Bonbon runs under a strict policy: no `eval`, no inline handlers, no `'unsafe-inline'`, and
Trusted Types with only Lit's `lit-html` policy. Two fixture pages prove it in Chromium and
Firefox:

- `/csp/client.html`: every element, client-rendered from the CDN bundle.
- `/csp/ssr.html`: every element server-rendered (Declarative Shadow DOM) and hydrated.
  `style-src` lists `styleHashes(html)`; `script-src` lists `themeInitScriptHash` and the hash of
  the inline import map.

```sh
pnpm build
pnpm exec playwright test -c apps/playground/csp/playwright.config.ts
```

`themeInitScriptHash` (`packages/core/src/theme/theme-init-hash.ts`) is generated. After any
change to `theme-init.ts`, run `node packages/core/scripts/csp-hashes.ts` (`--check` fails when the
committed hash is stale); until then the SSR page reports a `script-src` violation.

## Express

```ts
import express from 'express';
import { renderToString } from 'bonbon-ui/ssr';
import { contentSecurityPolicy, styleHashes, themeInitScriptHash } from 'bonbon-ui/ssr/csp';
import { themeInitScript } from 'bonbon-ui/theme-init';
import 'bonbon-ui/button';

const app = express();
app.get('/', async (_req, res) => {
  const body = await renderToString('<bb-button>Kaydet</bb-button>');
  const html = `<!doctype html><html lang="tr"><head><script>${themeInitScript}</script></head><body>${body}</body></html>`;
  res.setHeader(
    'Content-Security-Policy',
    contentSecurityPolicy({ styleHashes: styleHashes(html), scriptHashes: [themeInitScriptHash] }),
  );
  res.type('html').send(html);
});
```

Compute the hashes from the final HTML, after every `<style>` is in place.

## Next.js

The policy depends on the rendered HTML, so set the static part in `next.config.js` and the
style hashes per response where the HTML is known (a route handler or custom server). The
static part:

```js
// next.config.js
import { themeInitScriptHash } from 'bonbon-ui/ssr/csp';

const csp = [
  "default-src 'self'",
  `script-src 'self' ${themeInitScriptHash}`,
  "style-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "require-trusted-types-for 'script'",
  'trusted-types lit-html',
].join('; ');

const name = 'Content-Security-Policy';

export default {
  async headers() {
    return [{ source: '/:path*', headers: [{ key: name, value: csp }] }];
  },
};
```

Render `<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />` in the root layout's
`<head>`; Next's own inline scripts need a nonce (`'nonce-…'` from middleware) in addition.
Declarative Shadow DOM `<style>` blocks from `@lit-labs/nextjs` need `styleHashes(html)` in
`style-src`; where the HTML is streamed and cannot be hashed up front, use the client-only
rendering path (Tier B), which needs no inline styles.
