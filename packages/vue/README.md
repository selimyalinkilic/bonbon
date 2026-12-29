# @bonbonui/vue

[![npm version](https://img.shields.io/npm/v/@bonbonui/vue?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/vue) [![MIT license](https://img.shields.io/npm/l/@bonbonui/vue?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

79 accessible UI components for Vue 3, with `v-model` and typed props. Pastel fills, dark borders and hard shadows that press down. Dark mode, six accents, spring motion, right-to-left and server rendering are built in.

<a href="https://bonbonui.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-dark.png" />
    <img src="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-light.png" alt="bonbonUI components: switches, a calendar, a slider, buttons, an alert and chat bubbles" width="920" />
  </picture>
</a>

## Install

```sh
npm install bonbonui @bonbonui/tokens @bonbonui/vue
```

## Use

```ts
// main.ts
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/tokens/undefined.css';
import { createApp } from 'vue';
import { BonbonVue } from '@bonbonui/vue';
import App from './App.vue';

createApp(App).use(BonbonVue).mount('#app');
```

```vue
<template>
  <BbSwitch v-model="on">Notifications</BbSwitch>
  <BbButton variant="danger" @click="remove">Delete</BbButton>
</template>
```

## What is in it

- [All components](https://bonbonui.dev/components/): forms, pickers, navigation, overlays, feedback and content
- [35 blocks](https://bonbonui.dev/blocks/) and [nine pages](https://bonbonui.dev/templates/) with code for this framework, to copy
- [Themes](https://bonbonui.dev/theming/): set `data-theme`, `data-accent` and `data-motion` on any element

A new project with a template: `npm create @bonbonui`.

The larger elements are packages of their own. Install the ones you need and import them from here, for example `@bonbonui/vue/editor`: [`@bonbonui/editor`](https://www.npmjs.com/package/@bonbonui/editor), [`@bonbonui/charts`](https://www.npmjs.com/package/@bonbonui/charts), [`@bonbonui/lightbox`](https://www.npmjs.com/package/@bonbonui/lightbox), [`@bonbonui/video`](https://www.npmjs.com/package/@bonbonui/video), [`@bonbonui/cropper`](https://www.npmjs.com/package/@bonbonui/cropper), [`@bonbonui/annotate`](https://www.npmjs.com/package/@bonbonui/annotate), [`@bonbonui/hotspots`](https://www.npmjs.com/package/@bonbonui/hotspots), [`@bonbonui/form-builder`](https://www.npmjs.com/package/@bonbonui/form-builder).

## Links

- [Documentation](https://bonbonui.dev/getting-started/vue/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/tokens`](https://www.npmjs.com/package/@bonbonui/tokens), [`@bonbonui/icons`](https://www.npmjs.com/package/@bonbonui/icons), [`@bonbonui/create`](https://www.npmjs.com/package/@bonbonui/create)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/vue/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
