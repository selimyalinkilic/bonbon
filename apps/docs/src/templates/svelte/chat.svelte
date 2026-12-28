<script lang="ts">
  import {
    Avatar,
    Badge,
    Button,
    ChatBubble,
    Command,
    Dialog,
    Drawer,
    EmptyState,
    Icon,
    List,
    ListItem,
    Sidebar,
    SidebarGroup,
    SidebarItem,
    Switch,
    Textarea,
  } from '@bonbon-ui/svelte';
  import type { BbCommand } from 'bonbon-ui/command';
  import type { BbDialog } from 'bonbon-ui/dialog';
  import type { BbDrawer } from 'bonbon-ui/drawer';
  import type { BbSidebar } from 'bonbon-ui/sidebar';
  import type { BbTextarea } from 'bonbon-ui/textarea';
  import { toast } from 'bonbon-ui/toast';
  import { tick } from 'svelte';

  interface Person {
    name: string;
    picture: string;
    status: 'online' | 'away' | 'busy';
  }
  interface Message {
    from: string;
    text: string;
    time: string;
    status?: string;
    /** Came while the room was open: it hops in. */
    arriving?: boolean;
  }
  interface Room {
    id: string;
    name: string;
    about: string;
    /** A talk with one person. */
    person?: boolean;
    members: string[];
    unread: number;
    muted?: boolean;
    /** Who is writing at the moment. */
    typing?: string;
    messages: Message[];
    answers: string[];
  }

  // People, rooms and messages: load them from your own server.
  const me = 'maya';
  const people: Record<string, Person> = {
    maya: { name: 'Maya Chen', picture: '/demo/person-1.svg', status: 'online' },
    ada: { name: 'Ada Park', picture: '/demo/person-2.svg', status: 'online' },
    leo: { name: 'Leo Novak', picture: '/demo/person-3.svg', status: 'away' },
    omar: { name: 'Omar Haddad', picture: '/demo/person-4.svg', status: 'busy' },
  };
  let rooms = $state<Room[]>([
    {
      id: 'launch',
      name: 'Launch',
      about: 'Everything for the new website',
      members: ['maya', 'ada', 'leo', 'omar'],
      unread: 0,
      messages: [
        { from: 'ada', text: 'Good morning! The texts for the first page are in.', time: '09:12' },
        { from: 'ada', text: 'All of them. I am as surprised as you are.', time: '09:12' },
        { from: 'leo', text: 'The drawings come at noon. There is a cat now.', time: '09:20' },
        { from: 'maya', text: 'There was no cat in the plan.', time: '09:21', status: 'Read' },
        { from: 'leo', text: 'There is always a cat in the plan.', time: '09:22' },
      ],
      answers: ['Sounds good to me.', 'I am on it.', 'Can the cat stay?'],
    },
    {
      id: 'design',
      name: 'Design',
      about: 'Colors, corners and long talks about both',
      members: ['maya', 'leo', 'omar'],
      unread: 2,
      messages: [
        { from: 'omar', text: 'I tried the corners a bit rounder.', time: '08:40' },
        { from: 'omar', text: 'And now I cannot go back.', time: '08:41' },
      ],
      answers: ['Rounder it is.', 'Send me a picture?'],
    },
    {
      id: 'lunch',
      name: 'Lunch',
      about: 'The most important room',
      members: ['maya', 'ada', 'leo', 'omar'],
      unread: 1,
      messages: [{ from: 'ada', text: 'Soup at the harbour, half past twelve?', time: '10:02' }],
      answers: ['I am in!', 'Save me a seat.'],
    },
    ...['ada', 'leo', 'omar'].map((id) => ({
      id,
      name: people[id]!.name,
      person: true,
      about: { online: 'Online', away: 'Away', busy: 'Busy' }[people[id]!.status],
      members: [me, id],
      unread: 0,
      messages:
        id === 'leo'
          ? [
              { from: 'leo', text: 'Do you still have my blue pen?', time: 'Yesterday' },
              { from: 'maya', text: 'I have three. Which one?', time: 'Yesterday', status: 'Read' },
            ]
          : [],
      answers: ['Thank you!', 'Let me think about it.'],
    })),
  ]);
  const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  let room = $state(rooms[0]!);
  let text = $state('');
  let sidebar = $state<BbSidebar | null>(null);
  let title = $state<HTMLElement>();
  let log = $state<HTMLElement>();
  let field = $state<BbTextarea | null>(null);
  let about = $state<BbDrawer | null>(null);
  let sure = $state<BbDialog | null>(null);
  let go = $state<BbCommand | null>(null);

  /** The picture of somebody. */
  const face = (id: string, status = false) => {
    const { name, picture, status: state } = people[id]!;
    return { name, src: picture, size: 'sm' as const, status: status ? state : undefined };
  };
  /** A second message of the same person moves close to the first. */
  const joined = (i: number) => room.messages[i - 1]?.from === room.messages[i]?.from;

  // The newest message stays in sight.
  const toEnd = () => {
    log?.scrollTo(0, log.scrollHeight);
  };
  const follow = () => {
    toEnd();
    // The bubbles draw themselves a moment later and are higher then.
    requestAnimationFrame(() => requestAnimationFrame(toEnd));
  };
  $effect(() => {
    // Another room, another message, somebody who types.
    void [room.id, room.messages.length, room.typing];
    follow();
  });

  const visit = async (id: string) => {
    room = rooms.find((one) => one.id === id)!;
    room.unread = 0;
    for (const message of room.messages) message.arriving = false;
    text = '';
    if (sidebar) sidebar.open = false;
    await tick();
    title?.focus();
  };

  const say = (where: Room, message: Message) => {
    where.messages.push({ ...message, arriving: true });
    if (where !== room && !where.muted) where.unread += 1;
  };
  // Only for the sample: somebody of the room writes back.
  const answer = (where: Room) => {
    const { members, messages, answers } = where;
    const others = members.filter((id) => id !== me);
    const from = others[messages.length % others.length]!;
    const said = answers[messages.length % answers.length]!;
    setTimeout(() => {
      where.typing = from;
      setTimeout(() => {
        where.typing = undefined;
        say(where, { from, text: said, time: now() });
      }, 1400);
    }, 700);
  };
  const send = () => {
    const said = text.trim();
    if (!said) return;
    // Send the text to your server here.
    say(room, { from: me, text: said, time: now(), status: 'Sent' });
    text = '';
    field?.focus();
    answer(room);
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    send();
  };
  // Enter sends, Shift and Enter begin a new line.
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    send();
  };
  const clear = () => {
    // Delete them on your server here.
    room.messages = [];
    sure?.close();
    about?.close();
    toast({ message: `${room.name} is empty now`, variant: 'success' });
  };

  let chosen = '';
  const choose = (event: CustomEvent<{ value: string }>) => {
    chosen = event.detail.value;
  };
  const closed = () => {
    // The window gives the focus back when it is closed; the room takes it after that.
    if (chosen) void visit(chosen);
    chosen = '';
  };
</script>

<div class="talk">
  <Sidebar bind:el={sidebar} label="Rooms" collapsible>
    {#snippet children()}
      <div slot="header" class="talk-brand">Harbour</div>
      {#each ['Rooms', 'People'] as label (label)}
        <SidebarGroup {label}>
          {#each rooms.filter((one) => !one.person === (label === 'Rooms')) as { id, name, person, unread, muted } (id)}
            <SidebarItem
              href={`#${id}`}
              current={id === room.id}
              onclick={(event) => {
                event.preventDefault();
                visit(id);
              }}
            >
              {#snippet children()}
                {#if person}
                  <Avatar slot="icon" {...face(id, true)} />
                {:else}
                  <Icon slot="icon" name={muted ? 'eye-off' : 'chat'} />
                {/if}
                {name}
                {#if unread > 0}
                  <Badge slot="end" size="sm">{unread}</Badge>
                {/if}
              {/snippet}
            </SidebarItem>
          {/each}
        </SidebarGroup>
      {/each}
    {/snippet}
  </Sidebar>

  <main>
    <header>
      <Button class="talk-menu" size="sm" variant="ghost" onclick={() => sidebar?.show()}>
        Rooms
      </Button>
      <div class="talk-title">
        <h1 bind:this={title} tabindex="-1">{room.name}</h1>
        <p>
          {room.person ? room.about : `${room.members.length} people, ${room.about.toLowerCase()}`}
        </p>
      </div>
      <Button size="sm" variant="ghost" aria-label="Search" onclick={() => go?.show()}>
        <Icon name="search" size="sm" />
      </Button>
      <Button size="sm" variant="ghost" aria-label="About this room" onclick={() => about?.show()}>
        <Icon name="info" size="sm" />
      </Button>
    </header>
    {#key room.id}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        bind:this={log}
        class="talk-log"
        role="log"
        tabindex="0"
        aria-label={`Messages in ${room.name}`}
      >
        {#if room.messages.length === 0}
          <EmptyState size="sm">
            {#snippet children()}
              <h2 slot="heading">Nothing here yet</h2>
              Write the first message.
            {/snippet}
          </EmptyState>
        {/if}
        {#each room.messages as message, i (i)}
          <ChatBubble
            side={message.from === me ? 'end' : 'start'}
            name={message.from === me || joined(i) ? undefined : people[message.from]!.name}
            time={message.time}
            status={message.status}
            joined={joined(i)}
            arriving={message.arriving}
          >
            {#snippet children()}
              {message.text}
              <!-- One picture is enough; the second only keeps its place. -->
              {#if message.from !== me && !room.person}
                <Avatar slot="avatar" class={{ 'talk-same': joined(i) }} {...face(message.from)} />
              {/if}
            {/snippet}
          </ChatBubble>
        {/each}
        {#if room.typing}
          {@const typing = room.typing}
          <ChatBubble typing name={people[typing]!.name}>
            {#snippet children()}
              {#if !room.person}
                <Avatar slot="avatar" {...face(typing)} />
              {/if}
            {/snippet}
          </ChatBubble>
        {/if}
      </div>
    {/key}
    <form onsubmit={submit}>
      <Textarea
        bind:el={field}
        bind:value={text}
        name="text"
        aria-label={`Message to ${room.name}`}
        placeholder="Write a message"
        rows={1}
        maxRows={5}
        resize="auto"
        onkeydown={onKeydown}
      />
      <Button type="submit" aria-label="Send"><Icon name="send" size="sm" /></Button>
    </form>
  </main>

  <Drawer bind:el={about} class="talk-about">
    {#snippet children()}
      <h2 slot="heading">{room.name}</h2>
      <p>{room.about}</p>
      <h3>Members</h3>
      <List plain label="Members">
        {#each room.members as id (id)}
          <ListItem description={id === me ? 'You' : undefined}>
            {#snippet children()}
              <Avatar slot="start" {...face(id, true)} />
              {people[id]!.name}
            {/snippet}
          </ListItem>
        {/each}
      </List>
      {#key room.id}
        <Switch bind:checked={room.muted}>Mute this room</Switch>
      {/key}
      <Button
        slot="footer"
        variant="danger"
        disabled={room.messages.length === 0}
        onclick={() => sure?.show()}
      >
        Delete the messages
      </Button>
    {/snippet}
  </Drawer>

  <Dialog bind:el={sure} class="talk-sure" size="sm">
    {#snippet children()}
      <h2 slot="heading">Delete all messages?</h2>
      <p>They disappear for everybody in this room and cannot be brought back.</p>
      <Button slot="footer" variant="ghost" onclick={() => sure?.close()}>Keep them</Button>
      <Button slot="footer" variant="danger" onclick={clear}>Delete</Button>
    {/snippet}
  </Dialog>

  <!-- Search: also with Ctrl or Command and K. -->
  <Command
    bind:el={go}
    label="Go to a room"
    placeholder="Room or person"
    onbb-choose={choose}
    onbb-after-close={closed}
  >
    {#each rooms as { id, name, person } (id)}
      <button value={id} data-group={person ? 'People' : 'Rooms'}>{name}</button>
    {/each}
  </Command>
</div>
