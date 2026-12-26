import '@bonbon-ui/charts';
import { toast } from 'bonbon-ui';

// The orders: load them from your own server.
const orders = [
  { id: '1042', who: 'Maya Chen', what: 'Winter roast', total: 21, state: 'new' },
  { id: '1041', who: 'Ada Park', what: 'Office box', total: 64, state: 'new' },
  { id: '1040', who: 'Leo Novak', what: 'Espresso', total: 14, state: 'new' },
  { id: '1039', who: 'Ines Roy', what: 'Lake cup', total: 24, state: 'new' },
  { id: '1038', who: 'Omar Haddad', what: 'Hand grinder', total: 56, state: 'packed' },
  { id: '1037', who: 'Maya Chen', what: 'Paper filters', total: 6, state: 'packed' },
  { id: '1036', who: 'Nora Lind', what: 'Morning roast', total: 16, state: 'packed' },
  { id: '1035', who: 'Ada Park', what: 'Office box', total: 64, state: 'sent' },
  { id: '1034', who: 'Tom Baker', what: 'Swan kettle', total: 48, state: 'sent' },
  { id: '1033', who: 'Leo Novak', what: 'Espresso', total: 14, state: 'sent' },
  { id: '1032', who: 'Nora Lind', what: 'Travel mug', total: 29, state: 'sent' },
];
const sales = {
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [
      { name: 'Online', values: [31, 38, 27, 42, 51, 64, 45] },
      { name: 'In the shop', values: [22, 25, 19, 30, 36, 58, 40] },
    ],
  },
  year: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    series: [
      { name: 'Online', values: [610, 580, 640, 660, 700, 690, 650, 620, 720, 760, 840, 910] },
      { name: 'In the shop', values: [420, 410, 450, 470, 520, 560, 580, 590, 510, 480, 500, 610] },
    ],
  },
};
const states = {
  new: { text: 'New', variant: 'warning', step: 1 },
  packed: { text: 'Packed', variant: 'info', step: 2 },
  sent: { text: 'Sent', variant: 'success', step: 3 },
};
const perPage = 6;
const admin = document.querySelector('.admin');
const find = (selector) => admin.querySelector(selector);
const sidebar = find('bb-sidebar');
const table = find('bb-table');
const pages = find('bb-pagination');
const search = find('.admin-tools bb-input');
const state = find('.admin-tools bb-segmented');
const pack = find('.admin-pack');
const drawer = find('.admin-order');

const time = find('.admin-sales bb-segmented');
const showSales = () => Object.assign(find('bb-bar-chart'), sales[time.value]);
time.addEventListener('change', showSales);
showSales();

// The entries of the menu show one part of the page at a time.
sidebar.addEventListener('click', (event) => {
  const item = event.target.closest('bb-sidebar-item');
  if (!item) return;
  event.preventDefault();
  const name = item.getAttribute('href').slice(1);
  for (const one of sidebar.querySelectorAll('bb-sidebar-item')) one.current = one === item;
  for (const view of admin.querySelectorAll('[data-view]'))
    view.hidden = view.dataset.view !== name;
  scrollTo(0, 0);
  const title = find(`[data-view="${name}"] h1`);
  title.tabIndex = -1;
  title.focus();
});
find('.admin-menu').addEventListener('click', () => sidebar.show());

const open = (order) => {
  drawer.querySelector('h2').textContent = `Order ${order.id}`;
  for (const cell of drawer.querySelectorAll('[data-of]')) {
    const value = order[cell.dataset.of];
    cell.textContent = cell.dataset.of === 'total' ? `$${value}` : value;
  }
  const { step } = states[order.state];
  drawer.querySelectorAll('bb-timeline-item').forEach((item, index) => {
    item.status = index < step ? 'done' : index === step ? 'current' : 'upcoming';
  });
  drawer.show();
};

table.columns = [
  { key: 'who', label: 'Customer', sortable: true },
  { key: 'what', label: 'Order' },
  { key: 'total', label: 'Total', sortable: true, render: (value) => `$${value}` },
  {
    key: 'state',
    label: 'State',
    render: (value) => {
      const badge = document.createElement('bb-badge');
      badge.variant = states[value].variant;
      badge.textContent = states[value].text;
      return badge;
    },
  },
  {
    key: 'id',
    label: 'Number',
    render: (id, order) => {
      const button = document.createElement('bb-button');
      button.size = 'sm';
      button.variant = 'ghost';
      button.textContent = id;
      button.setAttribute('aria-label', `Open order ${id}`);
      button.addEventListener('click', () => open(order));
      return button;
    },
  },
];

const draw = () => {
  const word = search.value.trim().toLowerCase();
  const { sortKey: key, sortDirection: direction } = table;
  const found = orders.filter(
    (order) =>
      (state.value === 'all' || state.value === order.state) &&
      order.who.toLowerCase().includes(word),
  );
  if (key && direction) {
    found.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    if (direction === 'descending') found.reverse();
  }
  pages.total = Math.max(1, Math.ceil(found.length / perPage));
  pages.page = Math.min(pages.page, pages.total);
  pages.hidden = pages.total === 1;
  table.rows = found.slice((pages.page - 1) * perPage, pages.page * perPage);
  table.selected = [];
  pack.disabled = true;

  const waiting = orders.filter((order) => order.state === 'new').length;
  const badge = sidebar.querySelector('bb-badge');
  badge.textContent = waiting;
  badge.hidden = waiting === 0;
};
const fromStart = () => {
  pages.page = 1;
  draw();
};
search.addEventListener('input', fromStart);
search.addEventListener('bb-clear', fromStart);
state.addEventListener('change', fromStart);
pages.addEventListener('bb-page-change', (event) => {
  pages.page = event.detail.page;
  draw();
});
// All pages are sorted together, not only the rows on the screen.
table.addEventListener('bb-sort', (event) => {
  event.preventDefault();
  table.sortKey = event.detail.key;
  table.sortDirection = event.detail.direction;
  draw();
});
table.addEventListener('change', () => {
  pack.disabled = !orders.some(({ id, state }) => state === 'new' && table.selected.includes(id));
});
pack.addEventListener('click', () => {
  const chosen = orders.filter(({ id, state }) => state === 'new' && table.selected.includes(id));
  for (const order of chosen) order.state = 'packed';
  draw();
  toast({
    variant: 'success',
    message: chosen.length === 1 ? 'One order is packed.' : `${chosen.length} orders are packed.`,
  });
});
draw();
