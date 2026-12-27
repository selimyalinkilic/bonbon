import '@bonbon-ui/lightbox';

// The menu. `green` is without meat and fish.
const plates = {
  start: [
    { name: 'Bread from the oven', text: 'Salted butter, burnt lemon', price: 5, green: true },
    { name: 'Garden leaves', text: 'Radish, young cheese, honey', price: 9, green: true },
    { name: 'Smoked mussels', text: 'Cream, dill, a lot of bread', price: 12 },
    { name: 'Tomatoes, three ways', text: 'Raw, dried and as cold soup', price: 10, green: true },
  ],
  main: [
    { name: 'Sea bream', text: 'Whole, with lemon and thyme', price: 26, tag: 'From the fire' },
    { name: 'Pasta of the day', text: 'Tomato, basil, old cheese', price: 17, green: true },
    { name: 'Chicken under a brick', text: 'Potatoes, green sauce', price: 21 },
    { name: 'Cabbage, black outside', text: 'Hazelnut, miso, apple', price: 18, green: true },
  ],
  sweet: [
    { name: 'Lemon tart', text: 'The reason for our name', price: 8, green: true, tag: 'Always' },
    { name: 'Rice pudding', text: 'Cherries, salt, toasted almond', price: 7, green: true },
    { name: 'Two cheeses', text: 'With fig and dark bread', price: 11, green: true },
  ],
  drinks: [
    { name: 'White from next door', text: 'Dry, a glass', price: 7, green: true },
    { name: 'Red for the fish', text: 'Light and cold, a glass', price: 8, green: true },
    { name: 'Lemonade', text: 'With salt, like at the beach', price: 4, green: true },
    { name: 'Filter coffee', text: 'Roasted by Bean & Cup', price: 4, green: true },
  ],
};
// From Sunday to Saturday, the hours in which the kitchen cooks.
const hours = [
  { day: 'Sunday', from: 17, to: 21 },
  { day: 'Monday' },
  { day: 'Tuesday', from: 17, to: 22 },
  { day: 'Wednesday', from: 17, to: 22 },
  { day: 'Thursday', from: 17, to: 22 },
  { day: 'Friday', from: 17, to: 23 },
  { day: 'Saturday', from: 17, to: 23 },
];
const resto = document.querySelector('.resto');
const green = resto.querySelector('.resto-head bb-switch');
const make = (tag, text, properties) =>
  Object.assign(document.createElement(tag), { textContent: text, ...properties });

const drawMenu = () => {
  for (const [part, all] of Object.entries(plates))
    resto.querySelector(`bb-tab-panel[value="${part}"] ul`).replaceChildren(
      ...all
        .filter((plate) => plate.green || !green.checked)
        .map(({ name, text, price, tag }) => {
          const item = document.createElement('li');
          item.append(make('h3', name), make('strong', `$${price}`), make('p', text));
          if (tag) item.append(make('bb-badge', tag, { size: 'sm' }));
          return item;
        }),
    );
};
green.addEventListener('change', drawMenu);
drawMenu();

const now = new Date();
const today = hours[now.getDay()];
const clock = (hour) => `${hour}:00`;
resto.querySelector('.resto-find tbody').replaceChildren(
  // The week begins on Monday.
  ...[...hours.slice(1), hours[0]].map((one) => {
    const row = document.createElement('tr');
    row.toggleAttribute('data-today', one === today);
    row.append(
      make('th', one === today ? `${one.day}, today` : one.day, { scope: 'row' }),
      make('td', one.from ? `${clock(one.from)} to ${clock(one.to)}` : 'Closed'),
    );
    return row;
  }),
);
const sign = resto.querySelector('.resto-now');
const open = today.from && now.getHours() < today.to;
sign.variant = open ? 'success' : 'neutral';
sign.textContent = !open
  ? 'Closed now, see you tomorrow'
  : now.getHours() < today.from
    ? `Opens today at ${clock(today.from)}`
    : `Open until ${clock(today.to)}`;
// Nobody is there on Mondays.
if (!open && hours[(now.getDay() + 1) % 7].from === undefined)
  sign.textContent = 'Closed now, see you on Tuesday';

// The Thursday menu fills the form in: the next Thursday at seven.
resto.querySelector('.resto-set bb-button').addEventListener('click', () => {
  const thursday = new Date();
  thursday.setDate(thursday.getDate() + ((11 - thursday.getDay()) % 7 || 7));
  resto.querySelector('.booking bb-date-picker').value = thursday.toLocaleDateString('sv');
  resto.querySelector('.booking bb-time-picker').value = '19:00';
  resto.querySelector('.booking bb-textarea').value = 'Four plates, no choice';
  resto.querySelector('#book').scrollIntoView();
  resto.querySelector('.booking bb-input').focus({ preventScroll: true });
});
