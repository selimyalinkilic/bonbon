// Your own day here, with its time zone: new Date('2027-06-12T09:00:00+02:00').
// The sample is always on a Saturday about a month ahead.
const doors = new Date();
doors.setDate(doors.getDate() + 34 - doors.getDay());
doors.setHours(9, 0, 0, 0);

const people = [
  {
    name: 'Ada Park',
    picture: '/demo/person-2.svg',
    what: 'Roaster',
    text: 'Ada roasts for twelve offices and one lighthouse. She throws away more than she sells.',
  },
  {
    name: 'Leo Novak',
    picture: '/demo/person-3.svg',
    what: 'Illustrator',
    text: 'Leo draws the labels of half the bags in your cupboard and drinks only tea.',
  },
  {
    name: 'Maya Chen',
    picture: '/demo/person-1.svg',
    what: 'Barista',
    text: 'Maya has made the same cup every morning for nine years. It gets better.',
  },
  {
    name: 'Omar Haddad',
    picture: '/demo/person-4.svg',
    what: 'Farmer',
    text: 'Omar grows coffee on a slope where no tractor goes, and talks to the trees.',
  },
];
const talks = [
  { at: '09:30', title: 'The first cup, together', who: 'Maya Chen', where: 'Garden' },
  { at: '10:15', title: 'Why we roast less', who: 'Ada Park', where: 'Boat house' },
  { at: '11:00', title: 'Tasting for beginners', who: 'Maya Chen', where: 'Garden' },
  { at: '12:00', title: 'A year on the slope', who: 'Omar Haddad', where: 'Boat house' },
  { at: '13:00', title: 'Lunch and a swim', where: 'Garden' },
  { at: '14:30', title: 'Draw your own label', who: 'Leo Novak', where: 'Garden' },
  { at: '15:30', title: 'Bad coffee, a love story', who: 'Leo Novak', where: 'Boat house' },
  { at: '16:30', title: 'Questions, answers, cake', who: 'Ada Park', where: 'Boat house' },
];
const prices = { day: 24, breakfast: 36, friend: 48 };
const mine = new Set();

const fest = document.querySelector('.fest');
const find = (selector) => fest.querySelector(selector);
const make = (tag, text, properties) =>
  Object.assign(document.createElement(tag), { textContent: text, ...properties });
const filter = find('.fest-head bb-segmented');
const person = find('.fest-person');
const order = find('.fest-order form');
const bought = find('.fest-done');

const date = doors.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
find('.fest-day').textContent = `${date}, from nine to five`;
find('bb-countdown').until = doors.toISOString();

const drawProgramme = () => {
  const found = talks.filter(
    (talk) =>
      filter.value === 'all' ||
      filter.value === talk.where ||
      (filter.value === 'mine' && mine.has(talk)),
  );
  find('.fest-programme').replaceChildren(
    ...found.map((talk) => {
      const { at, title, who, where } = talk;
      const item = document.createElement('li');
      const text = document.createElement('div');
      text.append(make('h3', title), make('p', who ?? 'Everybody'));
      const heart = make('bb-button', '', { variant: 'ghost', size: 'sm' });
      heart.append(make('bb-icon', '', { name: 'heart', size: 'sm' }));
      heart.setAttribute('aria-label', `Put ${title} into my day`);
      const show = () => {
        heart.pressed = mine.has(talk);
        item.toggleAttribute('data-mine', mine.has(talk));
      };
      heart.addEventListener('click', () => {
        if (!mine.delete(talk)) mine.add(talk);
        show();
        if (filter.value !== 'mine') return;
        drawProgramme();
        // The row is gone: the focus goes to the choice above.
        filter.querySelector('[value="mine"]').focus();
      });
      show();
      item.append(
        make('time', at, { dateTime: at }),
        text,
        make('bb-badge', where, { size: 'sm', variant: where === 'Garden' ? 'success' : 'info' }),
        heart,
      );
      return item;
    }),
  );
  find('.fest-found').textContent = `${found.length} of ${talks.length} entries`;
  find('#programme bb-empty-state').hidden = found.length > 0;
};
filter.addEventListener('change', drawProgramme);
drawProgramme();

find('.fest-people').append(
  ...people.map(({ name, picture, what, text }) => {
    const item = document.createElement('li');
    const card = document.createElement('bb-card');
    const image = Object.assign(new Image(160, 160), { src: picture, alt: '', slot: 'media' });
    const more = make('bb-button', 'More', { size: 'sm', variant: 'ghost', slot: 'footer' });
    more.setAttribute('aria-label', `More about ${name}`);
    more.addEventListener('click', () => {
      person.querySelector('h2').textContent = name;
      Object.assign(person.querySelector('bb-avatar'), { name, src: picture });
      person.querySelector('p').textContent = text;
      person
        .querySelector('ul')
        .replaceChildren(
          ...talks
            .filter((talk) => talk.who === name)
            .map(({ at, title, where }) => make('li', `${at}, ${title} (${where})`)),
        );
      person.show();
    });
    card.append(image, make('h3', name, { slot: 'heading' }), make('p', what), more);
    item.append(card);
    return item;
  }),
);

// Not for every change of the form: a new text under the pointer would swallow the click.
order.querySelector('bb-radio-group').addEventListener('change', () => {
  order.querySelector('bb-button').textContent = `Pay $${prices[new FormData(order).get('kind')]}`;
});
order.addEventListener('submit', (event) => {
  event.preventDefault();
  // Let your payment provider do its work here; the number of the ticket comes from your server.
  const { kind, name } = Object.fromEntries(new FormData(order));
  const number = `SM-${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 6)}`;
  const code = number.toUpperCase();
  const [when, , , owner] = bought.querySelectorAll('.ticket dd');
  when.textContent = date;
  owner.textContent = name;
  bought.querySelector('.ticket bb-badge').textContent = {
    day: 'One day',
    breakfast: 'With breakfast',
    friend: 'For two',
  }[kind];
  bought.querySelector('bb-qr-code').value = `https://example.com/ticket/${code}`;
  bought.querySelector('.ticket code').textContent = code;
  find('.fest-order').hidden = true;
  bought.hidden = false;
  bought.focus({ preventScroll: true });
  find('#tickets').scrollIntoView();
  bought.querySelector('bb-celebrate').celebrate();
});
bought.querySelector(':scope > bb-button').addEventListener('click', () => {
  order.reset();
  order.querySelector('bb-button').textContent = `Pay $${prices.day}`;
  bought.hidden = true;
  find('.fest-order').hidden = false;
  order.querySelector('bb-input').focus();
});
