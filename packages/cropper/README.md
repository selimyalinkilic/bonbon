# @bonbonui/cropper

[![npm version](https://img.shields.io/npm/v/@bonbonui/cropper?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/cropper) [![MIT license](https://img.shields.io/npm/l/@bonbonui/cropper?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Cuts out a part of a picture: drag, zoom, turn and flip, then take the result as a file. Nothing is sent anywhere.

[![A picture in the cropper](https://bonbonui.dev/share/cropper.png)](https://bonbonui.dev/cropper/)

## Install

```sh
npm install @bonbonui/cropper bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/cropper'; // <bb-cropper>
```

```html
<bb-cropper aspect="1" shape="round" fixed>
  <img src="/portrait.jpg" alt="A portrait" />
</bb-cropper>
```

```js
const file = await document.querySelector('bb-cropper').toBlob({ width: 512 });
```

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/cropper` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/cropper/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/annotate`](https://www.npmjs.com/package/@bonbonui/annotate), [`@bonbonui/lightbox`](https://www.npmjs.com/package/@bonbonui/lightbox)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/cropper/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
