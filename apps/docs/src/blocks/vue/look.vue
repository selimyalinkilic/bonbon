<script setup lang="ts">
import { BbButton } from '@bonbon-ui/vue';
import { BbHotspot, BbHotspots } from '@bonbon-ui/vue/hotspots';
import { toast } from 'bonbon-ui/toast';

const things = [
  {
    id: 'lamp',
    name: 'Table lamp',
    text: 'Warm light, linen shade',
    price: 48,
    x: 24,
    y: 32,
    placement: 'bottom',
  },
  {
    id: 'chair',
    name: 'Armchair',
    text: 'Soft velvet, oak legs',
    price: 320,
    x: 54,
    y: 44,
    placement: 'bottom',
  },
  {
    id: 'table',
    name: 'Side table',
    text: 'Solid oak, 50 cm',
    price: 95,
    x: 24,
    y: 69,
    placement: 'top',
  },
  {
    id: 'pot',
    name: 'Plant pot',
    text: 'Blue clay, with a saucer',
    price: 36,
    x: 83.5,
    y: 77,
    placement: 'top',
  },
] as const;

const add = (name: string) => {
  // Put it into your basket here.
  toast({ message: `${name} is in the basket`, variant: 'success' });
};
</script>

<template>
  <section class="look" aria-labelledby="look-title">
    <BbHotspots label="What is in the room">
      <img src="/demo/room.svg" alt="A reading corner by the window" width="960" height="640" />
      <BbHotspot
        v-for="({ id, name, text, price, x, y, placement }, index) in things"
        :key="id"
        :x="x"
        :y="y"
        :label="`${name}, $${price}`"
        :placement="placement"
      >
        <span slot="marker">{{ index + 1 }}</span>
        <h3>{{ name }}</h3>
        <p>{{ text }}</p>
        <strong>${{ price }}</strong>
        <BbButton size="sm" :aria-label="`Add ${name}`" @click="add(name)">Add</BbButton>
      </BbHotspot>
    </BbHotspots>
    <div class="look-text">
      <h2 id="look-title">The reading corner</h2>
      <p>Everything in the picture, on its own or all at once.</p>
      <ol>
        <li v-for="{ id, name, price } in things" :key="id">
          <a :href="`#${id}`">{{ name }}</a>
          <strong>${{ price }}</strong>
        </li>
      </ol>
      <BbButton @click="add('The reading corner')">Add all four, $499</BbButton>
    </div>
  </section>
</template>
