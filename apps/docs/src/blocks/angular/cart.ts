import { Component, computed, signal } from '@angular/core';
import { BbButton, BbCard, BbList, BbListItem, BbNumberField } from '@bonbon-ui/angular';

const start = [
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
];

@Component({
  selector: 'app-cart',
  imports: [BbButton, BbCard, BbList, BbListItem, BbNumberField],
  template: `
    <section class="cart">
      <h1>Your basket</h1>
      <div class="cart-columns">
        <bb-list label="Basket">
          @for (line of lines(); track line.name) {
            <bb-list-item [description]="line.what">
              <img slot="start" [src]="line.picture" alt="" width="64" height="64" />
              {{ line.name }}
              <bb-number-field
                slot="end"
                [value]="line.count"
                (change)="change(line.name, $any($event.target).value ?? 0)"
                [attr.aria-label]="line.ask"
                [min]="0"
                [max]="9"
                size="sm"
              />
            </bb-list-item>
          }
        </bb-list>
        <bb-card>
          <h2 slot="heading">Total</h2>
          <dl>
            <div>
              <dt>Goods</dt>
              <dd>\${{ goods() }}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{{ shipping() === 0 ? 'Free' : '$' + shipping() }}</dd>
            </div>
            <div class="cart-total">
              <dt>To pay</dt>
              <dd aria-live="polite">\${{ goods() + shipping() }}</dd>
            </div>
          </dl>
          <p>Shipping is free from $40.</p>
          <bb-button slot="footer" href="#checkout">Go to checkout</bb-button>
        </bb-card>
      </div>
    </section>
  `,
})
export class Cart {
  readonly lines = signal(start);
  readonly goods = computed(() =>
    this.lines().reduce((sum, { price, count }) => sum + price * count, 0),
  );
  readonly shipping = computed(() => (this.goods() === 0 || this.goods() >= 40 ? 0 : 5));

  change(name: string, count: number) {
    this.lines.update((all) => all.map((line) => (line.name === name ? { ...line, count } : line)));
  }
}
