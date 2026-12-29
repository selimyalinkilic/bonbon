# @bonbonui/vue

Vue 3 wrappers for [Bonbon](https://www.npmjs.com/package/bonbonui), with `v-model`. Generated from the Custom Elements Manifest.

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

## Links

- [Documentation](https://bonbonui.dev/getting-started/vue/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
