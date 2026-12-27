import '@bonbon-ui/solid';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/icon';
import 'bonbon-ui/indicator';
import 'bonbon-ui/sidebar';
import 'bonbon-ui/stat';
import 'bonbon-ui/table';
import 'bonbon-ui/timeline';
import type { BbSidebar } from 'bonbon-ui/sidebar';

const columns = [
  { key: 'who', label: 'Customer', sortable: true },
  { key: 'what', label: 'Order' },
  { key: 'total', label: 'Total', sortable: true },
];
// Load these from your own server.
const orders = [
  { id: '1', who: 'Maya Chen', what: 'Winter roast', total: 21 },
  { id: '2', who: 'Ada Park', what: 'Office box', total: 64 },
  { id: '3', who: 'Leo Novak', what: 'Espresso', total: 14 },
];

export function Dashboard() {
  let sidebar!: BbSidebar;

  return (
    <div class="dash">
      <bb-sidebar ref={(el) => (sidebar = el as BbSidebar)} label="Shop" collapsible>
        <div slot="header" class="dash-brand">
          Bean &amp; Cup
        </div>
        <bb-sidebar-group label="Shop">
          <bb-sidebar-item href="#overview" current>
            <bb-icon slot="icon" name="home" />
            Overview
          </bb-sidebar-item>
          <bb-sidebar-item href="#orders">
            <bb-icon slot="icon" name="inbox" />
            Orders
            <bb-badge slot="end" size="sm">
              4
            </bb-badge>
          </bb-sidebar-item>
          <bb-sidebar-item href="#customers">
            <bb-icon slot="icon" name="user" />
            Customers
          </bb-sidebar-item>
        </bb-sidebar-group>
        <bb-sidebar-group label="Account">
          <bb-sidebar-item href="#settings">
            <bb-icon slot="icon" name="settings" />
            Settings
          </bb-sidebar-item>
        </bb-sidebar-group>
      </bb-sidebar>
      <main>
        <header>
          <bb-button class="dash-menu" onClick={() => sidebar.show()} size="sm" variant="ghost">
            Menu
          </bb-button>
          <h1>Overview</h1>
          <bb-indicator dot label="New messages">
            <bb-button size="sm" variant="ghost">
              Inbox
            </bb-button>
          </bb-indicator>
        </header>
        <div class="dash-stats">
          <bb-stat framed size="sm" label="Orders" value="1,284" change="12%">
            This month
          </bb-stat>
          <bb-stat framed size="sm" label="Income" value="$18.4k" change="6%">
            This month
          </bb-stat>
          <bb-stat framed size="sm" label="Returns" value="18" change="4%" trend="down" tone="good">
            Fewer is better
          </bb-stat>
        </div>
        <div class="dash-columns">
          <div>
            <bb-table label="Latest orders" prop:columns={columns} prop:rows={orders} />
          </div>
          <section aria-labelledby="dash-today">
            <h2 id="dash-today">Today</h2>
            <bb-timeline label="Today">
              <bb-timeline-item time="08:10" heading="Roaster warmed up" />
              <bb-timeline-item time="09:30" heading="Packing 42 parcels" status="current" />
              <bb-timeline-item time="15:00" heading="Courier arrives" status="upcoming" />
            </bb-timeline>
          </section>
        </div>
      </main>
    </div>
  );
}
