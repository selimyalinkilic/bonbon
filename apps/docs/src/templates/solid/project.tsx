import '@bonbon-ui/solid';
import 'bonbon-ui/avatar';
import 'bonbon-ui/badge';
import 'bonbon-ui/board';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/checkbox';
import 'bonbon-ui/date-picker';
import 'bonbon-ui/dialog';
import 'bonbon-ui/drawer';
import 'bonbon-ui/icon';
import 'bonbon-ui/input';
import 'bonbon-ui/progress';
import 'bonbon-ui/select';
import 'bonbon-ui/sidebar';
import 'bonbon-ui/textarea';
import 'bonbon-ui/toast';
import type { BbCheckbox } from 'bonbon-ui/checkbox';
import type { BbDatePicker } from 'bonbon-ui/date-picker';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSelect } from 'bonbon-ui/select';
import type { BbSidebar } from 'bonbon-ui/sidebar';
import { toast } from 'bonbon-ui/toast';
import { For, Show, createMemo, createSignal, flush } from 'solid-js';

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

export function Project() {
  let page!: HTMLElement;
  let sidebar!: BbSidebar;
  let drawer!: BbDrawer;
  let adding!: BbDialog;
  const [tasks, setTasks] = createSignal(start);
  const [view, setView] = createSignal('board');
  const [words, setWords] = createSignal('');
  const [who, setWho] = createSignal('all');
  const [month, setMonth] = createSignal(monthOf(new Date()));
  // The task in the drawer; it stays there while the drawer closes.
  const [open, setOpen] = createSignal(start[0]!);

  const today = near(0);
  const ready = () => tasks().filter(({ state }) => state === 'done').length;
  const fits = (task: Task) =>
    (who() === 'all' || who() === task.who) &&
    `${task.title} ${task.text}`.toLowerCase().includes(words().trim().toLowerCase());
  const found = createMemo(() => tasks().filter(fits));
  const inColumn = (value: string) => found().filter(({ state }) => state === value);
  const isLate = (task: Task) => task.state !== 'done' && task.due < today;
  const days = createMemo(() =>
    daysOf(month()).map((day) => ({
      ...day,
      due: tasks().filter(({ due }) => due === day.date),
    })),
  );
  const team = createMemo(() =>
    people.map((person) => {
      const own = tasks().filter((task) => task.who === person.name);
      const done = own.filter(({ state }) => state === 'done').length;
      return { ...person, all: own.length, done };
    }),
  );

  // The entries of the menu show one part of the page at a time.
  const go = (name: string, event?: MouseEvent) => {
    event?.preventDefault();
    setView(name);
    // Drawn at once, so that the focus finds its place.
    flush();
    scrollTo(0, 0);
    page.querySelector<HTMLElement>(`[data-view="${name}"] h1`)?.focus();
  };
  const showOf = (name: string) => {
    setWords('');
    setWho(name);
    go('board');
  };

  /** Takes the card out of its column and puts it at its new place, also between hidden ones. */
  const move = (event: Event) => {
    // The order lives in `tasks`, also of those the search leaves out.
    event.preventDefault();
    const { from, fromIndex, to, toIndex } = (event as CustomEvent).detail;
    const task = inColumn(from)[fromIndex];
    if (!task) return;
    const rest = tasks().filter((one) => one !== task);
    const next = rest.filter((one) => one.state === to && fits(one))[toIndex];
    rest.splice(next ? rest.indexOf(next) : rest.length, 0, { ...task, state: to });
    setTasks(rest);
  };
  const show = (task: Task) => {
    setOpen(task);
    flush();
    drawer.show();
  };
  /** Changes the task in the drawer. Save it here. */
  const change = (how: Partial<Task>) => {
    const next = { ...open(), ...how };
    setOpen(next);
    setTasks((all) => all.map((task) => (task.id === next.id ? next : task)));
  };
  const setDue = (event: Event) => {
    // An empty or wrong date changes nothing.
    const due = (event.target as BbDatePicker).value;
    if (due) change({ due });
  };
  const check = (index: number, done: boolean) =>
    change({ steps: open().steps.map((step, i) => (i === index ? { ...step, done } : step)) });
  const note = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const text = String(new FormData(form).get('text'));
    change({ notes: [...open().notes, { who: 'Maya Chen', text }] });
    form.reset();
  };
  const remove = () => {
    const { id, title } = open();
    setTasks((all) => all.filter((task) => task.id !== id));
    drawer.close();
    toast({ message: `${title} is deleted`, variant: 'success' });
  };
  const add = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const of = (name: string) => String(data.get(name));
    const task = { title: of('title'), text: of('text'), who: of('who'), due: of('due') };
    setTasks((all) => [...all, { ...task, id: Date.now(), state: 'todo', steps: [], notes: [] }]);
    // An empty search shows the new card.
    setWords('');
    setWho('all');
    form.reset();
    adding.close();
    toast({ message: `${task.title} is on the board`, variant: 'success' });
  };

  return (
    <div class="proj">
      <bb-sidebar ref={(el) => (sidebar = el as BbSidebar)} label="Main" collapsible>
        <div slot="header" class="proj-brand">
          Bean &amp; Cup
        </div>
        <bb-sidebar-group label="Spring roast">
          <bb-sidebar-item
            href="#board"
            current={view() === 'board'}
            onClick={(event) => go('board', event)}
          >
            <bb-icon slot="icon" name="check" />
            Board
            <bb-badge slot="end" size="sm">
              {tasks().length - ready()}
            </bb-badge>
          </bb-sidebar-item>
          <bb-sidebar-item
            href="#calendar"
            current={view() === 'calendar'}
            onClick={(event) => go('calendar', event)}
          >
            <bb-icon slot="icon" name="calendar" />
            Calendar
          </bb-sidebar-item>
          <bb-sidebar-item
            href="#team"
            current={view() === 'team'}
            onClick={(event) => go('team', event)}
          >
            <bb-icon slot="icon" name="user" />
            Team
          </bb-sidebar-item>
        </bb-sidebar-group>
      </bb-sidebar>
      <div class="proj-page">
        <header>
          <bb-button class="proj-menu" size="sm" variant="ghost" onClick={() => sidebar.show()}>
            Menu
          </bb-button>
          <bb-progress label="Spring roast" show-value value={ready()} max={tasks().length || 1} />
          <bb-button class="proj-new" size="sm" onClick={() => adding.show()}>
            <bb-icon slot="start" name="plus" size="sm" />
            New task
          </bb-button>
        </header>
        <main ref={(el) => (page = el)}>
          <section data-view="board" hidden={view() !== 'board'}>
            <h1 tabindex={-1}>Board</h1>
            <div class="proj-tools">
              <bb-input
                prop:value={words()}
                onInput={(event) => setWords((event.target as BbInput).value)}
                type="search"
                label="Search a task"
                clearable
                ref={(el) => el.addEventListener('bb-clear', () => setWords(''))}
              />
              <bb-select
                prop:value={who()}
                onChange={(event) => setWho((event.target as BbSelect).value)}
                label="Who"
              >
                <bb-option value="all">Everybody</bb-option>
                <For each={people}>
                  {(person) => <bb-option value={person.name}>{person.name}</bb-option>}
                </For>
              </bb-select>
            </div>
            <p class="proj-found" role="status">
              {found().length === tasks().length
                ? `${tasks().length} tasks`
                : `${found().length} of ${tasks().length} tasks`}
            </p>
            <bb-board label="Spring roast" ref={(el) => el.addEventListener('bb-move', move)}>
              <For each={columns}>
                {(column) => (
                  <bb-board-column
                    value={column.value}
                    heading={column.heading}
                    limit={column.limit}
                    data-accent={column.accent}
                  >
                    {/* The handle that moves the card is named after it. */}
                    <For each={inColumn(column.value)}>
                      {(task) => (
                        <div
                          class="proj-card"
                          role="group"
                          aria-label={task.title}
                          onClick={() => show(task)}
                        >
                          <button type="button">{task.title}</button>
                          <div>
                            <bb-badge size="sm" variant={isLate(task) ? 'error' : 'neutral'}>
                              {say(task.due, { day: 'numeric', month: 'short' }) +
                                (isLate(task) ? ', late' : '')}
                            </bb-badge>
                            <Show when={task.steps.length > 0}>
                              <small>
                                <bb-icon name="check" size="sm" label="Steps" />
                                {doneOf(task.steps)}/{task.steps.length}
                              </small>
                            </Show>
                            <bb-avatar
                              name={task.who}
                              src={personOf(task.who)?.picture}
                              size="sm"
                            />
                          </div>
                        </div>
                      )}
                    </For>
                  </bb-board-column>
                )}
              </For>
            </bb-board>
          </section>
          <section data-view="calendar" hidden={view() !== 'calendar'}>
            <h1 tabindex={-1}>Calendar</h1>
            <div class="proj-month">
              <h2 aria-live="polite">
                {month().toLocaleDateString('en', { month: 'long', year: 'numeric' })}
              </h2>
              <bb-button
                size="sm"
                variant="ghost"
                aria-label="Month before"
                onClick={() => setMonth(monthOf(month(), -1))}
              >
                <bb-icon name="chevron-left" size="sm" />
              </bb-button>
              <bb-button size="sm" variant="ghost" onClick={() => setMonth(monthOf(new Date()))}>
                Today
              </bb-button>
              <bb-button
                size="sm"
                variant="ghost"
                aria-label="Month after"
                onClick={() => setMonth(monthOf(month(), 1))}
              >
                <bb-icon name="chevron-right" size="sm" />
              </bb-button>
            </div>
            <div class="proj-week" aria-hidden="true">
              <For each={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}>
                {(day) => <span>{day}</span>}
              </For>
            </div>
            <ol
              class="proj-days"
              data-full={days().some(({ due, other }) => !other && due.length > 0) ? '' : undefined}
            >
              <For each={days()} keyed={(day) => day.date}>
                {(day) => (
                  <li
                    data-other={day().other ? '' : undefined}
                    data-today={day().date === today ? '' : undefined}
                    data-full={day().due.length > 0 ? '' : undefined}
                  >
                    <time datetime={day().date}>
                      {day().number}
                      <span>{` ${say(day().date, { month: 'long' })}, ${say(day().date, { weekday: 'long' })}`}</span>
                    </time>
                    <For each={day().due}>
                      {(task) => (
                        <button type="button" data-state={task.state} onClick={() => show(task)}>
                          {task.title}
                        </button>
                      )}
                    </For>
                  </li>
                )}
              </For>
            </ol>
            <p class="proj-free">Nothing is due this month.</p>
          </section>
          <section data-view="team" hidden={view() !== 'team'}>
            <h1 tabindex={-1}>Team</h1>
            <ul class="proj-team">
              <For each={team()} keyed={(one) => one.name}>
                {(one) => (
                  <li>
                    <bb-card>
                      <div class="proj-who">
                        <bb-avatar
                          name={one().name}
                          src={one().picture}
                          size="lg"
                          status={one().status}
                        />
                        <div>
                          <h2>{one().name}</h2>
                          <p>{one().what}</p>
                        </div>
                      </div>
                      <bb-progress
                        label={`${one().done} of ${one().all} done`}
                        value={one().done}
                        max={Math.max(one().all, 1)}
                      />
                      <bb-button
                        size="sm"
                        variant="ghost"
                        aria-label={`Show on the board: ${one().name}`}
                        onClick={() => showOf(one().name)}
                      >
                        Show on the board
                      </bb-button>
                    </bb-card>
                  </li>
                )}
              </For>
            </ul>
          </section>
        </main>
      </div>
      <bb-drawer ref={(el) => (drawer = el as BbDrawer)} class="proj-task">
        <h2 slot="heading">{open().title}</h2>
        {/* Every task has fields of its own. */}
        <For each={[open()]} keyed={(current) => current.id}>
          {() => (
            <div class="proj-detail">
              <Show when={open().text}>
                <p>{open().text}</p>
              </Show>
              <bb-select
                prop:value={open().state}
                onChange={(event) => change({ state: (event.target as BbSelect).value })}
                name="state"
                label="Where it stands"
              >
                <For each={columns}>
                  {(column) => <bb-option value={column.value}>{column.heading}</bb-option>}
                </For>
              </bb-select>
              <bb-select
                prop:value={open().who}
                onChange={(event) => change({ who: (event.target as BbSelect).value })}
                name="who"
                label="Who does it"
              >
                <For each={people}>
                  {(person) => <bb-option value={person.name}>{person.name}</bb-option>}
                </For>
              </bb-select>
              <bb-date-picker
                name="due"
                label="Until when"
                prop:value={open().due}
                onChange={setDue}
              />
              <Show when={open().steps.length > 0}>
                <div class="proj-steps">
                  <bb-progress
                    label="Steps"
                    show-value
                    value={doneOf(open().steps)}
                    max={open().steps.length}
                  />
                  <div>
                    <For each={open().steps} keyed={(step) => step.text}>
                      {(step, i) => (
                        <bb-checkbox
                          prop:checked={step().done}
                          onChange={(event) => check(i(), (event.target as BbCheckbox).checked)}
                        >
                          {step().text}
                        </bb-checkbox>
                      )}
                    </For>
                  </div>
                </div>
              </Show>
              <h3>Notes</h3>
              <ul class="proj-notes">
                <For each={open().notes}>
                  {(one) => (
                    <li>
                      <bb-avatar name={one.who} src={personOf(one.who)?.picture} size="sm" />
                      <div>
                        <strong>{one.who}</strong>
                        <p>{one.text}</p>
                      </div>
                    </li>
                  )}
                </For>
              </ul>
              <form onSubmit={note}>
                <bb-textarea
                  name="text"
                  label="Write a note"
                  rows={1}
                  max-rows={4}
                  resize="auto"
                  required
                />
                <bb-button type="submit" size="sm">
                  Send
                </bb-button>
              </form>
            </div>
          )}
        </For>
        <bb-button slot="footer" variant="danger" size="sm" onClick={remove}>
          Delete the task
        </bb-button>
      </bb-drawer>
      <bb-dialog ref={(el) => (adding = el as BbDialog)} class="proj-add" size="sm">
        <h2 slot="heading">New task</h2>
        <form onSubmit={add}>
          <bb-input name="title" label="What is to do?" required />
          <bb-textarea name="text" label="A few words more" rows={2} />
          <bb-select name="who" label="Who does it?" value="Maya Chen">
            <For each={people}>
              {(person) => <bb-option value={person.name}>{person.name}</bb-option>}
            </For>
          </bb-select>
          <bb-date-picker name="due" label="Until when?" required />
          <bb-button type="submit">Add it</bb-button>
        </form>
      </bb-dialog>
      <bb-toast-region placement="bottom-end" />
    </div>
  );
}
