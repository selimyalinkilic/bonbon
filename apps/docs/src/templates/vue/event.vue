<script setup lang="ts">
import {
  BbAccordion,
  BbAccordionItem,
  BbAvatar,
  BbBadge,
  BbButton,
  BbCard,
  BbCelebrate,
  BbCountdown,
  BbDialog,
  BbEmptyState,
  BbFooter,
  BbFooterGroup,
  BbIcon,
  BbInput,
  BbNavbar,
  BbRadio,
  BbRadioGroup,
  BbSegment,
  BbSegmented,
  BbSticker,
} from '@bonbon-ui/vue';
import { computed, nextTick, ref, useTemplateRef } from 'vue';

import Ticket from '../../blocks/vue/ticket.vue';

interface Talk {
  at: string;
  title: string;
  who?: string;
  where: string;
}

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
const talks: Talk[] = [
  { at: '09:30', title: 'The first cup, together', who: 'Maya Chen', where: 'Garden' },
  { at: '10:15', title: 'Why we roast less', who: 'Ada Park', where: 'Boat house' },
  { at: '11:00', title: 'Tasting for beginners', who: 'Maya Chen', where: 'Garden' },
  { at: '12:00', title: 'A year on the slope', who: 'Omar Haddad', where: 'Boat house' },
  { at: '13:00', title: 'Lunch and a swim', where: 'Garden' },
  { at: '14:30', title: 'Draw your own label', who: 'Leo Novak', where: 'Garden' },
  { at: '15:30', title: 'Bad coffee, a love story', who: 'Leo Novak', where: 'Boat house' },
  { at: '16:30', title: 'Questions, answers, cake', who: 'Ada Park', where: 'Boat house' },
];
const tickets = {
  day: { price: 24, text: 'The day', name: 'One day' },
  breakfast: { price: 36, text: 'The day and breakfast', name: 'With breakfast' },
  friend: { price: 48, text: 'The day, and I pay for somebody else too', name: 'For two' },
};
type Kind = keyof typeof tickets;
const date = doors.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();

const filter = ref('all');
// The titles of the talks in my day.
const mine = ref<string[]>([]);
const person = ref(people[0]!);
const kind = ref<Kind>('day');
const bought = ref<{ kind: string; owner: string; code: string }>();
const myDay = useTemplateRef<InstanceType<typeof BbSegment>>('myDay');
const dialog = useTemplateRef<InstanceType<typeof BbDialog>>('dialog');
const place = useTemplateRef<HTMLElement>('place');
const form = useTemplateRef<HTMLFormElement>('form');
const first = useTemplateRef<InstanceType<typeof BbInput>>('first');
const done = useTemplateRef<HTMLElement>('done');
const party = useTemplateRef<InstanceType<typeof BbCelebrate>>('party');

const found = computed(() =>
  talks.filter(
    ({ where, title }) =>
      filter.value === 'all' ||
      filter.value === where ||
      (filter.value === 'mine' && mine.value.includes(title)),
  ),
);
const toggle = async (title: string) => {
  if (mine.value.includes(title)) mine.value = mine.value.filter((one) => one !== title);
  else mine.value.push(title);
  if (filter.value !== 'mine') return;
  await nextTick();
  // The row is gone: the focus goes to the choice above.
  myDay.value?.$el.focus();
};
const meet = (name: string) => {
  person.value = people.find((one) => one.name === name)!;
  dialog.value?.$el.show();
};

const buy = async (event: Event) => {
  // Let your payment provider do its work here; the number of the ticket comes from your server.
  const owner = String(new FormData(event.target as HTMLFormElement).get('name'));
  bought.value = { kind: tickets[kind.value].name, owner, code: `SM-${part()}-${part()}` };
  await nextTick();
  done.value?.focus({ preventScroll: true });
  place.value?.scrollIntoView();
  party.value?.$el.celebrate();
};
const again = async () => {
  form.value?.reset();
  kind.value = 'day';
  bought.value = undefined;
  await nextTick();
  first.value?.$el.focus();
};
</script>

<template>
  <div class="fest">
    <header class="fest-top">
      <BbNavbar sticky label="Main">
        <a slot="brand" class="fest-brand" href="#hello">Slow Morning</a>
        <a href="#programme">Programme</a>
        <a href="#people">Speakers</a>
        <a href="#place">Place</a>
        <BbButton slot="end" size="sm" href="#tickets">Tickets</BbButton>
      </BbNavbar>
    </header>

    <main>
      <section id="hello" class="fest-hello">
        <BbBadge>{{ date }}, from nine to five</BbBadge>
        <h1>A whole day for one cup of coffee.</h1>
        <p>Talks, tasting and a swim in the lake. For three hundred people who are in no hurry.</p>
        <BbCountdown size="lg" label="Time until the doors open" :until="doors.toISOString()">
          <p class="fest-now">The doors are open!</p>
        </BbCountdown>
        <div class="fest-actions">
          <BbButton size="lg" href="#tickets">Get a ticket</BbButton>
          <BbButton size="lg" variant="ghost" href="#programme">See the programme</BbButton>
        </div>
        <BbSticker shape="burst" size="lg" aria-hidden="true">300 cups</BbSticker>
      </section>

      <section id="programme" aria-labelledby="fest-programme">
        <div class="fest-head">
          <h2 id="fest-programme">Programme</h2>
          <BbSegmented v-model="filter" aria-label="Show">
            <BbSegment value="all">All</BbSegment>
            <BbSegment value="Boat house">Boat house</BbSegment>
            <BbSegment value="Garden">Garden</BbSegment>
            <BbSegment ref="myDay" value="mine">My day</BbSegment>
          </BbSegmented>
        </div>
        <p class="fest-found" role="status">{{ found.length }} of {{ talks.length }} entries</p>
        <ol class="fest-programme">
          <li
            v-for="{ at, title, who, where } in found"
            :key="title"
            :data-mine="mine.includes(title) ? '' : undefined"
          >
            <time :datetime="at">{{ at }}</time>
            <div>
              <h3>{{ title }}</h3>
              <p>{{ who ?? 'Everybody' }}</p>
            </div>
            <BbBadge size="sm" :variant="where === 'Garden' ? 'success' : 'info'">
              {{ where }}
            </BbBadge>
            <BbButton
              variant="ghost"
              size="sm"
              :pressed="mine.includes(title)"
              :aria-label="`Put ${title} into my day`"
              @click="toggle(title)"
            >
              <BbIcon name="heart" size="sm" />
            </BbButton>
          </li>
        </ol>
        <BbEmptyState v-if="found.length === 0">
          <h3 slot="heading">Your day is still empty</h3>
          Press the heart beside a talk and it appears here.
        </BbEmptyState>
      </section>

      <section id="people" aria-labelledby="fest-people">
        <h2 id="fest-people">Speakers</h2>
        <ul class="fest-people">
          <li v-for="{ name, picture, what } in people" :key="name">
            <BbCard>
              <img slot="media" :src="picture" alt="" width="160" height="160" />
              <h3 slot="heading">{{ name }}</h3>
              <p>{{ what }}</p>
              <BbButton
                slot="footer"
                size="sm"
                variant="ghost"
                :aria-label="`More about ${name}`"
                @click="meet(name)"
              >
                More
              </BbButton>
            </BbCard>
          </li>
        </ul>
      </section>

      <section id="tickets" ref="place" class="fest-tickets" aria-labelledby="fest-tickets">
        <div class="fest-order" :hidden="bought !== undefined">
          <h2 id="fest-tickets">Tickets</h2>
          <p>Coffee is part of every ticket. Children under twelve come along for free.</p>
          <form ref="form" @submit.prevent="buy">
            <BbRadioGroup v-model="kind" name="kind">
              <span slot="label">Which one?</span>
              <BbRadio v-for="({ text, price }, value) in tickets" :key="value" :value="value">
                {{ text }}, ${{ price }}
              </BbRadio>
            </BbRadioGroup>
            <BbInput
              ref="first"
              name="name"
              label="Name on the ticket"
              autocomplete="name"
              required
            />
            <BbInput name="email" type="email" label="Email" autocomplete="email" required />
            <BbButton type="submit" size="lg">Pay ${{ tickets[kind].price }}</BbButton>
          </form>
        </div>
        <div ref="done" class="fest-done" tabindex="-1" :hidden="!bought">
          <BbCelebrate ref="party"><h2>Here is your ticket</h2></BbCelebrate>
          <Ticket :when="date" v-bind="bought" />
          <BbButton variant="ghost" size="sm" @click="again">Get another one</BbButton>
        </div>
      </section>

      <section id="place" class="fest-place" aria-labelledby="fest-place">
        <img
          src="/demo/place-map.svg"
          alt="Map: the boat house is at the end of the road, by the water"
          width="800"
          height="560"
          loading="lazy"
        />
        <div>
          <h2 id="fest-place">Place</h2>
          <BbAccordion>
            <BbAccordionItem :heading-level="3" open>
              <span slot="summary">How do I get there?</span>
              Bus 9 to the last stop, then five minutes along the water. There is room for bikes and
              none for cars.
            </BbAccordionItem>
            <BbAccordionItem :heading-level="3">
              <span slot="summary">And if it rains?</span>
              The garden moves into the boat house. It gets full and rather nice.
            </BbAccordionItem>
            <BbAccordionItem :heading-level="3">
              <span slot="summary">Can I bring my dog?</span>
              Yes, if it likes people and does not drink coffee.
            </BbAccordionItem>
            <BbAccordionItem :heading-level="3">
              <span slot="summary">I cannot come after all</span>
              Give the ticket to somebody, or get the money back until a week before.
            </BbAccordionItem>
          </BbAccordion>
        </div>
      </section>
    </main>

    <BbDialog ref="dialog" class="fest-person" size="sm">
      <h2 slot="heading">{{ person.name }}</h2>
      <BbAvatar size="lg" :name="person.name" :src="person.picture" />
      <p>{{ person.text }}</p>
      <h3>On stage</h3>
      <ul>
        <li
          v-for="{ at, title, where } in talks.filter(({ who }) => who === person.name)"
          :key="title"
        >
          {{ at }}, {{ title }} ({{ where }})
        </li>
      </ul>
    </BbDialog>

    <BbFooter>
      <div slot="brand">
        <strong class="fest-brand">Slow Morning</strong>
        <p>Made by six friends and a borrowed boat house.</p>
      </div>
      <BbFooterGroup label="The day">
        <a href="#programme">Programme</a>
        <a href="#people">Speakers</a>
        <a href="#tickets">Tickets</a>
      </BbFooterGroup>
      <BbFooterGroup label="Help">
        <a href="#place">Place</a>
        <a href="mailto:hello@example.com">Write to us</a>
      </BbFooterGroup>
      <span slot="legal">Slow Morning, once a year</span>
    </BbFooter>
  </div>
</template>
