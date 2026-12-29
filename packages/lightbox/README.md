# @bonbonui/lightbox

[![npm version](https://img.shields.io/npm/v/@bonbonui/lightbox?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/lightbox) [![MIT license](https://img.shields.io/npm/l/@bonbonui/lightbox?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Pictures and videos that open large over the page: slideshow, zoom, thumbnails, full screen, swiping, YouTube and Vimeo.

[![A picture open in the lightbox, with thumbnails](https://bonbonui.dev/share/lightbox.png)](https://bonbonui.dev/lightbox/)

## Install

```sh
npm install @bonbonui/lightbox bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/lightbox'; // <bb-lightbox>
```

```html
<bb-lightbox label="Our summer" thumbnails>
  <a href="/lake.jpg" data-caption="The lake"><img src="/lake-small.jpg" alt="A lake" /></a>
  <a href="/boat.mp4"><img src="/boat-small.jpg" alt="A boat on the lake" /></a>
</bb-lightbox>
```

Without script the links still open their files.

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/lightbox` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/lightbox/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/video`](https://www.npmjs.com/package/@bonbonui/video), [`@bonbonui/cropper`](https://www.npmjs.com/package/@bonbonui/cropper)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/lightbox/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
