<script lang="ts">
  import { Badge, Button, Card, Segment, Segmented } from '@bonbon-ui/svelte';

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
  let period = $state<'month' | 'year'>('month');
</script>

<section class="pricing" aria-labelledby="pricing-title">
  <h2 id="pricing-title">One price, no surprises</h2>
  <Segmented bind:value={period} class="pricing-period" aria-label="Billing period">
    <Segment value="month">Monthly</Segment>
    <Segment value="year">Yearly, two months free</Segment>
  </Segmented>
  <div class="pricing-plans">
    {#each plans as plan (plan.name)}
      <Card class={plan.best ? 'pricing-best' : undefined} data-accent={plan.accent}>
        {#snippet children()}
          {#if plan.best}
            <Badge slot="eyebrow">Most chosen</Badge>
          {/if}
          <h3 slot="heading">{plan.name}</h3>
          <p>{plan.text}</p>
          <p class="pricing-price">
            <strong>{plan.price[period]}</strong>
            <span>a {period}</span>
          </p>
          <ul>
            {#each plan.has as one (one)}
              <li>{one}</li>
            {/each}
          </ul>
          <Button slot="footer" variant={plan.best ? 'solid' : 'ghost'}>Choose {plan.name}</Button>
        {/snippet}
      </Card>
    {/each}
  </div>
</section>
