import { Badge, Button, Card, Segment, Segmented } from '@bonbon-ui/react';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { useState } from 'react';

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
  const [period, setPeriod] = useState<'month' | 'year'>('month');

  return (
    <section className="pricing" aria-labelledby="pricing-title">
      <h2 id="pricing-title">One price, no surprises</h2>
      <Segmented
        className="pricing-period"
        value={period}
        aria-label="Billing period"
        onChange={(event) => setPeriod((event.target as BbSegmented).value as 'month' | 'year')}
      >
        <Segment value="month">Monthly</Segment>
        <Segment value="year">Yearly, two months free</Segment>
      </Segmented>
      <div className="pricing-plans">
        {plans.map(({ name, text, accent, best, price, has }) => (
          <Card key={name} className={best ? 'pricing-best' : undefined} data-accent={accent}>
            {best && <Badge slot="eyebrow">Most chosen</Badge>}
            <h3 slot="heading">{name}</h3>
            <p>{text}</p>
            <p className="pricing-price">
              <strong>{price[period]}</strong> <span>a {period}</span>
            </p>
            <ul>
              {has.map((one) => (
                <li key={one}>{one}</li>
              ))}
            </ul>
            <Button slot="footer" variant={best ? 'solid' : 'ghost'}>
              Choose {name}
            </Button>
          </Card>
        ))}
      </div>
    </section>
  );
}
