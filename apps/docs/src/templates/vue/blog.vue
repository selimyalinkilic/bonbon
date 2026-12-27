<script setup lang="ts">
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
} from '@bonbon-ui/vue';
import { computed, nextTick, ref, shallowRef, useTemplateRef, watch } from 'vue';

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
const comments = ref([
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
]);
const picture = ({ id }: Story) => `/demo/blog-${id}.svg`;

const open = shallowRef<Story>();
const topic = ref('all');
const words = ref('');
const liked = ref<string[]>([]);
const email = ref('');
const passed = ref(0);
const list = useTemplateRef<HTMLElement>('list');
const columns = useTemplateRef<HTMLElement>('columns');
const title = useTemplateRef<HTMLElement>('title');

const found = computed(() =>
  stories.filter(
    (story) =>
      (topic.value === 'all' || topic.value === story.topic) &&
      `${story.title} ${story.lead}`.toLowerCase().includes(words.value.trim().toLowerCase()),
  ),
);
/** What to read next: first those of the same topic. */
const others = computed(() =>
  stories
    .filter((story) => story !== open.value)
    .sort((a, b) => Number(b.topic === open.value?.topic) - Number(a.topic === open.value?.topic))
    .slice(0, 3),
);
const showAll = () => {
  topic.value = 'all';
  words.value = '';
};

const read = async (story: Story) => {
  open.value = story;
  await nextTick();
  scrollTo({ top: 0, behavior: 'instant' });
  title.value?.focus({ preventScroll: true });
};
// The links of the bar and of the footer lead to the first page.
const back = async (event: MouseEvent) => {
  const link = (event.target as Element).closest('a[href^="#"]');
  const id = link?.getAttribute('href')?.slice(1);
  const place = id && list.value?.querySelector(`[id="${id}"]`);
  if (!place || !open.value) return;
  event.preventDefault();
  open.value = undefined;
  await nextTick();
  place.scrollIntoView({ behavior: 'instant' });
  list.value?.querySelector('h1')?.focus({ preventScroll: true });
};
// The bar at the top: how much of the text has passed.
watch(open, (_, __, onCleanup) => {
  const measure = () => {
    if (!columns.value) return;
    const { top, height } = columns.value.getBoundingClientRect();
    passed.value = Math.round(Math.min(1, Math.max(0, (innerHeight - top) / height)) * 100);
  };
  addEventListener('scroll', measure, { passive: true });
  onCleanup(() => removeEventListener('scroll', measure));
});

const like = ({ id }: Story) => {
  if (liked.value.includes(id)) liked.value = liked.value.filter((one) => one !== id);
  else liked.value.push(id);
};
const comment = (event: Event) => {
  // Send the comment to your server here.
  const form = event.target as HTMLFormElement;
  const data = new FormData(form);
  comments.value.push({
    name: String(data.get('name')),
    text: String(data.get('text')),
    time: 'Just now',
  });
  form.reset();
};
const subscribe = (event: Event) => {
  // Send the address to your newsletter service here.
  const form = event.target as HTMLFormElement;
  email.value = String(new FormData(form).get('email'));
  form.reset();
};
</script>

<template>
  <div class="blog" @click="back">
    <BbProgress
      class="blog-read"
      aria-label="How much you have read"
      :value="passed"
      :hidden="!open"
    />
    <header class="blog-top">
      <BbNavbar sticky label="Main">
        <a slot="brand" class="blog-brand" href="#stories">Slow Miles</a>
        <a href="#stories">Stories</a>
        <a href="#about">About</a>
        <a href="#letter">Letter</a>
        <BbButton slot="end" size="sm" href="#letter">Subscribe</BbButton>
      </BbNavbar>
    </header>

    <main ref="list" data-view="list" :hidden="open !== undefined">
      <div class="blog-first">
        <img src="/demo/blog-trail.svg" alt="" width="960" height="600" />
        <div>
          <BbBadge>Newest story</BbBadge>
          <h1 tabindex="-1">Nine days on foot, and not one of them fast</h1>
          <p>From the last train station to the lake, with too many socks and one good map.</p>
          <BbButton @click="read(stories[0]!)">Read the story</BbButton>
        </div>
      </div>

      <section id="stories" aria-labelledby="blog-stories">
        <h2 id="blog-stories">Stories</h2>
        <form class="blog-tools" role="search" @submit.prevent>
          <BbSegmented v-model="topic" name="topic" aria-label="Topic">
            <BbSegment value="all">All</BbSegment>
            <BbSegment value="walks">Walks</BbSegment>
            <BbSegment value="trains">Trains</BbSegment>
            <BbSegment value="food">Food</BbSegment>
          </BbSegmented>
          <BbInput
            v-model="words"
            name="search"
            type="search"
            aria-label="Search the stories"
            placeholder="Search"
            clearable
            @bb-clear="words = ''"
          />
        </form>
        <p class="blog-found" role="status">
          {{ found.length === 1 ? '1 story' : `${found.length} stories` }}
        </p>
        <ul class="blog-list">
          <li v-for="story in found" :key="story.id">
            <BbCard>
              <img
                slot="media"
                :src="picture(story)"
                alt=""
                width="960"
                height="600"
                loading="lazy"
              />
              <BbBadge slot="eyebrow" size="sm">{{ topics[story.topic] }}</BbBadge>
              <h3 slot="heading">
                <a :href="`#story-${story.id}`" @click.prevent="read(story)">{{ story.title }}</a>
              </h3>
              <p>{{ story.lead }}</p>
              <span slot="footer" class="blog-when">
                {{ story.date }}, {{ story.minutes }} minutes
              </span>
            </BbCard>
          </li>
        </ul>
        <BbEmptyState v-if="found.length === 0" class="blog-none" framed>
          <h3 slot="heading">No story about that yet</h3>
          Try another word, or write to me and suggest it.
          <BbButton slot="actions" variant="ghost" @click="showAll">Show all stories</BbButton>
        </BbEmptyState>
      </section>

      <section id="about" class="blog-about" aria-labelledby="blog-about">
        <BbAvatar name="Omar Haddad" src="/demo/person-4.svg" size="lg" />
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
        <form @submit.prevent="subscribe">
          <BbInput name="email" type="email" label="Email" autocomplete="email" required />
          <BbButton type="submit">Send it to me</BbButton>
        </form>
        <p role="status">{{ email && `Thank you. The next letter goes to ${email}.` }}</p>
      </section>
    </main>

    <main v-if="open" data-view="story">
      <a class="blog-back" href="#stories">
        <BbIcon name="arrow-left" size="sm" />
        All stories
      </a>
      <div ref="columns" class="blog-columns">
        <article>
          <header>
            <BbBadge class="blog-topic">{{ topics[open.topic] }}</BbBadge>
            <h1 ref="title" tabindex="-1">{{ open.title }}</h1>
            <p class="blog-lead">{{ open.lead }}</p>
            <div class="blog-by">
              <BbAvatar name="Omar Haddad" src="/demo/person-4.svg" size="sm" />
              <span class="blog-when">
                Omar Haddad, {{ open.date }}, {{ open.minutes }} minutes
              </span>
              <BbButton
                size="sm"
                variant="ghost"
                :pressed="liked.includes(open.id)"
                @click="like(open)"
              >
                <BbIcon slot="start" name="heart" size="sm" />
                <span>{{ open.likes + (liked.includes(open.id) ? 1 : 0) }} likes</span>
              </BbButton>
            </div>
          </header>
          <img class="blog-picture" :src="picture(open)" alt="" width="960" height="600" />
          <div class="blog-text">
            <template v-for="([heading, ...lines], i) in open.text" :key="heading">
              <h2 :id="`part-${i + 1}`">{{ heading }}</h2>
              <template v-for="line in lines" :key="line">
                <blockquote v-if="line.startsWith('> ')">{{ line.slice(2) }}</blockquote>
                <p v-else>{{ line }}</p>
              </template>
            </template>
          </div>
        </article>
        <aside>
          <h2>In this story</h2>
          <!-- A new list of contents for every story. -->
          <BbScrollspy :key="open.id" label="In this story" :offset="110">
            <a v-for="([heading], i) in open.text" :key="heading" :href="`#part-${i + 1}`">
              {{ heading }}
            </a>
          </BbScrollspy>
        </aside>
      </div>

      <section class="blog-comments" aria-labelledby="blog-comments">
        <h2 id="blog-comments">Comments</h2>
        <div class="blog-said" role="log" aria-label="Comments">
          <BbChatBubble
            v-for="({ name, text, time }, i) in comments"
            :key="i"
            :name="name"
            :time="time"
          >
            {{ text }}
          </BbChatBubble>
        </div>
        <form @submit.prevent="comment">
          <BbInput name="name" label="Your name" autocomplete="name" required />
          <BbTextarea
            name="text"
            label="Your comment"
            :rows="3"
            :maxlength="300"
            counter
            required
          />
          <BbButton type="submit">Send the comment</BbButton>
        </form>
      </section>

      <section class="blog-next" aria-labelledby="blog-next">
        <h2 id="blog-next">Read on</h2>
        <ul class="blog-list">
          <li v-for="story in others" :key="story.id">
            <BbCard>
              <img
                slot="media"
                :src="picture(story)"
                alt=""
                width="960"
                height="600"
                loading="lazy"
              />
              <BbBadge slot="eyebrow" size="sm">{{ topics[story.topic] }}</BbBadge>
              <h3 slot="heading">
                <a :href="`#story-${story.id}`" @click.prevent="read(story)">{{ story.title }}</a>
              </h3>
              <p>{{ story.lead }}</p>
              <span slot="footer" class="blog-when">
                {{ story.date }}, {{ story.minutes }} minutes
              </span>
            </BbCard>
          </li>
        </ul>
      </section>
    </main>

    <BbFooter>
      <div slot="brand">
        <strong class="blog-brand">Slow Miles</strong>
        <p>Written on trains, mostly.</p>
      </div>
      <BbFooterGroup label="Read">
        <a href="#stories">Stories</a>
        <a href="#about">About</a>
      </BbFooterGroup>
      <BbFooterGroup label="Follow">
        <a href="#letter">Letter</a>
        <a href="#feed">Feed</a>
      </BbFooterGroup>
      <span slot="legal">2026 Slow Miles</span>
    </BbFooter>
  </div>
</template>
