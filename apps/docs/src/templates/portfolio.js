import '@bonbon-ui/lightbox';

// The pictures in their order; width and height keep their place while they load.
const works = [
  {
    id: 'sun',
    kind: 'posters',
    title: 'Swim before work',
    year: 2026,
    size: [640, 800],
    alt: 'A red sun over three rows of waves',
  },
  {
    id: 'cat',
    kind: 'books',
    title: 'The cat who stayed up',
    year: 2025,
    size: [640, 640],
    alt: 'A black cat with yellow eyes in front of the moon',
  },
  {
    id: 'city',
    kind: 'walls',
    title: 'Lights on, floor five',
    year: 2025,
    size: [800, 560],
    alt: 'Six colorful houses at night, many windows are lit',
  },
  {
    id: 'plant',
    kind: 'posters',
    title: 'Please water',
    year: 2024,
    size: [640, 800],
    alt: 'A plant with six leaves in a pink pot',
  },
  {
    id: 'fish',
    kind: 'walls',
    title: 'Harbour fish',
    year: 2024,
    size: [800, 560],
    alt: 'A large red fish above dark waves',
  },
  {
    id: 'moon',
    kind: 'books',
    title: 'Gone fishing, up there',
    year: 2023,
    size: [640, 640],
    alt: 'A person with a fishing rod in front of a full moon',
  },
  {
    id: 'bird',
    kind: 'books',
    title: 'A bird moves in',
    year: 2023,
    size: [640, 800],
    alt: 'A round blue bird on a branch',
  },
  {
    id: 'fruit',
    kind: 'posters',
    title: 'Market on Saturday',
    year: 2022,
    size: [800, 560],
    alt: 'An apple, a lemon and grapes on a table',
  },
];
const folio = document.querySelector('.folio');
const find = (selector) => folio.querySelector(selector);
const kinds = find('.folio-head bb-segmented');
const form = find('.folio-contact form');
const sent = find('.folio-sent');

const drawWork = () => {
  const found = works.filter(({ kind }) => kinds.value === 'all' || kind === kinds.value);
  find('.folio-work').replaceChildren(
    ...found.map(({ id, title, year, size, alt }) => {
      const link = document.createElement('a');
      link.href = `/demo/work-${id}.svg`;
      link.dataset.caption = `${title}, ${year}`;
      const [width, height] = size;
      const image = Object.assign(new Image(width, height), { src: link.href, alt });
      const line = document.createElement('span');
      const when = document.createElement('small');
      when.textContent = year;
      line.append(title, when);
      link.append(image, line);
      return link;
    }),
  );
  find('.folio-found').textContent = `${found.length} pictures. Press one to see it large.`;
};
kinds.addEventListener('change', drawWork);
drawWork();

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Send new FormData(form) to your server here.
  const { name, email } = Object.fromEntries(new FormData(form));
  sent.querySelector('span').textContent = `${name}, I will write to ${email}.`;
  form.hidden = true;
  sent.hidden = false;
  sent.focus();
  sent.querySelector('bb-celebrate').celebrate();
});
sent.querySelector('bb-button').addEventListener('click', () => {
  form.reset();
  sent.hidden = true;
  form.hidden = false;
  form.querySelector('bb-input').focus();
});
