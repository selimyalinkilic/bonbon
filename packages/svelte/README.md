# @bonbonui/svelte

[![npm version](https://img.shields.io/npm/v/@bonbonui/svelte?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/svelte) [![MIT license](https://img.shields.io/npm/l/@bonbonui/svelte?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

79 accessible UI components for Svelte 5, with `bind:` and typed props. Pastel fills, dark borders and hard shadows that press down. Dark mode, six accents, spring motion, right-to-left and server rendering are built in.

<a href="https://bonbonui.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-dark.png" />
    <img src="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-light.png" alt="bonbonUI components: switches, a calendar, a slider, buttons, an alert and chat bubbles" width="920" />
  </picture>
</a>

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

## What is in it

- [All components](https://bonbonui.dev/components/): forms, pickers, navigation, overlays, feedback and content
- [35 blocks](https://bonbonui.dev/blocks/) and [nine pages](https://bonbonui.dev/templates/) with code for this framework, to copy
- [Themes](https://bonbonui.dev/theming/): set `data-theme`, `data-accent` and `data-motion` on any element

A new project with a template: `npm create @bonbonui`.

The larger elements are packages of their own. Install the ones you need and import them from here, for example `@bonbonui/svelte/editor`: [`@bonbonui/editor`](https://www.npmjs.com/package/@bonbonui/editor), [`@bonbonui/charts`](https://www.npmjs.com/package/@bonbonui/charts), [`@bonbonui/lightbox`](https://www.npmjs.com/package/@bonbonui/lightbox), [`@bonbonui/video`](https://www.npmjs.com/package/@bonbonui/video), [`@bonbonui/cropper`](https://www.npmjs.com/package/@bonbonui/cropper), [`@bonbonui/annotate`](https://www.npmjs.com/package/@bonbonui/annotate), [`@bonbonui/hotspots`](https://www.npmjs.com/package/@bonbonui/hotspots), [`@bonbonui/form-builder`](https://www.npmjs.com/package/@bonbonui/form-builder).

## Links

- [Documentation](https://bonbonui.dev/getting-started/svelte/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/tokens`](https://www.npmjs.com/package/@bonbonui/tokens), [`@bonbonui/icons`](https://www.npmjs.com/package/@bonbonui/icons), [`@bonbonui/create`](https://www.npmjs.com/package/@bonbonui/create)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/svelte/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
