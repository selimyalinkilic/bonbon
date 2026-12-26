<script setup lang="ts">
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
} from '@bonbon-ui/vue';
import { useTemplateRef } from 'vue';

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
const sidebar = useTemplateRef<InstanceType<typeof BbSidebar>>('sidebar');
</script>

<template>
  <div class="dash">
    <BbSidebar ref="sidebar" label="Shop" collapsible>
      <div slot="header" class="dash-brand">Bean &amp; Cup</div>
      <BbSidebarGroup label="Shop">
        <BbSidebarItem href="#overview" current>
          <BbIcon slot="icon" name="home" />
          Overview
        </BbSidebarItem>
        <BbSidebarItem href="#orders">
          <BbIcon slot="icon" name="inbox" />
          Orders
          <BbBadge slot="end" size="sm">4</BbBadge>
        </BbSidebarItem>
        <BbSidebarItem href="#customers">
          <BbIcon slot="icon" name="user" />
          Customers
        </BbSidebarItem>
      </BbSidebarGroup>
      <BbSidebarGroup label="Account">
        <BbSidebarItem href="#settings">
          <BbIcon slot="icon" name="settings" />
          Settings
        </BbSidebarItem>
      </BbSidebarGroup>
    </BbSidebar>
    <main>
      <header>
        <BbButton class="dash-menu" @click="sidebar?.$el.show()" size="sm" variant="ghost"
          >Menu</BbButton
        >
        <h1>Overview</h1>
        <BbIndicator dot label="New messages">
          <BbButton size="sm" variant="ghost">Inbox</BbButton>
        </BbIndicator>
      </header>
      <div class="dash-stats">
        <BbStat framed size="sm" label="Orders" value="1,284" change="12%">This month</BbStat>
        <BbStat framed size="sm" label="Income" value="$18.4k" change="6%">This month</BbStat>
        <BbStat framed size="sm" label="Returns" value="18" change="4%" trend="down" tone="good">
          Fewer is better
        </BbStat>
      </div>
      <div class="dash-columns">
        <div><BbTable label="Latest orders" :columns="columns" :rows="orders" /></div>
        <section aria-labelledby="dash-today">
          <h2 id="dash-today">Today</h2>
          <BbTimeline label="Today">
            <BbTimelineItem time="08:10" heading="Roaster warmed up" />
            <BbTimelineItem time="09:30" heading="Packing 42 parcels" status="current" />
            <BbTimelineItem time="15:00" heading="Courier arrives" status="upcoming" />
          </BbTimeline>
        </section>
      </div>
    </main>
  </div>
</template>
