import { html } from 'lit';

import './index.js';
import '../button/index.js';

const start = (event: Event) =>
  (event.currentTarget as HTMLElement).parentElement?.querySelector('bb-tour')?.show();

const page = (id: string, placement = 'bottom') =>
  html`<div style="display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:center">
    <bb-button @click=${start}>Show me around</bb-button>
    <strong id="${id}-orders">12 orders today</strong>
    <bb-button id="${id}-new" variant="ghost">New order</bb-button>
    <bb-tour data-testid=${id}>
      <bb-tour-step heading="Welcome">Two stops, half a minute.</bb-tour-step>
      <bb-tour-step target="#${id}-orders" heading="Your day" placement=${placement}
        >The number grows while you watch.</bb-tour-step
      >
      <bb-tour-step target="#${id}-new" heading="Start an order" placement=${placement}
        >It is saved while you type.</bb-tour-step
      >
    </bb-tour>
  </div>`;

const row = 'display:grid;gap:var(--bb-space-5)';

export default {
  title: 'Components/Tour',
  component: 'bb-tour',
  parameters: { layout: 'padded' },
};

export const Default = { render: () => page('it') };

export const Variants = {
  render: () =>
    html`<div style=${row}>
      ${['bottom', 'top', 'right', 'left'].map((side) => page(`side-${side}`, side))}
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      ${['mint', 'peach', 'sky'].map(
        (accent) => html`<div data-accent=${accent}>${page(`accent-${accent}`)}</div>`,
      )}
    </div>`,
};

export const States = { render: () => page('states') };

export const Sizes = {
  render: () => html`<div style="--bb-tour-width:16rem">${page('narrow')}</div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      ${['mechanical', 'soft', 'calm', 'reduced'].map(
        (motion) => html`<div data-motion=${motion}>${page(`motion-${motion}`)}</div>`,
      )}
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div
      style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 20rem), 1fr))"
    >
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            ${page(`theme-${theme}`)}
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { placement: 'bottom' },
  argTypes: {
    placement: { control: 'inline-radio', options: ['bottom', 'top', 'right', 'left'] },
  },
  render: (args: Record<string, unknown>) => page('play', args['placement'] as string),
};
