import type { ElementRef } from '@angular/core';
import {
  Component,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  BbAvatar,
  BbBadge,
  BbButton,
  BbCard,
  BbChatBubble,
  BbEmptyState,
  BbFooter,
  BbFooterGroup,
  BbIcon,
  BbInput,
  BbNavbar,
  BbProgress,
  BbScrollspy,
  BbSegment,
  BbSegmented,
  BbTextarea,
} from '@bonbon-ui/angular';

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
const picture = ({ id }: Story) => `/demo/blog-${id}.svg`;

@Component({
  selector: 'app-blog',
  host: { '(window:scroll)': 'measure()' },
  imports: [
    BbAvatar,
    BbBadge,
    BbButton,
    BbCard,
    BbChatBubble,
    BbEmptyState,
    BbFooter,
    BbFooterGroup,
    BbIcon,
    BbInput,
    BbNavbar,
    BbProgress,
    BbScrollspy,
    BbSegment,
    BbSegmented,
    BbTextarea,
  ],
  template: `
    <div class="blog" (click)="back($event)">
      <bb-progress
        class="blog-read"
        aria-label="How much you have read"
        [value]="passed()"
        [hidden]="!open()"
      />
      <header class="blog-top">
        <bb-navbar [sticky]="true" label="Main">
          <a slot="brand" class="blog-brand" href="#stories">Slow Miles</a>
          <a href="#stories">Stories</a>
          <a href="#about">About</a>
          <a href="#letter">Letter</a>
          <bb-button slot="end" size="sm" href="#letter">Subscribe</bb-button>
        </bb-navbar>
      </header>

      <main #list data-view="list" [hidden]="!!open()">
        <div class="blog-first">
          <img src="/demo/blog-trail.svg" alt="" width="960" height="600" />
          <div>
            <bb-badge>Newest story</bb-badge>
            <h1 tabindex="-1">Nine days on foot, and not one of them fast</h1>
            <p>From the last train station to the lake, with too many socks and one good map.</p>
            <bb-button (click)="read(newest)">Read the story</bb-button>
          </div>
        </div>

        <section id="stories" aria-labelledby="blog-stories">
          <h2 id="blog-stories">Stories</h2>
          <form class="blog-tools" role="search" (submit)="$event.preventDefault()">
            <bb-segmented
              [value]="topic()"
              (change)="topic.set($any($event.target).value)"
              name="topic"
              aria-label="Topic"
            >
              <bb-segment value="all">All</bb-segment>
              <bb-segment value="walks">Walks</bb-segment>
              <bb-segment value="trains">Trains</bb-segment>
              <bb-segment value="food">Food</bb-segment>
            </bb-segmented>
            <bb-input
              [value]="words()"
              (input)="words.set($any($event.target).value)"
              name="search"
              type="search"
              aria-label="Search the stories"
              placeholder="Search"
              [clearable]="true"
              (bbClear)="words.set('')"
            />
          </form>
          <p class="blog-found" role="status">
            {{ found().length === 1 ? '1 story' : found().length + ' stories' }}
          </p>
          <ul class="blog-list">
            @for (story of found(); track story.id) {
              <li>
                <bb-card>
                  <img
                    slot="media"
                    [src]="picture(story)"
                    alt=""
                    width="960"
                    height="600"
                    loading="lazy"
                  />
                  <bb-badge slot="eyebrow" size="sm">{{ topics[story.topic] }}</bb-badge>
                  <h3 slot="heading">
                    <a [href]="'#story-' + story.id" (click)="read(story, $event)">
                      {{ story.title }}
                    </a>
                  </h3>
                  <p>{{ story.lead }}</p>
                  <span slot="footer" class="blog-when">
                    {{ story.date }}, {{ story.minutes }} minutes
                  </span>
                </bb-card>
              </li>
            }
          </ul>
          @if (found().length === 0) {
            <bb-empty-state class="blog-none" [framed]="true">
              <h3 slot="heading">No story about that yet</h3>
              Try another word, or write to me and suggest it.
              <bb-button slot="actions" variant="ghost" (click)="showAll()">
                Show all stories
              </bb-button>
            </bb-empty-state>
          }
        </section>

        <section id="about" class="blog-about" aria-labelledby="blog-about">
          <bb-avatar name="Omar Haddad" src="/demo/person-4.svg" size="lg" />
          <div>
            <h2 id="blog-about">Hello, I am Omar</h2>
            <p>
              I walk, I take the slow train and I write down what I ate. No list of ten things, no
              place you have to see. Just the way there.
            </p>
          </div>
        </section>
        <section id="letter" class="blog-letter" aria-labelledby="blog-letter">
          <h2 id="blog-letter">One letter a month</h2>
          <p>The newest story, one picture and what I had for lunch.</p>
          <form (submit)="subscribe($event)">
            <bb-input
              name="email"
              type="email"
              label="Email"
              autocomplete="email"
              [required]="true"
            />
            <bb-button type="submit">Send it to me</bb-button>
          </form>
          <p role="status">
            {{ email() ? 'Thank you. The next letter goes to ' + email() + '.' : '' }}
          </p>
        </section>
      </main>

      @if (open(); as current) {
        <main data-view="story">
          <a class="blog-back" href="#stories">
            <bb-icon name="arrow-left" size="sm" />
            All stories
          </a>
          <div #columns class="blog-columns">
            <article>
              <header>
                <bb-badge class="blog-topic">{{ topics[current.topic] }}</bb-badge>
                <h1 #title tabindex="-1">{{ current.title }}</h1>
                <p class="blog-lead">{{ current.lead }}</p>
                <div class="blog-by">
                  <bb-avatar name="Omar Haddad" src="/demo/person-4.svg" size="sm" />
                  <span class="blog-when">
                    Omar Haddad, {{ current.date }}, {{ current.minutes }} minutes
                  </span>
                  <bb-button
                    size="sm"
                    variant="ghost"
                    [pressed]="liked().includes(current.id)"
                    (click)="like(current)"
                  >
                    <bb-icon slot="start" name="heart" size="sm" />
                    <span>{{ current.likes + (liked().includes(current.id) ? 1 : 0) }} likes</span>
                  </bb-button>
                </div>
              </header>
              <img class="blog-picture" [src]="picture(current)" alt="" width="960" height="600" />
              <div class="blog-text">
                @for (part of current.text; track part[0]) {
                  <h2 [id]="'part-' + ($index + 1)">{{ part[0] }}</h2>
                  @for (line of part.slice(1); track line) {
                    @if (line.startsWith('> ')) {
                      <blockquote>{{ line.slice(2) }}</blockquote>
                    } @else {
                      <p>{{ line }}</p>
                    }
                  }
                }
              </div>
            </article>
            <aside>
              <h2>In this story</h2>
              <!-- A new list of contents for every story. -->
              @for (one of [current]; track one.id) {
                <bb-scrollspy label="In this story" [offset]="110">
                  @for (part of current.text; track part[0]) {
                    <a [href]="'#part-' + ($index + 1)">{{ part[0] }}</a>
                  }
                </bb-scrollspy>
              }
            </aside>
          </div>

          <section class="blog-comments" aria-labelledby="blog-comments">
            <h2 id="blog-comments">Comments</h2>
            <div class="blog-said" role="log" aria-label="Comments">
              @for (one of comments(); track $index) {
                <bb-chat-bubble [name]="one.name" [time]="one.time">{{ one.text }}</bb-chat-bubble>
              }
            </div>
            <form (submit)="comment($event)">
              <bb-input name="name" label="Your name" autocomplete="name" [required]="true" />
              <bb-textarea
                name="text"
                label="Your comment"
                [rows]="3"
                [maxlength]="300"
                [counter]="true"
                [required]="true"
              />
              <bb-button type="submit">Send the comment</bb-button>
            </form>
          </section>

          <section class="blog-next" aria-labelledby="blog-next">
            <h2 id="blog-next">Read on</h2>
            <ul class="blog-list">
              @for (story of others(); track story.id) {
                <li>
                  <bb-card>
                    <img
                      slot="media"
                      [src]="picture(story)"
                      alt=""
                      width="960"
                      height="600"
                      loading="lazy"
                    />
                    <bb-badge slot="eyebrow" size="sm">{{ topics[story.topic] }}</bb-badge>
                    <h3 slot="heading">
                      <a [href]="'#story-' + story.id" (click)="read(story, $event)">
                        {{ story.title }}
                      </a>
                    </h3>
                    <p>{{ story.lead }}</p>
                    <span slot="footer" class="blog-when">
                      {{ story.date }}, {{ story.minutes }} minutes
                    </span>
                  </bb-card>
                </li>
              }
            </ul>
          </section>
        </main>
      }

      <bb-footer>
        <div slot="brand">
          <strong class="blog-brand">Slow Miles</strong>
          <p>Written on trains, mostly.</p>
        </div>
        <bb-footer-group label="Read">
          <a href="#stories">Stories</a>
          <a href="#about">About</a>
        </bb-footer-group>
        <bb-footer-group label="Follow">
          <a href="#letter">Letter</a>
          <a href="#feed">Feed</a>
        </bb-footer-group>
        <span slot="legal">2026 Slow Miles</span>
      </bb-footer>
    </div>
  `,
})
export class Blog {
  readonly injector = inject(Injector);
  readonly newest = stories[0]!;
  readonly topics = topics;
  readonly picture = picture;

  readonly open = signal<Story | undefined>(undefined);
  readonly topic = signal('all');
  readonly words = signal('');
  readonly liked = signal<string[]>([]);
  readonly comments = signal(comments);
  readonly email = signal('');
  readonly passed = signal(0);
  readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  readonly columns = viewChild<ElementRef<HTMLElement>>('columns');
  readonly title = viewChild<ElementRef<HTMLElement>>('title');

  readonly found = computed(() =>
    stories.filter(
      ({ topic, title, lead }) =>
        (this.topic() === 'all' || this.topic() === topic) &&
        `${title} ${lead}`.toLowerCase().includes(this.words().trim().toLowerCase()),
    ),
  );
  /** What to read next: first those of the same topic. */
  readonly others = computed(() => {
    const open = this.open();
    return stories
      .filter((story) => story !== open)
      .sort((a, b) => Number(b.topic === open?.topic) - Number(a.topic === open?.topic))
      .slice(0, 3);
  });

  showAll() {
    this.topic.set('all');
    this.words.set('');
  }

  async read(story: Story, event?: Event) {
    event?.preventDefault();
    this.open.set(story);
    await this.drawn();
    scrollTo({ top: 0, behavior: 'instant' });
    this.title()?.nativeElement.focus({ preventScroll: true });
  }

  // The links of the bar and of the footer lead to the first page.
  async back(event: Event) {
    const list = this.list().nativeElement;
    const link = (event.target as Element).closest('[href^="#"]');
    const id = link?.getAttribute('href')?.slice(1);
    const place = id && list.querySelector(`[id="${id}"]`);
    if (!place || !this.open()) return;
    event.preventDefault();
    this.open.set(undefined);
    await this.drawn();
    place.scrollIntoView({ behavior: 'instant' });
    list.querySelector('h1')?.focus({ preventScroll: true });
  }

  // The bar at the top: how much of the text has passed.
  measure() {
    const columns = this.columns()?.nativeElement;
    if (!columns) return;
    const { top, height } = columns.getBoundingClientRect();
    this.passed.set(Math.round(Math.min(1, Math.max(0, (innerHeight - top) / height)) * 100));
  }

  like({ id }: Story) {
    this.liked.update((all) => (all.includes(id) ? all.filter((one) => one !== id) : [...all, id]));
  }

  comment(event: Event) {
    event.preventDefault();
    // Send the comment to your server here.
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const [name, text] = [String(data.get('name')), String(data.get('text'))];
    this.comments.update((all) => [...all, { name, text, time: 'Just now' }]);
    form.reset();
  }

  subscribe(event: Event) {
    event.preventDefault();
    // Send the address to your newsletter service here.
    const form = event.target as HTMLFormElement;
    this.email.set(String(new FormData(form).get('email')));
    form.reset();
  }

  /** Waits until the page is drawn again, so that the focus finds its place. */
  private drawn() {
    return new Promise<void>((done) => afterNextRender(done, { injector: this.injector }));
  }
}
