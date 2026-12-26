import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Pagination',
  component: 'bb-pagination',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-pagination label="Example 1" data-testid="pages" page="5" total="20"></bb-pagination>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-pagination label="Example 2" page="2" total="5"></bb-pagination
      ><bb-pagination label="Example 3" page="10" total="48"></bb-pagination
      ><bb-pagination label="Example 4" page="10" total="48" around="2"></bb-pagination
      ><bb-pagination label="Example 5" page="3" total="20" compact></bb-pagination>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-pagination label="Example 6" data-accent="mint" page="2" total="5"></bb-pagination
      ><bb-pagination label="Example 7" data-accent="peach" page="2" total="5"></bb-pagination
      ><bb-pagination label="Example 8" data-accent="sky" page="2" total="5"></bb-pagination>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-pagination label="Example 9" page="1" total="5"></bb-pagination
      ><bb-pagination label="Example 10" page="5" total="5"></bb-pagination>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-pagination label="Example 11" size="sm" page="2" total="5"></bb-pagination
      ><bb-pagination label="Example 12" size="md" page="2" total="5"></bb-pagination>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-pagination label="Example 13" page="4" total="9"></bb-pagination>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-pagination label=${theme} page="3" total="5"></bb-pagination></div>`)}
    </div>`,
};

export const Playground = {
  args: { page: 5, total: 20, around: 1, compact: false, size: 'md' },
  argTypes: {
    page: { control: 'number' },
    total: { control: 'number' },
    around: { control: 'number' },
    compact: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-pagination
      page=${args['page'] as number}
      total=${args['total'] as number}
      around=${args['around'] as number}
      ?compact=${args['compact'] as boolean}
      size=${args['size'] as string}
    ></bb-pagination>`,
};
