import {
  Button,
  Icon,
  Input,
  Option,
  Pagination,
  Select,
  Table as DataTable,
} from '@bonbon-ui/react';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSelect } from 'bonbon-ui/select';
import type { BbTable } from 'bonbon-ui/table';
import { useMemo, useState } from 'react';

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
  const [words, setWords] = useState('');
  const [plans, setPlans] = useState<string[]>([]);
  const [wanted, setPage] = useState(1);
  const [chosen, setChosen] = useState(0);

  const found = useMemo(
    () =>
      customers.filter(
        (one) =>
          `${one.name} ${one.email}`.toLowerCase().includes(words.trim().toLowerCase()) &&
          (plans.length === 0 || plans.includes(one.plan)),
      ),
    [words, plans],
  );
  const total = Math.max(1, Math.ceil(found.length / perPage));
  const page = Math.min(wanted, total);
  const rows = useMemo(() => found.slice((page - 1) * perPage, page * perPage), [found, page]);

  const search = (text: string) => {
    setWords(text);
    setPage(1);
  };

  return (
    <section className="people">
      <header>
        <h1>Customers</h1>
        <Button size="sm">
          <Icon slot="start" name="plus" size="sm" />
          Add one
        </Button>
      </header>
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <Input
          name="search"
          type="search"
          label="Search"
          clearable
          onInput={(event) => search((event.target as BbInput).value)}
          onClear={() => search('')}
        />
        <Select
          name="plan"
          label="Plan"
          placeholder="Every plan"
          multiple
          onChange={(event) => {
            setPlans([...(event.target as BbSelect).values]);
            setPage(1);
          }}
        >
          <Option value="Taster">Taster</Option>
          <Option value="Daily">Daily</Option>
          <Option value="Office">Office</Option>
        </Select>
      </form>
      <DataTable
        label="People and their orders"
        rowKey="email"
        selectable
        empty="Nobody fits"
        columns={columns}
        rows={rows}
        onChange={(event) => setChosen((event.target as BbTable).selected.length)}
      />
      <footer>
        <p role="status">{chosen > 0 ? `${chosen} chosen` : `${found.length} customers`}</p>
        {chosen > 0 && (
          <Button size="sm" variant="ghost">
            Write to them
          </Button>
        )}
        <Pagination
          label="Pages"
          page={page}
          total={total}
          size="sm"
          compact
          onPageChange={(event) => setPage(event.detail.page)}
        />
      </footer>
    </section>
  );
}
