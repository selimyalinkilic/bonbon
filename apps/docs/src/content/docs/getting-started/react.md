---
title: 'React'
description: 'Typed React wrappers over the bb-* elements.'
---

```bash
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/react
```

The wrappers are generated from the Custom Elements Manifest, so props, events and slots stay in sync with the elements. React 19 is required.

```tsx
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import { Button, Switch } from '@bonbon-ui/react';

export function Settings() {
  return (
    <>
      <Switch checked onInput={(e) => console.log(e.target)}>
        Notifications
      </Switch>
      <Button variant="danger" data-testid="delete">
        Delete
      </Button>
    </>
  );
}
```

- Component names drop the `bb-` prefix (`bb-radio-group` is `RadioGroup`).
- Events are typed handler props: `bb-change` is `onChange`, `bb-open` is `onOpen`.
- `data-testid` and other `data-*` attributes pass through.
- Named slots use the `slot` attribute as usual.

## Without the wrappers

React 19 supports custom elements natively, so you can use `<bb-button>` directly after importing `bonbon-ui/button`. The wrappers add typing and ergonomic event props.

## Server rendering

See [Server rendering](/getting-started/ssr/) for Next.js.

## Editor

The rich text editor is behind a path of its own: `@bonbon-ui/react/editor`. See [Editor](/editor/#frameworks).
