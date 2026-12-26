<script setup lang="ts">
import { BbBadge, BbButton, BbCard } from '@bonbon-ui/vue';
import { toast } from 'bonbon-ui/toast';

const goods = [
  {
    id: 'winter',
    name: 'Winter roast',
    text: 'Dark and round',
    price: 18,
    alt: 'A blue bag of coffee',
    badge: 'Loved',
  },
  { id: 'cup', name: 'Lake cup', text: 'Stoneware, 300 ml', price: 24, alt: 'A blue cup' },
  {
    id: 'kettle',
    name: 'Swan kettle',
    text: 'Pours slowly',
    price: 48,
    alt: 'A kettle with a long neck',
  },
  {
    id: 'morning',
    name: 'Morning roast',
    text: 'Light, with berries',
    price: 16,
    alt: 'An orange bag of coffee',
    badge: 'New',
  },
  {
    id: 'grinder',
    name: 'Hand grinder',
    text: 'Steel, for two cups',
    price: 56,
    alt: 'A hand grinder',
  },
  { id: 'mug', name: 'Travel mug', text: 'Warm for four hours', price: 29, alt: 'A tall mug' },
];

const add = (name: string) => {
  // Put it into your basket here.
  toast({ message: `${name} is in the basket`, variant: 'success' });
};
</script>

<template>
  <section class="goods" aria-labelledby="goods-title">
    <header>
      <h2 id="goods-title">For a good cup</h2>
      <a href="#shop">See everything</a>
    </header>
    <ul>
      <li v-for="{ id, name, text, price, alt, badge } in goods" :key="id">
        <BbCard>
          <img slot="media" :src="`/demo/shop-${id}.svg`" :alt="alt" width="640" height="440" />
          <BbBadge v-if="badge" slot="eyebrow" size="sm">{{ badge }}</BbBadge>
          <h3 slot="heading">
            <a :href="`#${id}`">{{ name }}</a>
          </h3>
          <p>{{ text }}</p>
          <strong slot="footer">${{ price }}</strong>
          <BbButton slot="footer" size="sm" :aria-label="`Add ${name}`" @click="add(name)">
            Add
          </BbButton>
        </BbCard>
      </li>
    </ul>
  </section>
</template>
