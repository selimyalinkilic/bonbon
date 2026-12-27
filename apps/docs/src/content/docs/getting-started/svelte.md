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

## Slots

Put the content of a component into a `children` snippet when a part of it goes to a named slot. Outside a snippet, Svelte takes an element with a `slot` attribute out of the content.

```svelte
<Card>
  {#snippet children()}
    <h3 slot="heading">Winter roast</h3>
    <p>Dark and round, with cocoa.</p>
    <Button slot="footer">Buy it</Button>
  {/snippet}
</Card>
```

A snippet with the name of the slot (`{#snippet footer()}`) works too, with an element around it: use it for plain text.

## Without the wrappers

Svelte also renders the elements directly (`<bb-button>`); the package ships types for them so attributes and events type-check.

## SvelteKit

SvelteKit renders custom elements as plain placeholders on the server and upgrades them on load. Load `undefined.css` to avoid layout shift. See [Server rendering](/getting-started/ssr/).

## Editor

The rich text editor is behind a path of its own: `@bonbon-ui/svelte/editor`. See [Editor](/editor/#frameworks).
