import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/dialog';
import 'bonbon-ui/drawer';
import 'bonbon-ui/empty-state';
import 'bonbon-ui/footer';
import 'bonbon-ui/indicator';
import 'bonbon-ui/input';
import 'bonbon-ui/list';
import 'bonbon-ui/navbar';
import 'bonbon-ui/number-field';
import 'bonbon-ui/range-slider';
import 'bonbon-ui/segmented';
import 'bonbon-ui/select';
import 'bonbon-ui/sticker';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbInput } from 'bonbon-ui/input';
import type { BbNumberField } from 'bonbon-ui/number-field';
import type { BbRangeSlider } from 'bonbon-ui/range-slider';
import type { BbSegmented } from 'bonbon-ui/segmented';
import type { BbSelect } from 'bonbon-ui/select';
import { For, Show, createMemo, createSignal, flush } from 'solid-js';

import { Checkout } from '../../blocks/solid/checkout';

interface Item {
  id: string;
  kind: string;
  name: string;
  price: number;
  text: string;
}

// The goods of the shop: load them from your own server.
const goods: Item[] = [
  {
    id: 'winter',
    kind: 'coffee',
    name: 'Winter roast',
    price: 18,
    text: 'Dark, with cocoa and orange. 500 g of whole beans.',
  },
  {
    id: 'cup',
    kind: 'cups',
    name: 'Lake cup',
    price: 24,
    text: 'Stoneware with a wave around it. Holds 300 ml.',
  },
  {
    id: 'kettle',
    kind: 'tools',
    name: 'Swan kettle',
    price: 48,
    text: 'A thin neck for a slow pour. One liter.',
  },
  {
    id: 'morning',
    kind: 'coffee',
    name: 'Morning roast',
    price: 16,
    text: 'Light, with honey and lemon. 500 g of whole beans.',
  },
  {
    id: 'grinder',
    kind: 'tools',
    name: 'Hand grinder',
    price: 56,
    text: 'Steel burrs and a walnut box. Forty turns for one cup.',
  },
  {
    id: 'mug',
    kind: 'cups',
    name: 'Travel mug',
    price: 29,
    text: 'Warm for six hours, and it does not leak.',
  },
  {
    id: 'decaf',
    kind: 'coffee',
    name: 'Evening decaf',
    price: 17,
    text: 'All of the taste, and you still sleep. 500 g.',
  },
  {
    id: 'filters',
    kind: 'tools',
    name: 'Paper filters',
    price: 6,
    text: 'A hundred of them, not bleached.',
  },
];
const picture = ({ id }: Item) => `/demo/shop-${id}.svg`;
const everything = { words: '', sort: 'popular', price: '0/60', kind: 'all' };

type View = 'shop' | 'checkout' | 'done';

export function Store() {
  let page!: HTMLElement;
  let drawer!: BbDrawer;
  let dialog!: BbDialog;
  const [view, setView] = createSignal<View>('shop');
  const [filter, setFilter] = createSignal(everything);
  // How many of each, by the id.
  const [basket, setBasket] = createSignal<Record<string, number>>({});
  const [detail, setDetail] = createSignal(goods[0]!);
  // Every order begins with an empty form.
  const [orders, setOrders] = createSignal(0);

  const found = createMemo(() => {
    const { words, sort, price, kind } = filter();
    const [low = 0, high = 60] = price.split('/').map(Number);
    const some = goods.filter(
      (item) =>
        (kind === 'all' || kind === item.kind) &&
        item.price >= low &&
        item.price <= high &&
        item.name.toLowerCase().includes(words.trim().toLowerCase()),
    );
    if (sort === 'low') some.sort((a, b) => a.price - b.price);
    if (sort === 'high') some.sort((a, b) => b.price - a.price);
    return some;
  });
  const lines = createMemo(() => goods.filter(({ id }) => basket()[id]));
  const count = () => lines().reduce((sum, { id }) => sum + basket()[id]!, 0);
  const toPay = () => {
    const total = lines().reduce((sum, { id, price }) => sum + price * basket()[id]!, 0);
    // Free shipping from $40.
    return total >= 40 ? total : total + 5;
  };
  const change = (some: Partial<typeof everything>) =>
    setFilter((filter) => ({ ...filter, ...some }));

  // One part of the page is shown at a time.
  const show = (name: View) => {
    setView(name);
    // Drawn at once, so that the focus finds its place.
    flush();
    scrollTo(0, 0);
    const title = page.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  };
  const setAmount = (id: string, amount: number) =>
    setBasket((basket) => ({ ...basket, [id]: amount }));
  const add = ({ id }: Item) => {
    setAmount(id, Math.min(9, (basket()[id] ?? 0) + 1));
    drawer.show();
  };
  const look = (item: Item) => {
    setDetail(item);
    dialog.show();
  };
  const addDetail = () => {
    dialog.close();
    add(detail());
  };

  let paying = false;
  const pay = () => {
    paying = true;
    drawer.close();
  };
  const closed = () => {
    // The closing drawer gives the focus back to its button; the checkout takes it after that.
    if (paying) show('checkout');
    paying = false;
  };
  const back = () => {
    show('shop');
    drawer.show();
  };
  const done = () => {
    setBasket({});
    show('done');
  };
  const again = () => {
    setOrders((orders) => orders + 1);
    show('shop');
  };

  return (
    <div ref={(el) => (page = el)} class="store">
      <header class="store-top">
        <bb-navbar sticky label="Main">
          <a slot="brand" class="store-brand" href="#shop">
            Bean &amp; Cup
          </a>
          <a href="#shop" aria-current="page">
            Shop
          </a>
          <a href="#stories">Stories</a>
          <a href="#help">Help</a>
          <bb-indicator slot="end" class="store-count" count={count()} label="Things in the basket">
            <bb-button size="sm" variant="ghost" onClick={() => drawer.show()}>
              Basket
            </bb-button>
          </bb-indicator>
        </bb-navbar>
      </header>
      <main class="store-shop" data-view="shop" hidden={view() !== 'shop'}>
        <h1 tabindex={-1}>Everything for a good cup</h1>
        <form class="store-filters" role="search" onSubmit={(event) => event.preventDefault()}>
          <bb-input
            prop:value={filter().words}
            onInput={(event) => change({ words: (event.target as BbInput).value })}
            name="search"
            type="search"
            label="Search"
            clearable
            ref={(el) => el.addEventListener('bb-clear', () => change({ words: '' }))}
          />
          <bb-select
            prop:value={filter().sort}
            onChange={(event) => change({ sort: (event.target as BbSelect).value })}
            name="sort"
            label="Order by"
          >
            <bb-option value="popular">Most loved</bb-option>
            <bb-option value="low">Lowest price</bb-option>
            <bb-option value="high">Highest price</bb-option>
          </bb-select>
          <bb-range-slider
            prop:value={filter().price}
            onInput={(event) => change({ price: (event.target as BbRangeSlider).value })}
            name="price"
            label="Price in dollars"
            min={0}
            max={60}
            step={5}
            show-value
          />
        </form>
        <div class="store-kinds">
          <bb-segmented
            prop:value={filter().kind}
            onChange={(event) => change({ kind: (event.target as BbSegmented).value })}
            aria-label="Kind"
          >
            <bb-segment value="all">All</bb-segment>
            <bb-segment value="coffee">Coffee</bb-segment>
            <bb-segment value="cups">Cups</bb-segment>
            <bb-segment value="tools">Tools</bb-segment>
          </bb-segmented>
          <span class="store-found" role="status">
            {found().length === 1 ? '1 thing' : `${found().length} things`}
          </span>
        </div>
        <ul class="store-goods">
          <For each={found()}>
            {(item) => (
              <li>
                <bb-card>
                  <img slot="media" src={picture(item)} alt="" width="640" height="440" />
                  <h2 slot="heading">{item.name}</h2>
                  <p>
                    <strong>${item.price}</strong>
                  </p>
                  <bb-button
                    slot="footer"
                    size="sm"
                    aria-label={`Add ${item.name}`}
                    onClick={() => add(item)}
                  >
                    Add
                  </bb-button>
                  <bb-button
                    slot="footer"
                    size="sm"
                    variant="ghost"
                    aria-label={`Details of ${item.name}`}
                    onClick={() => look(item)}
                  >
                    Details
                  </bb-button>
                </bb-card>
              </li>
            )}
          </For>
        </ul>
        <Show when={found().length === 0}>
          <bb-empty-state class="store-none" framed>
            <h2 slot="heading">Nothing fits</h2>
            Try another word or a wider price.
            <bb-button slot="actions" variant="ghost" onClick={() => change(everything)}>
              Show everything
            </bb-button>
          </bb-empty-state>
        </Show>
      </main>
      <main data-view="checkout" hidden={view() !== 'checkout'}>
        <For each={[orders()]}>
          {() => <Checkout total={toPay()} onBack={back} onDone={done} />}
        </For>
      </main>
      <main data-view="done" hidden={view() !== 'done'}>
        <bb-empty-state class="store-done">
          <bb-sticker slot="picture" shape="burst" size="lg">
            Yes!
          </bb-sticker>
          <h1 slot="heading" tabindex={-1}>
            Your order is on its way
          </h1>
          We roast on Tuesday and write to you when the parcel leaves.
          <bb-button slot="actions" onClick={again}>
            Back to the shop
          </bb-button>
        </bb-empty-state>
      </main>
      <bb-footer>
        <div slot="brand">
          <strong class="store-brand">Bean &amp; Cup</strong>
          <p>Free shipping from $40.</p>
        </div>
        <bb-footer-group label="Help">
          <a href="#shipping">Shipping</a>
          <a href="#returns">Returns</a>
        </bb-footer-group>
        <bb-footer-group label="About">
          <a href="#farms">Our farms</a>
          <a href="#stories">Stories</a>
        </bb-footer-group>
        <span slot="legal">2026 Bean &amp; Cup</span>
      </bb-footer>
      <bb-dialog ref={(el) => (dialog = el as BbDialog)} class="store-detail">
        <h2 slot="heading">{detail().name}</h2>
        <img src={picture(detail())} alt="" width="640" height="440" />
        <p>{detail().text}</p>
        <bb-button slot="footer" onClick={addDetail}>
          Add for ${detail().price}
        </bb-button>
      </bb-dialog>
      <bb-drawer
        ref={(el) => {
          drawer = el as BbDrawer;
          el.addEventListener('bb-after-close', closed);
        }}
        class="store-basket"
      >
        <h2 slot="heading">Your basket</h2>
        <Show
          when={count() > 0}
          fallback={
            <bb-empty-state size="sm">
              <h3 slot="heading">Still empty</h3>
              Pick a roast to begin.
            </bb-empty-state>
          }
        >
          <bb-list label="Basket">
            <For each={lines()}>
              {(line) => (
                <bb-list-item description={`$${line.price}`}>
                  <span>{line.name}</span>
                  <bb-number-field
                    slot="end"
                    min={0}
                    max={9}
                    size="sm"
                    aria-label={`How many: ${line.name}`}
                    prop:value={basket()[line.id]}
                    onChange={(event) =>
                      setAmount(line.id, (event.target as BbNumberField).value ?? 0)
                    }
                  />
                </bb-list-item>
              )}
            </For>
          </bb-list>
        </Show>
        <div slot="footer" class="store-pay" hidden={count() === 0}>
          <p>
            To pay <strong role="status">${toPay()}</strong>
          </p>
          <bb-button onClick={pay}>Go to checkout</bb-button>
        </div>
      </bb-drawer>
    </div>
  );
}
