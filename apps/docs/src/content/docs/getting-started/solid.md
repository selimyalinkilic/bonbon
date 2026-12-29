---
title: 'Solid'
description: 'JSX types for the bb-* elements in Solid.'
---

```bash
npm install bonbonui @bonbonui/tokens @bonbonui/solid
```

Solid renders custom elements natively. The package adds JSX typings so props and events type-check.
Set `"jsxImportSource": "@solidjs/web"` in `tsconfig.json` and import the package once so the
`bb-*` tags are known to the compiler.

```tsx
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/tokens/undefined.css';
import '@bonbonui/solid';
import 'bonbonui/switch';
import 'bonbonui/button';

export function Settings() {
  return (
    <>
      <bb-switch checked>Notifications</bb-switch>
      <bb-button variant="danger" onClick={() => console.log('deleted')}>
        Delete
      </bb-button>
    </>
  );
}
```

Use Solid's `prop:` and `attr:` namespaces to choose between properties and attributes
(`prop:value={name()}`). Solid 2 removed the `on:` namespace: single-word events use camelCase
handlers (`onInput`, `onChange`, `onClick`), and events with a dash in their name, such as
`bb-close`, are heard with a `ref` callback:

```tsx
<bb-dialog ref={(el) => el.addEventListener('bb-close', () => setOpen(false))} prop:open={open()}>
  ...
</bb-dialog>
```
