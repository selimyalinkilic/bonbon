<script lang="ts">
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
  } from '@bonbon-ui/svelte';
  import type { BbDialog } from 'bonbon-ui/dialog';
  import type { BbDrawer } from 'bonbon-ui/drawer';
  import type { BbSidebar } from 'bonbon-ui/sidebar';
  import { toast } from 'bonbon-ui/toast';
  import { tick } from 'svelte';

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
  let tasks = $state<Task[]>(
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

  let view = $state('board');
  let words = $state('');
  let who = $state('all');
  let month = $state(monthOf(new Date()));
  // The task in the drawer; it stays there while the drawer closes.
  let open = $state(tasks[0]!);
  let page = $state<HTMLElement>();
  let sidebar = $state<BbSidebar | null>(null);
  let drawer = $state<BbDrawer | null>(null);
  let adding = $state<BbDialog | null>(null);

  const today = near(0);
  const ready = $derived(tasks.filter(({ state }) => state === 'done').length);
  const found = $derived(
    tasks.filter(
      (task) =>
        (who === 'all' || who === task.who) &&
        `${task.title} ${task.text}`.toLowerCase().includes(words.trim().toLowerCase()),
    ),
  );
  const inColumn = (value: string) => found.filter(({ state }) => state === value);
  const isLate = (task: Task) => task.state !== 'done' && task.due < today;
  const days = $derived(
    daysOf(month).map((day) => ({
      ...day,
      due: tasks.filter(({ due }) => due === day.date),
    })),
  );
  const team = $derived(
    people.map((person) => {
      const own = tasks.filter((task) => task.who === person.name);
      return {
        ...person,
        all: own.length,
        done: own.filter(({ state }) => state === 'done').length,
      };
    }),
  );

  // The entries of the menu show one part of the page at a time.
  const go = async (name: string) => {
    view = name;
    await tick();
    scrollTo(0, 0);
    page?.querySelector<HTMLElement>(`[data-view="${name}"] h1`)?.focus();
  };
  const showOf = (name: string) => {
    words = '';
    who = name;
    void go('board');
  };

  const move = (event: CustomEvent) => {
    // The order lives in `tasks`, also of those the search leaves out.
    event.preventDefault();
    const { from, fromIndex, to, toIndex } = event.detail;
    const task = inColumn(from)[fromIndex];
    if (!task) return;
    tasks.splice(tasks.indexOf(task), 1);
    task.state = to;
    const next = inColumn(to)[toIndex];
    tasks.splice(next ? tasks.indexOf(next) : tasks.length, 0, task);
  };
  const show = async (task: Task) => {
    open = task;
    await tick();
    drawer?.show();
  };
  const setDue = (event: Event) => {
    // An empty or wrong date changes nothing.
    const { value } = event.target as HTMLElement & { value: string };
    if (value) open.due = value;
  };
  const note = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    open.notes.push({ who: 'Maya Chen', text: String(new FormData(form).get('text')) });
    form.reset();
  };
  const remove = () => {
    tasks.splice(tasks.indexOf(open), 1);
    drawer?.close();
    toast({ message: `${open.title} is deleted`, variant: 'success' });
  };
  const add = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const of = (name: string) => String(data.get(name));
    const task = { title: of('title'), text: of('text'), who: of('who'), due: of('due') };
    tasks.push({ ...task, id: Date.now(), state: 'todo', steps: [], notes: [] });
    // An empty search shows the new card.
    words = '';
    who = 'all';
    form.reset();
    adding?.close();
    toast({ message: `${task.title} is on the board`, variant: 'success' });
  };
</script>

<div class="proj">
  <Sidebar bind:el={sidebar} label="Main" collapsible>
    {#snippet children()}
      <div slot="header" class="proj-brand">Bean &amp; Cup</div>
      <SidebarGroup label="Spring roast">
        <SidebarItem
          href="#board"
          current={view === 'board'}
          onclick={(event) => {
            event.preventDefault();
            go('board');
          }}
        >
          {#snippet children()}
            <Icon slot="icon" name="check" />Board<Badge slot="end" size="sm">
              {tasks.length - ready}
            </Badge>
          {/snippet}
        </SidebarItem>
        <SidebarItem
          href="#calendar"
          current={view === 'calendar'}
          onclick={(event) => {
            event.preventDefault();
            go('calendar');
          }}
        >
          {#snippet children()}
            <Icon slot="icon" name="calendar" />Calendar
          {/snippet}
        </SidebarItem>
        <SidebarItem
          href="#team"
          current={view === 'team'}
          onclick={(event) => {
            event.preventDefault();
            go('team');
          }}
        >
          {#snippet children()}
            <Icon slot="icon" name="user" />Team
          {/snippet}
        </SidebarItem>
      </SidebarGroup>
    {/snippet}
  </Sidebar>

  <div class="proj-page">
    <header>
      <Button class="proj-menu" size="sm" variant="ghost" onclick={() => sidebar?.show()}>
        Menu
      </Button>
      <Progress label="Spring roast" showValue value={ready} max={tasks.length || 1} />
      <Button class="proj-new" size="sm" onclick={() => adding?.show()}>
        {#snippet children()}
          <Icon slot="start" name="plus" size="sm" />New task
        {/snippet}
      </Button>
    </header>

    <main bind:this={page}>
      <section data-view="board" hidden={view !== 'board'}>
        <h1 tabindex="-1">Board</h1>
        <div class="proj-tools">
          <Input
            bind:value={words}
            type="search"
            label="Search a task"
            clearable
            onbb-clear={() => (words = '')}
          />
          <Select bind:value={who} label="Who">
            <Option value="all">Everybody</Option>
            {#each people as { name } (name)}
              <Option value={name}>{name}</Option>
            {/each}
          </Select>
        </div>
        <p class="proj-found" role="status">
          {found.length === tasks.length
            ? `${tasks.length} tasks`
            : `${found.length} of ${tasks.length} tasks`}
        </p>
        <Board label="Spring roast" onbb-move={move}>
          {#each columns as { value, heading, accent, limit } (value)}
            <BoardColumn {value} {heading} {limit} data-accent={accent}>
              <!-- The handle that moves the card is named after it. -->
              {#each inColumn(value) as task (task.id)}
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
                <div
                  class="proj-card"
                  role="group"
                  aria-label={task.title}
                  onclick={() => show(task)}
                >
                  <button type="button">{task.title}</button>
                  <div>
                    <Badge size="sm" variant={isLate(task) ? 'error' : 'neutral'}>
                      {say(task.due, { day: 'numeric', month: 'short' }) +
                        (isLate(task) ? ', late' : '')}
                    </Badge>
                    {#if task.steps.length > 0}
                      <small>
                        <Icon name="check" size="sm" label="Steps" />{doneOf(task.steps)}/{task
                          .steps.length}
                      </small>
                    {/if}
                    <Avatar name={task.who} src={personOf(task.who)?.picture} size="sm" />
                  </div>
                </div>
              {/each}
            </BoardColumn>
          {/each}
        </Board>
      </section>

      <section data-view="calendar" hidden={view !== 'calendar'}>
        <h1 tabindex="-1">Calendar</h1>
        <div class="proj-month">
          <h2 aria-live="polite">
            {month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}
          </h2>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Month before"
            onclick={() => (month = monthOf(month, -1))}
          >
            <Icon name="chevron-left" size="sm" />
          </Button>
          <Button size="sm" variant="ghost" onclick={() => (month = monthOf(new Date()))}>
            Today
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Month after"
            onclick={() => (month = monthOf(month, 1))}
          >
            <Icon name="chevron-right" size="sm" />
          </Button>
        </div>
        <div class="proj-week" aria-hidden="true">
          {#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as day (day)}
            <span>{day}</span>
          {/each}
        </div>
        <ol
          class="proj-days"
          data-full={days.some(({ due, other }) => !other && due.length > 0) ? '' : undefined}
        >
          {#each days as { date, number, other, due } (date)}
            <li
              data-other={other ? '' : undefined}
              data-today={date === today ? '' : undefined}
              data-full={due.length > 0 ? '' : undefined}
            >
              <time datetime={date}>
                {number}<span>
                  {` ${say(date, { month: 'long' })}, ${say(date, { weekday: 'long' })}`}
                </span>
              </time>
              {#each due as task (task.id)}
                <button type="button" data-state={task.state} onclick={() => show(task)}>
                  {task.title}
                </button>
              {/each}
            </li>
          {/each}
        </ol>
        <p class="proj-free">Nothing is due this month.</p>
      </section>

      <section data-view="team" hidden={view !== 'team'}>
        <h1 tabindex="-1">Team</h1>
        <ul class="proj-team">
          {#each team as { name, picture, what, status, all, done } (name)}
            <li>
              <Card>
                <div class="proj-who">
                  <Avatar {name} src={picture} size="lg" {status} />
                  <div>
                    <h2>{name}</h2>
                    <p>{what}</p>
                  </div>
                </div>
                <Progress label={`${done} of ${all} done`} value={done} max={Math.max(all, 1)} />
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Show on the board: ${name}`}
                  onclick={() => showOf(name)}
                >
                  Show on the board
                </Button>
              </Card>
            </li>
          {/each}
        </ul>
      </section>
    </main>
  </div>

  <Drawer bind:el={drawer} class="proj-task">
    {#snippet children()}
      <h2 slot="heading">{open.title}</h2>
      <!-- Every task has fields of its own. -->
      {#key open.id}
        <div class="proj-detail">
          {#if open.text}
            <p>{open.text}</p>
          {/if}
          <Select bind:value={open.state} name="state" label="Where it stands">
            {#each columns as { value, heading } (value)}
              <Option {value}>{heading}</Option>
            {/each}
          </Select>
          <Select bind:value={open.who} name="who" label="Who does it">
            {#each people as { name } (name)}
              <Option value={name}>{name}</Option>
            {/each}
          </Select>
          <DatePicker name="due" label="Until when" value={open.due} onchange={setDue} />
          {#if open.steps.length > 0}
            <div class="proj-steps">
              <Progress
                label="Steps"
                showValue
                value={doneOf(open.steps)}
                max={open.steps.length}
              />
              <div>
                {#each open.steps as step (step.text)}
                  <Checkbox bind:checked={step.done}>{step.text}</Checkbox>
                {/each}
              </div>
            </div>
          {/if}
          <h3>Notes</h3>
          <ul class="proj-notes">
            {#each open.notes as one, i (i)}
              <li>
                <Avatar name={one.who} src={personOf(one.who)?.picture} size="sm" />
                <div>
                  <strong>{one.who}</strong>
                  <p>{one.text}</p>
                </div>
              </li>
            {/each}
          </ul>
          <form onsubmit={note}>
            <Textarea
              name="text"
              label="Write a note"
              rows={1}
              maxRows={4}
              resize="auto"
              required
            />
            <Button type="submit" size="sm">Send</Button>
          </form>
        </div>
      {/key}
      <Button slot="footer" variant="danger" size="sm" onclick={remove}>Delete the task</Button>
    {/snippet}
  </Drawer>

  <Dialog bind:el={adding} class="proj-add" size="sm">
    {#snippet children()}
      <h2 slot="heading">New task</h2>
      <form onsubmit={add}>
        <Input name="title" label="What is to do?" required />
        <Textarea name="text" label="A few words more" rows={2} />
        <Select name="who" label="Who does it?" value="Maya Chen">
          {#each people as { name } (name)}
            <Option value={name}>{name}</Option>
          {/each}
        </Select>
        <DatePicker name="due" label="Until when?" required />
        <Button type="submit">Add it</Button>
      </form>
    {/snippet}
  </Dialog>
  <ToastRegion placement="bottom-end" />
</div>
