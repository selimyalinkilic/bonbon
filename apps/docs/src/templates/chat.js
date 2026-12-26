import { toast } from 'bonbon-ui';

// People, rooms and messages: load them from your own server.
const me = 'maya';
const people = {
  maya: { name: 'Maya Chen', picture: '/demo/person-1.svg', status: 'online' },
  ada: { name: 'Ada Park', picture: '/demo/person-2.svg', status: 'online' },
  leo: { name: 'Leo Novak', picture: '/demo/person-3.svg', status: 'away' },
  omar: { name: 'Omar Haddad', picture: '/demo/person-4.svg', status: 'busy' },
};
const rooms = [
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
    name: people[id].name,
    person: true,
    about: { online: 'Online', away: 'Away', busy: 'Busy' }[people[id].status],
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
const talk = document.querySelector('.talk');
const find = (selector) => talk.querySelector(selector);
const sidebar = find('bb-sidebar');
const log = find('.talk-log');
const form = find('form');
const field = form.querySelector('bb-textarea');
const about = find('.talk-about');
const sure = find('.talk-sure');
const go = find('.talk-go');
const muted = new Set();
let room = rooms[0];

const make = (tag, attributes = {}, ...children) => {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes))
    if (value !== undefined && value !== false)
      element.setAttribute(name, value === true ? '' : value);
  element.append(...children);
  return element;
};
const face = (id, slot, status) =>
  make('bb-avatar', {
    slot,
    size: 'sm',
    name: people[id].name,
    src: people[id].picture,
    status: status ? people[id].status : undefined,
  });

// The rooms at the side.
const drawRooms = () => {
  for (const group of ['.talk-rooms', '.talk-people'])
    find(group).replaceChildren(
      ...rooms
        .filter(({ person = false }) => person === (group === '.talk-people'))
        .map(({ id, name, person, unread }) => {
          const mark = person
            ? face(id, 'icon', true)
            : make('bb-icon', { slot: 'icon', name: muted.has(id) ? 'eye-off' : 'chat' });
          const item = make(
            'bb-sidebar-item',
            { href: `#${id}`, current: id === room.id },
            mark,
            name,
          );
          if (unread > 0) item.append(make('bb-badge', { slot: 'end', size: 'sm' }, `${unread}`));
          return item;
        }),
    );
};

// One message; a second one of the same person moves close to the first.
const bubble = ({ from, text, time, status }, before) => {
  const own = from === me;
  const joined = before?.from === from;
  const element = make(
    'bb-chat-bubble',
    {
      side: own ? 'end' : 'start',
      time,
      status,
      joined,
      name: own || joined ? undefined : people[from].name,
    },
    text,
  );
  if (!own && !room.person) {
    const picture = face(from, 'avatar');
    // One picture is enough; the second only keeps its place.
    picture.classList.toggle('talk-same', joined);
    element.append(picture);
  }
  return element;
};
const toEnd = () => (log.scrollTop = log.scrollHeight);

const drawLog = () => {
  const { messages } = room;
  log.setAttribute('aria-label', `Messages in ${room.name}`);
  log.replaceChildren(
    ...(messages.length > 0
      ? messages.map((message, i) => bubble(message, messages[i - 1]))
      : [
          make(
            'bb-empty-state',
            { size: 'sm' },
            make('h2', { slot: 'heading' }, 'Nothing here yet'),
            'Write the first message.',
          ),
        ]),
  );
  toEnd();
};

const enter = (id) => {
  room = rooms.find((one) => one.id === id);
  room.unread = 0;
  find('h1').textContent = room.name;
  find('.talk-title p').textContent = room.person
    ? room.about
    : `${room.members.length} people, ${room.about.toLowerCase()}`;
  field.setAttribute('aria-label', `Message to ${room.name}`);
  field.value = '';
  drawRooms();
  drawLog();
};

const say = (where, message) => {
  const before = where.messages.at(-1);
  where.messages.push(message);
  if (where !== room) {
    if (!muted.has(where.id)) where.unread += 1;
    drawRooms();
    return;
  }
  if (!before) log.replaceChildren();
  const element = bubble(message, before);
  element.setAttribute('arriving', '');
  log.append(element);
  toEnd();
};
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// Only for the sample: somebody of the room writes back.
const answer = (where) => {
  const others = where.members.filter((id) => id !== me);
  const from = others[where.messages.length % others.length];
  const text = where.answers[where.messages.length % where.answers.length];
  setTimeout(() => {
    const dots = make('bb-chat-bubble', { typing: true, name: people[from].name });
    if (!where.person) dots.append(face(from, 'avatar'));
    if (where === room) {
      log.append(dots);
      toEnd();
    }
    setTimeout(() => {
      dots.remove();
      say(where, { from, text, time: now() });
    }, 1400);
  }, 700);
};

const send = () => {
  const text = field.value.trim();
  if (text === '') return;
  // Send the text to your server here.
  say(room, { from: me, text, time: now(), status: 'Sent' });
  field.value = '';
  field.focus();
  answer(room);
};
form.addEventListener('submit', (event) => {
  event.preventDefault();
  send();
});
// Enter sends, Shift and Enter begin a new line.
field.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  send();
});

const visit = (id) => {
  enter(id);
  sidebar.open = false;
  find('h1').focus();
};
sidebar.addEventListener('click', (event) => {
  const item = event.target.closest('bb-sidebar-item');
  if (!item) return;
  event.preventDefault();
  visit(item.getAttribute('href').slice(1));
});
find('.talk-menu').addEventListener('click', () => sidebar.show());

// Search: also with Ctrl or Command and K.
go.append(
  ...rooms.map(({ id, name, person }) =>
    make('button', { value: id, 'data-group': person ? 'People' : 'Rooms' }, name),
  ),
);
go.addEventListener('bb-choose', (event) => {
  // The window gives the focus back when it is closed; the room takes it after that.
  go.addEventListener('bb-after-close', () => visit(event.detail.value), { once: true });
});
find('.talk-find').addEventListener('click', () => go.show());

find('.talk-more').addEventListener('click', () => {
  about.querySelector('h2').textContent = room.name;
  about.querySelector('p').textContent = room.about;
  about
    .querySelector('bb-list')
    .replaceChildren(
      ...room.members.map((id) =>
        make(
          'bb-list-item',
          { description: id === me ? 'You' : undefined },
          face(id, 'start', true),
          people[id].name,
        ),
      ),
    );
  about.querySelector('.talk-quiet').checked = muted.has(room.id);
  about.querySelector('.talk-clear').disabled = room.messages.length === 0;
  about.show();
});
find('.talk-quiet').addEventListener('change', (event) => {
  if (event.target.checked) muted.add(room.id);
  else muted.delete(room.id);
  drawRooms();
});
find('.talk-clear').addEventListener('click', () => sure.show());
sure.querySelector('[data-no]').addEventListener('click', () => sure.close());
sure.querySelector('[data-yes]').addEventListener('click', () => {
  // Delete them on your server here.
  room.messages = [];
  sure.close();
  about.close();
  drawLog();
  toast({ message: `${room.name} is empty now`, variant: 'success' });
});

enter(room.id);
// The bubbles draw themselves a moment later and are higher then.
await customElements.whenDefined('bb-chat-bubble');
requestAnimationFrame(() => requestAnimationFrame(toEnd));
