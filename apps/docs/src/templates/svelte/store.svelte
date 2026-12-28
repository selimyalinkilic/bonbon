<script lang="ts">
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
  } from '@bonbon-ui/svelte';
  import type { BbDialog } from 'bonbon-ui/dialog';
  import type { BbDrawer } from 'bonbon-ui/drawer';
  import type { BbNumberField } from 'bonbon-ui/number-field';
  import { tick } from 'svelte';

  import Checkout from '../../blocks/svelte/checkout.svelte';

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

  let view = $state<View>('shop');
  let filter = $state({ ...everything });
  // How many of each, by the id.
  let basket = $state<Record<string, number>>({});
  let detail = $state(goods[0]!);
  // Every order begins with an empty form.
  let orders = $state(0);
  let page = $state<HTMLElement>();
  let drawer = $state<BbDrawer | null>(null);
  let dialog = $state<BbDialog | null>(null);

  const found = $derived.by(() => {
    const { words, sort, price, kind } = filter;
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
  const lines = $derived(goods.filter(({ id }) => basket[id]));
  const count = $derived(lines.reduce((sum, { id }) => sum + basket[id]!, 0));
  const toPay = $derived.by(() => {
    const total = lines.reduce((sum, { id, price }) => sum + price * basket[id]!, 0);
    // Free shipping from $40.
    return total >= 40 ? total : total + 5;
  });

  // One part of the page is shown at a time.
  const show = async (name: View) => {
    view = name;
    await tick();
    scrollTo(0, 0);
    const title = page?.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  };
  const add = ({ id }: Item) => {
    basket[id] = Math.min(9, (basket[id] ?? 0) + 1);
    drawer?.show();
  };
  const look = (item: Item) => {
    detail = item;
    dialog?.show();
  };
  const addDetail = () => {
    dialog?.close();
    add(detail);
  };
  const setAmount = (id: string, event: Event) => {
    basket[id] = (event.target as BbNumberField).value ?? 0;
  };

  let paying = false;
  const pay = () => {
    paying = true;
    drawer?.close();
  };
  const closed = () => {
    // The closing drawer gives the focus back to its button; the checkout takes it after that.
    if (paying) void show('checkout');
    paying = false;
  };
  const back = async () => {
    await show('shop');
    drawer?.show();
  };
  const done = () => {
    basket = {};
    void show('done');
  };
  const again = () => {
    orders += 1;
    void show('shop');
  };
</script>

<div bind:this={page} class="store">
  <header class="store-top">
    <Navbar sticky label="Main">
      {#snippet children()}
        <a slot="brand" class="store-brand" href="#shop">Bean &amp; Cup</a>
        <a href="#shop" aria-current="page">Shop</a>
        <a href="#stories">Stories</a>
        <a href="#help">Help</a>
        <Indicator slot="end" class="store-count" {count} label="Things in the basket">
          <Button size="sm" variant="ghost" onclick={() => drawer?.show()}>Basket</Button>
        </Indicator>
      {/snippet}
    </Navbar>
  </header>

  <main class="store-shop" data-view="shop" hidden={view !== 'shop'}>
    <h1 tabindex="-1">Everything for a good cup</h1>
    <form class="store-filters" role="search" onsubmit={(event) => event.preventDefault()}>
      <Input
        bind:value={filter.words}
        name="search"
        type="search"
        label="Search"
        clearable
        onbb-clear={() => (filter.words = '')}
      />
      <Select bind:value={filter.sort} name="sort" label="Order by">
        <Option value="popular">Most loved</Option>
        <Option value="low">Lowest price</Option>
        <Option value="high">Highest price</Option>
      </Select>
      <RangeSlider
        bind:value={filter.price}
        name="price"
        label="Price in dollars"
        min={0}
        max={60}
        step={5}
        showValue
      />
    </form>
    <div class="store-kinds">
      <Segmented bind:value={filter.kind} aria-label="Kind">
        <Segment value="all">All</Segment>
        <Segment value="coffee">Coffee</Segment>
        <Segment value="cups">Cups</Segment>
        <Segment value="tools">Tools</Segment>
      </Segmented>
      <span class="store-found" role="status">
        {found.length === 1 ? '1 thing' : `${found.length} things`}
      </span>
    </div>
    <ul class="store-goods">
      {#each found as item (item.id)}
        <li>
          <Card>
            {#snippet children()}
              <img slot="media" src={picture(item)} alt="" width="640" height="440" />
              <h2 slot="heading">{item.name}</h2>
              <p><strong>${item.price}</strong></p>
              <Button
                slot="footer"
                size="sm"
                aria-label={`Add ${item.name}`}
                onclick={() => add(item)}
              >
                Add
              </Button>
              <Button
                slot="footer"
                size="sm"
                variant="ghost"
                aria-label={`Details of ${item.name}`}
                onclick={() => look(item)}
              >
                Details
              </Button>
            {/snippet}
          </Card>
        </li>
      {/each}
    </ul>
    {#if found.length === 0}
      <EmptyState class="store-none" framed>
        {#snippet children()}
          <h2 slot="heading">Nothing fits</h2>
          Try another word or a wider price.
          <Button slot="actions" variant="ghost" onclick={() => (filter = { ...everything })}>
            Show everything
          </Button>
        {/snippet}
      </EmptyState>
    {/if}
  </main>

  <main data-view="checkout" hidden={view !== 'checkout'}>
    {#key orders}
      <Checkout total={toPay} onback={back} ondone={done} />
    {/key}
  </main>

  <main data-view="done" hidden={view !== 'done'}>
    <EmptyState class="store-done">
      {#snippet children()}
        <Sticker slot="picture" shape="burst" size="lg">Yes!</Sticker>
        <h1 slot="heading" tabindex="-1">Your order is on its way</h1>
        We roast on Tuesday and write to you when the parcel leaves.
        <Button slot="actions" onclick={again}>Back to the shop</Button>
      {/snippet}
    </EmptyState>
  </main>

  <Footer>
    {#snippet children()}
      <div slot="brand">
        <strong class="store-brand">Bean &amp; Cup</strong>
        <p>Free shipping from $40.</p>
      </div>
      <FooterGroup label="Help">
        <a href="#shipping">Shipping</a><a href="#returns">Returns</a>
      </FooterGroup>
      <FooterGroup label="About">
        <a href="#farms">Our farms</a><a href="#stories">Stories</a>
      </FooterGroup>
      <span slot="legal">2026 Bean &amp; Cup</span>
    {/snippet}
  </Footer>

  <Dialog bind:el={dialog} class="store-detail">
    {#snippet children()}
      <h2 slot="heading">{detail.name}</h2>
      <img src={picture(detail)} alt="" width="640" height="440" />
      <p>{detail.text}</p>
      <Button slot="footer" onclick={addDetail}>Add for ${detail.price}</Button>
    {/snippet}
  </Dialog>

  <Drawer bind:el={drawer} class="store-basket" onbb-after-close={closed}>
    {#snippet children()}
      <h2 slot="heading">Your basket</h2>
      {#if count > 0}
        <List label="Basket">
          {#each lines as { id, name, price } (id)}
            <ListItem description={`$${price}`}>
              {#snippet children()}
                <span>{name}</span>
                <NumberField
                  slot="end"
                  min={0}
                  max={9}
                  size="sm"
                  aria-label={`How many: ${name}`}
                  value={basket[id]}
                  onchange={(event) => setAmount(id, event)}
                />
              {/snippet}
            </ListItem>
          {/each}
        </List>
      {:else}
        <EmptyState size="sm">
          {#snippet children()}
            <h3 slot="heading">Still empty</h3>
            Pick a roast to begin.
          {/snippet}
        </EmptyState>
      {/if}
      <div slot="footer" class="store-pay" hidden={count === 0}>
        <p>To pay <strong role="status">${toPay}</strong></p>
        <Button onclick={pay}>Go to checkout</Button>
      </div>
    {/snippet}
  </Drawer>
</div>
