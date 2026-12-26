<script setup lang="ts">
import {
  BbButton,
  BbIcon,
  BbInput,
  BbOption,
  BbPagination,
  BbSelect,
  BbTable,
} from '@bonbon-ui/vue';
import { computed, ref, watch } from 'vue';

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

const words = ref('');
const plans = ref<string[]>([]);
const page = ref(1);
const chosen = ref(0);

const found = computed(() =>
  customers.filter(
    (one) =>
      `${one.name} ${one.email}`.toLowerCase().includes(words.value.trim().toLowerCase()) &&
      (plans.value.length === 0 || plans.value.includes(one.plan)),
  ),
);
const total = computed(() => Math.max(1, Math.ceil(found.value.length / perPage)));
const rows = computed(() => found.value.slice((page.value - 1) * perPage, page.value * perPage));
watch(found, () => (page.value = 1));

const choosePlans = (event: Event) => {
  plans.value = [...(event.target as HTMLElement & { values: string[] }).values];
};
const choosePeople = (event: Event) => {
  chosen.value = (event.target as HTMLElement & { selected: string[] }).selected.length;
};
</script>

<template>
  <section class="people">
    <header>
      <h1>Customers</h1>
      <BbButton size="sm"><BbIcon slot="start" name="plus" size="sm" />Add one</BbButton>
    </header>
    <form role="search" @submit.prevent>
      <BbInput
        v-model="words"
        name="search"
        type="search"
        label="Search"
        clearable
        @bb-clear="words = ''"
      />
      <BbSelect name="plan" label="Plan" placeholder="Every plan" multiple @change="choosePlans">
        <BbOption value="Taster">Taster</BbOption>
        <BbOption value="Daily">Daily</BbOption>
        <BbOption value="Office">Office</BbOption>
      </BbSelect>
    </form>
    <BbTable
      label="People and their orders"
      row-key="email"
      selectable
      empty="Nobody fits"
      :columns="columns"
      :rows="rows"
      @change="choosePeople"
    />
    <footer>
      <p role="status">{{ chosen > 0 ? `${chosen} chosen` : `${found.length} customers` }}</p>
      <BbButton v-if="chosen > 0" size="sm" variant="ghost">Write to them</BbButton>
      <BbPagination
        label="Pages"
        :page="page"
        :total="total"
        size="sm"
        compact
        @bb-page-change="page = $event.detail.page"
      />
    </footer>
  </section>
</template>
