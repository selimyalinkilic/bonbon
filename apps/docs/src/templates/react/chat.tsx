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
} from '@bonbon-ui/react';
import type { BbCommand } from 'bonbon-ui/command';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbSidebar } from 'bonbon-ui/sidebar';
import type { BbSwitch } from 'bonbon-ui/switch';
import type { BbTextarea } from 'bonbon-ui/textarea';
import { toast } from 'bonbon-ui/toast';
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { flushSync } from 'react-dom';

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

function Face({ id, slot, status }: { id: string; slot: string; status?: boolean }) {
  const { name, picture, status: state } = people[id]!;
  return (
    <Avatar slot={slot} size="sm" name={name} src={picture} status={status ? state : undefined} />
  );
}

export function Chat() {
  const [rooms, setRooms] = useState(start);
  const [current, setCurrent] = useState('launch');
  const sidebar = useRef<BbSidebar>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<BbTextarea>(null);
  const about = useRef<BbDrawer>(null);
  const sure = useRef<BbDialog>(null);
  const go = useRef<BbCommand>(null);
  const chosen = useRef('');

  const room = rooms.find(({ id }) => id === current)!;
  const change = (id: string, how: (room: Room) => Partial<Room>) =>
    setRooms((all) => all.map((one) => (one.id === id ? { ...one, ...how(one) } : one)));

  // The newest message stays in sight.
  useEffect(() => {
    const toEnd = () => log.current?.scrollTo(0, log.current.scrollHeight);
    toEnd();
    // The bubbles draw themselves a moment later and are higher then.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(toEnd);
    });
    return () => cancelAnimationFrame(frame);
  }, [room.id, room.messages, room.typing]);

  const visit = (id: string) => {
    // Drawn at once, so that the focus finds its place.
    flushSync(() => {
      // What came into the room that is left was read there.
      change(current, () => ({ unread: 0 }));
      change(id, ({ messages }) => ({
        unread: 0,
        messages: messages.map((message) => ({ ...message, arriving: false })),
      }));
      setCurrent(id);
    });
    if (sidebar.current) sidebar.current.open = false;
    title.current?.focus();
  };

  const say = (id: string, message: Message) =>
    change(id, ({ messages, unread, muted }) => ({
      messages: [...messages, { ...message, arriving: true }],
      unread: muted ? unread : unread + 1,
    }));
  // Only for the sample: somebody of the room writes back.
  const answer = ({ id, members, messages, answers }: Room) => {
    const others = members.filter((one) => one !== me);
    const count = messages.length + 1;
    const from = others[count % others.length]!;
    const text = answers[count % answers.length]!;
    setTimeout(() => {
      change(id, () => ({ typing: from }));
      setTimeout(() => {
        change(id, () => ({ typing: undefined }));
        say(id, { from, text, time: now() });
      }, 1400);
    }, 700);
  };
  const send = () => {
    const text = field.current?.value.trim();
    if (!field.current || !text) return;
    // Send the text to your server here.
    say(room.id, { from: me, text, time: now(), status: 'Sent' });
    field.current.value = '';
    field.current.focus();
    answer(room);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    send();
  };
  // Enter sends, Shift and Enter begin a new line.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };
  const clear = () => {
    // Delete them on your server here.
    change(room.id, () => ({ messages: [] }));
    sure.current?.close();
    about.current?.close();
    toast({ message: `${room.name} is empty now`, variant: 'success' });
  };

  const entries = (some: Room[]) =>
    some.map(({ id, name, person, unread, muted }) => (
      <SidebarItem
        key={id}
        href={`#${id}`}
        current={id === room.id}
        onClick={(event: MouseEvent) => {
          event.preventDefault();
          visit(id);
        }}
      >
        {person ? (
          <Face id={id} slot="icon" status />
        ) : (
          <Icon slot="icon" name={muted ? 'eye-off' : 'chat'} />
        )}
        {name}
        {unread > 0 && id !== room.id && (
          <Badge slot="end" size="sm">
            {unread}
          </Badge>
        )}
      </SidebarItem>
    ));

  return (
    <div className="talk">
      <Sidebar ref={sidebar} label="Rooms" collapsible>
        <div slot="header" className="talk-brand">
          Harbour
        </div>
        <SidebarGroup label="Rooms">{entries(rooms.filter(({ person }) => !person))}</SidebarGroup>
        <SidebarGroup label="People">{entries(rooms.filter(({ person }) => person))}</SidebarGroup>
      </Sidebar>

      <main>
        <header>
          <Button
            className="talk-menu"
            size="sm"
            variant="ghost"
            onClick={() => sidebar.current?.show()}
          >
            Rooms
          </Button>
          <div className="talk-title">
            <h1 ref={title} tabIndex={-1}>
              {room.name}
            </h1>
            <p>
              {room.person
                ? room.about
                : `${room.members.length} people, ${room.about.toLowerCase()}`}
            </p>
          </div>
          <Button size="sm" variant="ghost" aria-label="Search" onClick={() => go.current?.show()}>
            <Icon name="search" size="sm" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label="About this room"
            onClick={() => about.current?.show()}
          >
            <Icon name="info" size="sm" />
          </Button>
        </header>
        {/* Another room has its own log and an empty field. */}
        <Fragment key={room.id}>
          <div
            ref={log}
            className="talk-log"
            role="log"
            tabIndex={0}
            aria-label={`Messages in ${room.name}`}
          >
            {room.messages.length === 0 && (
              <EmptyState size="sm">
                <h2 slot="heading">Nothing here yet</h2>
                Write the first message.
              </EmptyState>
            )}
            {room.messages.map(({ from, text, time, status, arriving }, i) => {
              const own = from === me;
              // A second one of the same person moves close to the first.
              const joined = room.messages[i - 1]?.from === from;
              const { name, picture } = people[from]!;
              return (
                <ChatBubble
                  key={i}
                  side={own ? 'end' : 'start'}
                  name={own || joined ? undefined : name}
                  time={time}
                  status={status}
                  joined={joined}
                  arriving={arriving}
                >
                  {text}
                  {!own && !room.person && (
                    // One picture is enough; the second only keeps its place.
                    <Avatar
                      slot="avatar"
                      className={joined ? 'talk-same' : undefined}
                      size="sm"
                      name={name}
                      src={picture}
                    />
                  )}
                </ChatBubble>
              );
            })}
            {room.typing && (
              <ChatBubble key="typing" typing name={people[room.typing]!.name}>
                {!room.person && <Face id={room.typing} slot="avatar" />}
              </ChatBubble>
            )}
          </div>
          <form onSubmit={submit}>
            <Textarea
              ref={field}
              name="text"
              aria-label={`Message to ${room.name}`}
              placeholder="Write a message"
              rows={1}
              maxRows={5}
              resize="auto"
              onKeyDown={onKeyDown}
            />
            <Button type="submit" aria-label="Send">
              <Icon name="send" size="sm" />
            </Button>
          </form>
        </Fragment>
      </main>

      <Drawer ref={about} className="talk-about">
        <h2 slot="heading">{room.name}</h2>
        <p>{room.about}</p>
        <h3>Members</h3>
        <List plain label="Members">
          {room.members.map((id) => (
            <ListItem key={id} description={id === me ? 'You' : undefined}>
              <Face id={id} slot="start" status />
              {people[id]!.name}
            </ListItem>
          ))}
        </List>
        <Switch
          checked={room.muted ?? false}
          onChange={(event) => {
            const muted = (event.target as BbSwitch).checked;
            change(room.id, () => ({ muted }));
          }}
        >
          Mute this room
        </Switch>
        <Button
          slot="footer"
          variant="danger"
          disabled={room.messages.length === 0}
          onClick={() => sure.current?.show()}
        >
          Delete the messages
        </Button>
      </Drawer>

      <Dialog ref={sure} className="talk-sure" size="sm">
        <h2 slot="heading">Delete all messages?</h2>
        <p>They disappear for everybody in this room and cannot be brought back.</p>
        <Button slot="footer" variant="ghost" onClick={() => sure.current?.close()}>
          Keep them
        </Button>
        <Button slot="footer" variant="danger" onClick={clear}>
          Delete
        </Button>
      </Dialog>

      {/* Search: also with Ctrl or Command and K. */}
      <Command
        ref={go}
        label="Go to a room"
        placeholder="Room or person"
        onChoose={(event) => (chosen.current = event.detail.value)}
        onAfterClose={() => {
          // The window gives the focus back when it is closed; the room takes it after that.
          if (chosen.current) visit(chosen.current);
          chosen.current = '';
        }}
      >
        {rooms.map(({ id, name, person }) => (
          <button key={id} value={id} data-group={person ? 'People' : 'Rooms'}>
            {name}
          </button>
        ))}
      </Command>
    </div>
  );
}
