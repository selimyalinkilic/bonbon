import {
  Badge,
  Button,
  Icon,
  Indicator,
  Sidebar,
  SidebarGroup,
  SidebarItem,
  Stat,
  Table,
  Timeline,
  TimelineItem,
} from '@bonbon-ui/react';
import type { BbSidebar } from 'bonbon-ui/sidebar';
import { useRef } from 'react';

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
  const sidebar = useRef<BbSidebar>(null);

  return (
    <div className="dash">
      <Sidebar ref={sidebar} label="Shop" collapsible>
        <div slot="header" className="dash-brand">
          Bean &amp; Cup
        </div>
        <SidebarGroup label="Shop">
          <SidebarItem href="#overview" current>
            <Icon slot="icon" name="home" />
            Overview
          </SidebarItem>
          <SidebarItem href="#orders">
            <Icon slot="icon" name="inbox" />
            Orders
            <Badge slot="end" size="sm">
              4
            </Badge>
          </SidebarItem>
          <SidebarItem href="#customers">
            <Icon slot="icon" name="user" />
            Customers
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="Account">
          <SidebarItem href="#settings">
            <Icon slot="icon" name="settings" />
            Settings
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>
      <main>
        <header>
          <Button
            className="dash-menu"
            onClick={() => sidebar.current?.show()}
            size="sm"
            variant="ghost"
          >
            Menu
          </Button>
          <h1>Overview</h1>
          <Indicator dot label="New messages">
            <Button size="sm" variant="ghost">
              Inbox
            </Button>
          </Indicator>
        </header>
        <div className="dash-stats">
          <Stat framed size="sm" label="Orders" value="1,284" change="12%">
            This month
          </Stat>
          <Stat framed size="sm" label="Income" value="$18.4k" change="6%">
            This month
          </Stat>
          <Stat framed size="sm" label="Returns" value="18" change="4%" trend="down" tone="good">
            Fewer is better
          </Stat>
        </div>
        <div className="dash-columns">
          <div>
            <Table label="Latest orders" columns={columns} rows={orders} />
          </div>
          <section aria-labelledby="dash-today">
            <h2 id="dash-today">Today</h2>
            <Timeline label="Today">
              <TimelineItem time="08:10" heading="Roaster warmed up" />
              <TimelineItem time="09:30" heading="Packing 42 parcels" status="current" />
              <TimelineItem time="15:00" heading="Courier arrives" status="upcoming" />
            </Timeline>
          </section>
        </div>
      </main>
    </div>
  );
}
