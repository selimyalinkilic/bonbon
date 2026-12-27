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
} from '@bonbon-ui/react';
import { BarChart, Sparkline } from '@bonbon-ui/react/charts';
import type { BbDrawer } from 'bonbon-ui/drawer';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSegmented } from 'bonbon-ui/segmented';
import type { BbSidebar } from 'bonbon-ui/sidebar';
import type { BbTable, TableColumn } from 'bonbon-ui/table';
import { toast } from 'bonbon-ui/toast';
import { useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

import { Settings } from '../../blocks/react/settings';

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
      { name: 'In the shop', values: [420, 410, 450, 470, 520, 560, 580, 590, 510, 480, 500, 610] },
    ],
  },
};
const states = {
  new: { text: 'New', variant: 'warning', step: 1 },
  packed: { text: 'Packed', variant: 'info', step: 2 },
  sent: { text: 'Sent', variant: 'success', step: 3 },
} as const;
const perPage = 6;

/** The cells of the table are plain elements. */
const columnsOf = (open: (order: Order) => void): TableColumn[] => [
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
      button.addEventListener('click', () => open(row as unknown as Order));
      return button;
    },
  },
];

export function Admin() {
  const [view, setView] = useState('overview');
  const [time, setTime] = useState<keyof typeof sales>('week');
  const [orders, setOrders] = useState(start);
  const [words, setWords] = useState('');
  const [state, setState] = useState('all');
  const [sort, setSort] = useState<{ key: string; direction: string }>({ key: '', direction: '' });
  const [wanted, setWanted] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [order, setOrder] = useState(start[0]!);
  const page = useRef<HTMLElement>(null);
  const sidebar = useRef<BbSidebar>(null);
  const drawer = useRef<BbDrawer>(null);

  // The entries of the menu show one part of the page at a time.
  const entry = (name: string, icon: string, children: ReactNode) => (
    <SidebarItem
      href={`#${name}`}
      current={view === name}
      onClick={(event: MouseEvent) => {
        event.preventDefault();
        // Drawn at once, so that the focus finds its place.
        flushSync(() => setView(name));
        scrollTo(0, 0);
        const title = page.current?.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
        if (!title) return;
        title.tabIndex = -1;
        title.focus();
      }}
    >
      <Icon slot="icon" name={icon} />
      {children}
    </SidebarItem>
  );

  const columns = useMemo(
    () =>
      columnsOf((order) => {
        setOrder(order);
        drawer.current?.show();
      }),
    [],
  );
  const found = useMemo(() => {
    const some = orders.filter(
      (order) =>
        (state === 'all' || state === order.state) &&
        order.who.toLowerCase().includes(words.trim().toLowerCase()),
    );
    const key = sort.key as keyof Order;
    if (sort.key && sort.direction) {
      some.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
      if (sort.direction === 'descending') some.reverse();
    }
    return some;
  }, [orders, state, words, sort]);
  const total = Math.max(1, Math.ceil(found.length / perPage));
  const current = Math.min(wanted, total);
  const rows = useMemo(
    () => found.slice((current - 1) * perPage, current * perPage).map((order) => ({ ...order })),
    [found, current],
  );
  const waiting = orders.filter((order) => order.state === 'new').length;
  const chosen = orders.filter(({ id, state }) => state === 'new' && selected.includes(id));

  /** Another list of orders: nothing is chosen in it yet. */
  const turn = (to: number) => {
    setWanted(to);
    setSelected([]);
  };
  const search = (text: string) => {
    setWords(text);
    turn(1);
  };
  const pack = () => {
    setOrders((all) =>
      all.map((order) => (chosen.includes(order) ? { ...order, state: 'packed' } : order)),
    );
    setSelected([]);
    toast({
      variant: 'success',
      message: chosen.length === 1 ? 'One order is packed.' : `${chosen.length} orders are packed.`,
    });
  };

  return (
    <div className="admin">
      <Sidebar ref={sidebar} label="Main" collapsible>
        <div slot="header" className="admin-brand">
          Bean &amp; Cup
        </div>
        <SidebarGroup label="Shop">
          {entry('overview', 'home', 'Overview')}
          {entry(
            'orders',
            'inbox',
            <>
              Orders
              {waiting > 0 && (
                <Badge slot="end" size="sm">
                  {waiting}
                </Badge>
              )}
            </>,
          )}
          {entry('customers', 'user', 'Customers')}
        </SidebarGroup>
        <SidebarGroup label="Account">{entry('settings', 'settings', 'Settings')}</SidebarGroup>
      </Sidebar>

      <div className="admin-page">
        <header>
          <Button
            className="admin-menu"
            size="sm"
            variant="ghost"
            onClick={() => sidebar.current?.show()}
          >
            Menu
          </Button>
          <Popover placement="bottom-end" label="Messages">
            <Button slot="trigger" size="sm" variant="ghost">
              Messages
            </Button>
            <List plain label="Messages">
              <ListItem description="Ten minutes ago">The courier comes at three</ListItem>
              <ListItem description="This morning">Winter roast is running low</ListItem>
            </List>
          </Popover>
          <Avatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
        </header>

        <main ref={page}>
          <section data-view="overview" hidden={view !== 'overview'}>
            <h1 tabIndex={-1}>Good morning, Maya</h1>
            <div className="admin-stats">
              <Stat framed size="sm" label="Orders" value="1,284" change="12%">
                <Sparkline values={[82, 91, 78, 95, 104, 99, 118]} area />
              </Stat>
              <Stat framed size="sm" label="Income" value="$18.4k" change="6%">
                <Sparkline values={[12, 14, 13, 15, 17, 16, 18]} area />
              </Stat>
              <Stat
                framed
                size="sm"
                label="Returns"
                value="18"
                change="4%"
                trend="down"
                tone="good"
              >
                <Sparkline values={[31, 26, 28, 22, 24, 19, 18]} type="bars" />
              </Stat>
            </div>
            <Card className="admin-sales">
              <h2 slot="heading">Orders</h2>
              <Segmented
                value={time}
                size="sm"
                aria-label="Time"
                onChange={(event) =>
                  setTime((event.target as BbSegmented).value as keyof typeof sales)
                }
              >
                <Segment value="week">Week</Segment>
                <Segment value="year">Year</Segment>
              </Segmented>
              <BarChart label="Orders" stacked withTable {...sales[time]} />
            </Card>
            <div className="admin-columns">
              <Card>
                <h2 slot="heading">This week</h2>
                <div className="admin-goals">
                  <Progress label="Parcels packed" value={28} max={42} showValue />
                  <Progress label="Beans roasted" value={90} showValue />
                  <Progress label="Letters answered" value={45} showValue />
                </div>
              </Card>
              <Card>
                <h2 slot="heading">Today</h2>
                <Timeline label="Today">
                  <TimelineItem time="08:10" heading="Roaster warmed up" />
                  <TimelineItem time="09:30" heading="Packing 42 parcels" status="current" />
                  <TimelineItem time="15:00" heading="Courier arrives" status="upcoming" />
                </Timeline>
              </Card>
            </div>
          </section>

          <section data-view="orders" hidden={view !== 'orders'}>
            <h1 tabIndex={-1}>Orders</h1>
            <div className="admin-tools">
              <Input
                type="search"
                label="Search a customer"
                clearable
                value={words}
                onInput={(event) => search((event.target as BbInput).value)}
                onClear={() => search('')}
              />
              <Segmented
                value={state}
                aria-label="State"
                onChange={(event) => {
                  setState((event.target as BbSegmented).value);
                  turn(1);
                }}
              >
                <Segment value="all">All</Segment>
                <Segment value="new">New</Segment>
                <Segment value="packed">Packed</Segment>
                <Segment value="sent">Sent</Segment>
              </Segmented>
              <Button className="admin-pack" disabled={chosen.length === 0} onClick={pack}>
                Mark as packed
              </Button>
            </div>
            <Table
              label="Newest first"
              selectable
              empty="No order fits."
              columns={columns}
              rows={rows}
              selected={selected}
              sortKey={sort.key}
              sortDirection={sort.direction as BbTable['sortDirection']}
              onChange={(event) => setSelected([...(event.target as BbTable).selected])}
              onSort={(event) => {
                // All pages are sorted together, not only the rows on the screen.
                event.preventDefault();
                const { key, direction } = event.detail;
                setSort({ key, direction });
                setSelected([]);
              }}
            />
            <Pagination
              label="Pages of orders"
              page={current}
              total={total}
              hidden={total === 1}
              onPageChange={(event) => turn(event.detail.page)}
            />
          </section>

          <section data-view="customers" hidden={view !== 'customers'}>
            <h1 tabIndex={-1}>Customers</h1>
            <List label="Customers">
              <ListItem description="12 orders, Winter roast">
                <Avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" />
                Maya Chen
                <Badge slot="end">Regular</Badge>
              </ListItem>
              <ListItem description="31 orders, Office box">
                <Avatar slot="start" name="Ada Park" src="/demo/person-2.svg" />
                Ada Park
                <Badge slot="end" variant="info">
                  Office
                </Badge>
              </ListItem>
              <ListItem description="4 orders, Espresso">
                <Avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" />
                Leo Novak
                <Badge slot="end">Regular</Badge>
              </ListItem>
              <ListItem description="First order last week">
                <Avatar slot="start" name="Omar Haddad" src="/demo/person-4.svg" />
                Omar Haddad
                <Badge slot="end" variant="success">
                  New
                </Badge>
              </ListItem>
            </List>
          </section>

          <section data-view="settings" hidden={view !== 'settings'}>
            <Settings />
          </section>
        </main>
      </div>

      <Drawer ref={drawer} className="admin-order">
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
          {['Paid', 'Packed', 'Sent'].map((heading, index) => {
            const { step } = states[order.state];
            const status = index < step ? 'done' : index === step ? 'current' : 'upcoming';
            return <TimelineItem key={heading} heading={heading} status={status} />;
          })}
        </Timeline>
      </Drawer>
      <ToastRegion placement="bottom-end" />
    </div>
  );
}
