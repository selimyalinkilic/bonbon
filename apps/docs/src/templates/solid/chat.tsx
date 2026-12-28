import '@bonbon-ui/solid';
import 'bonbon-ui/avatar';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/chat-bubble';
import 'bonbon-ui/command';
import 'bonbon-ui/dialog';
import 'bonbon-ui/drawer';
import 'bonbon-ui/empty-state';
import 'bonbon-ui/icon';
import 'bonbon-ui/list';
import 'bonbon-ui/sidebar';
import 'bonbon-ui/switch';
import 'bonbon-ui/textarea';
import type { BbCommand } from 'bonbon-ui/command';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbSidebar } from 'bonbon-ui/sidebar';
import type { BbSwitch } from 'bonbon-ui/switch';
import type { BbTextarea } from 'bonbon-ui/textarea';
import { toast } from 'bonbon-ui/toast';
import { For, Show, createEffect, createMemo, createSignal, flush } from 'solid-js';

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
const start: Room[] = [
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
];
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/** The picture of somebody. */
function Face(props: { id: string; slot: string; class?: string; status?: boolean }) {
  const person = () => people[props.id]!;
  return (
    <bb-avatar
      slot={props.slot}
      class={props.class}
      name={person().name}
      src={person().picture}
      size="sm"
      status={props.status ? person().status : undefined}
    />
  );
}

export function Chat() {
  let sidebar!: BbSidebar;
  let title!: HTMLElement;
  let log!: HTMLElement;
  let field!: BbTextarea;
  let about!: BbDrawer;
  let sure!: BbDialog;
  let go!: BbCommand;
  const [rooms, setRooms] = createSignal(start);
  /** The id of the open room. */
  const [here, setHere] = createSignal(start[0]!.id);
  const [text, setText] = createSignal('');
  const room = createMemo(() => rooms().find(({ id }) => id === here())!);

  /** A second message of the same person moves close to the first. */
  const joined = (i: number) => room().messages[i - 1]?.from === room().messages[i]?.from;

  // The newest message stays in sight.
  const toEnd = () => log.scrollTo(0, log.scrollHeight);
  createEffect(
    // Another room, another message, somebody who types.
    () => [room().id, room().messages.length, room().typing],
    () => {
      toEnd();
      // The bubbles draw themselves a moment later and are higher then.
      requestAnimationFrame(() => requestAnimationFrame(toEnd));
    },
  );

  /** Changes a room. */
  const change = (id: string, how: Partial<Room> | ((room: Room) => Partial<Room>)) =>
    setRooms((all) =>
      all.map((one) =>
        one.id === id ? { ...one, ...(typeof how === 'function' ? how(one) : how) } : one,
      ),
    );
  const visit = (id: string, event?: MouseEvent) => {
    event?.preventDefault();
    change(id, ({ messages }) => ({
      unread: 0,
      messages: messages.map((message) => ({ ...message, arriving: false })),
    }));
    setHere(id);
    setText('');
    sidebar.open = false;
    // Drawn at once, so that the focus finds its place.
    flush();
    title.focus();
  };

  const say = (id: string, message: Message) =>
    change(id, ({ messages, unread, muted }) => ({
      messages: [...messages, { ...message, arriving: true }],
      unread: id === here() || muted ? unread : unread + 1,
    }));
  // Only for the sample: somebody of the room writes back.
  const answer = ({ id, members, messages, answers }: Room) => {
    const others = members.filter((one) => one !== me);
    const from = others[messages.length % others.length]!;
    const text = answers[messages.length % answers.length]!;
    setTimeout(() => {
      change(id, { typing: from });
      setTimeout(() => {
        change(id, { typing: undefined });
        say(id, { from, text, time: now() });
      }, 1400);
    }, 700);
  };
  const send = () => {
    const said = text().trim();
    if (!said) return;
    // Send the text to your server here.
    say(here(), { from: me, text: said, time: now(), status: 'Sent' });
    setText('');
    flush();
    field.focus();
    answer(room());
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
    change(here(), { messages: [] });
    sure.close();
    about.close();
    toast({ message: `${room().name} is empty now`, variant: 'success' });
  };

  let chosen = '';
  const choose = (event: Event) => {
    chosen = (event as CustomEvent<{ value: string }>).detail.value;
  };
  const closed = () => {
    // The window gives the focus back when it is closed; the room takes it after that.
    if (chosen) visit(chosen);
    chosen = '';
  };

  return (
    <div class="talk">
      <bb-sidebar ref={(el) => (sidebar = el as BbSidebar)} label="Rooms" collapsible>
        <div slot="header" class="talk-brand">
          Harbour
        </div>
        <For each={['Rooms', 'People']}>
          {(label) => (
            <bb-sidebar-group label={label}>
              <For
                each={rooms().filter((one) => !one.person === (label === 'Rooms'))}
                keyed={(one) => one.id}
              >
                {(one) => (
                  <bb-sidebar-item
                    href={`#${one().id}`}
                    current={one().id === room().id}
                    onClick={(event) => visit(one().id, event)}
                  >
                    <Show
                      when={one().person}
                      fallback={<bb-icon slot="icon" name={one().muted ? 'eye-off' : 'chat'} />}
                    >
                      <Face slot="icon" id={one().id} status />
                    </Show>
                    {one().name}
                    <Show when={one().unread > 0}>
                      <bb-badge slot="end" size="sm">
                        {one().unread}
                      </bb-badge>
                    </Show>
                  </bb-sidebar-item>
                )}
              </For>
            </bb-sidebar-group>
          )}
        </For>
      </bb-sidebar>
      <main>
        <header>
          <bb-button class="talk-menu" size="sm" variant="ghost" onClick={() => sidebar.show()}>
            Rooms
          </bb-button>
          <div class="talk-title">
            <h1 ref={(el) => (title = el)} tabindex={-1}>
              {room().name}
            </h1>
            <p>
              {room().person
                ? room().about
                : `${room().members.length} people, ${room().about.toLowerCase()}`}
            </p>
          </div>
          <bb-button size="sm" variant="ghost" aria-label="Search" onClick={() => go.show()}>
            <bb-icon name="search" size="sm" />
          </bb-button>
          <bb-button
            size="sm"
            variant="ghost"
            aria-label="About this room"
            onClick={() => about.show()}
          >
            <bb-icon name="info" size="sm" />
          </bb-button>
        </header>
        <For each={[room()]} keyed={(current) => current.id}>
          {() => (
            <div
              ref={(el) => (log = el)}
              class="talk-log"
              role="log"
              tabindex={0}
              aria-label={`Messages in ${room().name}`}
            >
              <Show when={room().messages.length === 0}>
                <bb-empty-state size="sm">
                  <h2 slot="heading">Nothing here yet</h2>
                  Write the first message.
                </bb-empty-state>
              </Show>
              <For each={room().messages} keyed={false}>
                {(message, i) => (
                  <bb-chat-bubble
                    side={message().from === me ? 'end' : 'start'}
                    name={
                      message().from === me || joined(i) ? undefined : people[message().from]!.name
                    }
                    time={message().time}
                    status={message().status}
                    joined={joined(i)}
                    arriving={message().arriving}
                  >
                    {message().text}
                    {/* One picture is enough; the second only keeps its place. */}
                    <Show when={message().from !== me && !room().person}>
                      <Face
                        slot="avatar"
                        class={joined(i) ? 'talk-same' : undefined}
                        id={message().from}
                      />
                    </Show>
                  </bb-chat-bubble>
                )}
              </For>
              <Show when={room().typing}>
                {(typing) => (
                  <bb-chat-bubble typing name={people[typing()]!.name}>
                    <Show when={!room().person}>
                      <Face slot="avatar" id={typing()} />
                    </Show>
                  </bb-chat-bubble>
                )}
              </Show>
            </div>
          )}
        </For>
        <form onSubmit={submit}>
          <bb-textarea
            ref={(el) => (field = el as BbTextarea)}
            prop:value={text()}
            onInput={(event) => setText((event.target as BbTextarea).value)}
            name="text"
            aria-label={`Message to ${room().name}`}
            placeholder="Write a message"
            rows={1}
            max-rows={5}
            resize="auto"
            onKeyDown={onKeydown}
          />
          <bb-button type="submit" aria-label="Send">
            <bb-icon name="send" size="sm" />
          </bb-button>
        </form>
      </main>
      <bb-drawer ref={(el) => (about = el as BbDrawer)} class="talk-about">
        <h2 slot="heading">{room().name}</h2>
        <p>{room().about}</p>
        <h3>Members</h3>
        <bb-list plain label="Members">
          <For each={room().members}>
            {(id) => (
              <bb-list-item description={id === me ? 'You' : undefined}>
                <Face slot="start" id={id} status />
                {people[id]!.name}
              </bb-list-item>
            )}
          </For>
        </bb-list>
        <For each={[room()]} keyed={(current) => current.id}>
          {() => (
            <bb-switch
              prop:checked={!!room().muted}
              onChange={(event) => change(room().id, { muted: (event.target as BbSwitch).checked })}
            >
              Mute this room
            </bb-switch>
          )}
        </For>
        <bb-button
          slot="footer"
          variant="danger"
          disabled={room().messages.length === 0}
          onClick={() => sure.show()}
        >
          Delete the messages
        </bb-button>
      </bb-drawer>
      <bb-dialog ref={(el) => (sure = el as BbDialog)} class="talk-sure" size="sm">
        <h2 slot="heading">Delete all messages?</h2>
        <p>They disappear for everybody in this room and cannot be brought back.</p>
        <bb-button slot="footer" variant="ghost" onClick={() => sure.close()}>
          Keep them
        </bb-button>
        <bb-button slot="footer" variant="danger" onClick={clear}>
          Delete
        </bb-button>
      </bb-dialog>
      {/* Search: also with Ctrl or Command and K. */}
      <bb-command
        ref={(el) => {
          go = el as BbCommand;
          el.addEventListener('bb-choose', choose);
          el.addEventListener('bb-after-close', closed);
        }}
        label="Go to a room"
        placeholder="Room or person"
      >
        <For each={rooms()} keyed={(one) => one.id}>
          {(one) => (
            <button value={one().id} data-group={one().person ? 'People' : 'Rooms'}>
              {one().name}
            </button>
          )}
        </For>
      </bb-command>
    </div>
  );
}
