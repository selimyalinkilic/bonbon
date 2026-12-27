<script setup lang="ts">
import {
  BbAvatar,
  BbAvatarGroup,
  BbBadge,
  BbBoard,
  BbBoardColumn,
  BbButton,
  BbCheckbox,
  BbDialog,
  BbIcon,
  BbInput,
  BbOption,
  BbSelect,
} from '@bonbon-ui/vue';
import { computed, ref, useTemplateRef } from 'vue';

interface Task {
  id: number;
  title: string;
  who: string;
  tag?: string;
}

const people: Record<string, string> = {
  'Maya Chen': '/demo/person-1.svg',
  'Ada Park': '/demo/person-2.svg',
  'Leo Novak': '/demo/person-3.svg',
};
// Load the tasks from your server.
const columns = ref([
  {
    value: 'todo',
    heading: 'To do',
    accent: 'butter',
    tasks: [
      { id: 1, title: 'Order beans from Huila', who: 'Ada Park', tag: 'Urgent' },
      { id: 2, title: 'Write the label', who: 'Leo Novak' },
      { id: 3, title: 'Take pictures of the bag', who: 'Maya Chen', tag: 'Shop' },
    ] as Task[],
  },
  {
    value: 'doing',
    heading: 'Doing',
    accent: 'sky',
    limit: 2,
    tasks: [
      { id: 4, title: 'Taste batch 12', who: 'Maya Chen', tag: 'Roastery' },
      { id: 5, title: 'Fix the grinder', who: 'Leo Novak' },
    ] as Task[],
  },
  {
    value: 'done',
    heading: 'Done',
    accent: 'mint',
    tasks: [{ id: 6, title: 'Choose a name', who: 'Ada Park' }] as Task[],
  },
]);
const dialog = useTemplateRef<InstanceType<typeof BbDialog>>('dialog');
const all = computed(() => columns.value.flatMap(({ tasks }) => tasks).length);
const of = (value: string) => columns.value.find((column) => column.value === value)!.tasks;

const move = (event: CustomEvent) => {
  // The order lives here, so the board leaves the page alone.
  event.preventDefault();
  const { from, fromIndex, to, toIndex } = event.detail;
  const [card] = of(from).splice(fromIndex, 1);
  // Save the new order here.
  if (card) of(to).splice(toIndex, 0, card);
};
const submit = (event: Event) => {
  const form = event.target as HTMLFormElement;
  const data = new FormData(form);
  of('todo').push({
    id: Date.now(),
    title: String(data.get('title')),
    who: String(data.get('who')),
    ...(data.has('urgent') && { tag: 'Urgent' }),
  });
  form.reset();
  dialog.value?.$el.close();
};
</script>

<template>
  <section class="tasks">
    <header>
      <div>
        <h1>Spring roast</h1>
        <p role="status">{{ of('done').length }} of {{ all }} tasks are done</p>
      </div>
      <BbAvatarGroup label="Team" size="sm">
        <BbAvatar v-for="(picture, name) in people" :key="name" :name="name" :src="picture" />
      </BbAvatarGroup>
      <BbButton class="tasks-new" size="sm" @click="dialog?.$el.show()">
        <BbIcon slot="start" name="plus" size="sm" />
        New task
      </BbButton>
    </header>
    <BbBoard label="Spring roast" @bb-move="move">
      <BbBoardColumn
        v-for="{ value, heading, accent, limit, tasks } in columns"
        :key="value"
        :heading="heading"
        :value="value"
        :limit="limit"
        :data-accent="accent"
      >
        <div
          v-for="{ id, title, who, tag } in tasks"
          :key="id"
          class="tasks-card"
          role="group"
          :aria-label="title"
        >
          <span>{{ title }}</span>
          <div>
            <BbBadge v-if="tag" size="sm" :variant="tag === 'Urgent' ? 'error' : 'neutral'">
              {{ tag }}
            </BbBadge>
            <BbAvatar :name="who" :src="people[who]" size="sm" />
          </div>
        </div>
      </BbBoardColumn>
    </BbBoard>
    <BbDialog ref="dialog" size="sm">
      <h2 slot="heading">New task</h2>
      <form @submit.prevent="submit">
        <BbInput name="title" label="What is to do?" required />
        <BbSelect name="who" label="Who does it?" value="Maya Chen">
          <BbOption v-for="(_, name) in people" :key="name" :value="String(name)">
            {{ name }}
          </BbOption>
        </BbSelect>
        <BbCheckbox name="urgent" value="yes">It cannot wait</BbCheckbox>
        <BbButton type="submit">Add it</BbButton>
      </form>
    </BbDialog>
  </section>
</template>
