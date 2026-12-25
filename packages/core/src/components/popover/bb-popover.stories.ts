/* eslint-disable lit-a11y/no-autofocus -- focus goes there when the popover opens, not on page load */
import { html } from 'lit';

import './index.js';
import '../button/index.js';
import '../input/index.js';
import '../switch/index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row = 'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center';
const col = 'display:grid;gap:var(--bb-space-3);justify-items:start';

type PopoverEl = HTMLElement & { close(): void };
const closeParent = (event: Event) =>
  (event.currentTarget as Element).closest<PopoverEl>('bb-popover')?.close();

export default {
  title: 'Components/Popover',
  component: 'bb-popover',
  parameters: { layout: 'padded' },
};

const settings = html`
  <div style=${col}>
    <bb-switch checked>Show the weekends</bb-switch>
    <bb-switch>Start on Monday</bb-switch>
    <bb-button size="sm" @click=${closeParent}>Save the view</bb-button>
  </div>
`;

const popover = (text: string, placement = 'bottom-start') => html`
  <bb-popover placement=${placement}>
    <bb-button slot="trigger" variant="ghost">${text}</bb-button>
    ${settings}
  </bb-popover>
`;

export const Default = {
  render: () => html`
    <bb-popover data-testid="calendar-view">
      <bb-button slot="trigger">Calendar view</bb-button>
      ${settings}
    </bb-popover>
  `,
};

export const Variants = {
  render: () => html`
    <div style="${row};justify-content:center;padding-block:14rem">
      ${popover('Bottom start')} ${popover('Bottom', 'bottom')}
      ${popover('Bottom end', 'bottom-end')} ${popover('Top start', 'top-start')}
      ${popover('Top', 'top')} ${popover('Top end', 'top-end')} ${popover('Left', 'left')}
      ${popover('Right', 'right')}
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <div data-accent="mint">${popover('Mint')}</div>
      <div data-accent="peach">${popover('Peach')}</div>
      <div data-accent="yellow">${popover('Yellow')}</div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-popover label="Rename the list">
        <bb-button slot="trigger">Rename</bb-button>
        <div style=${col}>
          <bb-input label="List name" value="Groceries" autofocus></bb-input>
          <bb-button size="sm" @click=${closeParent}>Save the name</bb-button>
        </div>
      </bb-popover>
      <bb-popover>
        <bb-button slot="trigger" variant="ghost">About this price</bb-button>
        <p>The price includes tax. Shipping is added at the next step.</p>
      </bb-popover>
      <bb-popover>
        <bb-button slot="trigger" variant="ghost" disabled>Disabled trigger</bb-button>
        <p>Nothing to see.</p>
      </bb-popover>
    </div>
  `,
};

/** The panel pops from the side of its trigger; the exit is a short fade. */
export const Motion = {
  render: () => popover('Open and watch'),
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);min-block-size:16rem;background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    ${popover('Open the popover')}
  </div>
`;

export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${panel('light')} ${panel('dark')}
    </div>
  `,
};

export const Playground = {
  args: { trigger: 'Open the popover', placement: 'bottom-start', label: '' },
  argTypes: {
    trigger: { control: 'text' },
    placement: {
      control: 'select',
      options: [
        'bottom-start',
        'bottom',
        'bottom-end',
        'top-start',
        'top',
        'top-end',
        'left',
        'right',
      ],
    },
    label: { control: 'text' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-popover placement=${args['placement'] as string} label=${args['label'] as string}>
      <bb-button slot="trigger">${args['trigger'] as string}</bb-button>
      ${settings}
    </bb-popover>
  `,
};
