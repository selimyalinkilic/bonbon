import { Component, ElementRef, viewChild } from '@angular/core';
import {
  BbBadge,
  BbButton,
  BbIcon,
  BbIndicator,
  BbSidebar,
  BbSidebarGroup,
  BbSidebarItem,
  BbStat,
  BbTable,
  BbTimeline,
  BbTimelineItem,
} from '@bonbon-ui/angular';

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

@Component({
  selector: 'app-dashboard',
  imports: [
    BbBadge,
    BbButton,
    BbIcon,
    BbIndicator,
    BbSidebar,
    BbSidebarGroup,
    BbSidebarItem,
    BbStat,
    BbTable,
    BbTimeline,
    BbTimelineItem,
  ],
  template: `
    <div class="dash">
      <bb-sidebar #side label="Shop" [collapsible]="true">
        <div slot="header" class="dash-brand">Bean &amp; Cup</div>
        <bb-sidebar-group label="Shop">
          <bb-sidebar-item href="#overview" [current]="true">
            <bb-icon slot="icon" name="home" />
            Overview
          </bb-sidebar-item>
          <bb-sidebar-item href="#orders">
            <bb-icon slot="icon" name="inbox" />
            Orders
            <bb-badge slot="end" size="sm">4</bb-badge>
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
          <bb-button
            class="dash-menu"
            (click)="sidebar().nativeElement.show()"
            size="sm"
            variant="ghost"
          >
            Menu
          </bb-button>
          <h1>Overview</h1>
          <bb-indicator [dot]="true" label="New messages">
            <bb-button size="sm" variant="ghost">Inbox</bb-button>
          </bb-indicator>
        </header>
        <div class="dash-stats">
          <bb-stat [framed]="true" size="sm" label="Orders" value="1,284" change="12%">
            This month
          </bb-stat>
          <bb-stat [framed]="true" size="sm" label="Income" value="$18.4k" change="6%">
            This month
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
            Fewer is better
          </bb-stat>
        </div>
        <div class="dash-columns">
          <div><bb-table label="Latest orders" [columns]="columns" [rows]="orders" /></div>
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
  `,
})
export class Dashboard {
  readonly columns = columns;
  readonly orders = orders;
  readonly sidebar = viewChild.required('side', { read: ElementRef });
}
