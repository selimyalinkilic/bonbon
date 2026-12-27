<script lang="ts">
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
  } from '@bonbon-ui/svelte';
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
  let sidebar = $state<BbSidebar | null>(null);
</script>

<div class="dash">
  <Sidebar bind:el={sidebar} label="Shop" collapsible>
    {#snippet children()}
      <div slot="header" class="dash-brand">Bean &amp; Cup</div>
      <SidebarGroup label="Shop">
        <SidebarItem href="#overview" current>
          {#snippet children()}
            <Icon slot="icon" name="home" />Overview
          {/snippet}
        </SidebarItem>
        <SidebarItem href="#orders">
          {#snippet children()}
            <Icon slot="icon" name="inbox" />Orders<Badge slot="end" size="sm">4</Badge>
          {/snippet}
        </SidebarItem>
        <SidebarItem href="#customers">
          {#snippet children()}
            <Icon slot="icon" name="user" />Customers
          {/snippet}
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Account">
        <SidebarItem href="#settings">
          {#snippet children()}
            <Icon slot="icon" name="settings" />Settings
          {/snippet}
        </SidebarItem>
      </SidebarGroup>
    {/snippet}
  </Sidebar>
  <main>
    <header>
      <Button class="dash-menu" onclick={() => sidebar?.show()} size="sm" variant="ghost">
        Menu
      </Button>
      <h1>Overview</h1>
      <Indicator dot label="New messages">
        <Button size="sm" variant="ghost">Inbox</Button>
      </Indicator>
    </header>
    <div class="dash-stats">
      <Stat framed size="sm" label="Orders" value="1,284" change="12%">This month</Stat>
      <Stat framed size="sm" label="Income" value="$18.4k" change="6%">This month</Stat>
      <Stat framed size="sm" label="Returns" value="18" change="4%" trend="down" tone="good">
        Fewer is better
      </Stat>
    </div>
    <div class="dash-columns">
      <div><Table label="Latest orders" {columns} rows={orders} /></div>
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
