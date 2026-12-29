# @bonbonui/video

[![npm version](https://img.shields.io/npm/v/@bonbonui/video?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/video) [![MIT license](https://img.shields.io/npm/l/@bonbonui/video?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

A video player around your own `<video>` element, with the same controls in every browser: captions, speed, picture in picture and full screen.

[![The video player with its controls](https://bonbonui.dev/share/video.png)](https://bonbonui.dev/video/)

## Install

```sh
npm install @bonbonui/video bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/video'; // <bb-video>
```

```html
<bb-video label="The lake at seven">
  <video src="/lake.mp4" poster="/lake.jpg" controls>
    <track kind="captions" src="/lake.vtt" srclang="en" label="English" />
  </video>
</bb-video>
```

Without script the controls of the browser stay.

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/video` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/video/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/lightbox`](https://www.npmjs.com/package/@bonbonui/lightbox)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/video/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
