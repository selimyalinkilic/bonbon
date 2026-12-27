<script lang="ts">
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
  } from '@bonbon-ui/svelte';
  import type { BbDialog } from 'bonbon-ui/dialog';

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
  let columns = $state<Column[]>([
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
  ]);
  let dialog = $state<BbDialog | null>(null);
  const all = $derived(columns.flatMap(({ tasks }) => tasks).length);
  const of = (value: string) => columns.find((column) => column.value === value)!.tasks;

  const move = (event: CustomEvent) => {
    // The order lives here, so the board leaves the page alone.
    event.preventDefault();
    const { from, fromIndex, to, toIndex } = event.detail;
    const [card] = of(from).splice(fromIndex, 1);
    // Save the new order here.
    if (card) of(to).splice(toIndex, 0, card);
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    of('todo').push({
      id: Date.now(),
      title: String(data.get('title')),
      who: String(data.get('who')),
      ...(data.has('urgent') && { tag: 'Urgent' }),
    });
    form.reset();
    dialog?.close();
  };
</script>

<section class="tasks">
  <header>
    <div>
      <h1>Spring roast</h1>
      <p role="status">{of('done').length} of {all} tasks are done</p>
    </div>
    <AvatarGroup label="Team" size="sm">
      {#each Object.entries(people) as [name, picture] (name)}
        <Avatar {name} src={picture} />
      {/each}
    </AvatarGroup>
    <Button class="tasks-new" size="sm" onclick={() => dialog?.show()}>
      {#snippet children()}
        <Icon slot="start" name="plus" size="sm" />New task
      {/snippet}
    </Button>
  </header>
  <Board label="Spring roast" onbb-move={move}>
    {#each columns as column (column.value)}
      <BoardColumn
        heading={column.heading}
        value={column.value}
        limit={column.limit}
        data-accent={column.accent}
      >
        {#each column.tasks as task (task.id)}
          <div class="tasks-card" role="group" aria-label={task.title}>
            <span>{task.title}</span>
            <div>
              {#if task.tag}
                <Badge size="sm" variant={task.tag === 'Urgent' ? 'error' : 'neutral'}>
                  {task.tag}
                </Badge>
              {/if}
              <Avatar name={task.who} src={people[task.who]} size="sm" />
            </div>
          </div>
        {/each}
      </BoardColumn>
    {/each}
  </Board>
  <Dialog bind:el={dialog} size="sm">
    {#snippet children()}
      <h2 slot="heading">New task</h2>
      <form onsubmit={submit}>
        <Input name="title" label="What is to do?" required />
        <Select name="who" label="Who does it?" value="Maya Chen">
          {#each Object.keys(people) as name (name)}
            <Option value={name}>{name}</Option>
          {/each}
        </Select>
        <Checkbox name="urgent" value="yes">It cannot wait</Checkbox>
        <Button type="submit">Add it</Button>
      </form>
    {/snippet}
  </Dialog>
</section>
