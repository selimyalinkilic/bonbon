# @bonbon-ui/icons

Line icons for [Bonbon](https://www.npmjs.com/package/bonbon-ui): 24 by 24, 2.5px stroke, always drawn in `currentColor`.

## Install

```sh
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/icons
```

## Use

```js
import { registerIcons } from 'bonbon-ui';
import { iconCheck, iconClose } from '@bonbon-ui/icons';

registerIcons({ iconCheck, iconClose });
```

```html
<bb-icon name="check" label="Done"></bb-icon>
```

`@bonbon-ui/icons/sprite.svg` holds every icon in one file, and `@bonbon-ui/icons/svg/*` has the plain SVG files.

## Links

- [Documentation](https://bonbon.sylab.dev/icons/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
