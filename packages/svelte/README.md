# @bonbon-ui/svelte

Svelte 5 wrappers for [Bonbon](https://www.npmjs.com/package/bonbon-ui), with `bind:`. Generated from the Custom Elements Manifest.

## Install

```sh
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/svelte
```

## Use

```svelte
<script lang="ts">
  import '@bonbon-ui/tokens/tokens.css';
  import '@bonbon-ui/tokens/themes.css';
  import '@bonbon-ui/tokens/undefined.css';
  import { Button, Switch } from '@bonbon-ui/svelte';

  let on = $state(true);
</script>

<Switch bind:checked={on}>Notifications</Switch>
<Button variant="danger">Delete</Button>
```

## Links

- [Documentation](https://bonbon.sylab.dev/getting-started/svelte/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
