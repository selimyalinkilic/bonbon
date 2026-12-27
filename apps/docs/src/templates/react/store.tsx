import {
  Button,
  Card,
  Dialog,
  Drawer,
  EmptyState,
  Footer,
  FooterGroup,
  Indicator,
  Input,
  List,
  ListItem,
  Navbar,
  NumberField,
  Option,
  RangeSlider,
  Segment,
  Segmented,
  Select,
  Sticker,
} from '@bonbon-ui/react';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbInput } from 'bonbon-ui/input';
import type { BbNumberField } from 'bonbon-ui/number-field';
import type { BbRangeSlider } from 'bonbon-ui/range-slider';
import type { BbSegmented } from 'bonbon-ui/segmented';
import type { BbSelect } from 'bonbon-ui/select';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { Checkout } from '../../blocks/react/checkout';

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
  const [view, setView] = useState<View>('shop');
  const [filter, setFilter] = useState(everything);
  // How many of each, by the id.
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [detail, setDetail] = useState(goods[0]!);
  const [orders, setOrders] = useState(0);
  const page = useRef<HTMLDivElement>(null);
  const drawer = useRef<BbDrawer>(null);
  const dialog = useRef<BbDialog>(null);
  const paying = useRef(false);

  const choose = (change: Partial<typeof everything>) =>
    setFilter((all) => ({ ...all, ...change }));
  const [low = 0, high = 60] = filter.price.split('/').map(Number);
  const found = goods.filter(
    (item) =>
      (filter.kind === 'all' || filter.kind === item.kind) &&
      item.price >= low &&
      item.price <= high &&
      item.name.toLowerCase().includes(filter.words.trim().toLowerCase()),
  );
  if (filter.sort === 'low') found.sort((a, b) => a.price - b.price);
  if (filter.sort === 'high') found.sort((a, b) => b.price - a.price);

  const lines = goods.filter(({ id }) => basket[id]);
  const count = lines.reduce((sum, { id }) => sum + basket[id]!, 0);
  const total = lines.reduce((sum, { id, price }) => sum + price * basket[id]!, 0);
  // Free shipping from $40.
  const toPay = total >= 40 ? total : total + 5;

  // One part of the page is shown at a time.
  const show = (name: View) => {
    // Drawn at once, so that the focus finds its place.
    flushSync(() => setView(name));
    scrollTo(0, 0);
    const title = page.current?.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  };
  const add = ({ id }: Item) => {
    setBasket((all) => ({ ...all, [id]: Math.min(9, (all[id] ?? 0) + 1) }));
    drawer.current?.show();
  };

  return (
    <div className="store" ref={page}>
      <header className="store-top">
        <Navbar sticky label="Main">
          <a slot="brand" className="store-brand" href="#shop">
            Bean &amp; Cup
          </a>
          <a href="#shop" aria-current="page">
            Shop
          </a>
          <a href="#stories">Stories</a>
          <a href="#help">Help</a>
          <Indicator slot="end" className="store-count" count={count} label="Things in the basket">
            <Button size="sm" variant="ghost" onClick={() => drawer.current?.show()}>
              Basket
            </Button>
          </Indicator>
        </Navbar>
      </header>

      <main className="store-shop" data-view="shop" hidden={view !== 'shop'}>
        <h1 tabIndex={-1}>Everything for a good cup</h1>
        <form className="store-filters" role="search" onSubmit={(event) => event.preventDefault()}>
          <Input
            name="search"
            type="search"
            label="Search"
            clearable
            value={filter.words}
            onInput={(event) => choose({ words: (event.target as BbInput).value })}
            onClear={() => choose({ words: '' })}
          />
          <Select
            name="sort"
            label="Order by"
            value={filter.sort}
            onChange={(event) => choose({ sort: (event.target as BbSelect).value })}
          >
            <Option value="popular">Most loved</Option>
            <Option value="low">Lowest price</Option>
            <Option value="high">Highest price</Option>
          </Select>
          <RangeSlider
            name="price"
            label="Price in dollars"
            min={0}
            max={60}
            step={5}
            value={filter.price}
            showValue
            onInput={(event) => choose({ price: (event.target as BbRangeSlider).value })}
          />
        </form>
        <div className="store-kinds">
          <Segmented
            value={filter.kind}
            aria-label="Kind"
            onChange={(event) => choose({ kind: (event.target as BbSegmented).value })}
          >
            <Segment value="all">All</Segment>
            <Segment value="coffee">Coffee</Segment>
            <Segment value="cups">Cups</Segment>
            <Segment value="tools">Tools</Segment>
          </Segmented>
          <span className="store-found" role="status">
            {found.length === 1 ? '1 thing' : `${found.length} things`}
          </span>
        </div>
        <ul className="store-goods">
          {found.map((item) => (
            <li key={item.id}>
              <Card>
                <img slot="media" src={picture(item)} alt="" width="640" height="440" />
                <h2 slot="heading">{item.name}</h2>
                <p>
                  <strong>${item.price}</strong>
                </p>
                <Button
                  slot="footer"
                  size="sm"
                  aria-label={`Add ${item.name}`}
                  onClick={() => add(item)}
                >
                  Add
                </Button>
                <Button
                  slot="footer"
                  size="sm"
                  variant="ghost"
                  aria-label={`Details of ${item.name}`}
                  onClick={() => {
                    setDetail(item);
                    dialog.current?.show();
                  }}
                >
                  Details
                </Button>
              </Card>
            </li>
          ))}
        </ul>
        {found.length === 0 && (
          <EmptyState className="store-none" framed>
            <h2 slot="heading">Nothing fits</h2>
            Try another word or a wider price.
            <Button slot="actions" variant="ghost" onClick={() => setFilter(everything)}>
              Show everything
            </Button>
          </EmptyState>
        )}
      </main>

      <main data-view="checkout" hidden={view !== 'checkout'}>
        {/* Every order begins with an empty form. */}
        <Checkout
          key={orders}
          total={toPay}
          onBack={() => {
            show('shop');
            drawer.current?.show();
          }}
          onDone={() => {
            setBasket({});
            show('done');
          }}
        />
      </main>

      <main data-view="done" hidden={view !== 'done'}>
        <EmptyState className="store-done">
          <Sticker slot="picture" shape="burst" size="lg">
            Yes!
          </Sticker>
          <h1 slot="heading" tabIndex={-1}>
            Your order is on its way
          </h1>
          We roast on Tuesday and write to you when the parcel leaves.
          <Button
            slot="actions"
            onClick={() => {
              setOrders(orders + 1);
              show('shop');
            }}
          >
            Back to the shop
          </Button>
        </EmptyState>
      </main>

      <Footer>
        <div slot="brand">
          <strong className="store-brand">Bean &amp; Cup</strong>
          <p>Free shipping from $40.</p>
        </div>
        <FooterGroup label="Help">
          <a href="#shipping">Shipping</a>
          <a href="#returns">Returns</a>
        </FooterGroup>
        <FooterGroup label="About">
          <a href="#farms">Our farms</a>
          <a href="#stories">Stories</a>
        </FooterGroup>
        <span slot="legal">2026 Bean &amp; Cup</span>
      </Footer>

      <Dialog ref={dialog} className="store-detail">
        <h2 slot="heading">{detail.name}</h2>
        <img src={picture(detail)} alt="" width="640" height="440" />
        <p>{detail.text}</p>
        <Button
          slot="footer"
          onClick={() => {
            dialog.current?.close();
            add(detail);
          }}
        >
          {`Add for $${detail.price}`}
        </Button>
      </Dialog>

      <Drawer
        ref={drawer}
        className="store-basket"
        onAfterClose={() => {
          // The closing drawer gives the focus back to its button; the checkout takes it after that.
          if (paying.current) show('checkout');
          paying.current = false;
        }}
      >
        <h2 slot="heading">Your basket</h2>
        {count > 0 ? (
          <List label="Basket">
            {lines.map(({ id, name, price }) => (
              <ListItem key={id} description={`$${price}`}>
                <span>{name}</span>
                <NumberField
                  slot="end"
                  min={0}
                  max={9}
                  size="sm"
                  aria-label={`How many: ${name}`}
                  value={basket[id]!}
                  onChange={(event) => {
                    const amount = (event.target as BbNumberField).value ?? 0;
                    setBasket((all) => ({ ...all, [id]: amount }));
                  }}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState size="sm">
            <h3 slot="heading">Still empty</h3>
            Pick a roast to begin.
          </EmptyState>
        )}
        <div slot="footer" className="store-pay" hidden={count === 0}>
          <p>
            To pay <strong role="status">${toPay}</strong>
          </p>
          <Button
            onClick={() => {
              paying.current = true;
              drawer.current?.close();
            }}
          >
            Go to checkout
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
