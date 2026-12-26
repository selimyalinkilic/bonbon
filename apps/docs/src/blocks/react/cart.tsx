import { Button, Card, List, ListItem, NumberField } from '@bonbon-ui/react';
import type { BbNumberField } from 'bonbon-ui/number-field';
import { useState } from 'react';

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
  const [lines, setLines] = useState(start);
  const goods = lines.reduce((sum, { price, count }) => sum + price * count, 0);
  const shipping = goods === 0 || goods >= 40 ? 0 : 5;

  const change = (name: string, count: number) =>
    setLines((all) => all.map((line) => (line.name === name ? { ...line, count } : line)));

  return (
    <section className="cart">
      <h1>Your basket</h1>
      <div className="cart-columns">
        <List label="Basket">
          {lines.map(({ name, what, picture, ask, count }) => (
            <ListItem key={name} description={what}>
              <img slot="start" src={picture} alt="" width="64" height="64" />
              {name}
              <NumberField
                slot="end"
                aria-label={ask}
                value={count}
                min={0}
                max={9}
                size="sm"
                onChange={(event) => change(name, (event.target as BbNumberField).value ?? 0)}
              />
            </ListItem>
          ))}
        </List>
        <Card>
          <h2 slot="heading">Total</h2>
          <dl>
            <div>
              <dt>Goods</dt>
              <dd>${goods}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? 'Free' : `$${shipping}`}</dd>
            </div>
            <div className="cart-total">
              <dt>To pay</dt>
              <dd aria-live="polite">${goods + shipping}</dd>
            </div>
          </dl>
          <p>Shipping is free from $40.</p>
          <Button slot="footer" href="#checkout">
            Go to checkout
          </Button>
        </Card>
      </div>
    </section>
  );
}
