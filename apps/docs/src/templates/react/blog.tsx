import {
  Avatar,
  Badge,
  Button,
  Card,
  ChatBubble,
  EmptyState,
  Footer,
  FooterGroup,
  Icon,
  Input,
  Navbar,
  Progress,
  Scrollspy,
  Segment,
  Segmented,
  Textarea,
} from '@bonbon-ui/react';
import type { BbInput } from 'bonbon-ui/input';
import type { BbProgress } from 'bonbon-ui/progress';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { Fragment, useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

interface Story {
  id: string;
  topic: string;
  title: string;
  lead: string;
  date: string;
  minutes: number;
  likes: number;
  /** The parts: a title and its lines. A line with `> ` is a quote. */
  text: string[][];
}

// The stories: load them from your own server, or make a page of its own for each.
const stories: Story[] = [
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
const topics: Record<string, string> = { walks: 'Walks', trains: 'Trains', food: 'Food' };
const said = [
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
const picture = ({ id }: Story) => `/demo/blog-${id}.svg`;
const everything = { topic: 'all', words: '' };

export function Blog() {
  const [open, setOpen] = useState<Story>();
  const [filter, setFilter] = useState(everything);
  const [liked, setLiked] = useState<string[]>([]);
  const [comments, setComments] = useState(said);
  const [email, setEmail] = useState('');
  const list = useRef<HTMLElement>(null);
  const columns = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const bar = useRef<BbProgress>(null);

  // The bar at the top: how much of the text has passed.
  useEffect(() => {
    if (!open) return;
    const measure = () => {
      if (!columns.current || !bar.current) return;
      const { top, height } = columns.current.getBoundingClientRect();
      const passed = (innerHeight - top) / height;
      bar.current.value = Math.round(Math.min(1, Math.max(0, passed)) * 100);
    };
    addEventListener('scroll', measure, { passive: true });
    return () => removeEventListener('scroll', measure);
  }, [open]);

  const read = (story: Story) => {
    // Drawn at once, so that the focus finds its place.
    flushSync(() => setOpen(story));
    scrollTo({ top: 0, behavior: 'instant' });
    title.current?.focus({ preventScroll: true });
  };
  // The links of the bar and of the footer lead to the first page.
  const back = (event: MouseEvent) => {
    const link = (event.target as Element).closest('a[href^="#"]');
    const id = link?.getAttribute('href')?.slice(1);
    const place = id && list.current?.querySelector(`[id="${id}"]`);
    if (!place || !open) return;
    event.preventDefault();
    flushSync(() => setOpen(undefined));
    place.scrollIntoView({ behavior: 'instant' });
    list.current?.querySelector('h1')?.focus({ preventScroll: true });
  };

  const found = stories.filter(
    ({ topic, title, lead }) =>
      (filter.topic === 'all' || filter.topic === topic) &&
      `${title} ${lead}`.toLowerCase().includes(filter.words.trim().toLowerCase()),
  );
  const cards = (some: Story[]) => (
    <ul className="blog-list">
      {some.map((story) => (
        <li key={story.id}>
          <Card>
            <img slot="media" src={picture(story)} alt="" width="960" height="600" loading="lazy" />
            <Badge slot="eyebrow" size="sm">
              {topics[story.topic]}
            </Badge>
            <h3 slot="heading">
              <a
                href={`#story-${story.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  read(story);
                }}
              >
                {story.title}
              </a>
            </h3>
            <p>{story.lead}</p>
            <span slot="footer" className="blog-when">
              {`${story.date}, ${story.minutes} minutes`}
            </span>
          </Card>
        </li>
      ))}
    </ul>
  );

  const like = (story: Story) =>
    setLiked((all) =>
      all.includes(story.id) ? all.filter((id) => id !== story.id) : [...all, story.id],
    );
  const comment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the comment to your server here.
    const data = new FormData(event.currentTarget);
    const [name, text] = [String(data.get('name')), String(data.get('text'))];
    setComments((all) => [...all, { name, text, time: 'Just now' }]);
    event.currentTarget.reset();
  };
  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the address to your newsletter service here.
    setEmail(String(new FormData(event.currentTarget).get('email')));
    event.currentTarget.reset();
  };

  const story = (open: Story) => {
    const others = stories.filter((one) => one !== open);
    others.sort((a, b) => Number(b.topic === open.topic) - Number(a.topic === open.topic));
    const isLiked = liked.includes(open.id);
    return (
      <main data-view="story">
        <a className="blog-back" href="#stories">
          <Icon name="arrow-left" size="sm" />
          All stories
        </a>
        <div className="blog-columns" ref={columns}>
          <article>
            <header>
              <Badge className="blog-topic">{topics[open.topic]}</Badge>
              <h1 ref={title} tabIndex={-1}>
                {open.title}
              </h1>
              <p className="blog-lead">{open.lead}</p>
              <div className="blog-by">
                <Avatar name="Omar Haddad" src="/demo/person-4.svg" size="sm" />
                <span className="blog-when">
                  {`Omar Haddad, ${open.date}, ${open.minutes} minutes`}
                </span>
                <Button size="sm" variant="ghost" pressed={isLiked} onClick={() => like(open)}>
                  <Icon slot="start" name="heart" size="sm" />
                  <span>{open.likes + (isLiked ? 1 : 0)} likes</span>
                </Button>
              </div>
            </header>
            <img className="blog-picture" src={picture(open)} alt="" width="960" height="600" />
            <div className="blog-text">
              {open.text.map(([heading, ...lines], i) => (
                <Fragment key={heading}>
                  <h2 id={`part-${i + 1}`}>{heading}</h2>
                  {lines.map((line) =>
                    line.startsWith('> ') ? (
                      <blockquote key={line}>{line.slice(2)}</blockquote>
                    ) : (
                      <p key={line}>{line}</p>
                    ),
                  )}
                </Fragment>
              ))}
            </div>
          </article>
          <aside>
            <h2>In this story</h2>
            {/* A new list of contents for every story. */}
            <Scrollspy key={open.id} label="In this story" offset={110}>
              {open.text.map(([heading], i) => (
                <a key={heading} href={`#part-${i + 1}`}>
                  {heading}
                </a>
              ))}
            </Scrollspy>
          </aside>
        </div>

        <section className="blog-comments" aria-labelledby="blog-comments">
          <h2 id="blog-comments">Comments</h2>
          <div className="blog-said" role="log" aria-label="Comments">
            {comments.map(({ name, text, time }, i) => (
              <ChatBubble key={i} name={name} time={time}>
                {text}
              </ChatBubble>
            ))}
          </div>
          <form onSubmit={comment}>
            <Input name="name" label="Your name" autocomplete="name" required />
            <Textarea name="text" label="Your comment" rows={3} maxlength={300} counter required />
            <Button type="submit">Send the comment</Button>
          </form>
        </section>

        <section className="blog-next" aria-labelledby="blog-next">
          <h2 id="blog-next">Read on</h2>
          {cards(others.slice(0, 3))}
        </section>
      </main>
    );
  };

  return (
    <div className="blog" onClick={back}>
      <Progress
        ref={bar}
        className="blog-read"
        aria-label="How much you have read"
        value={0}
        hidden={!open}
      />
      <header className="blog-top">
        <Navbar sticky label="Main">
          <a slot="brand" className="blog-brand" href="#stories">
            Slow Miles
          </a>
          <a href="#stories">Stories</a>
          <a href="#about">About</a>
          <a href="#letter">Letter</a>
          <Button slot="end" size="sm" href="#letter">
            Subscribe
          </Button>
        </Navbar>
      </header>

      <main ref={list} data-view="list" hidden={open !== undefined}>
        <div className="blog-first">
          <img src="/demo/blog-trail.svg" alt="" width="960" height="600" />
          <div>
            <Badge>Newest story</Badge>
            <h1 tabIndex={-1}>Nine days on foot, and not one of them fast</h1>
            <p>From the last train station to the lake, with too many socks and one good map.</p>
            <Button onClick={() => read(stories[0]!)}>Read the story</Button>
          </div>
        </div>

        <section id="stories" aria-labelledby="blog-stories">
          <h2 id="blog-stories">Stories</h2>
          <form className="blog-tools" role="search" onSubmit={(event) => event.preventDefault()}>
            <Segmented
              name="topic"
              value={filter.topic}
              aria-label="Topic"
              onChange={(event) => {
                const topic = (event.target as BbSegmented).value;
                setFilter((all) => ({ ...all, topic }));
              }}
            >
              <Segment value="all">All</Segment>
              <Segment value="walks">Walks</Segment>
              <Segment value="trains">Trains</Segment>
              <Segment value="food">Food</Segment>
            </Segmented>
            <Input
              name="search"
              type="search"
              aria-label="Search the stories"
              placeholder="Search"
              clearable
              value={filter.words}
              onInput={(event) => {
                const words = (event.target as BbInput).value;
                setFilter((all) => ({ ...all, words }));
              }}
              onClear={() => setFilter((all) => ({ ...all, words: '' }))}
            />
          </form>
          <p className="blog-found" role="status">
            {found.length === 1 ? '1 story' : `${found.length} stories`}
          </p>
          {cards(found)}
          {found.length === 0 && (
            <EmptyState className="blog-none" framed>
              <h3 slot="heading">No story about that yet</h3>
              Try another word, or write to me and suggest it.
              <Button slot="actions" variant="ghost" onClick={() => setFilter(everything)}>
                Show all stories
              </Button>
            </EmptyState>
          )}
        </section>

        <section className="blog-about" id="about" aria-labelledby="blog-about">
          <Avatar name="Omar Haddad" src="/demo/person-4.svg" size="lg" />
          <div>
            <h2 id="blog-about">Hello, I am Omar</h2>
            <p>
              I walk, I take the slow train and I write down what I ate. No list of ten things, no
              place you have to see. Just the way there.
            </p>
          </div>
        </section>
        <section className="blog-letter" id="letter" aria-labelledby="blog-letter">
          <h2 id="blog-letter">One letter a month</h2>
          <p>The newest story, one picture and what I had for lunch.</p>
          <form onSubmit={subscribe}>
            <Input name="email" type="email" label="Email" autocomplete="email" required />
            <Button type="submit">Send it to me</Button>
          </form>
          <p role="status">{email && `Thank you. The next letter goes to ${email}.`}</p>
        </section>
      </main>

      {open && story(open)}

      <Footer>
        <div slot="brand">
          <strong className="blog-brand">Slow Miles</strong>
          <p>Written on trains, mostly.</p>
        </div>
        <FooterGroup label="Read">
          <a href="#stories">Stories</a>
          <a href="#about">About</a>
        </FooterGroup>
        <FooterGroup label="Follow">
          <a href="#letter">Letter</a>
          <a href="#feed">Feed</a>
        </FooterGroup>
        <span slot="legal">2026 Slow Miles</span>
      </Footer>
    </div>
  );
}
