import { Component, computed, signal } from '@angular/core';
import {
  BbButton,
  BbIcon,
  BbInput,
  BbOption,
  BbPagination,
  BbSelect,
  BbTable,
} from '@bonbon-ui/angular';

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

@Component({
  selector: 'app-table',
  imports: [BbButton, BbIcon, BbInput, BbOption, BbPagination, BbSelect, BbTable],
  template: `
    <section class="people">
      <header>
        <h1>Customers</h1>
        <bb-button size="sm">
          <bb-icon slot="start" name="plus" size="sm" />
          Add one
        </bb-button>
      </header>
      <form role="search" (submit)="$event.preventDefault()">
        <bb-input
          [value]="words()"
          (input)="search($any($event.target).value)"
          name="search"
          type="search"
          label="Search"
          [clearable]="true"
          (bbClear)="search('')"
        />
        <bb-select
          name="plan"
          label="Plan"
          placeholder="Every plan"
          [multiple]="true"
          (change)="choosePlans($any($event.target).values)"
        >
          <bb-option value="Taster">Taster</bb-option>
          <bb-option value="Daily">Daily</bb-option>
          <bb-option value="Office">Office</bb-option>
        </bb-select>
      </form>
      <bb-table
        label="People and their orders"
        rowKey="email"
        [selectable]="true"
        empty="Nobody fits"
        [columns]="columns"
        [rows]="rows()"
        (change)="chosen.set($any($event.target).selected.length)"
      />
      <footer>
        <p role="status">
          {{ chosen() > 0 ? '' + chosen() + ' chosen' : '' + found().length + ' customers' }}
        </p>
        @if (chosen() > 0) {
          <bb-button size="sm" variant="ghost">Write to them</bb-button>
        }
        <bb-pagination
          label="Pages"
          [page]="page()"
          [total]="total()"
          size="sm"
          [compact]="true"
          (bbPageChange)="page.set($event.detail.page)"
        />
      </footer>
    </section>
  `,
})
export class Table {
  readonly columns = columns;
  readonly words = signal('');
  readonly plans = signal<string[]>([]);
  readonly page = signal(1);
  readonly chosen = signal(0);

  readonly found = computed(() =>
    customers.filter(
      (one) =>
        `${one.name} ${one.email}`.toLowerCase().includes(this.words().trim().toLowerCase()) &&
        (this.plans().length === 0 || this.plans().includes(one.plan)),
    ),
  );
  readonly total = computed(() => Math.max(1, Math.ceil(this.found().length / perPage)));
  readonly rows = computed(() =>
    this.found().slice((this.page() - 1) * perPage, this.page() * perPage),
  );

  // Another search begins on the first page.
  search(text: string) {
    this.words.set(text);
    this.page.set(1);
  }

  choosePlans(plans: string[]) {
    this.plans.set([...plans]);
    this.page.set(1);
  }
}
