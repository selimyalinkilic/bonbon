# @bonbonui/icons

Line icons for [Bonbon](https://www.npmjs.com/package/bonbonui): 24 by 24, 2.5px stroke, always drawn in `currentColor`.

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
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
