// Load the reviews from your server, the newest first.
const reviews = [
  {
    name: 'Maya Chen',
    picture: '/demo/person-1.svg',
    when: 'Yesterday',
    stars: 5,
    text: 'Tastes like the first day of the holidays. The second bag is on its way.',
  },
  {
    name: 'Omar Haddad',
    picture: '/demo/person-4.svg',
    when: 'Last week',
    stars: 3,
    text: 'Good with milk, a little dark for my filter. The post was fast.',
  },
  {
    name: 'Ada Park',
    picture: '/demo/person-2.svg',
    when: 'In November',
    stars: 4,
    text: 'Our office drinks a kilo a week. Nobody has complained, and somebody always does.',
  },
];
const section = document.querySelector('.reviews');
const order = section.querySelector('bb-segmented');
const dialog = section.querySelector('bb-dialog');
const form = section.querySelector('form');

const draw = () => {
  const sorted = [...reviews];
  if (order.value === 'best') sorted.sort((a, b) => b.stars - a.stars);
  if (order.value === 'worst') sorted.sort((a, b) => a.stars - b.stars);
  section.querySelector('ul').replaceChildren(
    ...sorted.map(({ name, picture, when, stars, text }) => {
      const item = document.createElement('li');
      const who = document.createElement('div');
      who.className = 'reviews-who';
      const avatar = document.createElement('bb-avatar');
      avatar.name = name;
      if (picture) avatar.src = picture;
      const strong = document.createElement('strong');
      strong.textContent = name;
      const small = document.createElement('small');
      small.textContent = when;
      const rating = document.createElement('bb-rating');
      Object.assign(rating, { value: stars, readonly: true, size: 'sm' });
      who.append(avatar, strong, small, rating);
      const words = document.createElement('p');
      words.textContent = text;
      item.append(who, words);
      return item;
    }),
  );
};
order.addEventListener('change', draw);
draw();

section.querySelector('.reviews-sum > bb-button').addEventListener('click', () => dialog.show());
form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Send new FormData(form) to your server here. Most shops read a review before others can.
  const { name, stars, text } = Object.fromEntries(new FormData(form));
  reviews.unshift({ name, stars: Number(stars), text, when: 'Just now' });
  order.value = 'new';
  draw();
  form.reset();
  dialog.close();
});
