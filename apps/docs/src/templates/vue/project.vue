<script setup lang="ts">
import {
  BbAvatar,
  BbBadge,
  BbBoard,
  BbBoardColumn,
  BbButton,
  BbCard,
  BbCheckbox,
  BbDatePicker,
  BbDialog,
  BbDrawer,
  BbIcon,
  BbInput,
  BbOption,
  BbProgress,
  BbSelect,
  BbSidebar,
  BbSidebarGroup,
  BbSidebarItem,
  BbTextarea,
  BbToastRegion,
} from '@bonbon-ui/vue';
import { toast } from 'bonbon-ui/toast';
import { computed, nextTick, ref, useTemplateRef } from 'vue';

interface Person {
  name: string;
  picture: string;
  what: string;
  status: 'online' | 'away' | 'busy';
}
interface Task {
  id: number;
  title: string;
  text: string;
  state: string;
  who: string;
  due: string;
  steps: { text: string; done: boolean }[];
  notes: { who: string; text: string }[];
}

const people: Person[] = [
  { name: 'Maya Chen', picture: '/demo/person-1.svg', what: 'Roastery', status: 'online' },
  { name: 'Ada Park', picture: '/demo/person-2.svg', what: 'Beans and farms', status: 'online' },
  { name: 'Leo Novak', picture: '/demo/person-3.svg', what: 'Labels and shop', status: 'away' },
  { name: 'Omar Haddad', picture: '/demo/person-4.svg', what: 'Machines', status: 'busy' },
];
/** A day near today as 2027-06-01; `sv` writes a day like this. */
const near = (days: number) => {
  const day = new Date();
  day.setDate(day.getDate() + days);
  return day.toLocaleDateString('sv');
};
// Load the tasks from your server, in the order of the board.
const tasks = ref<Task[]>(
  [
    {
      title: 'Order beans from Huila',
      text: 'Forty kilos of the late harvest. Ask for the slope of Omar.',
      state: 'todo',
      who: 'Ada Park',
      due: near(1),
      steps: [
        { text: 'Ask for the price', done: true },
        { text: 'Order', done: false },
        { text: 'Tell the courier', done: false },
      ],
      notes: [{ who: 'Maya Chen', text: 'Last year they were late. Order soon, please.' }],
    },
    { title: 'Write the label', state: 'todo', who: 'Leo Novak', due: near(4) },
    { title: 'Take pictures of the bag', state: 'todo', who: 'Leo Novak', due: near(9) },
    {
      title: 'Taste batch 12',
      text: 'Three cups each, no talking before the last one.',
      state: 'doing',
      who: 'Maya Chen',
      due: near(0),
      steps: [
        { text: 'Filter', done: true },
        { text: 'Espresso', done: true },
        { text: 'With milk', done: false },
      ],
    },
    { title: 'Fix the grinder', state: 'doing', who: 'Omar Haddad', due: near(-1) },
    { title: 'Price for the big bag', state: 'check', who: 'Ada Park', due: near(2) },
    { title: 'Choose a name', state: 'done', who: 'Maya Chen', due: near(-6) },
    { title: 'Clean the roaster', state: 'done', who: 'Omar Haddad', due: near(-3) },
  ].map((task, id) => ({ id, text: '', steps: [], notes: [], ...task })),
);

const columns = [
  { value: 'todo', heading: 'To do', accent: 'butter' },
  { value: 'doing', heading: 'Doing', accent: 'sky', limit: 3 },
  { value: 'check', heading: 'To check', accent: 'peach' },
  { value: 'done', heading: 'Done', accent: 'mint' },
];
const doneOf = (some: { done: boolean }[]) => some.filter(({ done }) => done).length;
const say = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T12:00`).toLocaleDateString('en', options);

/** From the Monday before the first to the Sunday after the last. */
const daysOf = (month: Date) => {
  const day = new Date(month);
  day.setDate(1 - ((month.getDay() + 6) % 7));
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const days: { date: string; number: number; other: boolean }[] = [];
  while (day <= last || day.getDay() !== 1) {
    days.push({
      date: day.toLocaleDateString('sv'),
      number: day.getDate(),
      other: day.getMonth() !== month.getMonth(),
    });
    day.setDate(day.getDate() + 1);
  }
  return days;
};
const monthOf = (day: Date, by = 0) => new Date(day.getFullYear(), day.getMonth() + by, 1);

const personOf = (name: string) => people.find((one) => one.name === name);

const view = ref('board');
const words = ref('');
const who = ref('all');
const month = ref(monthOf(new Date()));
// The task in the drawer; it stays there while the drawer closes.
const open = ref(tasks.value[0]!);
const page = useTemplateRef<HTMLElement>('page');
const sidebar = useTemplateRef<InstanceType<typeof BbSidebar>>('sidebar');
const drawer = useTemplateRef<InstanceType<typeof BbDrawer>>('drawer');
const adding = useTemplateRef<InstanceType<typeof BbDialog>>('adding');

const today = near(0);
const ready = computed(() => tasks.value.filter(({ state }) => state === 'done').length);
const found = computed(() =>
  tasks.value.filter(
    (task) =>
      (who.value === 'all' || who.value === task.who) &&
      `${task.title} ${task.text}`.toLowerCase().includes(words.value.trim().toLowerCase()),
  ),
);
const inColumn = (value: string) => found.value.filter(({ state }) => state === value);
const isLate = (task: Task) => task.state !== 'done' && task.due < today;
const days = computed(() =>
  daysOf(month.value).map((day) => ({
    ...day,
    due: tasks.value.filter(({ due }) => due === day.date),
  })),
);
const team = computed(() =>
  people.map((person) => {
    const own = tasks.value.filter((task) => task.who === person.name);
    return { ...person, all: own.length, done: own.filter(({ state }) => state === 'done').length };
  }),
);

// The entries of the menu show one part of the page at a time.
const go = async (name: string) => {
  view.value = name;
  await nextTick();
  scrollTo(0, 0);
  page.value?.querySelector<HTMLElement>(`[data-view="${name}"] h1`)?.focus();
};
const showOf = (name: string) => {
  words.value = '';
  who.value = name;
  void go('board');
};

const move = (event: CustomEvent) => {
  // The order lives in `tasks`, also of those the search leaves out.
  event.preventDefault();
  const { from, fromIndex, to, toIndex } = event.detail;
  const task = inColumn(from)[fromIndex];
  if (!task) return;
  tasks.value.splice(tasks.value.indexOf(task), 1);
  task.state = to;
  const next = inColumn(to)[toIndex];
  tasks.value.splice(next ? tasks.value.indexOf(next) : tasks.value.length, 0, task);
};
const show = async (task: Task) => {
  open.value = task;
  await nextTick();
  drawer.value?.$el.show();
};
const setDue = (event: Event) => {
  // An empty or wrong date changes nothing.
  const { value } = event.target as HTMLElement & { value: string };
  if (value) open.value.due = value;
};
const note = (event: Event) => {
  const form = event.target as HTMLFormElement;
  open.value.notes.push({ who: 'Maya Chen', text: String(new FormData(form).get('text')) });
  form.reset();
};
const remove = () => {
  tasks.value.splice(tasks.value.indexOf(open.value), 1);
  drawer.value?.$el.close();
  toast({ message: `${open.value.title} is deleted`, variant: 'success' });
};
const add = (event: Event) => {
  const form = event.target as HTMLFormElement;
  const data = new FormData(form);
  const of = (name: string) => String(data.get(name));
  const task = { title: of('title'), text: of('text'), who: of('who'), due: of('due') };
  tasks.value.push({ ...task, id: Date.now(), state: 'todo', steps: [], notes: [] });
  // An empty search shows the new card.
  words.value = '';
  who.value = 'all';
  form.reset();
  adding.value?.$el.close();
  toast({ message: `${task.title} is on the board`, variant: 'success' });
};
</script>

<template>
  <div class="proj">
    <BbSidebar ref="sidebar" label="Main" collapsible>
      <div slot="header" class="proj-brand">Bean &amp; Cup</div>
      <BbSidebarGroup label="Spring roast">
        <BbSidebarItem href="#board" :current="view === 'board'" @click.prevent="go('board')">
          <BbIcon slot="icon" name="check" />
          Board
          <BbBadge slot="end" size="sm">{{ tasks.length - ready }}</BbBadge>
        </BbSidebarItem>
        <BbSidebarItem
          href="#calendar"
          :current="view === 'calendar'"
          @click.prevent="go('calendar')"
        >
          <BbIcon slot="icon" name="calendar" />
          Calendar
        </BbSidebarItem>
        <BbSidebarItem href="#team" :current="view === 'team'" @click.prevent="go('team')">
          <BbIcon slot="icon" name="user" />
          Team
        </BbSidebarItem>
      </BbSidebarGroup>
    </BbSidebar>

    <div class="proj-page">
      <header>
        <BbButton class="proj-menu" size="sm" variant="ghost" @click="sidebar?.$el.show()">
          Menu
        </BbButton>
        <BbProgress label="Spring roast" show-value :value="ready" :max="tasks.length || 1" />
        <BbButton class="proj-new" size="sm" @click="adding?.$el.show()">
          <BbIcon slot="start" name="plus" size="sm" />
          New task
        </BbButton>
      </header>

      <main ref="page">
        <section data-view="board" :hidden="view !== 'board'">
          <h1 tabindex="-1">Board</h1>
          <div class="proj-tools">
            <BbInput
              v-model="words"
              type="search"
              label="Search a task"
              clearable
              @bb-clear="words = ''"
            />
            <BbSelect v-model="who" label="Who">
              <BbOption value="all">Everybody</BbOption>
              <BbOption v-for="{ name } in people" :key="name" :value="name">{{ name }}</BbOption>
            </BbSelect>
          </div>
          <p class="proj-found" role="status">
            {{
              found.length === tasks.length
                ? `${tasks.length} tasks`
                : `${found.length} of ${tasks.length} tasks`
            }}
          </p>
          <BbBoard label="Spring roast" @bb-move="move">
            <BbBoardColumn
              v-for="{ value, heading, accent, limit } in columns"
              :key="value"
              :value="value"
              :heading="heading"
              :limit="limit"
              :data-accent="accent"
            >
              <!-- The handle that moves the card is named after it. -->
              <div
                v-for="task in inColumn(value)"
                :key="task.id"
                class="proj-card"
                role="group"
                :aria-label="task.title"
                @click="show(task)"
              >
                <button type="button">{{ task.title }}</button>
                <div>
                  <BbBadge size="sm" :variant="isLate(task) ? 'error' : 'neutral'">
                    {{
                      say(task.due, { day: 'numeric', month: 'short' }) +
                      (isLate(task) ? ', late' : '')
                    }}
                  </BbBadge>
                  <small v-if="task.steps.length > 0">
                    <BbIcon name="check" size="sm" label="Steps" />
                    {{ doneOf(task.steps) }}/{{ task.steps.length }}
                  </small>
                  <BbAvatar :name="task.who" :src="personOf(task.who)?.picture" size="sm" />
                </div>
              </div>
            </BbBoardColumn>
          </BbBoard>
        </section>

        <section data-view="calendar" :hidden="view !== 'calendar'">
          <h1 tabindex="-1">Calendar</h1>
          <div class="proj-month">
            <h2 aria-live="polite">
              {{ month.toLocaleDateString('en', { month: 'long', year: 'numeric' }) }}
            </h2>
            <BbButton
              size="sm"
              variant="ghost"
              aria-label="Month before"
              @click="month = monthOf(month, -1)"
            >
              <BbIcon name="chevron-left" size="sm" />
            </BbButton>
            <BbButton size="sm" variant="ghost" @click="month = monthOf(new Date())">
              Today
            </BbButton>
            <BbButton
              size="sm"
              variant="ghost"
              aria-label="Month after"
              @click="month = monthOf(month, 1)"
            >
              <BbIcon name="chevron-right" size="sm" />
            </BbButton>
          </div>
          <div class="proj-week" aria-hidden="true">
            <span v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="day">
              {{ day }}
            </span>
          </div>
          <ol
            class="proj-days"
            :data-full="days.some(({ due, other }) => !other && due.length > 0) ? '' : undefined"
          >
            <li
              v-for="{ date, number, other, due } in days"
              :key="date"
              :data-other="other ? '' : undefined"
              :data-today="date === today ? '' : undefined"
              :data-full="due.length > 0 ? '' : undefined"
            >
              <time :datetime="date">
                {{ number }}
                <span>
                  {{ ` ${say(date, { month: 'long' })}, ${say(date, { weekday: 'long' })}` }}
                </span>
              </time>
              <button
                v-for="task in due"
                :key="task.id"
                type="button"
                :data-state="task.state"
                @click="show(task)"
              >
                {{ task.title }}
              </button>
            </li>
          </ol>
          <p class="proj-free">Nothing is due this month.</p>
        </section>

        <section data-view="team" :hidden="view !== 'team'">
          <h1 tabindex="-1">Team</h1>
          <ul class="proj-team">
            <li v-for="{ name, picture, what, status, all, done } in team" :key="name">
              <BbCard>
                <div class="proj-who">
                  <BbAvatar :name="name" :src="picture" size="lg" :status="status" />
                  <div>
                    <h2>{{ name }}</h2>
                    <p>{{ what }}</p>
                  </div>
                </div>
                <BbProgress
                  :label="`${done} of ${all} done`"
                  :value="done"
                  :max="Math.max(all, 1)"
                />
                <BbButton
                  size="sm"
                  variant="ghost"
                  :aria-label="`Show on the board: ${name}`"
                  @click="showOf(name)"
                >
                  Show on the board
                </BbButton>
              </BbCard>
            </li>
          </ul>
        </section>
      </main>
    </div>

    <BbDrawer ref="drawer" class="proj-task">
      <h2 slot="heading">{{ open.title }}</h2>
      <!-- Every task has fields of its own. -->
      <div :key="open.id" class="proj-detail">
        <p v-if="open.text">{{ open.text }}</p>
        <BbSelect v-model="open.state" name="state" label="Where it stands">
          <BbOption v-for="{ value, heading } in columns" :key="value" :value="value">
            {{ heading }}
          </BbOption>
        </BbSelect>
        <BbSelect v-model="open.who" name="who" label="Who does it">
          <BbOption v-for="{ name } in people" :key="name" :value="name">{{ name }}</BbOption>
        </BbSelect>
        <BbDatePicker name="due" label="Until when" :value="open.due" @change="setDue" />
        <div v-if="open.steps.length > 0" class="proj-steps">
          <BbProgress
            label="Steps"
            show-value
            :value="doneOf(open.steps)"
            :max="open.steps.length"
          />
          <div>
            <BbCheckbox v-for="step in open.steps" :key="step.text" v-model="step.done">
              {{ step.text }}
            </BbCheckbox>
          </div>
        </div>
        <h3>Notes</h3>
        <ul class="proj-notes">
          <li v-for="(one, i) in open.notes" :key="i">
            <BbAvatar :name="one.who" :src="personOf(one.who)?.picture" size="sm" />
            <div>
              <strong>{{ one.who }}</strong>
              <p>{{ one.text }}</p>
            </div>
          </li>
        </ul>
        <form @submit.prevent="note">
          <BbTextarea
            name="text"
            label="Write a note"
            :rows="1"
            :max-rows="4"
            resize="auto"
            required
          />
          <BbButton type="submit" size="sm">Send</BbButton>
        </form>
      </div>
      <BbButton slot="footer" variant="danger" size="sm" @click="remove">Delete the task</BbButton>
    </BbDrawer>

    <BbDialog ref="adding" class="proj-add" size="sm">
      <h2 slot="heading">New task</h2>
      <form @submit.prevent="add">
        <BbInput name="title" label="What is to do?" required />
        <BbTextarea name="text" label="A few words more" :rows="2" />
        <BbSelect name="who" label="Who does it?" value="Maya Chen">
          <BbOption v-for="{ name } in people" :key="name" :value="name">{{ name }}</BbOption>
        </BbSelect>
        <BbDatePicker name="due" label="Until when?" required />
        <BbButton type="submit">Add it</BbButton>
      </form>
    </BbDialog>
    <BbToastRegion placement="bottom-end" />
  </div>
</template>
