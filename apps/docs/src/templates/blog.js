// The stories: load them from your own server, or make a page of its own for each.
const stories = [
  {
    id: 'trail',
    topic: 'walks',
    title: 'Nine days on foot, and not one of them fast',
    lead: 'From the last train station to the lake, with too many socks and one good map.',
    date: '12 December 2026',
    minutes: 6,
    likes: 48,
    text: [
      [
        'The first hill',
        'It starts behind the station, and it does not ask if you are ready. After an hour I had taken off the coat, the scarf and the idea that I am fit.',
        'A woman with two sticks and a small dog went past me twice. I never found out how.',
      ],
      [
        'What was in the bag',
        'Five pairs of socks, which is three too many. A pot, a spoon, a book I did not open. The map was the best of it: it never ran out of battery, and it folds into a hat.',
        '> Pack for the weather you have, not for the one you fear.',
      ],
      [
        'The long middle',
        'Nobody writes about the fourth day. Nothing happens on it. You walk, you eat an apple, you walk. By the evening I noticed that I had not thought about one letter in my inbox.',
      ],
      [
        'The lake',
        'You hear it before you see it. I sat on a stone, put my feet into the water and stayed until it was dark. Then I ate the last apple and looked for a bed.',
      ],
    ],
  },
  {
    id: 'train',
    topic: 'trains',
    title: 'In praise of the train that stops everywhere',
    lead: 'The fast one takes two hours. The slow one takes five, and you see all of it.',
    date: '28 November 2026',
    minutes: 4,
    likes: 31,
    text: [
      [
        'Twenty-three stops',
        'I counted them. At some nobody gets on and nobody gets off, and the doors open anyway, out of politeness.',
      ],
      [
        'Who takes it',
        'Pupils until eight, then nobody, then people with plants. A man carried a whole lemon tree and gave it the window seat.',
        '> A slow train is a waiting room with a better view.',
      ],
      [
        'How to do it',
        'Sit on the left. Bring something to eat that does not crumble. Buy the ticket at the counter, because the person there knows where it is worth to get off.',
      ],
    ],
  },
  {
    id: 'soup',
    topic: 'food',
    title: 'The soup that saved a Tuesday',
    lead: 'Pumpkin, an onion and what was left in the cupboard of a hut.',
    date: '15 November 2026',
    minutes: 3,
    likes: 77,
    text: [
      [
        'What there was',
        'Half a pumpkin, one onion, a handful of beans and salt. The hut had a stove and a pot that was older than me.',
      ],
      [
        'How it goes',
        'Onion first, slowly, until it smells of Sunday. Then the pumpkin in small pieces, water up to the edge, and forty minutes of doing nothing. The beans come last.',
        '> Hungry people do not need a recipe. They need a pot.',
      ],
      ['With it', 'Bread from the day before, toasted on the stove. It burns quickly. Stay there.'],
    ],
  },
  {
    id: 'hut',
    topic: 'walks',
    title: 'A night in the hut above the snow',
    lead: 'No light, no signal, one very loud owl.',
    date: '2 November 2026',
    minutes: 5,
    likes: 52,
    text: [
      [
        'Getting there',
        'The path ends an hour before the hut does. From there on you follow the poles, and when you do not see the next one, you wait.',
      ],
      [
        'The evening',
        'Four of us, one candle, a game of cards with nine cards missing. We made up rules for that.',
        '> The dark is not empty. It is only quiet.',
      ],
      [
        'The morning',
        'I opened the door and the valley was gone. There was a sea of clouds, and we were an island with a chimney.',
      ],
    ],
  },
  {
    id: 'map',
    topic: 'walks',
    title: 'How to read a map without an argument',
    lead: 'Two people, one sheet of paper and the question where we are.',
    date: '19 October 2026',
    minutes: 4,
    likes: 23,
    text: [
      [
        'Turn it',
        'Turn the map until it looks the way you look. Yes, the words are upside down then. You do not walk on words.',
      ],
      [
        'Look for three things',
        'A river, a church, a bend in the road. One of them can lie. Three of them do not.',
        '> You are never lost. You are early somewhere else.',
      ],
      [
        'Who holds it',
        'Take turns, one hour each. Whoever does not hold it carries the water and says nothing.',
      ],
    ],
  },
  {
    id: 'boots',
    topic: 'walks',
    title: 'New boots and other bad ideas',
    lead: 'What I learned from eleven blisters.',
    date: '4 October 2026',
    minutes: 3,
    likes: 64,
    text: [
      ['The mistake', 'I bought them on Friday and left on Saturday. By noon I walked in socks.'],
      [
        'The better way',
        'Wear them at home for two weeks. Cook in them. Take out the rubbish in them. When you forget them, they are ready.',
        '> A good boot is one you do not write about.',
      ],
      [
        'First help',
        'Dry socks, a plaster before it hurts and a cake at the next café. The cake is not optional.',
      ],
    ],
  },
];
const topics = { walks: 'Walks', trains: 'Trains', food: 'Food' };
const comments = [
  {
    name: 'Maya Chen',
    text: 'I took the same way in spring. The dog still walks there.',
    time: '2 days ago',
  },
  {
    name: 'Leo Novak',
    text: 'Three pairs of socks are enough. I have tried it.',
    time: 'Yesterday',
  },
];
const blog = document.querySelector('.blog');
const find = (selector) => blog.querySelector(selector);
const tools = find('.blog-tools');
const list = find('[data-view="list"]');
const page = find('[data-view="story"]');
const bar = find('.blog-read');
const like = find('.blog-like');
const liked = new Set();
let open;

const picture = ({ id }) => `/demo/blog-${id}.svg`;
const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

const cards = (some) =>
  some.map((story) => {
    const card = document.getElementById('blog-card').content.firstElementChild.cloneNode(true);
    card.querySelector('img').src = picture(story);
    card.querySelector('bb-badge').textContent = topics[story.topic];
    card.querySelector('a').textContent = story.title;
    card.querySelector('a').href = `#story-${story.id}`;
    card.querySelector('a').dataset.story = story.id;
    card.querySelector('p').textContent = story.lead;
    card.querySelector('.blog-when').textContent = `${story.date}, ${story.minutes} minutes`;
    return card;
  });

const drawList = () => {
  const topic = tools.querySelector('bb-segmented').value;
  const word = tools.querySelector('bb-input').value.trim().toLowerCase();
  const found = stories.filter(
    (story) =>
      (topic === 'all' || story.topic === topic) &&
      `${story.title} ${story.lead}`.toLowerCase().includes(word),
  );
  list.querySelector('.blog-list').replaceChildren(...cards(found));
  find('.blog-found').textContent = found.length === 1 ? '1 story' : `${found.length} stories`;
  find('.blog-none').hidden = found.length > 0;
};

const drawComments = () =>
  find('.blog-said').replaceChildren(
    ...comments.map(({ name, text, time }) =>
      Object.assign(document.createElement('bb-chat-bubble'), { name, time, textContent: text }),
    ),
  );

const drawLike = () => {
  like.pressed = liked.has(open.id);
  like.querySelector('span').textContent = `${open.likes + (like.pressed ? 1 : 0)} likes`;
};

const show = (view) => {
  list.hidden = view !== list;
  page.hidden = view !== page;
  bar.hidden = view !== page;
};
const toTop = () => scrollTo({ top: 0, behavior: 'instant' });

const read = (id) => {
  open = stories.find((story) => story.id === id);
  page.querySelector('.blog-topic').textContent = topics[open.topic];
  page.querySelector('h1').textContent = open.title;
  page.querySelector('.blog-lead').textContent = open.lead;
  page.querySelector('.blog-by .blog-when').textContent =
    `Omar Haddad, ${open.date}, ${open.minutes} minutes`;
  page.querySelector('.blog-picture').src = picture(open);

  const parts = open.text.map(([title, ...lines], i) => {
    const heading = make('h2', title);
    heading.id = `part-${i + 1}`;
    return [
      heading,
      ...lines.map((line) =>
        line.startsWith('> ') ? make('blockquote', line.slice(2)) : make('p', line),
      ),
    ];
  });
  page.querySelector('.blog-text').replaceChildren(...parts.flat());
  // A new list of contents for every story.
  const spy = page.querySelector('bb-scrollspy');
  const fresh = spy.cloneNode();
  fresh.append(
    ...parts.map(([heading]) =>
      Object.assign(make('a', heading.textContent), { href: `#${heading.id}` }),
    ),
  );
  spy.replaceWith(fresh);

  const others = stories.filter((story) => story !== open);
  others.sort((a, b) => (b.topic === open.topic) - (a.topic === open.topic));
  page.querySelector('.blog-list').replaceChildren(...cards(others.slice(0, 3)));
  drawLike();
  show(page);
  toTop();
  page.querySelector('h1').focus({ preventScroll: true });
};

tools.addEventListener('input', drawList);
tools.addEventListener('change', drawList);
tools.addEventListener('bb-clear', drawList);
tools.addEventListener('submit', (event) => event.preventDefault());
find('.blog-none bb-button').addEventListener('click', () => {
  tools.reset();
  drawList();
});

blog.addEventListener('click', (event) => {
  const story = event.target.closest('[data-story]');
  if (story) {
    event.preventDefault();
    read(story.dataset.story);
    return;
  }
  // The links of the bar and of the footer lead to the first page.
  const link = event.target.closest('a[href^="#"]');
  const place = link && list.querySelector(`[id="${link.getAttribute('href').slice(1)}"]`);
  if (!place || page.hidden) return;
  event.preventDefault();
  show(list);
  place.scrollIntoView({ behavior: 'instant' });
  list.querySelector('h1').focus({ preventScroll: true });
});

like.addEventListener('click', () => {
  if (!liked.delete(open.id)) liked.add(open.id);
  drawLike();
});

find('.blog-comments form').addEventListener('submit', (event) => {
  event.preventDefault();
  // Send the comment to your server here.
  const { name, text } = Object.fromEntries(new FormData(event.target));
  comments.push({ name, text, time: 'Just now' });
  drawComments();
  event.target.reset();
});

find('.blog-letter form').addEventListener('submit', (event) => {
  event.preventDefault();
  // Send the address to your newsletter service here.
  const email = new FormData(event.target).get('email');
  find('.blog-letter [role="status"]').textContent = `Thank you. The next letter goes to ${email}.`;
  event.target.reset();
});

// The bar at the top: how much of the text has passed.
addEventListener(
  'scroll',
  () => {
    if (page.hidden) return;
    const { top, height } = page.querySelector('.blog-columns').getBoundingClientRect();
    const passed = (innerHeight - top) / height;
    bar.value = Math.round(Math.min(1, Math.max(0, passed)) * 100);
  },
  { passive: true },
);

drawComments();
drawList();
