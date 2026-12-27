<script setup lang="ts">
import {
  BbAccordion,
  BbAccordionItem,
  BbBadge,
  BbButton,
  BbCard,
  BbCelebrate,
  BbEmptyState,
  BbFooter,
  BbFooterGroup,
  BbIcon,
  BbInput,
  BbNavbar,
  BbOption,
  BbSegment,
  BbSegmented,
  BbSelect,
  BbSlider,
  BbStat,
  BbSticker,
  BbTextarea,
} from '@bonbon-ui/vue';
import { BbLightbox } from '@bonbon-ui/vue/lightbox';
import { computed, nextTick, ref, useTemplateRef } from 'vue';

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

const kind = ref('all');
const sent = ref('');
const form = useTemplateRef<HTMLFormElement>('form');
const first = useTemplateRef<InstanceType<typeof BbInput>>('first');
const thanks = useTemplateRef<InstanceType<typeof BbEmptyState>>('thanks');
const party = useTemplateRef<InstanceType<typeof BbCelebrate>>('party');
const found = computed(() =>
  works.filter((work) => kind.value === 'all' || work.kind === kind.value),
);

const submit = async (event: Event) => {
  // Send the form to your server here.
  const data = new FormData(event.target as HTMLFormElement);
  const { name, email } = Object.fromEntries(data);
  sent.value = `${name}, I will write to ${email}.`;
  await nextTick();
  thanks.value?.$el.focus();
  party.value?.$el.celebrate();
};
const again = async () => {
  form.value?.reset();
  sent.value = '';
  await nextTick();
  first.value?.$el.focus();
};
</script>

<template>
  <div class="folio">
    <header class="folio-top">
      <BbNavbar sticky label="Main">
        <a slot="brand" class="folio-brand" href="#hello">Leo Novak</a>
        <a href="#work">Work</a>
        <a href="#way">How I work</a>
        <a href="#about">About</a>
        <BbButton slot="end" size="sm" href="#contact">Write to me</BbButton>
      </BbNavbar>
    </header>

    <main>
      <section id="hello" class="folio-hello">
        <div>
          <BbBadge variant="success" dot>Free from February</BbBadge>
          <h1>I draw cats, cities and the sea for books and walls.</h1>
          <p>Illustrator, with ink on my hands and a very patient printer.</p>
          <div class="folio-actions">
            <BbButton size="lg" href="#work">See the work</BbButton>
            <BbButton size="lg" variant="ghost" href="#contact">Start a project</BbButton>
          </div>
        </div>
        <div class="folio-pile" aria-hidden="true">
          <img src="/demo/work-sun.svg" alt="" width="640" height="800" />
          <img src="/demo/work-bird.svg" alt="" width="640" height="800" />
          <img src="/demo/work-cat.svg" alt="" width="640" height="640" />
          <BbSticker shape="burst" size="lg">Hi!</BbSticker>
        </div>
      </section>

      <section id="work" aria-labelledby="folio-work">
        <div class="folio-head">
          <h2 id="folio-work">Work</h2>
          <BbSegmented v-model="kind" aria-label="Kind of work">
            <BbSegment value="all">All</BbSegment>
            <BbSegment value="posters">Posters</BbSegment>
            <BbSegment value="books">Books</BbSegment>
            <BbSegment value="walls">Walls</BbSegment>
          </BbSegmented>
        </div>
        <p class="folio-found" role="status">
          {{ found.length }} pictures. Press one to see it large.
        </p>
        <BbLightbox class="folio-work" label="Work" loop zoom thumbnails>
          <a
            v-for="{ id, title, year, size, alt } in found"
            :key="id"
            :href="`/demo/work-${id}.svg`"
            :data-caption="`${title}, ${year}`"
          >
            <img :src="`/demo/work-${id}.svg`" :alt="alt" :width="size[0]" :height="size[1]" />
            <span>
              {{ title }}
              <small>{{ year }}</small>
            </span>
          </a>
        </BbLightbox>
      </section>

      <section id="way" aria-labelledby="folio-way">
        <h2 id="folio-way">How I work</h2>
        <ol class="folio-way">
          <li>
            <BbCard data-accent="butter">
              <BbBadge slot="eyebrow">Step 1</BbBadge>
              <h3 slot="heading">We talk</h3>
              <p>Half an hour, one question: what should people feel?</p>
            </BbCard>
          </li>
          <li>
            <BbCard data-accent="sky">
              <BbBadge slot="eyebrow">Step 2</BbBadge>
              <h3 slot="heading">I sketch</h3>
              <p>Three ideas in pencil after a week. You pick one, or none.</p>
            </BbCard>
          </li>
          <li>
            <BbCard data-accent="mint">
              <BbBadge slot="eyebrow">Step 3</BbBadge>
              <h3 slot="heading">It gets color</h3>
              <p>Two rounds of changes are part of the price.</p>
            </BbCard>
          </li>
        </ol>
      </section>

      <section id="about" class="folio-about" aria-labelledby="folio-about">
        <div>
          <h2 id="folio-about">About</h2>
          <p>
            I learned to print before I learned to draw, and you can still see it: few colors, clear
            shapes, no line too many. I work in a shared studio above a bakery.
          </p>
          <div class="folio-stats">
            <BbStat label="Books" value="14" />
            <BbStat label="Walls" value="6" />
            <BbStat label="Years" value="9" />
          </div>
        </div>
        <BbAccordion>
          <BbAccordionItem :heading-level="3" open>
            <span slot="summary">Clients</span>
            Lake Press, City Library, Bean &amp; Cup, Harbour Theatre
          </BbAccordionItem>
          <BbAccordionItem :heading-level="3">
            <span slot="summary">Awards</span>
            Picture book of the year 2025, Poster prize 2023
          </BbAccordionItem>
          <BbAccordionItem :heading-level="3">
            <span slot="summary">Tools</span>
            Pencil, ink, screen print and at the end a computer
          </BbAccordionItem>
        </BbAccordion>
      </section>

      <section id="contact" class="folio-contact" aria-labelledby="folio-contact">
        <h2 id="folio-contact">Tell me about it</h2>
        <p>I answer within two days, also when the answer is no.</p>
        <form ref="form" :hidden="sent !== ''" @submit.prevent="submit">
          <BbInput ref="first" name="name" label="Name" autocomplete="name" required />
          <BbInput name="email" type="email" label="Email" autocomplete="email" required />
          <BbSelect name="kind" label="What is it for?" value="poster">
            <BbOption value="poster">A poster</BbOption>
            <BbOption value="book">A book</BbOption>
            <BbOption value="wall">A wall</BbOption>
            <BbOption value="other">Something else</BbOption>
          </BbSelect>
          <BbSlider
            name="budget"
            label="Budget in dollars"
            :min="500"
            :max="10000"
            :step="500"
            :value="2500"
            show-value
          />
          <BbTextarea name="text" label="Your idea" :rows="4" required />
          <BbButton type="submit">
            <BbIcon slot="start" name="send" size="sm" />
            Send it
          </BbButton>
        </form>
        <BbEmptyState ref="thanks" class="folio-sent" tabindex="-1" :hidden="sent === ''">
          <BbCelebrate ref="party" slot="picture">
            <BbSticker shape="burst" size="lg">Yes!</BbSticker>
          </BbCelebrate>
          <h3 slot="heading">Thank you</h3>
          <span>{{ sent }}</span>
          <BbButton slot="actions" variant="ghost" @click="again">Write another one</BbButton>
        </BbEmptyState>
      </section>
    </main>

    <BbFooter>
      <div slot="brand">
        <strong class="folio-brand">Leo Novak</strong>
        <p>Drawn above a bakery.</p>
      </div>
      <BbFooterGroup label="Site">
        <a href="#work">Work</a>
        <a href="#about">About</a>
      </BbFooterGroup>
      <BbFooterGroup label="Elsewhere">
        <a href="#shop">Print shop</a>
        <a href="mailto:leo@example.com">leo@example.com</a>
      </BbFooterGroup>
      <span slot="legal">2026 Leo Novak</span>
    </BbFooter>
  </div>
</template>
