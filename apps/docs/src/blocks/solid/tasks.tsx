import '@bonbon-ui/solid';
import 'bonbon-ui/avatar';
import 'bonbon-ui/badge';
import 'bonbon-ui/board';
import 'bonbon-ui/button';
import 'bonbon-ui/checkbox';
import 'bonbon-ui/dialog';
import 'bonbon-ui/icon';
import 'bonbon-ui/input';
import 'bonbon-ui/select';
import type { BbDialog } from 'bonbon-ui/dialog';
import { For, Show, createSignal } from 'solid-js';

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

const people: Record<string, string> = {
  'Maya Chen': '/demo/person-1.svg',
  'Ada Park': '/demo/person-2.svg',
  'Leo Novak': '/demo/person-3.svg',
};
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

export function Tasks() {
  let dialog!: BbDialog;
  const [columns, setColumns] = createSignal(start);
  const all = () => columns().flatMap(({ tasks }) => tasks).length;
  const of = (value: string) => columns().find((column) => column.value === value)!.tasks;

  const move = (event: Event) => {
    // The order lives here, so the board leaves the page alone.
    event.preventDefault();
    const { from, fromIndex, to, toIndex } = (event as CustomEvent).detail;
    // Save the new order here.
    setColumns((all) => {
      const next = all.map((column) => ({ ...column, tasks: [...column.tasks] }));
      const of = (value: string) => next.find((column) => column.value === value)!.tasks;
      const [card] = of(from).splice(fromIndex, 1);
      if (card) of(to).splice(toIndex, 0, card);
      return next;
    });
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const task: Task = {
      id: Date.now(),
      title: String(data.get('title')),
      who: String(data.get('who')),
      ...(data.has('urgent') && { tag: 'Urgent' }),
    };
    setColumns(([todo, ...others]) => [{ ...todo!, tasks: [...todo!.tasks, task] }, ...others]);
    form.reset();
    dialog.close();
  };

  return (
    <section class="tasks">
      <header>
        <div>
          <h1>Spring roast</h1>
          <p role="status">
            {of('done').length} of {all()} tasks are done
          </p>
        </div>
        <bb-avatar-group label="Team" size="sm">
          <For each={Object.entries(people)}>
            {([name, picture]) => <bb-avatar name={name} src={picture} />}
          </For>
        </bb-avatar-group>
        <bb-button class="tasks-new" size="sm" onClick={() => dialog.show()}>
          <bb-icon slot="start" name="plus" size="sm" />
          New task
        </bb-button>
      </header>
      <bb-board label="Spring roast" ref={(el) => el.addEventListener('bb-move', move)}>
        <For each={columns()} keyed={(column) => column.value}>
          {(column) => (
            <bb-board-column
              heading={column().heading}
              value={column().value}
              limit={column().limit}
              data-accent={column().accent}
            >
              <For each={column().tasks}>
                {(task) => (
                  <div class="tasks-card" role="group" aria-label={task.title}>
                    <span>{task.title}</span>
                    <div>
                      <Show when={task.tag}>
                        <bb-badge size="sm" variant={task.tag === 'Urgent' ? 'error' : 'neutral'}>
                          {task.tag}
                        </bb-badge>
                      </Show>
                      <bb-avatar name={task.who} src={people[task.who]} size="sm" />
                    </div>
                  </div>
                )}
              </For>
            </bb-board-column>
          )}
        </For>
      </bb-board>
      <bb-dialog ref={(el) => (dialog = el as BbDialog)} size="sm">
        <h2 slot="heading">New task</h2>
        <form onSubmit={submit}>
          <bb-input name="title" label="What is to do?" required />
          <bb-select name="who" label="Who does it?" value="Maya Chen">
            <For each={Object.keys(people)}>
              {(name) => <bb-option value={name}>{name}</bb-option>}
            </For>
          </bb-select>
          <bb-checkbox name="urgent" value="yes">
            It cannot wait
          </bb-checkbox>
          <bb-button type="submit">Add it</bb-button>
        </form>
      </bb-dialog>
    </section>
  );
}
