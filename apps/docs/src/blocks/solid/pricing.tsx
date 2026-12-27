import '@bonbon-ui/solid';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/segmented';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { For, Show, createSignal } from 'solid-js';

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

export function Pricing() {
  const [period, setPeriod] = createSignal<'month' | 'year'>('month');

  return (
    <section class="pricing" aria-labelledby="pricing-title">
      <h2 id="pricing-title">One price, no surprises</h2>
      <bb-segmented
        prop:value={period()}
        onInput={(event) => setPeriod((event.target as BbSegmented).value as 'month' | 'year')}
        class="pricing-period"
        aria-label="Billing period"
      >
        <bb-segment value="month">Monthly</bb-segment>
        <bb-segment value="year">Yearly, two months free</bb-segment>
      </bb-segmented>
      <div class="pricing-plans">
        <For each={plans}>
          {(plan) => (
            <bb-card class={plan.best ? 'pricing-best' : undefined} data-accent={plan.accent}>
              <Show when={plan.best}>
                <bb-badge slot="eyebrow">Most chosen</bb-badge>
              </Show>
              <h3 slot="heading">{plan.name}</h3>
              <p>{plan.text}</p>
              <p class="pricing-price">
                <strong>{plan.price[period()]}</strong> <span>a {period()}</span>
              </p>
              <ul>
                <For each={plan.has}>{(one) => <li>{one}</li>}</For>
              </ul>
              <bb-button slot="footer" variant={plan.best ? 'solid' : 'ghost'}>
                Choose {plan.name}
              </bb-button>
            </bb-card>
          )}
        </For>
      </div>
    </section>
  );
}
