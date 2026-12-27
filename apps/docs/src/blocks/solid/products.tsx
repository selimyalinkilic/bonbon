import '@bonbon-ui/solid';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import { toast } from 'bonbon-ui/toast';
import { For, Show } from 'solid-js';

const goods = [
  {
    id: 'winter',
    name: 'Winter roast',
    text: 'Dark and round',
    price: 18,
    alt: 'A blue bag of coffee',
    badge: 'Loved',
  },
  { id: 'cup', name: 'Lake cup', text: 'Stoneware, 300 ml', price: 24, alt: 'A blue cup' },
  {
    id: 'kettle',
    name: 'Swan kettle',
    text: 'Pours slowly',
    price: 48,
    alt: 'A kettle with a long neck',
  },
  {
    id: 'morning',
    name: 'Morning roast',
    text: 'Light, with berries',
    price: 16,
    alt: 'An orange bag of coffee',
    badge: 'New',
  },
  {
    id: 'grinder',
    name: 'Hand grinder',
    text: 'Steel, for two cups',
    price: 56,
    alt: 'A hand grinder',
  },
  { id: 'mug', name: 'Travel mug', text: 'Warm for four hours', price: 29, alt: 'A tall mug' },
];

export function Products() {
  const add = (name: string) => {
    // Put it into your basket here.
    toast({ message: `${name} is in the basket`, variant: 'success' });
  };

  return (
    <section class="goods" aria-labelledby="goods-title">
      <header>
        <h2 id="goods-title">For a good cup</h2>
        <a href="#shop">See everything</a>
      </header>
      <ul>
        <For each={goods}>
          {(one) => (
            <li>
              <bb-card>
                <img
                  slot="media"
                  src={`/demo/shop-${one.id}.svg`}
                  alt={one.alt}
                  width="640"
                  height="440"
                />
                <Show when={one.badge}>
                  <bb-badge slot="eyebrow" size="sm">
                    {one.badge}
                  </bb-badge>
                </Show>
                <h3 slot="heading">
                  <a href={`#${one.id}`}>{one.name}</a>
                </h3>
                <p>{one.text}</p>
                <strong slot="footer">${one.price}</strong>
                <bb-button
                  slot="footer"
                  size="sm"
                  aria-label={`Add ${one.name}`}
                  onClick={() => add(one.name)}
                >
                  Add
                </bb-button>
              </bb-card>
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}
