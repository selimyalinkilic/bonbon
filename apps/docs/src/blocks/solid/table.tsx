import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/icon';
import 'bonbon-ui/input';
import 'bonbon-ui/pagination';
import 'bonbon-ui/select';
import 'bonbon-ui/table';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSelect } from 'bonbon-ui/select';
import type { BbTable } from 'bonbon-ui/table';
import { Show, createMemo, createSignal } from 'solid-js';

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

export function Table() {
  const [words, setWords] = createSignal('');
  const [plans, setPlans] = createSignal<string[]>([]);
  const [page, setPage] = createSignal(1);
  const [chosen, setChosen] = createSignal(0);

  const found = createMemo(() =>
    customers.filter(
      (one) =>
        `${one.name} ${one.email}`.toLowerCase().includes(words().trim().toLowerCase()) &&
        (plans().length === 0 || plans().includes(one.plan)),
    ),
  );
  const total = () => Math.max(1, Math.ceil(found().length / perPage));
  const rows = createMemo(() => found().slice((page() - 1) * perPage, page() * perPage));

  // Another search begins on the first page.
  const search = (text: string) => {
    setWords(text);
    setPage(1);
  };
  const choosePlans = (event: Event) => {
    setPlans([...(event.target as BbSelect).values]);
    setPage(1);
  };
  const choosePeople = (event: Event) => setChosen((event.target as BbTable).selected.length);

  return (
    <section class="people">
      <header>
        <h1>Customers</h1>
        <bb-button size="sm">
          <bb-icon slot="start" name="plus" size="sm" />
          Add one
        </bb-button>
      </header>
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <bb-input
          prop:value={words()}
          onInput={(event) => search((event.target as BbInput).value)}
          name="search"
          type="search"
          label="Search"
          clearable
          ref={(el) => el.addEventListener('bb-clear', () => search(''))}
        />
        <bb-select
          name="plan"
          label="Plan"
          placeholder="Every plan"
          multiple
          onChange={choosePlans}
        >
          <bb-option value="Taster">Taster</bb-option>
          <bb-option value="Daily">Daily</bb-option>
          <bb-option value="Office">Office</bb-option>
        </bb-select>
      </form>
      <bb-table
        label="People and their orders"
        row-key="email"
        selectable
        empty="Nobody fits"
        prop:columns={columns}
        prop:rows={rows()}
        onChange={choosePeople}
      />
      <footer>
        <p role="status">{chosen() > 0 ? `${chosen()} chosen` : `${found().length} customers`}</p>
        <Show when={chosen() > 0}>
          <bb-button size="sm" variant="ghost">
            Write to them
          </bb-button>
        </Show>
        <bb-pagination
          label="Pages"
          page={page()}
          total={total()}
          size="sm"
          compact
          ref={(el) =>
            el.addEventListener('bb-page-change', (event) =>
              setPage((event as CustomEvent).detail.page),
            )
          }
        />
      </footer>
    </section>
  );
}
