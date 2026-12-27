<script lang="ts">
  import { Button, Icon, Input, Option, Pagination, Select, Table } from '@bonbon-ui/svelte';
  import type { BbSelect } from 'bonbon-ui/select';
  import type { BbTable } from 'bonbon-ui/table';

  // Load these from your own server.
  const customers = [
    { name: 'Maya Chen', email: 'maya@example.com', plan: 'Daily', orders: 12 },
    { name: 'Ada Park', email: 'ada@example.com', plan: 'Office', orders: 31 },
    { name: 'Leo Novak', email: 'leo@example.com', plan: 'Daily', orders: 18 },
    { name: 'Ines Roy', email: 'ines@example.com', plan: 'Taster', orders: 2 },
    { name: 'Omar Haddad', email: 'omar@example.com', plan: 'Taster', orders: 1 },
    { name: 'Nora Lind', email: 'nora@example.com', plan: 'Daily', orders: 9 },
    { name: 'Tom Baker', email: 'tom@example.com', plan: 'Office', orders: 22 },
    { name: 'Sara Kim', email: 'sara@example.com', plan: 'Taster', orders: 3 },
  ];
  const perPage = 5;
  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'plan', label: 'Plan' },
    { key: 'orders', label: 'Orders', sortable: true },
  ];

  let words = $state('');
  let plans = $state<string[]>([]);
  let chosen = $state(0);

  const found = $derived(
    customers.filter(
      (one) =>
        `${one.name} ${one.email}`.toLowerCase().includes(words.trim().toLowerCase()) &&
        (plans.length === 0 || plans.includes(one.plan)),
    ),
  );
  const total = $derived(Math.max(1, Math.ceil(found.length / perPage)));
  // Another search begins on the first page.
  let page = $derived(found && 1);
  const rows = $derived(found.slice((page - 1) * perPage, page * perPage));

  const choosePlans = (event: Event) => {
    plans = [...(event.target as BbSelect).values];
  };
  const choosePeople = (event: Event) => {
    chosen = (event.target as BbTable).selected.length;
  };
</script>

<section class="people">
  <header>
    <h1>Customers</h1>
    <Button size="sm">
      {#snippet children()}
        <Icon slot="start" name="plus" size="sm" />Add one
      {/snippet}
    </Button>
  </header>
  <form role="search" onsubmit={(event) => event.preventDefault()}>
    <Input
      bind:value={words}
      name="search"
      type="search"
      label="Search"
      clearable
      onbb-clear={() => (words = '')}
    />
    <Select name="plan" label="Plan" placeholder="Every plan" multiple onchange={choosePlans}>
      <Option value="Taster">Taster</Option>
      <Option value="Daily">Daily</Option>
      <Option value="Office">Office</Option>
    </Select>
  </form>
  <Table
    label="People and their orders"
    rowKey="email"
    selectable
    empty="Nobody fits"
    {columns}
    {rows}
    onchange={choosePeople}
  />
  <footer>
    <p role="status">{chosen > 0 ? `${chosen} chosen` : `${found.length} customers`}</p>
    {#if chosen > 0}
      <Button size="sm" variant="ghost">Write to them</Button>
    {/if}
    <Pagination
      label="Pages"
      {page}
      {total}
      size="sm"
      compact
      onbb-page-change={(event) => (page = event.detail.page)}
    />
  </footer>
</section>
