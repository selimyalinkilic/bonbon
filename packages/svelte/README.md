# @bonbonui/svelte

Svelte 5 wrappers for [Bonbon](https://www.npmjs.com/package/bonbonui), with `bind:`. Generated from the Custom Elements Manifest.

## Install

```sh
npm install bonbonui @bonbonui/tokens @bonbonui/svelte
```

## Use

```svelte
<script lang="ts">
  import '@bonbonui/tokens/tokens.css';
  import '@bonbonui/tokens/themes.css';
  import '@bonbonui/tokens/undefined.css';
  import { Button, Switch } from '@bonbonui/svelte';

  let on = $state(true);
</script>

<Switch bind:checked={on}>Notifications</Switch>
<Button variant="danger">Delete</Button>
```

## Links

- [Documentation](https://bonbonui.dev/getting-started/svelte/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
