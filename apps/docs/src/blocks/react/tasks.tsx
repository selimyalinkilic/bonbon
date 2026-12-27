import {
  Avatar,
  AvatarGroup,
  Badge,
  Board,
  BoardColumn,
  Button,
  Checkbox,
  Dialog,
  Icon,
  Input,
  Option,
  Select,
} from '@bonbon-ui/react';
import type { BbDialog } from 'bonbon-ui/dialog';
import { useRef, useState, type FormEvent } from 'react';

interface Task {
  id: number;
  state: string;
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
const start: Task[] = [
  { id: 1, state: 'todo', title: 'Order beans from Huila', who: 'Ada Park', tag: 'Urgent' },
  { id: 2, state: 'todo', title: 'Write the label', who: 'Leo Novak' },
  { id: 3, state: 'todo', title: 'Take pictures of the bag', who: 'Maya Chen', tag: 'Shop' },
  { id: 4, state: 'doing', title: 'Taste batch 12', who: 'Maya Chen', tag: 'Roastery' },
  { id: 5, state: 'doing', title: 'Fix the grinder', who: 'Leo Novak' },
  { id: 6, state: 'done', title: 'Choose a name', who: 'Ada Park' },
];

export function Tasks() {
  const [tasks, setTasks] = useState(start);
  const dialog = useRef<BbDialog>(null);
  const of = (state: string) => tasks.filter((task) => task.state === state);
  const cards = (state: string) =>
    of(state).map(({ id, title, who, tag }) => (
      <div key={id} className="tasks-card" role="group" aria-label={title}>
        <span>{title}</span>
        <div>
          {tag && (
            <Badge size="sm" variant={tag === 'Urgent' ? 'error' : 'neutral'}>
              {tag}
            </Badge>
          )}
          <Avatar name={who} src={people[who]} size="sm" />
        </div>
      </div>
    ));

  /** Takes the card out of its column and puts it at its new place. */
  const move = (from: string, fromIndex: number, to: string, toIndex: number) => {
    const card = of(from)[fromIndex];
    if (!card) return;
    // Save the new order here.
    setTasks((all) => {
      const rest = all.filter((task) => task !== card);
      const next = rest.filter((task) => task.state === to)[toIndex];
      rest.splice(next ? rest.indexOf(next) : rest.length, 0, { ...card, state: to });
      return rest;
    });
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const task: Task = {
      id: Date.now(),
      state: 'todo',
      title: String(data.get('title')),
      who: String(data.get('who')),
      ...(data.has('urgent') && { tag: 'Urgent' }),
    };
    setTasks((all) => [...all, task]);
    form.reset();
    dialog.current?.close();
  };

  return (
    <section className="tasks">
      <header>
        <div>
          <h1>Spring roast</h1>
          <p role="status">
            {of('done').length} of {tasks.length} tasks are done
          </p>
        </div>
        <AvatarGroup label="Team" size="sm">
          {Object.entries(people).map(([name, picture]) => (
            <Avatar key={name} name={name} src={picture} />
          ))}
        </AvatarGroup>
        <Button className="tasks-new" size="sm" onClick={() => dialog.current?.show()}>
          <Icon slot="start" name="plus" size="sm" />
          New task
        </Button>
      </header>
      <Board
        label="Spring roast"
        onMove={(event) => {
          event.preventDefault();
          const { from, fromIndex, to, toIndex } = event.detail;
          move(from, fromIndex, to, toIndex);
        }}
      >
        <BoardColumn heading="To do" value="todo" data-accent="butter">
          {cards('todo')}
        </BoardColumn>
        <BoardColumn heading="Doing" value="doing" limit={2} data-accent="sky">
          {cards('doing')}
        </BoardColumn>
        <BoardColumn heading="Done" value="done" data-accent="mint">
          {cards('done')}
        </BoardColumn>
      </Board>
      <Dialog ref={dialog} size="sm">
        <h2 slot="heading">New task</h2>
        <form onSubmit={submit}>
          <Input name="title" label="What is to do?" required />
          <Select name="who" label="Who does it?" value="Maya Chen">
            {Object.keys(people).map((name) => (
              <Option key={name} value={name}>
                {name}
              </Option>
            ))}
          </Select>
          <Checkbox name="urgent" value="yes">
            It cannot wait
          </Checkbox>
          <Button type="submit">Add it</Button>
        </form>
      </Dialog>
    </section>
  );
}
