import { html } from 'lit';

import '../button/index.js';
import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Hover card',
  component: 'bb-hover-card',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-hover-card data-testid="card"
      ><a slot="trigger" href="#maya">Maya Lin</a><strong>Maya Lin</strong>
      <p>Head roaster since 2019</p></bb-hover-card
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-hover-card placement="top"
        ><a slot="trigger" href="#maya">Above</a>Head roaster</bb-hover-card
      ><bb-hover-card placement="right"
        ><a slot="trigger" href="#maya">Beside</a>Head roaster</bb-hover-card
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-hover-card data-accent="mint"
        ><bb-button slot="trigger">Mint</bb-button>Fresh</bb-hover-card
      ><bb-hover-card data-accent="peach"
        ><bb-button slot="trigger">Peach</bb-button>Ripe</bb-hover-card
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-hover-card disabled
        ><a slot="trigger" href="#maya">Never opens</a>Head roaster</bb-hover-card
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-hover-card style="--bb-popover-max-inline-size:12rem"
        ><a slot="trigger" href="#maya">Narrow</a>Roasts in small batches and answers questions
        about grinders.</bb-hover-card
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-hover-card
        ><a slot="trigger" href="#maya">Maya Lin</a><strong>Maya Lin</strong>
        <p>Head roaster since 2019</p></bb-hover-card
      >
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-hover-card
              ><a slot="trigger" href="#maya">Maya Lin</a><strong>Maya Lin</strong>
              <p>Head roaster since 2019</p></bb-hover-card
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { label: 'Maya Lin', placement: 'bottom-start', delay: 400, disabled: false },
  argTypes: {
    label: { control: 'text' },
    placement: { control: 'inline-radio', options: ['bottom-start', 'top', 'right'] },
    delay: { control: 'number' },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-hover-card
      label=${args['label'] as string}
      placement=${args['placement'] as string}
      delay=${args['delay'] as number}
      ?disabled=${args['disabled'] as boolean}
      ><a slot="trigger" href="#maya">Maya Lin</a>Head roaster</bb-hover-card
    >`,
};
