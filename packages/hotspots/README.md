# @bonbonui/hotspots

[![npm version](https://img.shields.io/npm/v/@bonbonui/hotspots?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/hotspots) [![MIT license](https://img.shields.io/npm/l/@bonbonui/hotspots?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Points on a picture that open a small box: shop the look, a tour of a product, a map.

[![A living room with points; the one on the lamp is open](https://bonbonui.dev/share/hotspots.png)](https://bonbonui.dev/hotspots/)

## Install

```sh
npm install @bonbonui/hotspots bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/hotspots'; // <bb-hotspots> and <bb-hotspot>
```

```html
<bb-hotspots>
  <img src="/room.jpg" alt="A reading corner" width="960" height="640" />
  <bb-hotspot x="27" y="38" label="Table lamp, $48">
    <strong>Table lamp</strong>
    <p>$48</p>
    <a href="/lamp">See the lamp</a>
  </bb-hotspot>
</bb-hotspots>
```

`x` and `y` are percent of the picture. [Find them by clicking on your own picture](https://bonbonui.dev/hotspots/#find-the-places).

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/hotspots` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/hotspots/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/lightbox`](https://www.npmjs.com/package/@bonbonui/lightbox), [`@bonbonui/annotate`](https://www.npmjs.com/package/@bonbonui/annotate)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/hotspots/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
