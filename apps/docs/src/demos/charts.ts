/** The demos of the charts page: one thing each. */
type Rows = [string, ...(number | string)[]][];

const table = (head: string[], rows: Rows) => {
  const row = (cells: (string | number)[], tag: string) =>
    `      <tr>${cells.map((cell) => `<${tag}>${cell}</${tag}>`).join('')}</tr>`;
  return `  <table>
    <thead>
${row(head, 'th')}
    </thead>
    <tbody>
${rows.map((cells) => row(cells, 'td')).join('\n')}
    </tbody>
  </table>`;
};
const chart = (tag: string, attributes: string, head: string[], rows: Rows) =>
  `<bb-${tag} ${attributes}>\n${table(head, rows)}\n</bb-${tag}>`;

const week: Rows = [
  ['Mon', 120],
  ['Tue', 148],
  ['Wed', 96],
  ['Thu', 171],
  ['Fri', 203],
  ['Sat', 244],
  ['Sun', 188],
];
const drinks: Rows = [
  ['Jan', 82, 54, 20],
  ['Feb', 91, 58, 24],
  ['Mar', 78, 66, 38],
  ['Apr', 85, 61, 52],
  ['May', 74, 49, 71],
  ['Jun', 63, 41, 94],
];
const names = ['Month', 'Coffee', 'Tea', 'Lemonade'];

export const chartDemos = {
  bar: chart('bar-chart', 'label="Cups sold"', ['Day', 'Cups'], week),
  grouped: chart('bar-chart', 'label="Drinks sold"', names, drinks),
  stacked: chart('bar-chart', 'label="Drinks sold" stacked', names, drinks),
  horizontal: chart(
    'bar-chart',
    'label="Favorite roasts" horizontal show-values no-grid',
    ['Roast', 'Votes'],
    [
      ['Winter roast', 64],
      ['Morning roast', 51],
      ['Espresso', 38],
      ['Decaf from Peru', 12],
    ],
  ),
  negative: chart(
    'bar-chart',
    'label="Income after costs" currency="USD" show-values',
    ['Month', 'Income'],
    [
      ['Jan', -420],
      ['Feb', -180],
      ['Mar', 260],
      ['Apr', 540],
      ['May', 810],
    ],
  ),
  line: chart('line-chart', 'label="Cups sold" show-values', ['Day', 'Cups'], week),
  lines: chart('line-chart', 'label="Drinks sold"', names, drinks),
  area: chart('line-chart', 'label="Cups sold" smooth area', ['Day', 'Cups'], week),
  target: chart(
    'line-chart',
    'label="Cups sold" target="180" target-label="Goal"',
    ['Day', 'Cups'],
    week,
  ),
  donut: chart(
    'donut-chart',
    'label="What people drink"',
    ['Drink', 'Cups'],
    [
      ['Coffee', 473],
      ['Tea', 329],
      ['Lemonade', 299],
      ['Hot chocolate', 118],
    ],
  ),
  pie: chart(
    'donut-chart',
    'label="Ways to pay" pie',
    ['Way', 'Orders'],
    [
      ['Card', 640],
      ['Cash', 210],
      ['Voucher', 74],
    ],
  ),
  table: chart('bar-chart', 'label="Cups sold" with-table', ['Day', 'Cups'], week),
  sparkline: `<bb-sparkline values="12, 18, 15, 22, 19, 27, 31"></bb-sparkline>
<bb-sparkline values="12, 18, 15, 22, 19, 27, 31" area></bb-sparkline>
<bb-sparkline values="12, 18, 15, 22, 19, 27, 31" type="bars"></bb-sparkline>`,
  stat: `<bb-stat framed size="sm" label="Orders" value="1,284" change="12%">
  <bb-sparkline values="82, 91, 78, 95, 104, 99, 118" area></bb-sparkline>
</bb-stat>
<bb-stat framed size="sm" label="Returns" value="18" change="4%" trend="down" tone="good">
  <bb-sparkline values="31, 26, 28, 22, 24, 19, 18" type="bars"></bb-sparkline>
</bb-stat>`,
};
