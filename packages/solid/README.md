# @bonbonui/solid

JSX types for using [Bonbon](https://www.npmjs.com/package/bonbonui) elements in Solid 2. Solid renders custom elements natively, so there are no wrapper components.

## Install

```sh
npm install bonbonui @bonbonui/tokens @bonbonui/solid
```

## Use

Set `"jsxImportSource": "@solidjs/web"` in `tsconfig.json`.

```tsx
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/tokens/undefined.css';
import '@bonbonui/solid';
import 'bonbonui/button';
import 'bonbonui/switch';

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

- [Documentation](https://bonbonui.dev/getting-started/solid/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
