import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/list';
import 'bonbon-ui/number-field';
import type { BbNumberField } from 'bonbon-ui/number-field';
import { For, createMemo, createSignal } from 'solid-js';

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

export function Cart() {
  const [lines, setLines] = createSignal(start);
  const goods = createMemo(() => lines().reduce((sum, { price, count }) => sum + price * count, 0));
  const shipping = () => (goods() === 0 || goods() >= 40 ? 0 : 5);

  const change = (name: string, count: number) =>
    setLines((all) => all.map((line) => (line.name === name ? { ...line, count } : line)));

  return (
    <section class="cart">
      <h1>Your basket</h1>
      <div class="cart-columns">
        <bb-list label="Basket">
          <For each={lines()} keyed={(line) => line.name}>
            {(line) => (
              <bb-list-item description={line().what}>
                <img slot="start" src={line().picture} alt="" width="64" height="64" />
                {line().name}
                <bb-number-field
                  slot="end"
                  value={line().count}
                  onChange={(event) =>
                    change(line().name, (event.target as BbNumberField).value ?? 0)
                  }
                  aria-label={line().ask}
                  min={0}
                  max={9}
                  size="sm"
                />
              </bb-list-item>
            )}
          </For>
        </bb-list>
        <bb-card>
          <h2 slot="heading">Total</h2>
          <dl>
            <div>
              <dt>Goods</dt>
              <dd>${goods()}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{shipping() === 0 ? 'Free' : `$${shipping()}`}</dd>
            </div>
            <div class="cart-total">
              <dt>To pay</dt>
              <dd aria-live="polite">${goods() + shipping()}</dd>
            </div>
          </dl>
          <p>Shipping is free from $40.</p>
          <bb-button slot="footer" href="#checkout">
            Go to checkout
          </bb-button>
        </bb-card>
      </div>
    </section>
  );
}
