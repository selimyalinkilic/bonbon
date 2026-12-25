import { html } from 'lit';

import './index.js';
import '../button/index.js';
import '../checkbox/index.js';
import '../switch/index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row = 'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center';
const col = 'display:grid;gap:var(--bb-space-4);justify-items:start';

type DrawerEl = HTMLElement & { show(): void; close(): boolean };
const byId = (id: string) => document.getElementById(id) as DrawerEl | null;
const openById = (id: string) => () => byId(id)?.show();
const closeById = (id: string) => () => byId(id)?.close();

export default {
  title: 'Components/Drawer',
  component: 'bb-drawer',
  parameters: { layout: 'fullscreen' },
};

const filters = (id: string, placement = 'end', size = 'md', heading = 'Filters') => html`
  <bb-drawer id=${id} data-testid=${id} placement=${placement} size=${size}>
    <h2 slot="heading">${heading}</h2>
    <div style=${col}>
      <bb-checkbox checked>In stock</bb-checkbox>
      <bb-checkbox>On sale</bb-checkbox>
      <bb-switch>Free shipping only</bb-switch>
    </div>
    <bb-button slot="footer" variant="ghost" @click=${closeById(id)}>Cancel</bb-button>
    <bb-button slot="footer" @click=${closeById(id)}>Show results</bb-button>
  </bb-drawer>
`;

export const Default = {
  render: () => html`
    <bb-button @click=${openById('drw-default')}>Open the filters</bb-button>
    ${filters('drw-default')}
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-button variant="ghost" @click=${openById('drw-start')}>Start</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-end')}>End</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-top')}>Top</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-bottom')}>Bottom</bb-button>
    </div>
    ${filters('drw-start', 'start')} ${filters('drw-end', 'end')} ${filters('drw-top', 'top')}
    ${filters('drw-bottom', 'bottom')}
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <div data-accent="mint">
        <bb-button @click=${openById('drw-mint')}>Mint</bb-button>${filters('drw-mint')}
      </div>
      <div data-accent="peach">
        <bb-button @click=${openById('drw-peach')}>Peach</bb-button>${filters('drw-peach')}
      </div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${openById('drw-block')}>Block the close request</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-sticky')}>Not dismissible</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-non')}>Non-modal</bb-button>
    </div>
    <bb-drawer
      id="drw-block"
      label="Unsaved changes"
      @bb-request-close=${(event: CustomEvent<{ reason: string }>) => {
        if (event.detail.reason !== 'close-button') event.preventDefault();
      }}
    >
      <p>Only the close button closes this drawer.</p>
    </bb-drawer>
    <bb-drawer id="drw-sticky" non-dismissible label="Required step">
      <p>Escape, the backdrop and swipes do not close it.</p>
      <bb-button slot="footer" @click=${closeById('drw-sticky')}>Continue</bb-button>
    </bb-drawer>
    <bb-drawer id="drw-non" non-modal size="sm" label="Notes">
      <p>The page behind stays usable.</p>
    </bb-drawer>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-button variant="ghost" @click=${openById('drw-sm')}>Small</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-md')}>Medium</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-lg')}>Large</bb-button>
      <bb-button variant="ghost" @click=${openById('drw-full')}>Full</bb-button>
    </div>
    ${filters('drw-sm', 'end', 'sm', 'Small')} ${filters('drw-md', 'end', 'md', 'Medium')}
    ${filters('drw-lg', 'end', 'lg', 'Large')} ${filters('drw-full', 'end', 'full', 'Full')}
  `,
};

/** The panel slides in from its edge and settles with a small spring; the exit is faster. */
export const Motion = {
  render: () => html`
    <bb-button @click=${openById('drw-motion')}>Open and watch</bb-button>
    ${filters('drw-motion')}
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <bb-button @click=${openById(`drw-${theme}`)}>Open the drawer</bb-button>
    ${filters(`drw-${theme}`)}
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
  args: {
    heading: 'Heading',
    placement: 'end',
    size: 'md',
    nonModal: false,
    nonDismissible: false,
  },
  argTypes: {
    heading: { control: 'text' },
    placement: { control: 'inline-radio', options: ['start', 'end', 'top', 'bottom'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'full'] },
    nonModal: { control: 'boolean' },
    nonDismissible: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-button @click=${openById('drw-play')}>Open</bb-button>
    <bb-drawer
      id="drw-play"
      placement=${args['placement'] as string}
      size=${args['size'] as string}
      ?non-modal=${args['nonModal'] as boolean}
      ?non-dismissible=${args['nonDismissible'] as boolean}
    >
      <h2 slot="heading">${args['heading'] as string}</h2>
      <p>Sample content.</p>
      <bb-button slot="footer" @click=${closeById('drw-play')}>Close</bb-button>
    </bb-drawer>
  `,
};
