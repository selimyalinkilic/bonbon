import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  BbAvatar,
  BbBadge,
  BbButton,
  BbChatBubble,
  BbCommand,
  BbDialog,
  BbDrawer,
  BbEmptyState,
  BbIcon,
  BbList,
  BbListItem,
  BbSidebar,
  BbSidebarGroup,
  BbSidebarItem,
  BbSwitch,
  BbTextarea,
} from '@bonbon-ui/angular';
import { toast } from 'bonbon-ui/toast';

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

@Component({
  selector: 'app-chat',
  imports: [
    BbAvatar,
    BbBadge,
    BbButton,
    BbChatBubble,
    BbCommand,
    BbDialog,
    BbDrawer,
    BbEmptyState,
    BbIcon,
    BbList,
    BbListItem,
    BbSidebar,
    BbSidebarGroup,
    BbSidebarItem,
    BbSwitch,
    BbTextarea,
  ],
  template: `
    <div class="talk">
      <bb-sidebar #sidebar label="Rooms" [collapsible]="true">
        <div slot="header" class="talk-brand">Harbour</div>
        @for (group of groups(); track group.label) {
          <bb-sidebar-group [label]="group.label">
            @for (one of group.all; track one.id) {
              <bb-sidebar-item
                [href]="'#' + one.id"
                [current]="one.id === room().id"
                (click)="visit(one.id, $event)"
              >
                @if (one.person) {
                  <bb-avatar
                    slot="icon"
                    [name]="people[one.id]!.name"
                    [src]="people[one.id]!.picture"
                    size="sm"
                    [status]="people[one.id]!.status"
                  />
                } @else {
                  <bb-icon slot="icon" [name]="one.muted ? 'eye-off' : 'chat'" />
                }
                {{ one.name }}
                @if (one.unread > 0) {
                  <bb-badge slot="end" size="sm">{{ one.unread }}</bb-badge>
                }
              </bb-sidebar-item>
            }
          </bb-sidebar-group>
        }
      </bb-sidebar>

      <main>
        <header>
          <bb-button
            class="talk-menu"
            size="sm"
            variant="ghost"
            (click)="this.sidebar().nativeElement.show()"
          >
            Rooms
          </bb-button>
          <div class="talk-title">
            <h1 #title tabindex="-1">{{ room().name }}</h1>
            <p>
              {{
                room().person
                  ? room().about
                  : room().members.length + ' people, ' + room().about.toLowerCase()
              }}
            </p>
          </div>
          <bb-button
            size="sm"
            variant="ghost"
            aria-label="Search"
            (click)="this.go().nativeElement.show()"
          >
            <bb-icon name="search" size="sm" />
          </bb-button>
          <bb-button
            size="sm"
            variant="ghost"
            aria-label="About this room"
            (click)="this.about().nativeElement.show()"
          >
            <bb-icon name="info" size="sm" />
          </bb-button>
        </header>
        @for (current of [room()]; track current.id) {
          <div
            #log
            class="talk-log"
            role="log"
            tabindex="0"
            [attr.aria-label]="'Messages in ' + room().name"
          >
            @if (room().messages.length === 0) {
              <bb-empty-state size="sm">
                <h2 slot="heading">Nothing here yet</h2>
                Write the first message.
              </bb-empty-state>
            }
            @for (message of room().messages; track $index) {
              <bb-chat-bubble
                [side]="message.from === me ? 'end' : 'start'"
                [name]="
                  message.from === me || joined($index) ? undefined : people[message.from]!.name
                "
                [time]="message.time"
                [status]="message.status"
                [joined]="joined($index)"
                [arriving]="message.arriving"
              >
                {{ message.text }}
                <!-- One picture is enough; the second only keeps its place. -->
                @if (message.from !== me && !room().person) {
                  <bb-avatar
                    slot="avatar"
                    [class.talk-same]="joined($index)"
                    [name]="people[message.from]!.name"
                    [src]="people[message.from]!.picture"
                    size="sm"
                  />
                }
              </bb-chat-bubble>
            }
            @if (room().typing; as typing) {
              <bb-chat-bubble [typing]="true" [name]="people[typing]!.name">
                @if (!room().person) {
                  <bb-avatar
                    slot="avatar"
                    [name]="people[typing]!.name"
                    [src]="people[typing]!.picture"
                    size="sm"
                  />
                }
              </bb-chat-bubble>
            }
          </div>
        }
        <form (submit)="submit($event)">
          <bb-textarea
            #field
            [value]="text()"
            (input)="text.set($any($event.target).value)"
            name="text"
            [attr.aria-label]="'Message to ' + room().name"
            placeholder="Write a message"
            [rows]="1"
            [maxRows]="5"
            resize="auto"
            (keydown)="onKeydown($event)"
          />
          <bb-button type="submit" aria-label="Send"><bb-icon name="send" size="sm" /></bb-button>
        </form>
      </main>

      <bb-drawer #about class="talk-about">
        <h2 slot="heading">{{ room().name }}</h2>
        <p>{{ room().about }}</p>
        <h3>Members</h3>
        <bb-list [plain]="true" label="Members">
          @for (id of room().members; track id) {
            <bb-list-item [description]="id === me ? 'You' : undefined">
              <bb-avatar
                slot="start"
                [name]="people[id]!.name"
                [src]="people[id]!.picture"
                size="sm"
                [status]="people[id]!.status"
              />
              {{ people[id]!.name }}
            </bb-list-item>
          }
        </bb-list>
        @for (current of [room()]; track current.id) {
          <bb-switch
            [checked]="!!room().muted"
            (change)="change(room().id, { muted: $any($event.target).checked })"
          >
            Mute this room
          </bb-switch>
        }
        <bb-button
          slot="footer"
          variant="danger"
          [disabled]="room().messages.length === 0"
          (click)="this.sure().nativeElement.show()"
        >
          Delete the messages
        </bb-button>
      </bb-drawer>

      <bb-dialog #sure class="talk-sure" size="sm">
        <h2 slot="heading">Delete all messages?</h2>
        <p>They disappear for everybody in this room and cannot be brought back.</p>
        <bb-button slot="footer" variant="ghost" (click)="this.sure().nativeElement.close()">
          Keep them
        </bb-button>
        <bb-button slot="footer" variant="danger" (click)="clear()">Delete</bb-button>
      </bb-dialog>

      <!-- Search: also with Ctrl or Command and K. -->
      <bb-command
        #go
        label="Go to a room"
        placeholder="Room or person"
        (bbChoose)="choose($event)"
        (bbAfterClose)="closed()"
      >
        @for (one of rooms(); track one.id) {
          <button [value]="one.id" [attr.data-group]="one.person ? 'People' : 'Rooms'">
            {{ one.name }}
          </button>
        }
      </bb-command>
    </div>
  `,
})
export class Chat {
  readonly injector = inject(Injector);
  readonly me = me;
  readonly people = people;

  readonly rooms = signal(start);
  /** The id of the open room. */
  readonly here = signal(start[0]!.id);
  readonly room = computed(() => this.rooms().find(({ id }) => id === this.here())!);
  readonly groups = computed(() => [
    { label: 'Rooms', all: this.rooms().filter(({ person }) => !person) },
    { label: 'People', all: this.rooms().filter(({ person }) => person) },
  ]);
  readonly text = signal('');
  readonly sidebar = viewChild.required('sidebar', { read: ElementRef });
  readonly title = viewChild.required<ElementRef<HTMLElement>>('title');
  readonly log = viewChild<ElementRef<HTMLElement>>('log');
  readonly field = viewChild.required('field', { read: ElementRef });
  readonly about = viewChild.required('about', { read: ElementRef });
  readonly sure = viewChild.required('sure', { read: ElementRef });
  readonly go = viewChild.required('go', { read: ElementRef });
  private chosen = '';

  constructor() {
    // The newest message stays in sight.
    const toEnd = () => {
      const log = this.log()?.nativeElement;
      log?.scrollTo(0, log.scrollHeight);
    };
    afterRenderEffect(() => {
      // Another room, another message, somebody who types.
      this.room();
      toEnd();
      // The bubbles draw themselves a moment later and are higher then.
      requestAnimationFrame(() => requestAnimationFrame(toEnd));
    });
  }

  /** A second message of the same person moves close to the first. */
  joined(i: number) {
    const { messages } = this.room();
    return messages[i - 1]?.from === messages[i]?.from;
  }

  /** Changes a room. */
  change(id: string, how: Partial<Room>) {
    this.rooms.update((all) => all.map((one) => (one.id === id ? { ...one, ...how } : one)));
  }

  async visit(id: string, event?: Event) {
    event?.preventDefault();
    const { messages } = this.rooms().find((one) => one.id === id)!;
    const seen = messages.map((message) => ({ ...message, arriving: false }));
    this.change(id, { unread: 0, messages: seen });
    this.here.set(id);
    this.text.set('');
    this.sidebar().nativeElement.open = false;
    await this.drawn();
    this.title().nativeElement.focus();
  }

  private say(id: string, message: Message) {
    const { messages, unread, muted } = this.rooms().find((one) => one.id === id)!;
    this.change(id, {
      messages: [...messages, { ...message, arriving: true }],
      unread: id === this.here() || muted ? unread : unread + 1,
    });
  }

  // Only for the sample: somebody of the room writes back.
  private answer({ id, members, messages, answers }: Room) {
    const others = members.filter((one) => one !== me);
    const from = others[messages.length % others.length]!;
    const text = answers[messages.length % answers.length]!;
    setTimeout(() => {
      this.change(id, { typing: from });
      setTimeout(() => {
        this.change(id, { typing: undefined });
        this.say(id, { from, text, time: now() });
      }, 1400);
    }, 700);
  }

  send() {
    const text = this.text().trim();
    if (!text) return;
    // Send the text to your server here.
    this.say(this.here(), { from: me, text, time: now(), status: 'Sent' });
    this.text.set('');
    this.field().nativeElement.focus();
    this.answer(this.room());
  }

  submit(event: Event) {
    event.preventDefault();
    this.send();
  }

  // Enter sends, Shift and Enter begin a new line.
  onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    this.send();
  }

  clear() {
    // Delete them on your server here.
    const { id, name } = this.room();
    this.change(id, { messages: [] });
    this.sure().nativeElement.close();
    this.about().nativeElement.close();
    toast({ message: `${name} is empty now`, variant: 'success' });
  }

  choose(event: CustomEvent<{ value: string }>) {
    this.chosen = event.detail.value;
  }

  closed() {
    // The window gives the focus back when it is closed; the room takes it after that.
    if (this.chosen) void this.visit(this.chosen);
    this.chosen = '';
  }

  /** Waits until the page is drawn again, so that the focus finds its place. */
  private drawn() {
    return new Promise<void>((done) => afterNextRender(done, { injector: this.injector }));
  }
}
