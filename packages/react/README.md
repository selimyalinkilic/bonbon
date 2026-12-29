# @bonbonui/react

React 19 wrappers for [Bonbon](https://www.npmjs.com/package/bonbonui), with typed props and events. Generated from the Custom Elements Manifest.

## Install

```sh
npm install bonbonui @bonbonui/tokens @bonbonui/react
```

## Use

```tsx
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/tokens/undefined.css';
import { Button, Switch } from '@bonbonui/react';

export function Settings() {
  return (
    <>
      <Switch checked>Notifications</Switch>
      <Button variant="danger">Delete</Button>
    </>
  );
}
```

Component names drop the `bb-` prefix, and `bb-open` becomes the `onOpen` prop.

## Links

- [Documentation](https://bonbonui.dev/getting-started/react/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
