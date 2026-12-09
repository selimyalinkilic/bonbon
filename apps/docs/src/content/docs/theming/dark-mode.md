---
title: 'Dark mode'
description: 'Follow the OS, force a theme anywhere, and never flash the wrong theme.'
---

Every color token is `light-dark(light, dark)`, so dark mode costs nothing in components: they never read the theme in JavaScript.

## Default: follow the OS

Load `themes.css` and you are done. `:root` sets `color-scheme: light dark`, so the page follows `prefers-color-scheme` with no JavaScript, and nothing can flash.

## Force a theme

Set `data-theme` on any ancestor. It works at any depth, so a light card can sit inside a dark page and the reverse:

```html
<html data-theme="dark">
  <body>
    <section data-theme="light">A light island inside a dark page</section>
  </body>
</html>
```

`data-theme="system"` resets to following the OS.

## The pastels stay put

The six pastels and `on-pastel` are identical in both themes: dark text on pastel everywhere. `line` flips to light ink in dark mode, so the hard shadow becomes a light shadow on a dark ground.

## Persisting a choice without a flash

With no stored preference there is nothing to do. When you persist the visitor's choice, apply it **before first paint**. The theme-init script reads `localStorage['bb-theme']` and sets `data-theme` on the root element synchronously. It is a few dozen bytes, wrapped in try/catch, so blocked storage is harmless.

Inline it in the head, before your CSS:

```html
<head>
  <meta name="color-scheme" content="light dark" />
  <script>
    try {
      var t = localStorage.getItem('bb-theme');
      t && document.documentElement.setAttribute('data-theme', t);
    } catch (e) {}
  </script>
  <link rel="stylesheet" href="/app.css" />
</head>
```

SSR frameworks can inject the exact string instead of copying it:

```ts
import { themeInitScript } from 'bonbon-ui/theme-init';
// <script>{themeInitScript}</script> in the document head, before stylesheets
```

In a bundled client app you can also `import 'bonbon-ui/theme-init'`, which applies the stored theme when the module runs. Prefer the inline script for server-rendered pages, because it runs earlier. With a Content Security Policy, allow the script using `themeInitScriptHash` from `bonbon-ui/ssr/csp`.

### Cookie alternative

If you render on the server, the toggle can write a `bb-theme` cookie as well as local storage. The server reads it and renders `data-theme` on the root element, so even the first byte is correct and no script is needed.

## The toggle

[`bb-theme-toggle`](/components/theme-toggle/) sets `data-theme` on its `target` (default the root), persists it, and emits `bb-theme-change`. Choosing "system" removes the attribute.

## Meta tag

`<meta name="color-scheme" content="light dark">` makes the browser canvas and scrollbars match before CSS loads.

## Contrast

Documented pairings are checked in both themes: `ink` and `ink-2` on `bg` and `surface` at 4.5:1 or better, `on-pastel` on every pastel at 4.5:1, and the border `line` against `bg` and `surface` at 3:1.
