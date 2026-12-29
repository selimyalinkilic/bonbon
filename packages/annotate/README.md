# @bonbonui/annotate

[![npm version](https://img.shields.io/npm/v/@bonbonui/annotate?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/annotate) [![MIT license](https://img.shields.io/npm/l/@bonbonui/annotate?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Marks up a picture: arrows, boxes, circles, a pen, text, numbers and hidden parts. Nothing is sent anywhere.

[![A screenshot marked up with an arrow, numbers and a hidden part](https://bonbonui.dev/share/annotate.png)](https://bonbonui.dev/annotate/)

## Install

```sh
npm install @bonbonui/annotate bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/annotate'; // <bb-annotate>
```

```html
<bb-annotate>
  <img src="/screenshot.png" alt="The settings page" />
</bb-annotate>
```

```js
const file = await document.querySelector('bb-annotate').toBlob();
```

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/annotate` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/annotate/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/cropper`](https://www.npmjs.com/package/@bonbonui/cropper), [`@bonbonui/hotspots`](https://www.npmjs.com/package/@bonbonui/hotspots)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/annotate/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
