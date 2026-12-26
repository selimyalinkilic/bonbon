<script setup lang="ts">
import {
  BbButton,
  BbFileDrop,
  BbIcon,
  BbList,
  BbListItem,
  BbMenu,
  BbMenuItem,
  BbProgress,
} from '@bonbon-ui/vue';
import { toast } from 'bonbon-ui/toast';
import { nextTick, ref, useTemplateRef } from 'vue';

const files = ref([
  { name: 'Price list 2026', kind: 'PDF', accent: 'pink', what: 'PDF, 1.2 MB, today' },
  { name: 'Farm photos', kind: 'ZIP', accent: 'sky', what: 'Pictures, 8.4 MB, yesterday' },
  { name: 'Orders of November', kind: 'CSV', accent: 'mint', what: 'Table, 90 KB, 12 December' },
]);
const box = useTemplateRef<HTMLElement>('box');

const choose = async (what: string, name: string) => {
  if (what === 'delete') {
    const at = files.value.findIndex((file) => file.name === name);
    files.value.splice(at, 1);
    await nextTick();
    // The button that had the focus is gone; the next one takes it.
    const buttons = box.value?.querySelectorAll<HTMLElement>('bb-list bb-button');
    buttons?.[Math.min(at, buttons.length - 1)]?.focus();
    toast({ message: `${name} is deleted`, variant: 'success' });
  } else {
    // Send the reader to the address of the file here.
    toast({ message: `${name} is on its way` });
  }
};
const upload = (event: Event) => {
  // Upload the files here, then add a row for each.
  console.log('upload', (event.target as HTMLElement & { files: File[] }).files.length);
};
</script>

<template>
  <section ref="box" class="files">
    <h1>Files</h1>
    <BbFileDrop
      label="Add files"
      description="Up to 10 MB each"
      :max-size="10_000_000"
      multiple
      @change="upload"
    />
    <BbList label="Files">
      <BbListItem v-for="file in files" :key="file.name" :description="file.what">
        <span slot="start" class="files-kind" :data-accent="file.accent">{{ file.kind }}</span>
        {{ file.name }}
        <BbMenu
          slot="end"
          :label="file.name"
          placement="bottom-end"
          @bb-choose="choose($event.detail.value, file.name)"
        >
          <BbButton slot="trigger" size="sm" variant="ghost" :aria-label="`More for ${file.name}`">
            <BbIcon name="more" />
          </BbButton>
          <BbMenuItem value="download">Download</BbMenuItem>
          <BbMenuItem value="delete" variant="danger">Delete</BbMenuItem>
        </BbMenu>
      </BbListItem>
    </BbList>
    <BbProgress label="2.1 of 5 GB used" :value="42" />
  </section>
</template>
