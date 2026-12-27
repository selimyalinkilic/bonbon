import {
  Avatar,
  Badge,
  Board,
  BoardColumn,
  Button,
  Card,
  Checkbox,
  DatePicker,
  Dialog,
  Drawer,
  Icon,
  Input,
  Option,
  Progress,
  Select,
  Sidebar,
  SidebarGroup,
  SidebarItem,
  Textarea,
  ToastRegion,
} from '@bonbon-ui/react';
import type { BbCheckbox } from 'bonbon-ui/checkbox';
import type { BbDatePicker } from 'bonbon-ui/date-picker';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSelect } from 'bonbon-ui/select';
import type { BbSidebar } from 'bonbon-ui/sidebar';
import { toast } from 'bonbon-ui/toast';
import { useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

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

function Face({ name, size }: { name: string; size: 'sm' | 'lg' }) {
  const person = people.find((one) => one.name === name);
  return (
    <Avatar
      name={name}
      src={person?.picture}
      size={size}
      status={size === 'lg' ? person?.status : undefined}
    />
  );
}
const names = people.map(({ name }) => (
  <Option key={name} value={name}>
    {name}
  </Option>
));

export function Project() {
  const [tasks, setTasks] = useState(start);
  const [view, setView] = useState('board');
  const [words, setWords] = useState('');
  const [who, setWho] = useState('all');
  const [month, setMonth] = useState(() => monthOf(new Date()));
  // The task in the drawer; it stays there while the drawer closes.
  const [open, setOpen] = useState(start[0]!);
  const page = useRef<HTMLElement>(null);
  const sidebar = useRef<BbSidebar>(null);
  const drawer = useRef<BbDrawer>(null);
  const adding = useRef<BbDialog>(null);

  const today = near(0);
  const ready = tasks.filter(({ state }) => state === 'done').length;
  const fits = (task: Task) =>
    (who === 'all' || who === task.who) &&
    `${task.title} ${task.text}`.toLowerCase().includes(words.trim().toLowerCase());
  const found = tasks.filter(fits);

  // The entries of the menu show one part of the page at a time.
  const go = (name: string) => {
    // Drawn at once, so that the focus finds its place.
    flushSync(() => setView(name));
    scrollTo(0, 0);
    page.current?.querySelector<HTMLElement>(`[data-view="${name}"] h1`)?.focus();
  };
  const entry = (name: string, icon: string, children: ReactNode) => (
    <SidebarItem
      href={`#${name}`}
      current={view === name}
      onClick={(event: MouseEvent) => {
        event.preventDefault();
        go(name);
      }}
    >
      <Icon slot="icon" name={icon} />
      {children}
    </SidebarItem>
  );

  const show = (task: Task) => {
    flushSync(() => setOpen(task));
    drawer.current?.show();
  };
  /** Changes the task in the drawer. Save it here. */
  const change = (how: Partial<Task>) => {
    const next = { ...open, ...how };
    setOpen(next);
    setTasks((all) => all.map((task) => (task.id === next.id ? next : task)));
  };
  const remove = () => {
    setTasks((all) => all.filter(({ id }) => id !== open.id));
    drawer.current?.close();
    toast({ message: `${open.title} is deleted`, variant: 'success' });
  };
  const note = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get('text'));
    change({ notes: [...open.notes, { who: 'Maya Chen', text }] });
    event.currentTarget.reset();
  };
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const of = (name: string) => String(data.get(name));
    const title = of('title');
    const task = { title, text: of('text'), who: of('who'), due: of('due') };
    setTasks((all) => [...all, { ...task, id: Date.now(), state: 'todo', steps: [], notes: [] }]);
    // An empty search shows the new card.
    setWords('');
    setWho('all');
    event.currentTarget.reset();
    adding.current?.close();
    toast({ message: `${title} is on the board`, variant: 'success' });
  };
  /** Takes the card out of its column and puts it at its new place, also between hidden ones. */
  const move = (from: string, fromIndex: number, to: string, toIndex: number) => {
    const task = found.filter(({ state }) => state === from)[fromIndex];
    if (!task) return;
    setTasks((all) => {
      const rest = all.filter((one) => one !== task);
      const next = rest.filter((one) => one.state === to && fits(one))[toIndex];
      rest.splice(next ? rest.indexOf(next) : rest.length, 0, { ...task, state: to });
      return rest;
    });
  };

  const card = (task: Task) => {
    const { id, title, due, steps } = task;
    const late = task.state !== 'done' && due < today;
    return (
      // The handle that moves the card is named after it.
      <div
        key={id}
        className="proj-card"
        role="group"
        aria-label={title}
        onClick={() => show(task)}
      >
        <button type="button">{title}</button>
        <div>
          <Badge size="sm" variant={late ? 'error' : 'neutral'}>
            {say(due, { day: 'numeric', month: 'short' }) + (late ? ', late' : '')}
          </Badge>
          {steps.length > 0 && (
            <small>
              <Icon name="check" size="sm" label="Steps" />
              {`${doneOf(steps)}/${steps.length}`}
            </small>
          )}
          <Face name={task.who} size="sm" />
        </div>
      </div>
    );
  };

  const days = daysOf(month).map((day) => ({
    ...day,
    due: tasks.filter(({ due }) => due === day.date),
  }));

  return (
    <div className="proj">
      <Sidebar ref={sidebar} label="Main" collapsible>
        <div slot="header" className="proj-brand">
          Bean &amp; Cup
        </div>
        <SidebarGroup label="Spring roast">
          {entry(
            'board',
            'check',
            <>
              Board
              <Badge slot="end" size="sm">
                {tasks.length - ready}
              </Badge>
            </>,
          )}
          {entry('calendar', 'calendar', 'Calendar')}
          {entry('team', 'user', 'Team')}
        </SidebarGroup>
      </Sidebar>

      <div className="proj-page">
        <header>
          <Button
            className="proj-menu"
            size="sm"
            variant="ghost"
            onClick={() => sidebar.current?.show()}
          >
            Menu
          </Button>
          <Progress label="Spring roast" showValue value={ready} max={tasks.length || 1} />
          <Button className="proj-new" size="sm" onClick={() => adding.current?.show()}>
            <Icon slot="start" name="plus" size="sm" />
            New task
          </Button>
        </header>

        <main ref={page}>
          <section data-view="board" hidden={view !== 'board'}>
            <h1 tabIndex={-1}>Board</h1>
            <div className="proj-tools">
              <Input
                type="search"
                label="Search a task"
                clearable
                value={words}
                onInput={(event) => setWords((event.target as BbInput).value)}
                onClear={() => setWords('')}
              />
              <Select
                label="Who"
                value={who}
                onChange={(event) => setWho((event.target as BbSelect).value)}
              >
                <Option value="all">Everybody</Option>
                {names}
              </Select>
            </div>
            <p className="proj-found" role="status">
              {found.length === tasks.length
                ? `${tasks.length} tasks`
                : `${found.length} of ${tasks.length} tasks`}
            </p>
            <Board
              label="Spring roast"
              onMove={(event) => {
                event.preventDefault();
                const { from, fromIndex, to, toIndex } = event.detail;
                move(from, fromIndex, to, toIndex);
              }}
            >
              {columns.map(({ value, heading, accent, limit }) => (
                <BoardColumn
                  key={value}
                  value={value}
                  heading={heading}
                  limit={limit}
                  data-accent={accent}
                >
                  {found.filter(({ state }) => state === value).map(card)}
                </BoardColumn>
              ))}
            </Board>
          </section>

          <section data-view="calendar" hidden={view !== 'calendar'}>
            <h1 tabIndex={-1}>Calendar</h1>
            <div className="proj-month">
              <h2 aria-live="polite">
                {month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}
              </h2>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Month before"
                onClick={() => setMonth(monthOf(month, -1))}
              >
                <Icon name="chevron-left" size="sm" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setMonth(monthOf(new Date()))}>
                Today
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Month after"
                onClick={() => setMonth(monthOf(month, 1))}
              >
                <Icon name="chevron-right" size="sm" />
              </Button>
            </div>
            <div className="proj-week" aria-hidden="true">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <ol
              className="proj-days"
              data-full={days.some(({ due, other }) => !other && due.length > 0) ? '' : undefined}
            >
              {days.map(({ date, number, other, due }) => (
                <li
                  key={date}
                  data-other={other ? '' : undefined}
                  data-today={date === today ? '' : undefined}
                  data-full={due.length > 0 ? '' : undefined}
                >
                  <time dateTime={date}>
                    {number}
                    <span>
                      {` ${say(date, { month: 'long' })}, ${say(date, { weekday: 'long' })}`}
                    </span>
                  </time>
                  {due.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      data-state={task.state}
                      onClick={() => show(task)}
                    >
                      {task.title}
                    </button>
                  ))}
                </li>
              ))}
            </ol>
            <p className="proj-free">Nothing is due this month.</p>
          </section>

          <section data-view="team" hidden={view !== 'team'}>
            <h1 tabIndex={-1}>Team</h1>
            <ul className="proj-team">
              {people.map(({ name, what }) => {
                const own = tasks.filter((task) => task.who === name);
                const done = own.filter(({ state }) => state === 'done').length;
                return (
                  <li key={name}>
                    <Card>
                      <div className="proj-who">
                        <Face name={name} size="lg" />
                        <div>
                          <h2>{name}</h2>
                          <p>{what}</p>
                        </div>
                      </div>
                      <Progress
                        label={`${done} of ${own.length} done`}
                        value={done}
                        max={Math.max(own.length, 1)}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Show on the board: ${name}`}
                        onClick={() => {
                          setWords('');
                          setWho(name);
                          go('board');
                        }}
                      >
                        Show on the board
                      </Button>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>
        </main>
      </div>

      <Drawer ref={drawer} className="proj-task">
        <h2 slot="heading">{open.title}</h2>
        {/* Every task has fields of its own. */}
        <div key={open.id} className="proj-detail">
          {open.text && <p>{open.text}</p>}
          <Select
            name="state"
            label="Where it stands"
            value={open.state}
            onChange={(event) => change({ state: (event.target as BbSelect).value })}
          >
            {columns.map(({ value, heading }) => (
              <Option key={value} value={value}>
                {heading}
              </Option>
            ))}
          </Select>
          <Select
            name="who"
            label="Who does it"
            value={open.who}
            onChange={(event) => change({ who: (event.target as BbSelect).value })}
          >
            {names}
          </Select>
          <DatePicker
            name="due"
            label="Until when"
            value={open.due}
            onChange={(event) => {
              // An empty or wrong date changes nothing.
              const due = (event.target as BbDatePicker).value;
              if (due) change({ due });
            }}
          />
          {open.steps.length > 0 && (
            <div className="proj-steps">
              <Progress
                label="Steps"
                showValue
                value={doneOf(open.steps)}
                max={open.steps.length}
              />
              <div>
                {open.steps.map((step) => (
                  <Checkbox
                    key={step.text}
                    checked={step.done}
                    onChange={(event) => {
                      const done = (event.target as BbCheckbox).checked;
                      change({
                        steps: open.steps.map((one) => (one === step ? { ...one, done } : one)),
                      });
                    }}
                  >
                    {step.text}
                  </Checkbox>
                ))}
              </div>
            </div>
          )}
          <h3>Notes</h3>
          <ul className="proj-notes">
            {open.notes.map(({ who, text }, i) => (
              <li key={i}>
                <Face name={who} size="sm" />
                <div>
                  <strong>{who}</strong>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <form onSubmit={note}>
            <Textarea
              name="text"
              label="Write a note"
              rows={1}
              maxRows={4}
              resize="auto"
              required
            />
            <Button type="submit" size="sm">
              Send
            </Button>
          </form>
        </div>
        <Button slot="footer" variant="danger" size="sm" onClick={remove}>
          Delete the task
        </Button>
      </Drawer>

      <Dialog ref={adding} className="proj-add" size="sm">
        <h2 slot="heading">New task</h2>
        <form onSubmit={add}>
          <Input name="title" label="What is to do?" required />
          <Textarea name="text" label="A few words more" rows={2} />
          <Select name="who" label="Who does it?" value="Maya Chen">
            {names}
          </Select>
          <DatePicker name="due" label="Until when?" required />
          <Button type="submit">Add it</Button>
        </form>
      </Dialog>
      <ToastRegion placement="bottom-end" />
    </div>
  );
}
