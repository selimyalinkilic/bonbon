import { html, nothing } from 'lit';

import './index.js';
import '../button/index.js';

const work = (id: string, options: { limit?: number; disabled?: boolean } = {}) =>
  html`<bb-board data-testid=${id} label="Roastery" ?disabled=${options.disabled}>
    <bb-board-column heading="To do" value="todo">
      <div>Order beans from Huila</div>
      <div>Fix the grinder<br />It rattles since Monday</div>
      <div>Call the baker</div>
    </bb-board-column>
    <bb-board-column heading="Doing" value="doing" limit=${options.limit ?? nothing}>
      <div>Roast batch 12</div>
      <div>Print the labels</div>
    </bb-board-column>
    <bb-board-column heading="Done" value="done"></bb-board-column>
  </bb-board>`;

const row = 'display:grid;grid-template-columns:minmax(0, 1fr);gap:var(--bb-space-5)';

export default {
  title: 'Components/Board',
  component: 'bb-board',
  parameters: { layout: 'padded' },
};

export const Default = { render: () => work('it') };

export const Variants = {
  render: () =>
    html`<bb-board label="Orders">
      <bb-board-column value="new">
        <h3 slot="heading">New</h3>
        <bb-button slot="action" size="sm" variant="ghost">Sort</bb-button>
        <div>Order 1284</div>
        <bb-button slot="footer" size="sm" variant="ghost">Add an order</bb-button>
      </bb-board-column>
      <bb-board-column heading="Packed" value="packed"><div>Order 1279</div></bb-board-column>
    </bb-board>`,
};

export const Accents = {
  render: () =>
    html`<bb-board label="Accents">
      ${['mint', 'peach', 'sky'].map(
        (accent) =>
          html`<bb-board-column data-accent=${accent} heading=${accent}
            ><div>Order beans</div></bb-board-column
          >`,
      )}
    </bb-board>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>${work('over', { limit: 1 })}${work('fixed', { disabled: true })}</div>`,
};

export const Sizes = {
  render: () => html`<div style="--bb-board-column-size:12rem">${work('narrow')}</div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      ${['mechanical', 'soft', 'calm', 'reduced'].map(
        (motion) => html`<div data-motion=${motion}>${work(`motion-${motion}`)}</div>`,
      )}
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style=${row}>
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="min-inline-size:0;padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            ${work(`theme-${theme}`, { limit: 1 })}
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { limit: 2, disabled: false },
  argTypes: { limit: { control: 'number' }, disabled: { control: 'boolean' } },
  render: (args: Record<string, unknown>) =>
    work('play', { limit: args['limit'] as number, disabled: args['disabled'] as boolean }),
};
