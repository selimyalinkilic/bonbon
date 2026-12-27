<script setup lang="ts">
import {
  BbButton,
  BbCard,
  BbDialog,
  BbDrawer,
  BbEmptyState,
  BbFooter,
  BbFooterGroup,
  BbIndicator,
  BbInput,
  BbList,
  BbListItem,
  BbNavbar,
  BbNumberField,
  BbOption,
  BbRangeSlider,
  BbSegment,
  BbSegmented,
  BbSelect,
  BbSticker,
} from '@bonbon-ui/vue';
import { computed, nextTick, ref, useTemplateRef } from 'vue';

import Checkout from '../../blocks/vue/checkout.vue';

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

const view = ref<View>('shop');
const filter = ref({ ...everything });
// How many of each, by the id.
const basket = ref<Record<string, number>>({});
const detail = ref(goods[0]!);
// Every order begins with an empty form.
const orders = ref(0);
const page = useTemplateRef<HTMLElement>('page');
const drawer = useTemplateRef<InstanceType<typeof BbDrawer>>('drawer');
const dialog = useTemplateRef<InstanceType<typeof BbDialog>>('dialog');

const found = computed(() => {
  const { words, sort, price, kind } = filter.value;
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
const lines = computed(() => goods.filter(({ id }) => basket.value[id]));
const count = computed(() => lines.value.reduce((sum, { id }) => sum + basket.value[id]!, 0));
const toPay = computed(() => {
  const total = lines.value.reduce((sum, { id, price }) => sum + price * basket.value[id]!, 0);
  // Free shipping from $40.
  return total >= 40 ? total : total + 5;
});

// One part of the page is shown at a time.
const show = async (name: View) => {
  view.value = name;
  await nextTick();
  scrollTo(0, 0);
  const title = page.value?.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
  if (!title) return;
  title.tabIndex = -1;
  title.focus();
};
const add = ({ id }: Item) => {
  basket.value[id] = Math.min(9, (basket.value[id] ?? 0) + 1);
  drawer.value?.$el.show();
};
const look = (item: Item) => {
  detail.value = item;
  dialog.value?.$el.show();
};
const addDetail = () => {
  dialog.value?.$el.close();
  add(detail.value);
};
const setAmount = (id: string, event: Event) => {
  basket.value[id] = (event.target as HTMLElement & { value: number | null }).value ?? 0;
};

let paying = false;
const pay = () => {
  paying = true;
  drawer.value?.$el.close();
};
const closed = () => {
  // The closing drawer gives the focus back to its button; the checkout takes it after that.
  if (paying) void show('checkout');
  paying = false;
};
const back = async () => {
  await show('shop');
  drawer.value?.$el.show();
};
const done = () => {
  basket.value = {};
  void show('done');
};
const again = () => {
  orders.value += 1;
  void show('shop');
};
</script>

<template>
  <div ref="page" class="store">
    <header class="store-top">
      <BbNavbar sticky label="Main">
        <a slot="brand" class="store-brand" href="#shop">Bean &amp; Cup</a>
        <a href="#shop" aria-current="page">Shop</a>
        <a href="#stories">Stories</a>
        <a href="#help">Help</a>
        <BbIndicator slot="end" class="store-count" :count="count" label="Things in the basket">
          <BbButton size="sm" variant="ghost" @click="drawer?.$el.show()">Basket</BbButton>
        </BbIndicator>
      </BbNavbar>
    </header>

    <main class="store-shop" data-view="shop" :hidden="view !== 'shop'">
      <h1 tabindex="-1">Everything for a good cup</h1>
      <form class="store-filters" role="search" @submit.prevent>
        <BbInput
          v-model="filter.words"
          name="search"
          type="search"
          label="Search"
          clearable
          @bb-clear="filter.words = ''"
        />
        <BbSelect v-model="filter.sort" name="sort" label="Order by">
          <BbOption value="popular">Most loved</BbOption>
          <BbOption value="low">Lowest price</BbOption>
          <BbOption value="high">Highest price</BbOption>
        </BbSelect>
        <BbRangeSlider
          v-model="filter.price"
          name="price"
          label="Price in dollars"
          :min="0"
          :max="60"
          :step="5"
          show-value
        />
      </form>
      <div class="store-kinds">
        <BbSegmented v-model="filter.kind" aria-label="Kind">
          <BbSegment value="all">All</BbSegment>
          <BbSegment value="coffee">Coffee</BbSegment>
          <BbSegment value="cups">Cups</BbSegment>
          <BbSegment value="tools">Tools</BbSegment>
        </BbSegmented>
        <span class="store-found" role="status">
          {{ found.length === 1 ? '1 thing' : `${found.length} things` }}
        </span>
      </div>
      <ul class="store-goods">
        <li v-for="item in found" :key="item.id">
          <BbCard>
            <img slot="media" :src="picture(item)" alt="" width="640" height="440" />
            <h2 slot="heading">{{ item.name }}</h2>
            <p>
              <strong>${{ item.price }}</strong>
            </p>
            <BbButton slot="footer" size="sm" :aria-label="`Add ${item.name}`" @click="add(item)">
              Add
            </BbButton>
            <BbButton
              slot="footer"
              size="sm"
              variant="ghost"
              :aria-label="`Details of ${item.name}`"
              @click="look(item)"
            >
              Details
            </BbButton>
          </BbCard>
        </li>
      </ul>
      <BbEmptyState v-if="found.length === 0" class="store-none" framed>
        <h2 slot="heading">Nothing fits</h2>
        Try another word or a wider price.
        <BbButton slot="actions" variant="ghost" @click="filter = { ...everything }">
          Show everything
        </BbButton>
      </BbEmptyState>
    </main>

    <main data-view="checkout" :hidden="view !== 'checkout'">
      <Checkout :key="orders" :total="toPay" @back.prevent="back" @done="done" />
    </main>

    <main data-view="done" :hidden="view !== 'done'">
      <BbEmptyState class="store-done">
        <BbSticker slot="picture" shape="burst" size="lg">Yes!</BbSticker>
        <h1 slot="heading" tabindex="-1">Your order is on its way</h1>
        We roast on Tuesday and write to you when the parcel leaves.
        <BbButton slot="actions" @click="again">Back to the shop</BbButton>
      </BbEmptyState>
    </main>

    <BbFooter>
      <div slot="brand">
        <strong class="store-brand">Bean &amp; Cup</strong>
        <p>Free shipping from $40.</p>
      </div>
      <BbFooterGroup label="Help">
        <a href="#shipping">Shipping</a>
        <a href="#returns">Returns</a>
      </BbFooterGroup>
      <BbFooterGroup label="About">
        <a href="#farms">Our farms</a>
        <a href="#stories">Stories</a>
      </BbFooterGroup>
      <span slot="legal">2026 Bean &amp; Cup</span>
    </BbFooter>

    <BbDialog ref="dialog" class="store-detail">
      <h2 slot="heading">{{ detail.name }}</h2>
      <img :src="picture(detail)" alt="" width="640" height="440" />
      <p>{{ detail.text }}</p>
      <BbButton slot="footer" @click="addDetail">Add for ${{ detail.price }}</BbButton>
    </BbDialog>

    <BbDrawer ref="drawer" class="store-basket" @bb-after-close="closed">
      <h2 slot="heading">Your basket</h2>
      <BbList v-if="count > 0" label="Basket">
        <BbListItem v-for="{ id, name, price } in lines" :key="id" :description="`$${price}`">
          <span>{{ name }}</span>
          <BbNumberField
            slot="end"
            :min="0"
            :max="9"
            size="sm"
            :aria-label="`How many: ${name}`"
            :value="basket[id]"
            @change="setAmount(id, $event)"
          />
        </BbListItem>
      </BbList>
      <BbEmptyState v-else size="sm">
        <h3 slot="heading">Still empty</h3>
        Pick a roast to begin.
      </BbEmptyState>
      <div slot="footer" class="store-pay" :hidden="count === 0">
        <p>
          To pay
          <strong role="status">${{ toPay }}</strong>
        </p>
        <BbButton @click="pay">Go to checkout</BbButton>
      </div>
    </BbDrawer>
  </div>
</template>
