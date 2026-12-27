import { Component, computed, signal } from '@angular/core';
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
} from '@bonbon-ui/angular';

interface Task {
  id: number;
  title: string;
  who: string;
  tag?: string;
}
interface Column {
  value: string;
  heading: string;
  accent: string;
  limit?: number;
  tasks: Task[];
}

// Load the tasks from your server.
const start: Column[] = [
  {
    value: 'todo',
    heading: 'To do',
    accent: 'butter',
    tasks: [
      { id: 1, title: 'Order beans from Huila', who: 'Ada Park', tag: 'Urgent' },
      { id: 2, title: 'Write the label', who: 'Leo Novak' },
      { id: 3, title: 'Take pictures of the bag', who: 'Maya Chen', tag: 'Shop' },
    ],
  },
  {
    value: 'doing',
    heading: 'Doing',
    accent: 'sky',
    limit: 2,
    tasks: [
      { id: 4, title: 'Taste batch 12', who: 'Maya Chen', tag: 'Roastery' },
      { id: 5, title: 'Fix the grinder', who: 'Leo Novak' },
    ],
  },
  {
    value: 'done',
    heading: 'Done',
    accent: 'mint',
    tasks: [{ id: 6, title: 'Choose a name', who: 'Ada Park' }],
  },
];

@Component({
  selector: 'app-tasks',
  imports: [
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
  ],
  template: `
    <section class="tasks">
      <header>
        <div>
          <h1>Spring roast</h1>
          <p role="status">{{ done() }} of {{ all() }} tasks are done</p>
        </div>
        <bb-avatar-group label="Team" size="sm">
          @for (one of people; track one.name) {
            <bb-avatar [name]="one.name" [src]="one.picture" />
          }
        </bb-avatar-group>
        <bb-button class="tasks-new" size="sm" (click)="adding.set(true)">
          <bb-icon slot="start" name="plus" size="sm" />
          New task
        </bb-button>
      </header>
      <bb-board label="Spring roast" (bbMove)="move($event)">
        @for (column of columns(); track column.value) {
          <bb-board-column
            [heading]="column.heading"
            [value]="column.value"
            [limit]="column.limit"
            [attr.data-accent]="column.accent"
          >
            @for (task of column.tasks; track task.id) {
              <div class="tasks-card" role="group" [attr.aria-label]="task.title">
                <span>{{ task.title }}</span>
                <div>
                  @if (task.tag) {
                    <bb-badge size="sm" [variant]="task.tag === 'Urgent' ? 'error' : 'neutral'">
                      {{ task.tag }}
                    </bb-badge>
                  }
                  <bb-avatar [name]="task.who" [src]="pictureOf(task.who)" size="sm" />
                </div>
              </div>
            }
          </bb-board-column>
        }
      </bb-board>
      <bb-dialog [open]="adding()" (bbClose)="adding.set(false)" size="sm">
        <h2 slot="heading">New task</h2>
        <form (submit)="submit($event)">
          <bb-input name="title" label="What is to do?" [required]="true" />
          <bb-select name="who" label="Who does it?" value="Maya Chen">
            @for (one of people; track one.name) {
              <bb-option [value]="one.name">{{ one.name }}</bb-option>
            }
          </bb-select>
          <bb-checkbox name="urgent" value="yes">It cannot wait</bb-checkbox>
          <bb-button type="submit">Add it</bb-button>
        </form>
      </bb-dialog>
    </section>
  `,
})
export class Tasks {
  readonly people = [
    { name: 'Maya Chen', picture: '/demo/person-1.svg' },
    { name: 'Ada Park', picture: '/demo/person-2.svg' },
    { name: 'Leo Novak', picture: '/demo/person-3.svg' },
  ];
  readonly columns = signal(start);
  readonly adding = signal(false);
  readonly all = computed(() => this.columns().flatMap(({ tasks }) => tasks).length);
  readonly done = computed(
    () => this.columns().find(({ value }) => value === 'done')!.tasks.length,
  );

  pictureOf(who: string) {
    return this.people.find(({ name }) => name === who)?.picture;
  }

  move(event: CustomEvent) {
    // The order lives here, so the board leaves the page alone.
    event.preventDefault();
    const { from, fromIndex, to, toIndex } = event.detail;
    // Save the new order here.
    this.columns.update((all) => {
      const next = all.map((column) => ({ ...column, tasks: [...column.tasks] }));
      const of = (value: string) => next.find((column) => column.value === value)!.tasks;
      const [card] = of(from).splice(fromIndex, 1);
      if (card) of(to).splice(toIndex, 0, card);
      return next;
    });
  }

  submit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const task: Task = {
      id: Date.now(),
      title: String(data.get('title')),
      who: String(data.get('who')),
      ...(data.has('urgent') && { tag: 'Urgent' }),
    };
    this.columns.update(([todo, ...others]) => [
      { ...todo!, tasks: [...todo!.tasks, task] },
      ...others,
    ]);
    form.reset();
    this.adding.set(false);
  }
}
