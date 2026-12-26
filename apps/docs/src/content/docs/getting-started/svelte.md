---
title: 'Svelte'
description: 'Svelte 5 wrappers and typed custom elements.'
---

```bash
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/svelte
```

```svelte
<script lang="ts">
  import '@bonbon-ui/tokens/tokens.css';
  import '@bonbon-ui/tokens/themes.css';
  import '@bonbon-ui/tokens/undefined.css';
  import { Button, Switch } from '@bonbon-ui/svelte';

  let on = $state(true);
</script>

<Switch bind:checked={on}>Notifications</Switch>
<Button variant="danger" onclick={() => console.log('deleted')}>Delete</Button>
```

Svelte also renders the elements directly (`<bb-button>`); the package ships types for them so attributes and events type-check.

## SvelteKit

SvelteKit renders custom elements as plain placeholders on the server and upgrades them on load. Load `undefined.css` to avoid layout shift. See [Server rendering](/getting-started/ssr/).

## Editor

The rich text editor is behind a path of its own: `@bonbon-ui/svelte/editor`. See [Editor](/editor/#frameworks).
