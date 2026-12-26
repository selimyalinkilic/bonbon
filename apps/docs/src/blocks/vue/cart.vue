<script setup lang="ts">
import { BbButton, BbCard, BbList, BbListItem, BbNumberField } from '@bonbon-ui/vue';
import { computed, ref } from 'vue';

const lines = ref([
  {
    name: 'Winter roast',
    what: 'Whole beans, 500 g',
    picture: '/demo/coffee.svg',
    ask: 'Bags of Winter roast',
    price: 18,
    count: 2,
  },
  {
    name: 'Lake cup',
    what: 'Stoneware, blue',
    picture: '/demo/lake.svg',
    ask: 'Lake cups',
    price: 24,
    count: 1,
  },
]);
const goods = computed(() =>
  lines.value.reduce((sum, { price, count }) => sum + price * (count ?? 0), 0),
);
const shipping = computed(() => (goods.value === 0 || goods.value >= 40 ? 0 : 5));
</script>

<template>
  <section class="cart">
    <h1>Your basket</h1>
    <div class="cart-columns">
      <BbList label="Basket">
        <BbListItem v-for="line in lines" :key="line.name" :description="line.what">
          <img slot="start" :src="line.picture" alt="" width="64" height="64" />
          {{ line.name }}
          <BbNumberField
            slot="end"
            v-model="line.count"
            :aria-label="line.ask"
            :min="0"
            :max="9"
            size="sm"
          />
        </BbListItem>
      </BbList>
      <BbCard>
        <h2 slot="heading">Total</h2>
        <dl>
          <div>
            <dt>Goods</dt>
            <dd>${{ goods }}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{{ shipping === 0 ? 'Free' : `$${shipping}` }}</dd>
          </div>
          <div class="cart-total">
            <dt>To pay</dt>
            <dd aria-live="polite">${{ goods + shipping }}</dd>
          </div>
        </dl>
        <p>Shipping is free from $40.</p>
        <BbButton slot="footer" href="#checkout">Go to checkout</BbButton>
      </BbCard>
    </div>
  </section>
</template>
