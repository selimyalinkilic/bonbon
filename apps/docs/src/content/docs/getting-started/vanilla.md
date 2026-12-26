---
title: 'Vanilla and HTML'
description: 'Use bonbonUI with a bundler, or straight from a script tag.'
---

## With a bundler

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="color-scheme" content="light dark" />
    <title>My app</title>
  </head>
  <body>
    <bb-button id="save">Save</bb-button>
    <script type="module" src="/main.js"></script>
  </body>
</html>
```

```js
// main.js
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import 'bonbon-ui/button';

document.querySelector('#save').addEventListener('click', () => {
  console.log('saved');
});
```

Properties and attributes both work. Booleans are attributes: `<bb-button loading>` or `el.loading = true`.

## Without a bundler

The CDN build registers every element from one file. Serve it from your own origin (copy it out of `bonbon-ui/cdn`); the library does not depend on any third-party host.

```html
<link rel="stylesheet" href="/assets/tokens.css" />
<link rel="stylesheet" href="/assets/themes.css" />
<script type="module" src="/assets/bonbon.js"></script>
```

## Forms and events

Form controls (`bb-input`, `bb-number-field`, `bb-checkbox`, `bb-radio-group`, `bb-segmented`, `bb-select`, `bb-combobox`, `bb-file-drop`, `bb-slider`, `bb-switch`) take part in native forms and emit the native `input` and `change` events. Other events are named `bb-<verb>`. `bb-open`, `bb-close` and the other open and close events stay on their element, like the native `toggle`; the rest bubble and are composed.

```js
document.querySelector('bb-select').addEventListener('change', (e) => {
  console.log(e.target.value);
});
```

## Icons

Register the icons you use, or import the lazy resolver. See [Icons](/icons/).
