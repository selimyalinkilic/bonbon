# @bonbonui/icons

[![npm version](https://img.shields.io/npm/v/@bonbonui/icons?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/icons) [![MIT license](https://img.shields.io/npm/l/@bonbonui/icons?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Line icons for [bonbonUI](https://www.npmjs.com/package/bonbonui): 24 by 24, 2.5px stroke, always drawn in `currentColor`.

[![Line icons in small boxes](https://bonbonui.dev/share/icons.png)](https://bonbonui.dev/icons/)

## Install

```sh
npm install bonbonui @bonbonui/tokens @bonbonui/icons
```

## Use

```js
import { registerIcons } from 'bonbonui';
import { iconCheck, iconClose } from '@bonbonui/icons';

registerIcons({ iconCheck, iconClose });
```

```html
<bb-icon name="check" label="Done"></bb-icon>
```

`@bonbonui/icons/sprite.svg` holds every icon in one file, and `@bonbonui/icons/svg/*` has the plain SVG files.

## Links

- [Documentation](https://bonbonui.dev/icons/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/tokens`](https://www.npmjs.com/package/@bonbonui/tokens)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/icons/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
