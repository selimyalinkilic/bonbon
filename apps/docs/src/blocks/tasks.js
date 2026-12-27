const people = {
  'Maya Chen': '/demo/person-1.svg',
  'Ada Park': '/demo/person-2.svg',
  'Leo Novak': '/demo/person-3.svg',
};
// Load the tasks from your server.
const start = [
  { state: 'todo', title: 'Order beans from Huila', who: 'Ada Park', tag: 'Urgent' },
  { state: 'todo', title: 'Write the label', who: 'Leo Novak' },
  { state: 'todo', title: 'Take pictures of the bag', who: 'Maya Chen', tag: 'Shop' },
  { state: 'doing', title: 'Taste batch 12', who: 'Maya Chen', tag: 'Roastery' },
  { state: 'doing', title: 'Fix the grinder', who: 'Leo Novak' },
  { state: 'done', title: 'Choose a name', who: 'Ada Park' },
];
const tasks = document.querySelector('.tasks');
const board = tasks.querySelector('bb-board');
const dialog = tasks.querySelector('bb-dialog');
const form = tasks.querySelector('form');

const add = ({ state, title, who, tag }) => {
  const card = document.createElement('div');
  card.className = 'tasks-card';
  // The handle that moves the card is named after it.
  card.role = 'group';
  card.ariaLabel = title;
  const name = document.createElement('span');
  name.textContent = title;
  const line = document.createElement('div');
  if (tag) {
    const badge = document.createElement('bb-badge');
    badge.size = 'sm';
    badge.variant = tag === 'Urgent' ? 'error' : 'neutral';
    badge.textContent = tag;
    line.append(badge);
  }
  const avatar = document.createElement('bb-avatar');
  Object.assign(avatar, { name: who, src: people[who], size: 'sm' });
  line.append(avatar);
  card.append(name, line);
  board.querySelector(`[value="${state}"]`).append(card);
};
const count = () => {
  const all = board.querySelectorAll('.tasks-card').length;
  const done = board.querySelectorAll('[value="done"] .tasks-card').length;
  tasks.querySelector('[role="status"]').textContent = `${done} of ${all} tasks are done`;
};
start.forEach(add);
count();

board.addEventListener('bb-move', () => {
  // The card moves after this event. Save event.detail: from, to and the place in the column.
  queueMicrotask(count);
});
tasks.querySelector('.tasks-new').addEventListener('click', () => dialog.show());
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const { title, who, urgent } = Object.fromEntries(new FormData(form));
  add({ state: 'todo', title, who, tag: urgent && 'Urgent' });
  count();
  form.reset();
  dialog.close();
});
