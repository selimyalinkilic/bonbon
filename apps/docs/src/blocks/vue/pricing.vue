<script setup lang="ts">
import { BbBadge, BbButton, BbCard, BbSegment, BbSegmented } from '@bonbon-ui/vue';
import { ref } from 'vue';

const plans = [
  {
    name: 'Taster',
    text: 'One bag to find out what you like.',
    accent: 'sky',
    price: { month: '$12', year: '$120' },
    has: ['250 g, one roast', 'Free shipping'],
  },
  {
    name: 'Regular',
    text: 'Enough for two cups every morning.',
    accent: 'lilac',
    best: true,
    price: { month: '$21', year: '$210' },
    has: ['500 g, two roasts', 'Free shipping', 'Skip a month any time'],
  },
  {
    name: 'Office',
    text: 'For a kitchen that never sleeps.',
    accent: 'mint',
    price: { month: '$64', year: '$640' },
    has: ['2 kg, any roast', 'Free shipping', 'One invoice a month'],
  },
];
const period = ref<'month' | 'year'>('month');
</script>

<template>
  <section class="pricing" aria-labelledby="pricing-title">
    <h2 id="pricing-title">One price, no surprises</h2>
    <BbSegmented v-model="period" class="pricing-period" aria-label="Billing period">
      <BbSegment value="month">Monthly</BbSegment>
      <BbSegment value="year">Yearly, two months free</BbSegment>
    </BbSegmented>
    <div class="pricing-plans">
      <BbCard
        v-for="plan in plans"
        :key="plan.name"
        :class="{ 'pricing-best': plan.best }"
        :data-accent="plan.accent"
      >
        <BbBadge v-if="plan.best" slot="eyebrow">Most chosen</BbBadge>
        <h3 slot="heading">{{ plan.name }}</h3>
        <p>{{ plan.text }}</p>
        <p class="pricing-price">
          <strong>{{ plan.price[period] }}</strong> <span>a {{ period }}</span>
        </p>
        <ul>
          <li v-for="one in plan.has" :key="one">{{ one }}</li>
        </ul>
        <BbButton slot="footer" :variant="plan.best ? 'solid' : 'ghost'">
          Choose {{ plan.name }}
        </BbButton>
      </BbCard>
    </div>
  </section>
</template>
