import { toast } from 'bonbon-ui';

const people = [
  { name: 'Maya Chen', picture: '/demo/person-1.svg', what: 'Roastery', status: 'online' },
  { name: 'Ada Park', picture: '/demo/person-2.svg', what: 'Beans and farms', status: 'online' },
  { name: 'Leo Novak', picture: '/demo/person-3.svg', what: 'Labels and shop', status: 'away' },
  { name: 'Omar Haddad', picture: '/demo/person-4.svg', what: 'Machines', status: 'busy' },
];
/** A day near today as 2027-06-01; `sv` writes a day like this. */
const near = (days) => {
  const day = new Date();
  day.setDate(day.getDate() + days);
  return day.toLocaleDateString('sv');
};
// Load the tasks from your server, in the order of the board.
const tasks = [
  {
    title: 'Order beans from Huila',
    text: 'Forty kilos of the late harvest. Ask for the slope of Omar.',
    state: 'todo',
    who: 'Ada Park',
    due: near(1),
    steps: [
      { text: 'Ask for the price', done: true },
      { text: 'Order', done: false },
      { text: 'Tell the courier', done: false },
    ],
    notes: [{ who: 'Maya Chen', text: 'Last year they were late. Order soon, please.' }],
  },
  { title: 'Write the label', state: 'todo', who: 'Leo Novak', due: near(4) },
  { title: 'Take pictures of the bag', state: 'todo', who: 'Leo Novak', due: near(9) },
  {
    title: 'Taste batch 12',
    text: 'Three cups each, no talking before the last one.',
    state: 'doing',
    who: 'Maya Chen',
    due: near(0),
    steps: [
      { text: 'Filter', done: true },
      { text: 'Espresso', done: true },
      { text: 'With milk', done: false },
    ],
  },
  { title: 'Fix the grinder', state: 'doing', who: 'Omar Haddad', due: near(-1) },
  { title: 'Price for the big bag', state: 'check', who: 'Ada Park', due: near(2) },
  { title: 'Choose a name', state: 'done', who: 'Maya Chen', due: near(-6) },
  { title: 'Clean the roaster', state: 'done', who: 'Omar Haddad', due: near(-3) },
].map((task) => ({ text: '', steps: [], notes: [], ...task }));

const proj = document.querySelector('.proj');
const find = (selector) => proj.querySelector(selector);
const make = (tag, text, properties) =>
  Object.assign(document.createElement(tag), { textContent: text, ...properties });
const personOf = (name) => people.find((one) => one.name === name);
const avatarOf = (name, size) =>
  make('bb-avatar', '', { name, src: personOf(name).picture, size: size ?? 'md' });
const dayOf = (date) => new Date(`${date}T12:00`);
const say = (date, options) => dayOf(date).toLocaleDateString('en', options);

const sidebar = find('bb-sidebar');
const board = find('bb-board');
const search = find('.proj-tools bb-input');
const who = find('.proj-tools bb-select');
const drawer = find('.proj-task');
const adding = find('.proj-add');
const field = (name) => drawer.querySelector(`[name="${name}"]`);

for (const select of [who, field('who'), adding.querySelector('bb-select')])
  select.append(...people.map(({ name }) => make('bb-option', name, { value: name })));
who.prepend(make('bb-option', 'Everybody', { value: 'all' }));

// The entries of the menu show one part of the page at a time.
const views = [...proj.querySelectorAll('[data-view]')];
const go = (name) => {
  for (const one of sidebar.querySelectorAll('bb-sidebar-item'))
    one.current = one.getAttribute('href') === `#${name}`;
  for (const view of views) view.hidden = view.dataset.view !== name;
  scrollTo(0, 0);
  find(`[data-view="${name}"] h1`).focus();
};
sidebar.addEventListener('click', (event) => {
  const item = event.target.closest('bb-sidebar-item');
  if (!item) return;
  event.preventDefault();
  go(item.getAttribute('href').slice(1));
});
find('.proj-menu').addEventListener('click', () => sidebar.show());

// ---- Board ----
// Every task keeps its card, so that the board can show the way to a new place.
const cards = new Map();
const cardOf = (task) => {
  let card = cards.get(task);
  if (!card) {
    card = make('div', '', { className: 'proj-card' });
    card.addEventListener('click', () => open(task));
    cards.set(task, card);
  }
  const late = task.state !== 'done' && task.due < near(0);
  const line = document.createElement('div');
  line.append(
    make('bb-badge', say(task.due, { day: 'numeric', month: 'short' }) + (late ? ', late' : ''), {
      size: 'sm',
      variant: late ? 'error' : 'neutral',
    }),
  );
  if (task.steps.length > 0) {
    const done = task.steps.filter((step) => step.done).length;
    const steps = make('small', `${done}/${task.steps.length}`);
    steps.prepend(make('bb-icon', '', { name: 'check', size: 'sm', label: 'Steps' }));
    line.append(steps);
  }
  line.append(avatarOf(task.who, 'sm'));
  const title = card.querySelector('button') ?? make('button', '', { type: 'button' });
  title.textContent = task.title;
  // The handle that moves the card is named after it.
  card.role = 'group';
  card.ariaLabel = task.title;
  card.replaceChildren(title, line);
  return card;
};
const shown = () => {
  const word = search.value.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      (who.value === 'all' || who.value === task.who) &&
      `${task.title} ${task.text}`.toLowerCase().includes(word),
  );
};
const drawBoard = () => {
  const found = shown();
  for (const column of board.querySelectorAll('bb-board-column')) {
    const wanted = found.filter((task) => task.state === column.value).map(cardOf);
    const same = wanted.every((card, i) => column.children[i] === card);
    if (!same || column.children.length !== wanted.length) column.replaceChildren(...wanted);
  }
  find('.proj-found').textContent =
    found.length === tasks.length
      ? `${tasks.length} tasks`
      : `${found.length} of ${tasks.length} tasks`;
};
board.addEventListener('bb-move', (event) => {
  // The order lives in `tasks`, also of those the search leaves out.
  event.preventDefault();
  const { from, fromIndex, to, toIndex } = event.detail;
  const task = shown().filter(({ state }) => state === from)[fromIndex];
  tasks.splice(tasks.indexOf(task), 1);
  task.state = to;
  const next = shown().filter(({ state }) => state === to)[toIndex];
  tasks.splice(next ? tasks.indexOf(next) : tasks.length, 0, task);
  draw();
});
for (const name of ['input', 'bb-clear']) search.addEventListener(name, drawBoard);
who.addEventListener('change', drawBoard);

// ---- Calendar ----
const month = new Date();
month.setDate(1);
const drawMonth = () => {
  find('.proj-month h2').textContent = month.toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  });
  // From the Monday before the first to the Sunday after the last.
  const day = new Date(month);
  day.setDate(1 - ((month.getDay() + 6) % 7));
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const days = [];
  while (day <= last || day.getDay() !== 1) {
    const date = day.toLocaleDateString('sv');
    const item = document.createElement('li');
    item.toggleAttribute('data-other', day.getMonth() !== month.getMonth());
    item.toggleAttribute('data-today', date === near(0));
    const time = make('time', day.getDate(), { dateTime: date });
    time.append(
      make('span', ` ${say(date, { month: 'long' })}, ${say(date, { weekday: 'long' })}`),
    );
    item.append(time);
    for (const task of tasks.filter(({ due }) => due === date)) {
      const button = make('button', task.title, { type: 'button' });
      button.dataset.state = task.state;
      button.addEventListener('click', () => open(task));
      item.append(button);
    }
    item.toggleAttribute('data-full', item.children.length > 1);
    days.push(item);
    day.setDate(day.getDate() + 1);
  }
  find('.proj-days').replaceChildren(...days);
  find('.proj-days').toggleAttribute(
    'data-full',
    days.some((item) => item.matches('[data-full]:not([data-other])')),
  );
};
for (const button of proj.querySelectorAll('[data-turn]'))
  button.addEventListener('click', () => {
    const by = Number(button.dataset.turn);
    const now = new Date();
    if (by) month.setMonth(month.getMonth() + by);
    else month.setFullYear(now.getFullYear(), now.getMonth());
    drawMonth();
  });

// ---- Team ----
const drawTeam = () => {
  find('.proj-team').replaceChildren(
    ...people.map(({ name, what, status }) => {
      const own = tasks.filter((task) => task.who === name);
      const done = own.filter((task) => task.state === 'done').length;
      const item = document.createElement('li');
      const card = document.createElement('bb-card');
      const head = make('div', '', { className: 'proj-who' });
      const words = document.createElement('div');
      words.append(make('h2', name), make('p', what));
      const avatar = avatarOf(name, 'lg');
      avatar.status = status;
      head.append(avatar, words);
      const button = make('bb-button', 'Show on the board', { size: 'sm', variant: 'ghost' });
      button.setAttribute('aria-label', `Show on the board: ${name}`);
      button.addEventListener('click', () => {
        search.value = '';
        who.value = name;
        drawBoard();
        go('board');
      });
      card.append(
        head,
        make('bb-progress', '', {
          label: `${done} of ${own.length} done`,
          value: done,
          max: Math.max(own.length, 1),
        }),
        button,
      );
      item.append(card);
      return item;
    }),
  );
};

const draw = () => {
  // Save the tasks here.
  drawBoard();
  drawMonth();
  drawTeam();
  const done = tasks.filter((task) => task.state === 'done').length;
  Object.assign(find('.proj-page > header bb-progress'), { value: done, max: tasks.length || 1 });
  sidebar.querySelector('bb-badge').textContent = tasks.length - done;
};

// ---- One task ----
let current;
const drawSteps = () => {
  const done = current.steps.filter((step) => step.done).length;
  const box = drawer.querySelector('.proj-steps');
  box.hidden = current.steps.length === 0;
  Object.assign(box.querySelector('bb-progress'), { value: done, max: current.steps.length || 1 });
};
const drawNotes = () => {
  drawer.querySelector('.proj-notes').replaceChildren(
    ...current.notes.map((note) => {
      const item = document.createElement('li');
      const words = document.createElement('div');
      words.append(make('strong', note.who), make('p', note.text));
      item.append(avatarOf(note.who, 'sm'), words);
      return item;
    }),
  );
};
function open(task) {
  current = task;
  drawer.querySelector('h2').textContent = task.title;
  const text = drawer.querySelector('.proj-detail > p');
  text.textContent = task.text;
  text.hidden = task.text === '';
  for (const name of ['state', 'who', 'due']) field(name).value = task[name];
  drawer.querySelector('.proj-steps > div').replaceChildren(
    ...task.steps.map((step) => {
      const box = make('bb-checkbox', step.text, { checked: step.done });
      box.addEventListener('change', () => {
        step.done = box.checked;
        drawSteps();
        draw();
      });
      return box;
    }),
  );
  drawSteps();
  drawNotes();
  drawer.querySelector('form').reset();
  drawer.show();
}
for (const name of ['state', 'who', 'due'])
  field(name).addEventListener('change', (event) => {
    // An empty or wrong date changes nothing.
    if (!event.target.value) return;
    current[name] = event.target.value;
    draw();
  });
drawer.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = new FormData(event.target).get('text');
  current.notes.push({ who: 'Maya Chen', text });
  event.target.reset();
  drawNotes();
});
drawer.querySelector('[slot="footer"]').addEventListener('click', () => {
  const at = tasks.indexOf(current);
  const [gone] = tasks.splice(at, 1);
  draw();
  drawer.close();
  toast({ message: `${gone.title} is deleted`, variant: 'success' });
});

// ---- A new one ----
find('.proj-new').addEventListener('click', () => adding.show());
adding.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault();
  // An empty search shows the new card.
  search.value = '';
  who.value = 'all';
  const { title, text, who: name, due } = Object.fromEntries(new FormData(event.target));
  tasks.push({ title, text, who: name, due, state: 'todo', steps: [], notes: [] });
  draw();
  event.target.reset();
  adding.close();
  toast({ message: `${title} is on the board`, variant: 'success' });
});
draw();
