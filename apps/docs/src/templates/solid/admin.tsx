import '@bonbon-ui/solid';
import '@bonbon-ui/solid/charts';
import '@bonbon-ui/charts';
import 'bonbon-ui/avatar';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/drawer';
import 'bonbon-ui/icon';
import 'bonbon-ui/input';
import 'bonbon-ui/list';
import 'bonbon-ui/pagination';
import 'bonbon-ui/popover';
import 'bonbon-ui/progress';
import 'bonbon-ui/segmented';
import 'bonbon-ui/sidebar';
import 'bonbon-ui/stat';
import 'bonbon-ui/table';
import 'bonbon-ui/timeline';
import 'bonbon-ui/toast';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSegmented } from 'bonbon-ui/segmented';
import type { BbSidebar } from 'bonbon-ui/sidebar';
import type { BbTable, TableColumn } from 'bonbon-ui/table';
import { toast } from 'bonbon-ui/toast';
import { For, Show, createMemo, createSignal, flush } from 'solid-js';

import { Settings } from '../../blocks/solid/settings';

type State = 'new' | 'packed' | 'sent';
interface Order {
  id: string;
  who: string;
  what: string;
  total: number;
  state: State;
}

// The orders: load them from your own server.
const start: Order[] = [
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
];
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
      {
        name: 'In the shop',
        values: [420, 410, 450, 470, 520, 560, 580, 590, 510, 480, 500, 610],
      },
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

type Time = keyof typeof sales;

export function Admin() {
  let page!: HTMLElement;
  let sidebar!: BbSidebar;
  let drawer!: BbDrawer;
  const [orders, setOrders] = createSignal(start);
  const [view, setView] = createSignal('overview');
  const [time, setTime] = createSignal<Time>('week');
  const [words, setWords] = createSignal('');
  const [stage, setStage] = createSignal('all');
  const [sort, setSort] = createSignal({ key: '', direction: '' as BbTable['sortDirection'] });
  const [wanted, setWanted] = createSignal(1);
  const [selected, setSelected] = createSignal<string[]>([]);
  /** The order in the drawer. */
  const [order, setOrder] = createSignal(start[0]!);

  // The entries of the menu show one part of the page at a time.
  const go = (name: string, event: MouseEvent) => {
    event.preventDefault();
    setView(name);
    // Drawn at once, so that the focus finds its place.
    flush();
    scrollTo(0, 0);
    const title = page.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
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
          setOrder(orders().find((one) => one.id === row['id'])!);
          drawer.show();
        });
        return button;
      },
    },
  ];

  const found = createMemo(() => {
    const word = words().trim().toLowerCase();
    const some = orders().filter(
      ({ state, who }) =>
        (stage() === 'all' || stage() === state) && who.toLowerCase().includes(word),
    );
    const { key, direction } = sort();
    const by = key as keyof Order;
    if (key && direction) {
      some.sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0));
      if (direction === 'descending') some.reverse();
    }
    return some;
  });
  const total = () => Math.max(1, Math.ceil(found().length / perPage));
  const current = () => Math.min(wanted(), total());
  const rows = createMemo(() => found().slice((current() - 1) * perPage, current() * perPage));
  const waiting = () => orders().filter(({ state }) => state === 'new').length;
  const chosen = () =>
    orders().filter(({ id, state }) => state === 'new' && selected().includes(id));

  /** Another list of orders: nothing is chosen in it yet. */
  const turn = (to: number) => {
    setWanted(to);
    setSelected([]);
  };
  const search = (text: string) => {
    setWords(text);
    turn(1);
  };
  const chooseStage = (stage: string) => {
    setStage(stage);
    turn(1);
  };
  const onSort = (event: Event) => {
    // All pages are sorted together, not only the rows on the screen.
    event.preventDefault();
    const { key, direction } = (event as CustomEvent).detail;
    setSort({ key, direction });
    setSelected([]);
  };
  const choose = (event: Event) => setSelected([...(event.target as BbTable).selected]);
  const pack = () => {
    const some = chosen();
    setOrders((all) =>
      all.map((order) => (some.includes(order) ? { ...order, state: 'packed' } : order)),
    );
    setSelected([]);
    toast({
      variant: 'success',
      message: some.length === 1 ? 'One order is packed.' : `${some.length} orders are packed.`,
    });
  };
  /** How far the order in the drawer has come. */
  const statusOf = (index: number) => {
    const { step } = states[order().state];
    return index < step ? 'done' : index === step ? 'current' : 'upcoming';
  };

  return (
    <div class="admin">
      <bb-sidebar ref={(el) => (sidebar = el as BbSidebar)} label="Main" collapsible>
        <div slot="header" class="admin-brand">
          Bean &amp; Cup
        </div>
        <For each={menu}>
          {(group) => (
            <bb-sidebar-group label={group.label}>
              <For each={group.entries}>
                {(entry) => (
                  <bb-sidebar-item
                    href={`#${entry.name}`}
                    current={view() === entry.name}
                    onClick={(event) => go(entry.name, event)}
                  >
                    <bb-icon slot="icon" name={entry.icon} />
                    {entry.title}
                    <Show when={entry.name === 'orders' && waiting() > 0}>
                      <bb-badge slot="end" size="sm">
                        {waiting()}
                      </bb-badge>
                    </Show>
                  </bb-sidebar-item>
                )}
              </For>
            </bb-sidebar-group>
          )}
        </For>
      </bb-sidebar>
      <div class="admin-page">
        <header>
          <bb-button class="admin-menu" size="sm" variant="ghost" onClick={() => sidebar.show()}>
            Menu
          </bb-button>
          <bb-popover placement="bottom-end" label="Messages">
            <bb-button slot="trigger" size="sm" variant="ghost">
              Messages
            </bb-button>
            <bb-list plain label="Messages">
              <bb-list-item description="Ten minutes ago">The courier comes at three</bb-list-item>
              <bb-list-item description="This morning">Winter roast is running low</bb-list-item>
            </bb-list>
          </bb-popover>
          <bb-avatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
        </header>
        <main ref={(el) => (page = el)}>
          <section data-view="overview" hidden={view() !== 'overview'}>
            <h1 tabindex={-1}>Good morning, Maya</h1>
            <div class="admin-stats">
              <bb-stat framed size="sm" label="Orders" value="1,284" change="12%">
                <bb-sparkline prop:values={[82, 91, 78, 95, 104, 99, 118]} area />
              </bb-stat>
              <bb-stat framed size="sm" label="Income" value="$18.4k" change="6%">
                <bb-sparkline prop:values={[12, 14, 13, 15, 17, 16, 18]} area />
              </bb-stat>
              <bb-stat
                framed
                size="sm"
                label="Returns"
                value="18"
                change="4%"
                trend="down"
                tone="good"
              >
                <bb-sparkline prop:values={[31, 26, 28, 22, 24, 19, 18]} type="bars" />
              </bb-stat>
            </div>
            <bb-card class="admin-sales">
              <h2 slot="heading">Orders</h2>
              <bb-segmented
                prop:value={time()}
                onChange={(event) => setTime((event.target as BbSegmented).value as Time)}
                size="sm"
                aria-label="Time"
              >
                <bb-segment value="week">Week</bb-segment>
                <bb-segment value="year">Year</bb-segment>
              </bb-segmented>
              <bb-bar-chart
                label="Orders"
                stacked
                with-table
                prop:labels={sales[time()].labels}
                prop:series={sales[time()].series}
              />
            </bb-card>
            <div class="admin-columns">
              <bb-card>
                <h2 slot="heading">This week</h2>
                <div class="admin-goals">
                  <bb-progress label="Parcels packed" value={28} max={42} show-value />
                  <bb-progress label="Beans roasted" value={90} show-value />
                  <bb-progress label="Letters answered" value={45} show-value />
                </div>
              </bb-card>
              <bb-card>
                <h2 slot="heading">Today</h2>
                <bb-timeline label="Today">
                  <bb-timeline-item time="08:10" heading="Roaster warmed up" />
                  <bb-timeline-item time="09:30" heading="Packing 42 parcels" status="current" />
                  <bb-timeline-item time="15:00" heading="Courier arrives" status="upcoming" />
                </bb-timeline>
              </bb-card>
            </div>
          </section>
          <section data-view="orders" hidden={view() !== 'orders'}>
            <h1 tabindex={-1}>Orders</h1>
            <div class="admin-tools">
              <bb-input
                type="search"
                label="Search a customer"
                clearable
                prop:value={words()}
                onInput={(event) => search((event.target as BbInput).value)}
                ref={(el) => el.addEventListener('bb-clear', () => search(''))}
              />
              <bb-segmented
                prop:value={stage()}
                aria-label="State"
                onChange={(event) => chooseStage((event.target as BbSegmented).value)}
              >
                <bb-segment value="all">All</bb-segment>
                <bb-segment value="new">New</bb-segment>
                <bb-segment value="packed">Packed</bb-segment>
                <bb-segment value="sent">Sent</bb-segment>
              </bb-segmented>
              <bb-button class="admin-pack" disabled={chosen().length === 0} onClick={pack}>
                Mark as packed
              </bb-button>
            </div>
            <bb-table
              label="Newest first"
              selectable
              empty="No order fits."
              prop:columns={columns}
              prop:rows={rows()}
              prop:selected={selected()}
              prop:sortKey={sort().key}
              prop:sortDirection={sort().direction}
              onChange={choose}
              ref={(el) => el.addEventListener('bb-sort', onSort)}
            />
            <bb-pagination
              label="Pages of orders"
              page={current()}
              total={total()}
              hidden={total() === 1}
              ref={(el) =>
                el.addEventListener('bb-page-change', (event) =>
                  turn((event as CustomEvent).detail.page),
                )
              }
            />
          </section>
          <section data-view="customers" hidden={view() !== 'customers'}>
            <h1 tabindex={-1}>Customers</h1>
            <bb-list label="Customers">
              <bb-list-item description="12 orders, Winter roast">
                <bb-avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" />
                Maya Chen<bb-badge slot="end">Regular</bb-badge>
              </bb-list-item>
              <bb-list-item description="31 orders, Office box">
                <bb-avatar slot="start" name="Ada Park" src="/demo/person-2.svg" />
                Ada Park
                <bb-badge slot="end" variant="info">
                  Office
                </bb-badge>
              </bb-list-item>
              <bb-list-item description="4 orders, Espresso">
                <bb-avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" />
                Leo Novak<bb-badge slot="end">Regular</bb-badge>
              </bb-list-item>
              <bb-list-item description="First order last week">
                <bb-avatar slot="start" name="Omar Haddad" src="/demo/person-4.svg" />
                Omar Haddad
                <bb-badge slot="end" variant="success">
                  New
                </bb-badge>
              </bb-list-item>
            </bb-list>
          </section>
          <section data-view="settings" hidden={view() !== 'settings'}>
            <Settings />
          </section>
        </main>
      </div>
      <bb-drawer ref={(el) => (drawer = el as BbDrawer)} class="admin-order">
        <h2 slot="heading">Order {order().id}</h2>
        <dl>
          <div>
            <dt>Customer</dt>
            <dd>{order().who}</dd>
          </div>
          <div>
            <dt>Order</dt>
            <dd>{order().what}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>${order().total}</dd>
          </div>
        </dl>
        <bb-timeline label="Way of the order">
          <For each={['Paid', 'Packed', 'Sent']}>
            {(heading, index) => <bb-timeline-item heading={heading} status={statusOf(index())} />}
          </For>
        </bb-timeline>
      </bb-drawer>
      <bb-toast-region placement="bottom-end" />
    </div>
  );
}
