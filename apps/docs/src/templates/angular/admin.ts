import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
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
} from '@bonbon-ui/angular';
import { BbBarChart, BbSparkline } from '@bonbon-ui/angular/charts';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import type { TableColumn } from 'bonbon-ui/table';
import { toast } from 'bonbon-ui/toast';

import { Settings } from '../../blocks/angular/settings';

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

@Component({
  selector: 'app-admin',
  imports: [
    BbAvatar,
    BbBadge,
    BbBarChart,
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
    BbSparkline,
    BbStat,
    BbTable,
    BbTimeline,
    BbTimelineItem,
    BbToastRegion,
    Settings,
  ],
  template: `
    <div class="admin">
      <bb-sidebar #sidebar label="Main" [collapsible]="true">
        <div slot="header" class="admin-brand">Bean &amp; Cup</div>
        @for (group of menu; track group.label) {
          <bb-sidebar-group [label]="group.label">
            @for (entry of group.entries; track entry.name) {
              <bb-sidebar-item
                [href]="'#' + entry.name"
                [current]="view() === entry.name"
                (click)="go(entry.name, $event)"
              >
                <bb-icon slot="icon" [name]="entry.icon" />
                {{ entry.title }}
                @if (entry.name === 'orders' && waiting() > 0) {
                  <bb-badge slot="end" size="sm">{{ waiting() }}</bb-badge>
                }
              </bb-sidebar-item>
            }
          </bb-sidebar-group>
        }
      </bb-sidebar>

      <div class="admin-page">
        <header>
          <bb-button
            class="admin-menu"
            size="sm"
            variant="ghost"
            (click)="this.sidebar().nativeElement.show()"
          >
            Menu
          </bb-button>
          <bb-popover placement="bottom-end" label="Messages">
            <bb-button slot="trigger" size="sm" variant="ghost">Messages</bb-button>
            <bb-list [plain]="true" label="Messages">
              <bb-list-item description="Ten minutes ago">The courier comes at three</bb-list-item>
              <bb-list-item description="This morning">Winter roast is running low</bb-list-item>
            </bb-list>
          </bb-popover>
          <bb-avatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
        </header>

        <main>
          <section data-view="overview" [hidden]="view() !== 'overview'">
            <h1 tabindex="-1">Good morning, Maya</h1>
            <div class="admin-stats">
              <bb-stat [framed]="true" size="sm" label="Orders" value="1,284" change="12%">
                <bb-sparkline [values]="[82, 91, 78, 95, 104, 99, 118]" [area]="true" />
              </bb-stat>
              <bb-stat [framed]="true" size="sm" label="Income" value="$18.4k" change="6%">
                <bb-sparkline [values]="[12, 14, 13, 15, 17, 16, 18]" [area]="true" />
              </bb-stat>
              <bb-stat
                [framed]="true"
                size="sm"
                label="Returns"
                value="18"
                change="4%"
                trend="down"
                tone="good"
              >
                <bb-sparkline [values]="[31, 26, 28, 22, 24, 19, 18]" type="bars" />
              </bb-stat>
            </div>
            <bb-card class="admin-sales">
              <h2 slot="heading">Orders</h2>
              <bb-segmented
                [value]="time()"
                (change)="time.set($any($event.target).value)"
                size="sm"
                aria-label="Time"
              >
                <bb-segment value="week">Week</bb-segment>
                <bb-segment value="year">Year</bb-segment>
              </bb-segmented>
              <bb-bar-chart
                label="Orders"
                [stacked]="true"
                [withTable]="true"
                [labels]="sales[time()].labels"
                [series]="sales[time()].series"
              />
            </bb-card>
            <div class="admin-columns">
              <bb-card>
                <h2 slot="heading">This week</h2>
                <div class="admin-goals">
                  <bb-progress label="Parcels packed" [value]="28" [max]="42" [showValue]="true" />
                  <bb-progress label="Beans roasted" [value]="90" [showValue]="true" />
                  <bb-progress label="Letters answered" [value]="45" [showValue]="true" />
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

          <section data-view="orders" [hidden]="view() !== 'orders'">
            <h1 tabindex="-1">Orders</h1>
            <div class="admin-tools">
              <bb-input
                type="search"
                label="Search a customer"
                [clearable]="true"
                [value]="words()"
                (input)="search($any($event.target).value)"
                (bbClear)="search('')"
              />
              <bb-segmented
                [value]="stage()"
                aria-label="State"
                (change)="chooseStage($any($event.target).value)"
              >
                <bb-segment value="all">All</bb-segment>
                <bb-segment value="new">New</bb-segment>
                <bb-segment value="packed">Packed</bb-segment>
                <bb-segment value="sent">Sent</bb-segment>
              </bb-segmented>
              <bb-button class="admin-pack" [disabled]="chosen().length === 0" (click)="pack()">
                Mark as packed
              </bb-button>
            </div>
            <bb-table
              label="Newest first"
              [selectable]="true"
              empty="No order fits."
              [columns]="columns"
              [rows]="rows()"
              [selected]="selected()"
              [sortKey]="sort().key"
              [sortDirection]="$any(sort().direction)"
              (change)="selected.set([...$any($event.target).selected])"
              (bbSort)="onSort($event)"
            />
            <bb-pagination
              label="Pages of orders"
              [page]="current()"
              [total]="total()"
              [hidden]="total() === 1"
              (bbPageChange)="turn($event.detail.page)"
            />
          </section>

          <section data-view="customers" [hidden]="view() !== 'customers'">
            <h1 tabindex="-1">Customers</h1>
            <bb-list label="Customers">
              <bb-list-item description="12 orders, Winter roast">
                <bb-avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" />
                Maya Chen
                <bb-badge slot="end">Regular</bb-badge>
              </bb-list-item>
              <bb-list-item description="31 orders, Office box">
                <bb-avatar slot="start" name="Ada Park" src="/demo/person-2.svg" />
                Ada Park
                <bb-badge slot="end" variant="info">Office</bb-badge>
              </bb-list-item>
              <bb-list-item description="4 orders, Espresso">
                <bb-avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" />
                Leo Novak
                <bb-badge slot="end">Regular</bb-badge>
              </bb-list-item>
              <bb-list-item description="First order last week">
                <bb-avatar slot="start" name="Omar Haddad" src="/demo/person-4.svg" />
                Omar Haddad
                <bb-badge slot="end" variant="success">New</bb-badge>
              </bb-list-item>
            </bb-list>
          </section>

          <section data-view="settings" [hidden]="view() !== 'settings'">
            <app-settings />
          </section>
        </main>
      </div>

      <bb-drawer #drawer class="admin-order">
        <h2 slot="heading">Order {{ order().id }}</h2>
        <dl>
          <div>
            <dt>Customer</dt>
            <dd>{{ order().who }}</dd>
          </div>
          <div>
            <dt>Order</dt>
            <dd>{{ order().what }}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{{ '$' + order().total }}</dd>
          </div>
        </dl>
        <bb-timeline label="Way of the order">
          @for (heading of ['Paid', 'Packed', 'Sent']; track heading) {
            <bb-timeline-item [heading]="heading" [status]="statusOf($index)" />
          }
        </bb-timeline>
      </bb-drawer>
      <bb-toast-region placement="bottom-end" />
    </div>
  `,
})
export class Admin {
  readonly injector = inject(Injector);
  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  readonly sidebar = viewChild.required('sidebar', { read: ElementRef });
  readonly drawer = viewChild.required('drawer', { read: ElementRef });
  readonly sales = sales;
  readonly menu = menu;

  readonly orders = signal(start);
  readonly view = signal('overview');
  readonly time = signal<keyof typeof sales>('week');
  readonly words = signal('');
  readonly stage = signal('all');
  readonly sort = signal({ key: '', direction: '' });
  readonly wanted = signal(1);
  readonly selected = signal<string[]>([]);
  /** The order in the drawer. */
  readonly order = signal(start[0]!);

  /** The cells of the table are plain elements. */
  readonly columns: TableColumn[] = [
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
          this.order.set(this.orders().find((one) => one.id === row['id'])!);
          this.drawer().nativeElement.show();
        });
        return button;
      },
    },
  ];

  readonly found = computed(() => {
    const word = this.words().trim().toLowerCase();
    const stage = this.stage();
    const some = this.orders().filter(
      ({ state, who }) => (stage === 'all' || stage === state) && who.toLowerCase().includes(word),
    );
    const { key, direction } = this.sort();
    const by = key as keyof Order;
    if (key && direction) {
      some.sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0));
      if (direction === 'descending') some.reverse();
    }
    return some;
  });
  readonly total = computed(() => Math.max(1, Math.ceil(this.found().length / perPage)));
  readonly current = computed(() => Math.min(this.wanted(), this.total()));
  readonly rows = computed(() =>
    this.found().slice((this.current() - 1) * perPage, this.current() * perPage),
  );
  readonly waiting = computed(() => this.orders().filter(({ state }) => state === 'new').length);
  readonly chosen = computed(() =>
    this.orders().filter(({ id, state }) => state === 'new' && this.selected().includes(id)),
  );

  // The entries of the menu show one part of the page at a time.
  async go(name: string, event: Event) {
    event.preventDefault();
    this.view.set(name);
    await this.drawn();
    scrollTo(0, 0);
    const title = this.host.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  }

  /** Another list of orders: nothing is chosen in it yet. */
  turn(to: number) {
    this.wanted.set(to);
    this.selected.set([]);
  }

  search(text: string) {
    this.words.set(text);
    this.turn(1);
  }

  chooseStage(stage: string) {
    this.stage.set(stage);
    this.turn(1);
  }

  onSort(event: CustomEvent<{ key: string; direction: string }>) {
    // All pages are sorted together, not only the rows on the screen.
    event.preventDefault();
    const { key, direction } = event.detail;
    this.sort.set({ key, direction });
    this.selected.set([]);
  }

  pack() {
    const some = this.chosen();
    this.orders.update((all) =>
      all.map((order) => (some.includes(order) ? { ...order, state: 'packed' } : order)),
    );
    this.selected.set([]);
    toast({
      variant: 'success',
      message: some.length === 1 ? 'One order is packed.' : `${some.length} orders are packed.`,
    });
  }

  /** How far the order in the drawer has come. */
  statusOf(index: number) {
    const { step } = states[this.order().state];
    return index < step ? 'done' : index === step ? 'current' : 'upcoming';
  }

  /** Waits until the page is drawn again, so that the focus finds its place. */
  private drawn() {
    return new Promise<void>((done) => afterNextRender(done, { injector: this.injector }));
  }
}
