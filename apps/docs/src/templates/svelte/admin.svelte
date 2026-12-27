<script lang="ts">
  import {
    Avatar,
    Badge,
    Button,
    Card,
    Drawer,
    Icon,
    Input,
    List,
    ListItem,
    Pagination,
    Popover,
    Progress,
    Segment,
    Segmented,
    Sidebar,
    SidebarGroup,
    SidebarItem,
    Stat,
    Table,
    Timeline,
    TimelineItem,
    ToastRegion,
  } from '@bonbon-ui/svelte';
  import { BarChart, Sparkline } from '@bonbon-ui/svelte/charts';
  import 'bonbon-ui/badge';
  import 'bonbon-ui/button';
  import type { BbDrawer } from 'bonbon-ui/drawer';
  import type { BbInput } from 'bonbon-ui/input';
  import type { BbSidebar } from 'bonbon-ui/sidebar';
  import type { BbTable, TableColumn } from 'bonbon-ui/table';
  import { toast } from 'bonbon-ui/toast';
  import { tick } from 'svelte';

  import Settings from '../../blocks/svelte/settings.svelte';

  type State = 'new' | 'packed' | 'sent';
  interface Order {
    id: string;
    who: string;
    what: string;
    total: number;
    state: State;
  }

  // The orders: load them from your own server.
  let orders = $state<Order[]>([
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

  let view = $state('overview');
  let time = $state<keyof typeof sales>('week');
  let words = $state('');
  let stage = $state('all');
  let sort = $state({ key: '', direction: '' as BbTable['sortDirection'] });
  let wanted = $state(1);
  let selected = $state<string[]>([]);
  let order = $state<Order>(orders[0]!);
  let page = $state<HTMLElement>();
  let sidebar = $state<BbSidebar | null>(null);
  let drawer = $state<BbDrawer | null>(null);

  // The entries of the menu show one part of the page at a time.
  const go = async (name: string) => {
    view = name;
    await tick();
    scrollTo(0, 0);
    const title = page?.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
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
          order = orders.find((one) => one.id === row['id'])!;
          drawer?.show();
        });
        return button;
      },
    },
  ];

  const found = $derived.by(() => {
    const word = words.trim().toLowerCase();
    const some = orders.filter(
      (order) =>
        (stage === 'all' || stage === order.state) && order.who.toLowerCase().includes(word),
    );
    const { key, direction } = sort;
    const by = key as keyof Order;
    if (key && direction) {
      some.sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0));
      if (direction === 'descending') some.reverse();
    }
    return some;
  });
  const total = $derived(Math.max(1, Math.ceil(found.length / perPage)));
  const current = $derived(Math.min(wanted, total));
  const rows = $derived(
    found.slice((current - 1) * perPage, current * perPage).map((order) => ({ ...order })),
  );
  const waiting = $derived(orders.filter((order) => order.state === 'new').length);
  const chosen = $derived(
    orders.filter(({ id, state }) => state === 'new' && selected.includes(id)),
  );

  /** Another list of orders: nothing is chosen in it yet. */
  const turn = (to: number) => {
    wanted = to;
    selected = [];
  };
  const search = (text: string) => {
    words = text;
    turn(1);
  };
  const onSort = (event: CustomEvent) => {
    // All pages are sorted together, not only the rows on the screen.
    event.preventDefault();
    const { key, direction } = event.detail;
    sort = { key, direction };
    selected = [];
  };
  const choose = (event: Event) => {
    selected = [...(event.target as BbTable).selected];
  };
  const pack = () => {
    const some = chosen;
    for (const order of some) order.state = 'packed';
    selected = [];
    toast({
      variant: 'success',
      message: some.length === 1 ? 'One order is packed.' : `${some.length} orders are packed.`,
    });
  };
  /** How far the order in the drawer has come. */
  const statusOf = (index: number) => {
    const { step } = states[order.state];
    return index < step ? 'done' : index === step ? 'current' : 'upcoming';
  };
</script>

<div class="admin">
  <Sidebar bind:el={sidebar} label="Main" collapsible>
    {#snippet children()}
      <div slot="header" class="admin-brand">Bean &amp; Cup</div>
      {#each menu as { label, entries } (label)}
        <SidebarGroup {label}>
          {#each entries as { name, icon, title } (name)}
            <SidebarItem
              href={`#${name}`}
              current={view === name}
              onclick={(event) => {
                event.preventDefault();
                go(name);
              }}
            >
              {#snippet children()}
                <Icon slot="icon" name={icon} />
                {title}
                {#if name === 'orders' && waiting > 0}
                  <Badge slot="end" size="sm">{waiting}</Badge>
                {/if}
              {/snippet}
            </SidebarItem>
          {/each}
        </SidebarGroup>
      {/each}
    {/snippet}
  </Sidebar>

  <div class="admin-page">
    <header>
      <Button class="admin-menu" size="sm" variant="ghost" onclick={() => sidebar?.show()}>
        Menu
      </Button>
      <Popover placement="bottom-end" label="Messages">
        {#snippet children()}
          <Button slot="trigger" size="sm" variant="ghost">Messages</Button>
          <List plain label="Messages">
            <ListItem description="Ten minutes ago">The courier comes at three</ListItem>
            <ListItem description="This morning">Winter roast is running low</ListItem>
          </List>
        {/snippet}
      </Popover>
      <Avatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
    </header>

    <main bind:this={page}>
      <section data-view="overview" hidden={view !== 'overview'}>
        <h1 tabindex="-1">Good morning, Maya</h1>
        <div class="admin-stats">
          <Stat framed size="sm" label="Orders" value="1,284" change="12%">
            <Sparkline values={[82, 91, 78, 95, 104, 99, 118]} area />
          </Stat>
          <Stat framed size="sm" label="Income" value="$18.4k" change="6%">
            <Sparkline values={[12, 14, 13, 15, 17, 16, 18]} area />
          </Stat>
          <Stat framed size="sm" label="Returns" value="18" change="4%" trend="down" tone="good">
            <Sparkline values={[31, 26, 28, 22, 24, 19, 18]} type="bars" />
          </Stat>
        </div>
        <Card class="admin-sales">
          {#snippet children()}
            <h2 slot="heading">Orders</h2>
            <Segmented bind:value={time} size="sm" aria-label="Time">
              <Segment value="week">Week</Segment>
              <Segment value="year">Year</Segment>
            </Segmented>
            <BarChart label="Orders" stacked withTable {...sales[time]} />
          {/snippet}
        </Card>
        <div class="admin-columns">
          <Card>
            {#snippet children()}
              <h2 slot="heading">This week</h2>
              <div class="admin-goals">
                <Progress label="Parcels packed" value={28} max={42} showValue />
                <Progress label="Beans roasted" value={90} showValue />
                <Progress label="Letters answered" value={45} showValue />
              </div>
            {/snippet}
          </Card>
          <Card>
            {#snippet children()}
              <h2 slot="heading">Today</h2>
              <Timeline label="Today">
                <TimelineItem time="08:10" heading="Roaster warmed up" />
                <TimelineItem time="09:30" heading="Packing 42 parcels" status="current" />
                <TimelineItem time="15:00" heading="Courier arrives" status="upcoming" />
              </Timeline>
            {/snippet}
          </Card>
        </div>
      </section>

      <section data-view="orders" hidden={view !== 'orders'}>
        <h1 tabindex="-1">Orders</h1>
        <div class="admin-tools">
          <Input
            type="search"
            label="Search a customer"
            clearable
            value={words}
            oninput={(event) => search((event.target as BbInput).value)}
            onbb-clear={() => search('')}
          />
          <Segmented bind:value={stage} aria-label="State" onchange={() => turn(1)}>
            <Segment value="all">All</Segment>
            <Segment value="new">New</Segment>
            <Segment value="packed">Packed</Segment>
            <Segment value="sent">Sent</Segment>
          </Segmented>
          <Button class="admin-pack" disabled={chosen.length === 0} onclick={pack}>
            Mark as packed
          </Button>
        </div>
        <Table
          label="Newest first"
          selectable
          empty="No order fits."
          {columns}
          {rows}
          {selected}
          sortKey={sort.key}
          sortDirection={sort.direction}
          onchange={choose}
          onbb-sort={onSort}
        />
        <Pagination
          label="Pages of orders"
          page={current}
          {total}
          hidden={total === 1}
          onbb-page-change={(event) => turn(event.detail.page)}
        />
      </section>

      <section data-view="customers" hidden={view !== 'customers'}>
        <h1 tabindex="-1">Customers</h1>
        <List label="Customers">
          <ListItem description="12 orders, Winter roast">
            {#snippet children()}
              <Avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" />Maya Chen<Badge
                slot="end"
              >
                Regular
              </Badge>
            {/snippet}
          </ListItem>
          <ListItem description="31 orders, Office box">
            {#snippet children()}
              <Avatar slot="start" name="Ada Park" src="/demo/person-2.svg" />Ada Park<Badge
                slot="end"
                variant="info"
              >
                Office
              </Badge>
            {/snippet}
          </ListItem>
          <ListItem description="4 orders, Espresso">
            {#snippet children()}
              <Avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" />Leo Novak<Badge
                slot="end"
              >
                Regular
              </Badge>
            {/snippet}
          </ListItem>
          <ListItem description="First order last week">
            {#snippet children()}
              <Avatar slot="start" name="Omar Haddad" src="/demo/person-4.svg" />Omar Haddad<Badge
                slot="end"
                variant="success"
              >
                New
              </Badge>
            {/snippet}
          </ListItem>
        </List>
      </section>

      <section data-view="settings" hidden={view !== 'settings'}>
        <Settings />
      </section>
    </main>
  </div>

  <Drawer bind:el={drawer} class="admin-order">
    {#snippet children()}
      <h2 slot="heading">Order {order.id}</h2>
      <dl>
        <div>
          <dt>Customer</dt>
          <dd>{order.who}</dd>
        </div>
        <div>
          <dt>Order</dt>
          <dd>{order.what}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>${order.total}</dd>
        </div>
      </dl>
      <Timeline label="Way of the order">
        {#each ['Paid', 'Packed', 'Sent'] as heading, index (heading)}
          <TimelineItem {heading} status={statusOf(index)} />
        {/each}
      </Timeline>
    {/snippet}
  </Drawer>
  <ToastRegion placement="bottom-end" />
</div>
