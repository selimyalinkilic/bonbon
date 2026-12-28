import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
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
} from '@bonbon-ui/angular';
import { toast } from 'bonbon-ui/toast';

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
const start: Task[] = [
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
].map((task, id) => ({ id, text: '', steps: [], notes: [], ...task }));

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

const today = near(0);

@Component({
  selector: 'app-project',
  imports: [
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
  ],
  template: `
    <div class="proj">
      <bb-sidebar #sidebar label="Main" [collapsible]="true">
        <div slot="header" class="proj-brand">Bean &amp; Cup</div>
        <bb-sidebar-group label="Spring roast">
          <bb-sidebar-item
            href="#board"
            [current]="view() === 'board'"
            (click)="go('board', $event)"
          >
            <bb-icon slot="icon" name="check" />
            Board
            <bb-badge slot="end" size="sm">
              {{ tasks().length - ready() }}
            </bb-badge>
          </bb-sidebar-item>
          <bb-sidebar-item
            href="#calendar"
            [current]="view() === 'calendar'"
            (click)="go('calendar', $event)"
          >
            <bb-icon slot="icon" name="calendar" />
            Calendar
          </bb-sidebar-item>
          <bb-sidebar-item href="#team" [current]="view() === 'team'" (click)="go('team', $event)">
            <bb-icon slot="icon" name="user" />
            Team
          </bb-sidebar-item>
        </bb-sidebar-group>
      </bb-sidebar>

      <div class="proj-page">
        <header>
          <bb-button
            class="proj-menu"
            size="sm"
            variant="ghost"
            (click)="this.sidebar().nativeElement.show()"
          >
            Menu
          </bb-button>
          <bb-progress
            label="Spring roast"
            [showValue]="true"
            [value]="ready()"
            [max]="tasks().length || 1"
          />
          <bb-button class="proj-new" size="sm" (click)="this.adding().nativeElement.show()">
            <bb-icon slot="start" name="plus" size="sm" />
            New task
          </bb-button>
        </header>

        <main>
          <section data-view="board" [hidden]="view() !== 'board'">
            <h1 tabindex="-1">Board</h1>
            <div class="proj-tools">
              <bb-input
                [value]="words()"
                (input)="words.set($any($event.target).value)"
                type="search"
                label="Search a task"
                [clearable]="true"
                (bbClear)="words.set('')"
              />
              <bb-select [value]="who()" (change)="who.set($any($event.target).value)" label="Who">
                <bb-option value="all">Everybody</bb-option>
                @for (person of people; track person.name) {
                  <bb-option [value]="person.name">{{ person.name }}</bb-option>
                }
              </bb-select>
            </div>
            <p class="proj-found" role="status">
              {{
                found().length === tasks().length
                  ? tasks().length + ' tasks'
                  : found().length + ' of ' + tasks().length + ' tasks'
              }}
            </p>
            <bb-board label="Spring roast" (bbMove)="move($event)">
              @for (column of columns; track column.value) {
                <bb-board-column
                  [value]="column.value"
                  [heading]="column.heading"
                  [limit]="column.limit"
                  [attr.data-accent]="column.accent"
                >
                  <!-- The handle that moves the card is named after it. -->
                  @for (task of inColumn(column.value); track task.id) {
                    <div
                      class="proj-card"
                      role="group"
                      [attr.aria-label]="task.title"
                      (click)="show(task)"
                    >
                      <button type="button">{{ task.title }}</button>
                      <div>
                        <bb-badge size="sm" [variant]="isLate(task) ? 'error' : 'neutral'">
                          {{
                            say(task.due, { day: 'numeric', month: 'short' }) +
                              (isLate(task) ? ', late' : '')
                          }}
                        </bb-badge>
                        @if (task.steps.length > 0) {
                          <small>
                            <bb-icon name="check" size="sm" label="Steps" />
                            {{ doneOf(task.steps) }}/{{ task.steps.length }}
                          </small>
                        }
                        <bb-avatar
                          [name]="task.who"
                          [src]="personOf(task.who)?.picture"
                          size="sm"
                        />
                      </div>
                    </div>
                  }
                </bb-board-column>
              }
            </bb-board>
          </section>

          <section data-view="calendar" [hidden]="view() !== 'calendar'">
            <h1 tabindex="-1">Calendar</h1>
            <div class="proj-month">
              <h2 aria-live="polite">
                {{ monthName() }}
              </h2>
              <bb-button size="sm" variant="ghost" aria-label="Month before" (click)="turn(-1)">
                <bb-icon name="chevron-left" size="sm" />
              </bb-button>
              <bb-button size="sm" variant="ghost" (click)="turn(0)">Today</bb-button>
              <bb-button size="sm" variant="ghost" aria-label="Month after" (click)="turn(1)">
                <bb-icon name="chevron-right" size="sm" />
              </bb-button>
            </div>
            <div class="proj-week" aria-hidden="true">
              @for (day of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; track day) {
                <span>{{ day }}</span>
              }
            </div>
            <ol class="proj-days" [attr.data-full]="busy() ? '' : undefined">
              @for (day of days(); track day.date) {
                <li
                  [attr.data-other]="day.other ? '' : undefined"
                  [attr.data-today]="day.date === today ? '' : undefined"
                  [attr.data-full]="day.due.length > 0 ? '' : undefined"
                >
                  <time [attr.datetime]="day.date">
                    {{ day.number }}
                    <span>
                      {{
                        ' ' +
                          say(day.date, { month: 'long' }) +
                          ', ' +
                          say(day.date, { weekday: 'long' })
                      }}
                    </span>
                  </time>
                  @for (task of day.due; track task.id) {
                    <button type="button" [attr.data-state]="task.state" (click)="show(task)">
                      {{ task.title }}
                    </button>
                  }
                </li>
              }
            </ol>
            <p class="proj-free">Nothing is due this month.</p>
          </section>

          <section data-view="team" [hidden]="view() !== 'team'">
            <h1 tabindex="-1">Team</h1>
            <ul class="proj-team">
              @for (one of team(); track one.name) {
                <li>
                  <bb-card>
                    <div class="proj-who">
                      <bb-avatar
                        [name]="one.name"
                        [src]="one.picture"
                        size="lg"
                        [status]="one.status"
                      />
                      <div>
                        <h2>{{ one.name }}</h2>
                        <p>{{ one.what }}</p>
                      </div>
                    </div>
                    <bb-progress
                      [label]="one.done + ' of ' + one.all + ' done'"
                      [value]="one.done"
                      [max]="one.all || 1"
                    />
                    <bb-button
                      size="sm"
                      variant="ghost"
                      [attr.aria-label]="'Show on the board: ' + one.name"
                      (click)="showOf(one.name)"
                    >
                      Show on the board
                    </bb-button>
                  </bb-card>
                </li>
              }
            </ul>
          </section>
        </main>
      </div>

      <bb-drawer #drawer class="proj-task">
        <h2 slot="heading">{{ open().title }}</h2>
        <!-- Every task has fields of its own. -->
        @for (task of [open()]; track task.id) {
          <div class="proj-detail">
            @if (open().text) {
              <p>{{ open().text }}</p>
            }
            <bb-select
              [value]="open().state"
              (change)="change({ state: $any($event.target).value })"
              name="state"
              label="Where it stands"
            >
              @for (column of columns; track column.value) {
                <bb-option [value]="column.value">{{ column.heading }}</bb-option>
              }
            </bb-select>
            <bb-select
              [value]="open().who"
              (change)="change({ who: $any($event.target).value })"
              name="who"
              label="Who does it"
            >
              @for (person of people; track person.name) {
                <bb-option [value]="person.name">{{ person.name }}</bb-option>
              }
            </bb-select>
            <bb-date-picker
              name="due"
              label="Until when"
              [value]="open().due"
              (change)="setDue($any($event.target).value)"
            />
            @if (open().steps.length > 0) {
              <div class="proj-steps">
                <bb-progress
                  label="Steps"
                  [showValue]="true"
                  [value]="doneOf(open().steps)"
                  [max]="open().steps.length"
                />
                <div>
                  @for (step of open().steps; track step.text) {
                    <bb-checkbox
                      [checked]="step.done"
                      (change)="check($index, $any($event.target).checked)"
                    >
                      {{ step.text }}
                    </bb-checkbox>
                  }
                </div>
              </div>
            }
            <h3>Notes</h3>
            <ul class="proj-notes">
              @for (one of open().notes; track $index) {
                <li>
                  <bb-avatar [name]="one.who" [src]="personOf(one.who)?.picture" size="sm" />
                  <div>
                    <strong>{{ one.who }}</strong>
                    <p>{{ one.text }}</p>
                  </div>
                </li>
              }
            </ul>
            <form (submit)="note($event)">
              <bb-textarea
                name="text"
                label="Write a note"
                [rows]="1"
                [maxRows]="4"
                resize="auto"
                [required]="true"
              />
              <bb-button type="submit" size="sm">Send</bb-button>
            </form>
          </div>
        }
        <bb-button slot="footer" variant="danger" size="sm" (click)="remove()">
          Delete the task
        </bb-button>
      </bb-drawer>

      <bb-dialog #adding class="proj-add" size="sm">
        <h2 slot="heading">New task</h2>
        <form (submit)="add($event)">
          <bb-input name="title" label="What is to do?" [required]="true" />
          <bb-textarea name="text" label="A few words more" [rows]="2" />
          <bb-select name="who" label="Who does it?" value="Maya Chen">
            @for (person of people; track person.name) {
              <bb-option [value]="person.name">{{ person.name }}</bb-option>
            }
          </bb-select>
          <bb-date-picker name="due" label="Until when?" [required]="true" />
          <bb-button type="submit">Add it</bb-button>
        </form>
      </bb-dialog>
      <bb-toast-region placement="bottom-end" />
    </div>
  `,
})
export class Project {
  readonly injector = inject(Injector);
  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  readonly sidebar = viewChild.required('sidebar', { read: ElementRef });
  readonly drawer = viewChild.required('drawer', { read: ElementRef });
  readonly adding = viewChild.required('adding', { read: ElementRef });
  readonly people = people;
  readonly columns = columns;
  readonly today = today;
  readonly doneOf = doneOf;
  readonly personOf = personOf;
  readonly say = say;

  readonly tasks = signal(start);
  readonly view = signal('board');
  readonly words = signal('');
  readonly who = signal('all');
  readonly month = signal(monthOf(new Date()));
  // The task in the drawer; it stays there while the drawer closes.
  readonly open = signal(start[0]!);

  readonly ready = computed(() => this.tasks().filter(({ state }) => state === 'done').length);
  readonly found = computed(() => this.tasks().filter((task) => this.fits(task)));
  readonly monthName = computed(() =>
    this.month().toLocaleDateString('en', { month: 'long', year: 'numeric' }),
  );
  readonly days = computed(() =>
    daysOf(this.month()).map((day) => ({
      ...day,
      due: this.tasks().filter(({ due }) => due === day.date),
    })),
  );
  /** Something is due in this month. */
  readonly busy = computed(() => this.days().some(({ due, other }) => !other && due.length > 0));
  readonly team = computed(() =>
    people.map((person) => {
      const own = this.tasks().filter(({ who }) => who === person.name);
      const done = own.filter(({ state }) => state === 'done').length;
      return { ...person, all: own.length, done };
    }),
  );

  fits({ title, text, who }: Task) {
    return (
      (this.who() === 'all' || this.who() === who) &&
      `${title} ${text}`.toLowerCase().includes(this.words().trim().toLowerCase())
    );
  }

  inColumn(value: string) {
    return this.found().filter(({ state }) => state === value);
  }

  isLate({ state, due }: Task) {
    return state !== 'done' && due < today;
  }

  // The entries of the menu show one part of the page at a time.
  async go(name: string, event?: Event) {
    event?.preventDefault();
    this.view.set(name);
    await this.drawn();
    scrollTo(0, 0);
    this.host.querySelector<HTMLElement>(`[data-view="${name}"] h1`)?.focus();
  }

  showOf(name: string) {
    this.words.set('');
    this.who.set(name);
    void this.go('board');
  }

  /** The month before or after; 0 is the one of today. */
  turn(by: number) {
    this.month.update((month) => (by ? monthOf(month, by) : monthOf(new Date())));
  }

  /** Takes the card out of its column and puts it at its new place, also between hidden ones. */
  move(event: CustomEvent) {
    // The order lives in `tasks`, also of those the search leaves out.
    event.preventDefault();
    const { from, fromIndex, to, toIndex } = event.detail;
    const task = this.inColumn(from)[fromIndex];
    if (!task) return;
    this.tasks.update((all) => {
      const rest = all.filter((one) => one !== task);
      const next = rest.filter((one) => one.state === to && this.fits(one))[toIndex];
      rest.splice(next ? rest.indexOf(next) : rest.length, 0, { ...task, state: to });
      return rest;
    });
  }

  async show(task: Task) {
    this.open.set(task);
    await this.drawn();
    this.drawer().nativeElement.show();
  }

  /** Changes the task in the drawer. Save it here. */
  change(how: Partial<Task>) {
    const next = { ...this.open(), ...how };
    this.open.set(next);
    this.tasks.update((all) => all.map((task) => (task.id === next.id ? next : task)));
  }

  setDue(due: string) {
    // An empty or wrong date changes nothing.
    if (due) this.change({ due });
  }

  check(index: number, done: boolean) {
    const steps = this.open().steps.map((step, i) => (i === index ? { ...step, done } : step));
    this.change({ steps });
  }

  note(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const text = String(new FormData(form).get('text'));
    this.change({ notes: [...this.open().notes, { who: 'Maya Chen', text }] });
    form.reset();
  }

  remove() {
    const { id, title } = this.open();
    this.tasks.update((all) => all.filter((task) => task.id !== id));
    this.drawer().nativeElement.close();
    toast({ message: `${title} is deleted`, variant: 'success' });
  }

  add(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const of = (name: string) => String(data.get(name));
    const task = { title: of('title'), text: of('text'), who: of('who'), due: of('due') };
    this.tasks.update((all) => [
      ...all,
      { ...task, id: Date.now(), state: 'todo', steps: [], notes: [] },
    ]);
    // An empty search shows the new card.
    this.words.set('');
    this.who.set('all');
    form.reset();
    this.adding().nativeElement.close();
    toast({ message: `${task.title} is on the board`, variant: 'success' });
  }

  /** Waits until the page is drawn again, so that the focus finds its place. */
  private drawn() {
    return new Promise<void>((done) => afterNextRender(done, { injector: this.injector }));
  }
}
