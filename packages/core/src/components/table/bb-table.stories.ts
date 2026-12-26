import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Table',
  component: 'bb-table',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-table
      data-testid="drinks"
      label="Drinks"
      columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
      rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
    ></bb-table>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-table
        label="Choose"
        selectable
        columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
        rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
      ></bb-table
      ><bb-table
        label="Sorted"
        sort-key="price"
        columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
        rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
      ></bb-table>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <div data-accent="mint">
        <bb-table
          label="mint"
          columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
          rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
        ></bb-table>
      </div>
      <div data-accent="peach">
        <bb-table
          label="peach"
          columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
          rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
        ></bb-table>
      </div>
      <div data-accent="sky">
        <bb-table
          label="sky"
          columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
          rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
        ></bb-table>
      </div>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-table
        label="Empty"
        columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
      ></bb-table
      ><bb-table
        label="Chosen"
        selectable
        selected='["b"]'
        columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
        rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
      ></bb-table>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-table
        label="Dense"
        dense
        columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
        rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
      ></bb-table
      ><bb-table
        label="Low"
        style="--bb-table-height:10rem"
        columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
        rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
      ></bb-table>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-table
        label="Sort me"
        columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
        rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
      ></bb-table>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-table label=${theme} columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]' rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'></bb-table></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Drinks', selectable: true, dense: false },
  argTypes: {
    label: { control: 'text' },
    selectable: { control: 'boolean' },
    dense: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-table
      label=${args['label'] as string}
      ?selectable=${args['selectable'] as boolean}
      ?dense=${args['dense'] as boolean}
      columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
      rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'
    ></bb-table>`,
};
