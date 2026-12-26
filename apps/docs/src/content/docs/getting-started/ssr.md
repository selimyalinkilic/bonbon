---
title: 'Server rendering'
description: 'Declarative Shadow DOM, hydration, CSP and per-framework notes.'
---

Every element renders meaningful HTML on the server through Declarative Shadow DOM, so buttons, cards, badges and accordions look complete before any JavaScript runs.

## Two tiers

| Tier           | Frameworks                             | What happens                                                                                                          |
| -------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Full SSR       | Plain Node and Express, Astro, Next.js | Elements render to Declarative Shadow DOM on the server and hydrate.                                                  |
| Client upgrade | Nuxt, SvelteKit, Angular SSR           | Elements render as light DOM placeholders and upgrade on load. `undefined.css` reserves their size so nothing shifts. |

## Node and Astro

```ts
import 'bonbon-ui/button';
import { renderToString } from 'bonbon-ui/ssr';

const html = await renderToString('<bb-button>Save</bb-button>', { lang: 'en' });
```

Pass the language of the page as `lang`: dates and numbers are written the way of that language. Without it they are written in English until the page hydrates. A `lang` on the element itself also works.

On the client, load the hydration support **before** any component:

```js
import 'bonbon-ui/ssr/hydrate-support';
import 'bonbon-ui/button';
```

## Next.js

Use the wrappers together with the Lit SSR integration for React, and import the hydration support at the top of your client entry.

## Content Security Policy

`bonbon-ui/ssr/csp` exports helpers that compute hash sources so you do not need `unsafe-inline`:

```ts
import { styleHashes, themeInitScriptHash } from 'bonbon-ui/ssr/csp';

const styleSrc = styleHashes(html); // sha256 sources of every style element, including shadow templates
const scriptSrc = [themeInitScriptHash]; // the inline theme-init snippet
```

## Avoiding a flash of the wrong theme

See [Dark mode](/theming/dark-mode/): inline the theme-init script in the document head, or render `data-theme` from a cookie.
