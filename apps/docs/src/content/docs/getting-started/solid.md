---
title: 'Solid'
description: 'JSX types for the bb-* elements in Solid.'
---

```bash
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/solid
```

Solid renders custom elements natively. The package adds JSX typings so props and events type-check.

```tsx
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import 'bonbon-ui/switch';
import 'bonbon-ui/button';

export function Settings() {
  return (
    <>
      <bb-switch checked>Notifications</bb-switch>
      <bb-button variant="danger" on:click={() => console.log('deleted')}>
        Delete
      </bb-button>
    </>
  );
}
```

Use Solid's `prop:` and `attr:` namespaces to choose between properties and attributes, and `on:` for custom event names such as `on:bb-change`.
