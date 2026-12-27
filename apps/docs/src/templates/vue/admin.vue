<script setup lang="ts">
import {
  BbAvatar,
  BbBadge,
  BbButton,
  BbCard,
  BbDrawer,
  BbIcon,
  BbInput,
  BbList,
  BbListItem,
  BbPagination,
  BbPopover,
  BbProgress,
  BbSegment,
  BbSegmented,
  BbSidebar,
  BbSidebarGroup,
  BbSidebarItem,
  BbStat,
  BbTable,
  BbTimeline,
  BbTimelineItem,
  BbToastRegion,
} from '@bonbon-ui/vue';
import { BbBarChart, BbSparkline } from '@bonbon-ui/vue/charts';
import type { BbTable as TableElement, TableColumn } from 'bonbon-ui/table';
import { toast } from 'bonbon-ui/toast';
import { computed, nextTick, ref, useTemplateRef } from 'vue';

import Settings from '../../blocks/vue/settings.vue';

type State = 'new' | 'packed' | 'sent';
interface Order {
  id: string;
  who: string;
  what: string;
  total: number;
  state: State;
}

// The orders: load them from your own server.
const orders = ref<Order[]>([
  { id: '1042', who: 'Maya Chen', what: 'Winter roast', total: 21, state: 'new' },
  { id: '1041', who: 'Ada Park', what: 'Office box', total: 64, state: 'new' },
  { id: '1040', who: 'Leo Novak', what: 'Espresso', total: 14, state: 'new' },
  { id: '1039', who: 'Ines Roy', what: 'Lake cup', total: 24, state: 'new' },
  { id: '1038', who: 'Omar Haddad', what: 'Hand grinder', total: 56, state: 'packed' },
  { id: '1037', who: 'Maya Chen', what: 'Paper filters', total: 6, state: 'packed' },
  { id: '1036', who: 'Nora Lind', what: 'Morning roast', total: 16, state: 'packed' },
  { id: '1035', who: 'Ada Park', what: 'Office box', total: 64, state: 'sent' },
  { id: '1034', who: 'Tom Baker', what: 'Swan kettle', total: 48, state: 'sent' },
  { id: '1033', who: 'Leo Novak', what: 'Espresso', total: 14, state: 'sent' },
  { id: '1032', who: 'Nora Lind', what: 'Travel mug', total: 29, state: 'sent' },
]);
const sales = {
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [
      { name: 'Online', values: [31, 38, 27, 42, 51, 64, 45] },
      { name: 'In the shop', values: [22, 25, 19, 30, 36, 58, 40] },
    ],
  },
  year: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    series: [
      { name: 'Online', values: [610, 580, 640, 660, 700, 690, 650, 620, 720, 760, 840, 910] },
      { name: 'In the shop', values: [420, 410, 450, 470, 520, 560, 580, 590, 510, 480, 500, 610] },
    ],
  },
};
const states = {
  new: { text: 'New', variant: 'warning', step: 1 },
  packed: { text: 'Packed', variant: 'info', step: 2 },
  sent: { text: 'Sent', variant: 'success', step: 3 },
} as const;
const menu = [
  {
    label: 'Shop',
    entries: [
      { name: 'overview', icon: 'home', title: 'Overview' },
      { name: 'orders', icon: 'inbox', title: 'Orders' },
      { name: 'customers', icon: 'user', title: 'Customers' },
    ],
  },
  { label: 'Account', entries: [{ name: 'settings', icon: 'settings', title: 'Settings' }] },
];
const perPage = 6;

const view = ref('overview');
const time = ref<keyof typeof sales>('week');
const words = ref('');
const state = ref('all');
const sort = ref({ key: '', direction: '' as TableElement['sortDirection'] });
const wanted = ref(1);
const selected = ref<string[]>([]);
const order = ref(orders.value[0]!);
const page = useTemplateRef<HTMLElement>('page');
const sidebar = useTemplateRef<InstanceType<typeof BbSidebar>>('sidebar');
const drawer = useTemplateRef<InstanceType<typeof BbDrawer>>('drawer');

// The entries of the menu show one part of the page at a time.
const go = async (name: string) => {
  view.value = name;
  await nextTick();
  scrollTo(0, 0);
  const title = page.value?.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
  if (!title) return;
  title.tabIndex = -1;
  title.focus();
};

/** The cells of the table are plain elements. */
const columns: TableColumn[] = [
  { key: 'who', label: 'Customer', sortable: true },
  { key: 'what', label: 'Order' },
  { key: 'total', label: 'Total', sortable: true, render: (value) => `$${value as number}` },
  {
    key: 'state',
    label: 'State',
    render: (value) => {
      const { text, variant } = states[value as State];
      const badge = document.createElement('bb-badge');
      badge.variant = variant;
      badge.textContent = text;
      return badge;
    },
  },
  {
    key: 'id',
    label: 'Number',
    render: (id, row) => {
      const button = document.createElement('bb-button');
      button.size = 'sm';
      button.variant = 'ghost';
      button.textContent = id as string;
      button.setAttribute('aria-label', `Open order ${id as string}`);
      button.addEventListener('click', () => {
        order.value = orders.value.find((one) => one.id === row['id'])!;
        drawer.value?.$el.show();
      });
      return button;
    },
  },
];

const found = computed(() => {
  const word = words.value.trim().toLowerCase();
  const some = orders.value.filter(
    (order) =>
      (state.value === 'all' || state.value === order.state) &&
      order.who.toLowerCase().includes(word),
  );
  const { key, direction } = sort.value;
  const by = key as keyof Order;
  if (key && direction) {
    some.sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0));
    if (direction === 'descending') some.reverse();
  }
  return some;
});
const total = computed(() => Math.max(1, Math.ceil(found.value.length / perPage)));
const current = computed(() => Math.min(wanted.value, total.value));
const rows = computed(() =>
  found.value
    .slice((current.value - 1) * perPage, current.value * perPage)
    .map((order) => ({ ...order })),
);
const waiting = computed(() => orders.value.filter((order) => order.state === 'new').length);
const chosen = computed(() =>
  orders.value.filter(({ id, state }) => state === 'new' && selected.value.includes(id)),
);

/** Another list of orders: nothing is chosen in it yet. */
const turn = (to: number) => {
  wanted.value = to;
  selected.value = [];
};
const search = (text: string) => {
  words.value = text;
  turn(1);
};
const onSort = (event: CustomEvent) => {
  // All pages are sorted together, not only the rows on the screen.
  event.preventDefault();
  const { key, direction } = event.detail;
  sort.value = { key, direction };
  selected.value = [];
};
const choose = (event: Event) => {
  selected.value = [...(event.target as TableElement).selected];
};
const pack = () => {
  const some = chosen.value;
  for (const order of some) order.state = 'packed';
  selected.value = [];
  toast({
    variant: 'success',
    message: some.length === 1 ? 'One order is packed.' : `${some.length} orders are packed.`,
  });
};
/** How far the order in the drawer has come. */
const statusOf = (index: number) => {
  const { step } = states[order.value.state];
  return index < step ? 'done' : index === step ? 'current' : 'upcoming';
};
</script>

<template>
  <div class="admin">
    <BbSidebar ref="sidebar" label="Main" collapsible>
      <div slot="header" class="admin-brand">Bean &amp; Cup</div>
      <BbSidebarGroup v-for="{ label, entries } in menu" :key="label" :label="label">
        <BbSidebarItem
          v-for="{ name, icon, title } in entries"
          :key="name"
          :href="`#${name}`"
          :current="view === name"
          @click.prevent="go(name)"
        >
          <BbIcon slot="icon" :name="icon" />
          {{ title }}
          <BbBadge v-if="name === 'orders' && waiting > 0" slot="end" size="sm">
            {{ waiting }}
          </BbBadge>
        </BbSidebarItem>
      </BbSidebarGroup>
    </BbSidebar>

    <div class="admin-page">
      <header>
        <BbButton class="admin-menu" size="sm" variant="ghost" @click="sidebar?.$el.show()">
          Menu
        </BbButton>
        <BbPopover placement="bottom-end" label="Messages">
          <BbButton slot="trigger" size="sm" variant="ghost">Messages</BbButton>
          <BbList plain label="Messages">
            <BbListItem description="Ten minutes ago">The courier comes at three</BbListItem>
            <BbListItem description="This morning">Winter roast is running low</BbListItem>
          </BbList>
        </BbPopover>
        <BbAvatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
      </header>

      <main ref="page">
        <section data-view="overview" :hidden="view !== 'overview'">
          <h1 tabindex="-1">Good morning, Maya</h1>
          <div class="admin-stats">
            <BbStat framed size="sm" label="Orders" value="1,284" change="12%">
              <BbSparkline :values="[82, 91, 78, 95, 104, 99, 118]" area />
            </BbStat>
            <BbStat framed size="sm" label="Income" value="$18.4k" change="6%">
              <BbSparkline :values="[12, 14, 13, 15, 17, 16, 18]" area />
            </BbStat>
            <BbStat
              framed
              size="sm"
              label="Returns"
              value="18"
              change="4%"
              trend="down"
              tone="good"
            >
              <BbSparkline :values="[31, 26, 28, 22, 24, 19, 18]" type="bars" />
            </BbStat>
          </div>
          <BbCard class="admin-sales">
            <h2 slot="heading">Orders</h2>
            <BbSegmented v-model="time" size="sm" aria-label="Time">
              <BbSegment value="week">Week</BbSegment>
              <BbSegment value="year">Year</BbSegment>
            </BbSegmented>
            <BbBarChart label="Orders" stacked with-table v-bind="sales[time]" />
          </BbCard>
          <div class="admin-columns">
            <BbCard>
              <h2 slot="heading">This week</h2>
              <div class="admin-goals">
                <BbProgress label="Parcels packed" :value="28" :max="42" show-value />
                <BbProgress label="Beans roasted" :value="90" show-value />
                <BbProgress label="Letters answered" :value="45" show-value />
              </div>
            </BbCard>
            <BbCard>
              <h2 slot="heading">Today</h2>
              <BbTimeline label="Today">
                <BbTimelineItem time="08:10" heading="Roaster warmed up" />
                <BbTimelineItem time="09:30" heading="Packing 42 parcels" status="current" />
                <BbTimelineItem time="15:00" heading="Courier arrives" status="upcoming" />
              </BbTimeline>
            </BbCard>
          </div>
        </section>

        <section data-view="orders" :hidden="view !== 'orders'">
          <h1 tabindex="-1">Orders</h1>
          <div class="admin-tools">
            <BbInput
              type="search"
              label="Search a customer"
              clearable
              :model-value="words"
              @update:model-value="search"
              @bb-clear="search('')"
            />
            <BbSegmented v-model="state" aria-label="State" @change="turn(1)">
              <BbSegment value="all">All</BbSegment>
              <BbSegment value="new">New</BbSegment>
              <BbSegment value="packed">Packed</BbSegment>
              <BbSegment value="sent">Sent</BbSegment>
            </BbSegmented>
            <BbButton class="admin-pack" :disabled="chosen.length === 0" @click="pack">
              Mark as packed
            </BbButton>
          </div>
          <BbTable
            label="Newest first"
            selectable
            empty="No order fits."
            :columns="columns"
            :rows="rows"
            :selected="selected"
            :sort-key="sort.key"
            :sort-direction="sort.direction"
            @change="choose"
            @bb-sort="onSort"
          />
          <BbPagination
            label="Pages of orders"
            :page="current"
            :total="total"
            :hidden="total === 1"
            @bb-page-change="turn($event.detail.page)"
          />
        </section>

        <section data-view="customers" :hidden="view !== 'customers'">
          <h1 tabindex="-1">Customers</h1>
          <BbList label="Customers">
            <BbListItem description="12 orders, Winter roast">
              <BbAvatar slot="start" name="Maya Chen" src="/demo/person-1.svg" />
              Maya Chen
              <BbBadge slot="end">Regular</BbBadge>
            </BbListItem>
            <BbListItem description="31 orders, Office box">
              <BbAvatar slot="start" name="Ada Park" src="/demo/person-2.svg" />
              Ada Park
              <BbBadge slot="end" variant="info">Office</BbBadge>
            </BbListItem>
            <BbListItem description="4 orders, Espresso">
              <BbAvatar slot="start" name="Leo Novak" src="/demo/person-3.svg" />
              Leo Novak
              <BbBadge slot="end">Regular</BbBadge>
            </BbListItem>
            <BbListItem description="First order last week">
              <BbAvatar slot="start" name="Omar Haddad" src="/demo/person-4.svg" />
              Omar Haddad
              <BbBadge slot="end" variant="success">New</BbBadge>
            </BbListItem>
          </BbList>
        </section>

        <section data-view="settings" :hidden="view !== 'settings'">
          <Settings />
        </section>
      </main>
    </div>

    <BbDrawer ref="drawer" class="admin-order">
      <h2 slot="heading">Order {{ order.id }}</h2>
      <dl>
        <div>
          <dt>Customer</dt>
          <dd>{{ order.who }}</dd>
        </div>
        <div>
          <dt>Order</dt>
          <dd>{{ order.what }}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>${{ order.total }}</dd>
        </div>
      </dl>
      <BbTimeline label="Way of the order">
        <BbTimelineItem
          v-for="(heading, index) in ['Paid', 'Packed', 'Sent']"
          :key="heading"
          :heading="heading"
          :status="statusOf(index)"
        />
      </BbTimeline>
    </BbDrawer>
    <BbToastRegion placement="bottom-end" />
  </div>
</template>
