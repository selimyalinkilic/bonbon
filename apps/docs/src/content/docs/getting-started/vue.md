---
title: 'Vue'
description: 'Vue 3 wrappers with v-model support.'
---

```bash
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/vue
```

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
<script setup lang="ts">
import { ref } from 'vue';
const on = ref(true);
</script>

<template>
  <BbSwitch v-model="on">Notifications</BbSwitch>
  <BbButton variant="danger" @click="remove">Delete</BbButton>
</template>
```

Elements that declare a model (`bb-switch`, `bb-checkbox`, `bb-input`, `bb-number-field`, `bb-select`, `bb-combobox`, `bb-file-drop`, `bb-slider`, `bb-segmented`, `bb-radio-group`, `bb-tabs`) support `v-model`.

## Using the raw elements

Tell the compiler that `bb-` tags are custom elements:

```ts
// vite.config.ts
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('bb-') } } });
```

## Editor

The rich text editor is behind a path of its own: `@bonbon-ui/vue/editor`. See [Editor](/editor/#frameworks).
