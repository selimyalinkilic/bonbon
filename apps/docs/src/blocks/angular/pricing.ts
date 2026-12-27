import { Component, signal } from '@angular/core';
import {
  BbBadge,
  BbButton,
  BbCard,
  BbSegment,
  BbSegmented,
  BbSegmentedValueAccessor,
} from '@bonbon-ui/angular';
import { FormsModule } from '@angular/forms';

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

@Component({
  selector: 'app-pricing',
  imports: [
    BbBadge,
    BbButton,
    BbCard,
    BbSegment,
    BbSegmented,
    BbSegmentedValueAccessor,
    FormsModule,
  ],
  template: `
    <section class="pricing" aria-labelledby="pricing-title">
      <h2 id="pricing-title">One price, no surprises</h2>
      <bb-segmented [(ngModel)]="period" class="pricing-period" aria-label="Billing period">
        <bb-segment value="month">Monthly</bb-segment>
        <bb-segment value="year">Yearly, two months free</bb-segment>
      </bb-segmented>
      <div class="pricing-plans">
        @for (plan of plans; track plan.name) {
          <bb-card [class.pricing-best]="plan.best" [attr.data-accent]="plan.accent">
            @if (plan.best) {
              <bb-badge slot="eyebrow">Most chosen</bb-badge>
            }
            <h3 slot="heading">{{ plan.name }}</h3>
            <p>{{ plan.text }}</p>
            <p class="pricing-price">
              <strong>{{ plan.price[period()] }}</strong>
              &ngsp;
              <span>a {{ period() }}</span>
            </p>
            <ul>
              @for (one of plan.has; track one) {
                <li>{{ one }}</li>
              }
            </ul>
            <bb-button slot="footer" [variant]="plan.best ? 'solid' : 'ghost'">
              Choose {{ plan.name }}
            </bb-button>
          </bb-card>
        }
      </div>
    </section>
  `,
})
export class Pricing {
  readonly plans = plans;
  readonly period = signal<'month' | 'year'>('month');
}
