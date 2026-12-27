---
title: 'Getting started'
description: 'Install bonbonUI and render your first element.'
---

bonbonUI ships as the `bonbon-ui` package (the elements) and `@bonbon-ui/tokens` (the stylesheets). Typed wrappers for each framework are optional packages on top.

To start with a finished project, run `npm create @bonbon-ui` and choose a framework and a template: see [New project](/create/). For a project you have, go on here.

## 1. Install

```bash
npm install bonbon-ui @bonbon-ui/tokens
```

## 2. Load the stylesheets once

Import them at the root of your app, before your own CSS:

```js
import '@bonbon-ui/tokens/tokens.css'; // --bb-* design tokens (light-dark colors)
import '@bonbon-ui/tokens/themes.css'; // data-theme, data-accent, data-motion, data-radius, data-depth
import '@bonbon-ui/tokens/undefined.css'; // size placeholders before elements upgrade
```

Fonts are never fetched by the library. To host them yourself, install the three packages and import `fonts.css`:

```bash
npm install @fontsource/figtree @fontsource/gabarito @fontsource/jetbrains-mono
```

```js
import '@bonbon-ui/tokens/fonts.css';
```

Without them, or with a `link` tag of your own, the elements use what your page has.

## 3. Import the elements you use

Each import registers its tag. Import only what you render so bundlers can drop the rest:

```js
import 'bonbon-ui/button';
import 'bonbon-ui/switch';
```

Importing `bonbon-ui` registers everything.

## 4. Use them

```html
<bb-button>Save</bb-button>
```

## Pick your framework

- [Vanilla and HTML](/getting-started/vanilla/)
- [React](/getting-started/react/)
- [Vue](/getting-started/vue/)
- [Svelte](/getting-started/svelte/)
- [Angular](/getting-started/angular/)
- [Solid](/getting-started/solid/)
- [Server rendering](/getting-started/ssr/)

## Writing copy for bonbonUI

Labels are verbs ("Save", "Cancel"), never "OK" or "Yes". No emoji in UI text; use `bb-icon`. Status is never shown by color alone.
