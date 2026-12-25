# @bonbon-ui/solid

JSX types for using [Bonbon](https://www.npmjs.com/package/bonbon-ui) elements in Solid 2. Solid renders custom elements natively, so there are no wrapper components.

## Install

```sh
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/solid
```

## Use

Set `"jsxImportSource": "@solidjs/web"` in `tsconfig.json`.

```tsx
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/switch';

export function Settings() {
  return (
    <>
      <bb-switch checked>Notifications</bb-switch>
      <bb-button variant="danger">Delete</bb-button>
    </>
  );
}
```

## Links

- [Documentation](https://bonbon.sylab.dev/getting-started/solid/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
