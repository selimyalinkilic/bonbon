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
const people = document.querySelector('.people');
const table = people.querySelector('bb-table');
const pages = people.querySelector('bb-pagination');
const search = people.querySelector('bb-input');
const plan = people.querySelector('bb-select');
const write = people.querySelector('.people-write');

table.columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'plan', label: 'Plan' },
  { key: 'orders', label: 'Orders', sortable: true },
];

const draw = () => {
  const words = search.value.trim().toLowerCase();
  const found = customers.filter(
    (one) =>
      `${one.name} ${one.email}`.toLowerCase().includes(words) &&
      (plan.values.length === 0 || plan.values.includes(one.plan)),
  );
  pages.total = Math.max(1, Math.ceil(found.length / perPage));
  pages.page = Math.min(pages.page, pages.total);
  table.rows = found.slice((pages.page - 1) * perPage, pages.page * perPage);
  const chosen = table.selected.length;
  people.querySelector('footer p').textContent =
    chosen > 0 ? `${chosen} chosen` : `${found.length} customers`;
  write.hidden = chosen === 0;
};
const restart = () => {
  pages.page = 1;
  draw();
};

search.addEventListener('input', restart);
search.addEventListener('bb-clear', restart);
plan.addEventListener('change', restart);
pages.addEventListener('bb-page-change', (event) => {
  pages.page = event.detail.page;
  draw();
});
table.addEventListener('change', draw);
people.querySelector('form').addEventListener('submit', (event) => event.preventDefault());
customElements.whenDefined('bb-table').then(draw);
