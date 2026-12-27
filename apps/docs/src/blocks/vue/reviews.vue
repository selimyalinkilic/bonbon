<script setup lang="ts">
import {
  BbAvatar,
  BbButton,
  BbDialog,
  BbInput,
  BbProgress,
  BbRating,
  BbSegment,
  BbSegmented,
  BbTextarea,
} from '@bonbon-ui/vue';
import { computed, ref, useTemplateRef } from 'vue';

interface Review {
  name: string;
  picture?: string;
  when: string;
  stars: number;
  text: string;
}

// Load the reviews from your server, the newest first.
const reviews = ref<Review[]>([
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
]);
const shares = { '5 stars': 62, '4 stars': 24, '3 stars': 8, '2 stars': 4, '1 star': 2 };
const order = ref('new');
const dialog = useTemplateRef<InstanceType<typeof BbDialog>>('dialog');

const sorted = computed(() => {
  const all = [...reviews.value];
  if (order.value === 'best') all.sort((a, b) => b.stars - a.stars);
  if (order.value === 'worst') all.sort((a, b) => a.stars - b.stars);
  return all;
});

const submit = (event: Event) => {
  // Send the form to your server here. Most shops read a review before others can.
  const form = event.target as HTMLFormElement;
  const data = new FormData(form);
  reviews.value.unshift({
    name: String(data.get('name')),
    stars: Number(data.get('stars')),
    text: String(data.get('text')),
    when: 'Just now',
  });
  order.value = 'new';
  form.reset();
  dialog.value?.$el.close();
};
</script>

<template>
  <section class="reviews" aria-labelledby="reviews-title">
    <div class="reviews-sum">
      <h2 id="reviews-title">Reviews</h2>
      <p class="reviews-average">
        <strong>4.4</strong>
        of 5, from
        <span>212</span>
        people
      </p>
      <BbRating :value="4.4" readonly />
      <div class="reviews-shares">
        <BbProgress
          v-for="(value, label) in shares"
          :key="label"
          :label="label"
          :value="value"
          show-value
        />
      </div>
      <BbButton @click="dialog?.$el.show()">Write a review</BbButton>
    </div>
    <div class="reviews-list">
      <BbSegmented v-model="order" size="sm" aria-label="Order">
        <BbSegment value="new">Newest</BbSegment>
        <BbSegment value="best">Best</BbSegment>
        <BbSegment value="worst">Worst</BbSegment>
      </BbSegmented>
      <ul>
        <li v-for="{ name, picture, when, stars, text } in sorted" :key="name + text">
          <div class="reviews-who">
            <BbAvatar :name="name" :src="picture" />
            <strong>{{ name }}</strong>
            <small>{{ when }}</small>
            <BbRating :value="stars" readonly size="sm" />
          </div>
          <p>{{ text }}</p>
        </li>
      </ul>
    </div>
    <BbDialog ref="dialog" size="sm">
      <h3 slot="heading">Your review</h3>
      <form @submit.prevent="submit">
        <BbRating name="stars" label="How was it?" size="lg" required />
        <BbInput name="name" label="Name" autocomplete="name" required />
        <BbTextarea name="text" label="What should others know?" :rows="3" required />
        <BbButton type="submit">Send it</BbButton>
      </form>
    </BbDialog>
  </section>
</template>
