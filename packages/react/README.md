# @bonbon-ui/react

React 19 wrappers for [Bonbon](https://www.npmjs.com/package/bonbon-ui), with typed props and events. Generated from the Custom Elements Manifest.

## Install

```sh
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/react
```

## Use

```tsx
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import { Button, Switch } from '@bonbon-ui/react';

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

- [Documentation](https://bonbon.sylab.dev/getting-started/react/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
