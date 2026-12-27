<script setup lang="ts">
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
} from '@bonbon-ui/vue';
import { toast } from 'bonbon-ui/toast';
import { nextTick, onMounted, ref, useTemplateRef, watch } from 'vue';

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
const rooms = ref<Room[]>([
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

const room = ref(rooms.value[0]!);
const text = ref('');
const sidebar = useTemplateRef<InstanceType<typeof BbSidebar>>('sidebar');
const title = useTemplateRef<HTMLElement>('title');
const log = useTemplateRef<HTMLElement>('log');
const field = useTemplateRef<InstanceType<typeof BbTextarea>>('field');
const about = useTemplateRef<InstanceType<typeof BbDrawer>>('about');
const sure = useTemplateRef<InstanceType<typeof BbDialog>>('sure');
const go = useTemplateRef<InstanceType<typeof BbCommand>>('go');

/** The picture of somebody. */
const face = (id: string, status = false) => {
  const { name, picture, status: state } = people[id]!;
  return { name, src: picture, size: 'sm' as const, status: status ? state : undefined };
};
/** A second message of the same person moves close to the first. */
const joined = (i: number) => room.value.messages[i - 1]?.from === room.value.messages[i]?.from;

// The newest message stays in sight.
const toEnd = () => {
  log.value?.scrollTo(0, log.value.scrollHeight);
};
const follow = () => {
  toEnd();
  // The bubbles draw themselves a moment later and are higher then.
  requestAnimationFrame(() => requestAnimationFrame(toEnd));
};
onMounted(follow);
watch(() => [room.value.id, room.value.messages.length, room.value.typing], follow, {
  flush: 'post',
});

const visit = async (id: string) => {
  room.value = rooms.value.find((one) => one.id === id)!;
  room.value.unread = 0;
  for (const message of room.value.messages) message.arriving = false;
  text.value = '';
  if (sidebar.value) sidebar.value.$el.open = false;
  await nextTick();
  title.value?.focus();
};

const say = (where: Room, message: Message) => {
  where.messages.push({ ...message, arriving: true });
  if (where !== room.value && !where.muted) where.unread += 1;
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
  const said = text.value.trim();
  if (!said) return;
  // Send the text to your server here.
  say(room.value, { from: me, text: said, time: now(), status: 'Sent' });
  text.value = '';
  field.value?.$el.focus();
  answer(room.value);
};
// Enter sends, Shift and Enter begin a new line.
const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  send();
};
const clear = () => {
  // Delete them on your server here.
  room.value.messages = [];
  sure.value?.$el.close();
  about.value?.$el.close();
  toast({ message: `${room.value.name} is empty now`, variant: 'success' });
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

<template>
  <div class="talk">
    <BbSidebar ref="sidebar" label="Rooms" collapsible>
      <div slot="header" class="talk-brand">Harbour</div>
      <BbSidebarGroup v-for="label in ['Rooms', 'People']" :key="label" :label="label">
        <BbSidebarItem
          v-for="{ id, name, person, unread, muted } in rooms.filter(
            (one) => !one.person === (label === 'Rooms'),
          )"
          :key="id"
          :href="`#${id}`"
          :current="id === room.id"
          @click.prevent="visit(id)"
        >
          <BbAvatar v-if="person" slot="icon" v-bind="face(id, true)" />
          <BbIcon v-else slot="icon" :name="muted ? 'eye-off' : 'chat'" />
          {{ name }}
          <BbBadge v-if="unread > 0" slot="end" size="sm">{{ unread }}</BbBadge>
        </BbSidebarItem>
      </BbSidebarGroup>
    </BbSidebar>

    <main>
      <header>
        <BbButton class="talk-menu" size="sm" variant="ghost" @click="sidebar?.$el.show()">
          Rooms
        </BbButton>
        <div class="talk-title">
          <h1 ref="title" tabindex="-1">{{ room.name }}</h1>
          <p>
            {{
              room.person
                ? room.about
                : `${room.members.length} people, ${room.about.toLowerCase()}`
            }}
          </p>
        </div>
        <BbButton size="sm" variant="ghost" aria-label="Search" @click="go?.$el.show()">
          <BbIcon name="search" size="sm" />
        </BbButton>
        <BbButton size="sm" variant="ghost" aria-label="About this room" @click="about?.$el.show()">
          <BbIcon name="info" size="sm" />
        </BbButton>
      </header>
      <div
        ref="log"
        :key="room.id"
        class="talk-log"
        role="log"
        tabindex="0"
        :aria-label="`Messages in ${room.name}`"
      >
        <BbEmptyState v-if="room.messages.length === 0" size="sm">
          <h2 slot="heading">Nothing here yet</h2>
          Write the first message.
        </BbEmptyState>
        <BbChatBubble
          v-for="(message, i) in room.messages"
          :key="i"
          :side="message.from === me ? 'end' : 'start'"
          :name="message.from === me || joined(i) ? undefined : people[message.from]!.name"
          :time="message.time"
          :status="message.status"
          :joined="joined(i)"
          :arriving="message.arriving"
        >
          {{ message.text }}
          <!-- One picture is enough; the second only keeps its place. -->
          <BbAvatar
            v-if="message.from !== me && !room.person"
            slot="avatar"
            :class="{ 'talk-same': joined(i) }"
            v-bind="face(message.from)"
          />
        </BbChatBubble>
        <BbChatBubble v-if="room.typing" typing :name="people[room.typing]!.name">
          <BbAvatar v-if="!room.person" slot="avatar" v-bind="face(room.typing)" />
        </BbChatBubble>
      </div>
      <form @submit.prevent="send">
        <BbTextarea
          ref="field"
          v-model="text"
          name="text"
          :aria-label="`Message to ${room.name}`"
          placeholder="Write a message"
          :rows="1"
          :max-rows="5"
          resize="auto"
          @keydown="onKeydown"
        />
        <BbButton type="submit" aria-label="Send"><BbIcon name="send" size="sm" /></BbButton>
      </form>
    </main>

    <BbDrawer ref="about" class="talk-about">
      <h2 slot="heading">{{ room.name }}</h2>
      <p>{{ room.about }}</p>
      <h3>Members</h3>
      <BbList plain label="Members">
        <BbListItem
          v-for="id in room.members"
          :key="id"
          :description="id === me ? 'You' : undefined"
        >
          <BbAvatar slot="start" v-bind="face(id, true)" />
          {{ people[id]!.name }}
        </BbListItem>
      </BbList>
      <BbSwitch :key="room.id" v-model="room.muted">Mute this room</BbSwitch>
      <BbButton
        slot="footer"
        variant="danger"
        :disabled="room.messages.length === 0"
        @click="sure?.$el.show()"
      >
        Delete the messages
      </BbButton>
    </BbDrawer>

    <BbDialog ref="sure" class="talk-sure" size="sm">
      <h2 slot="heading">Delete all messages?</h2>
      <p>They disappear for everybody in this room and cannot be brought back.</p>
      <BbButton slot="footer" variant="ghost" @click="sure?.$el.close()">Keep them</BbButton>
      <BbButton slot="footer" variant="danger" @click="clear">Delete</BbButton>
    </BbDialog>

    <!-- Search: also with Ctrl or Command and K. -->
    <BbCommand
      ref="go"
      label="Go to a room"
      placeholder="Room or person"
      @bb-choose="choose"
      @bb-after-close="closed"
    >
      <button
        v-for="{ id, name, person } in rooms"
        :key="id"
        :value="id"
        :data-group="person ? 'People' : 'Rooms'"
      >
        {{ name }}
      </button>
    </BbCommand>
  </div>
</template>
