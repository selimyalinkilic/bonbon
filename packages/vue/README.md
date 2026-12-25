# @bonbon-ui/vue

Vue 3 wrappers for [Bonbon](https://www.npmjs.com/package/bonbon-ui), with `v-model`. Generated from the Custom Elements Manifest.

## Install

```sh
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/vue
```

## Use

```ts
// main.ts
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css';
import { createApp } from 'vue';
import { BonbonVue } from '@bonbon-ui/vue';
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

- [Documentation](https://bonbon.sylab.dev/getting-started/vue/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
